# IVEKOVO — Movement Sync: Prediction, Interpolation, Reconnect

Design spec for making other villagers move smoothly and for surviving
connection drops, written against the Phase 1 build in
`~/workspace/ts-spaces/ivekovo/` (React + Canvas 2D client, server actions in
`server/src/actions.ts`, Drizzle/SQLite, 960×600 rooms: Trg / Kafana / Plac /
Breg, walk speed 185 px/s, tap-to-walk + WASD/arrows + joystick).

**This is a design document, not implemented code.** Nothing here requires a
new transport: it works on the existing action RPC + `ctx.invalidateQueries()`
+ React Query refetch model. Where that model has a hard ceiling, the spec
says so and isolates it behind one seam so a future realtime channel can be
swapped in without rewriting movement.

---

## 1. Current state (audit, 2027-01-02)

What the build does today:

| Piece | Today | Where |
|---|---|---|
| Local movement | Client-simulated in the RAF loop, `dt` clamped to 50 ms, axis-slide obstacle collision | `App.tsx` canvas loop |
| Sending | `move` action throttled to ≥220 ms and ≥3 px moved; `dirty` flag flushes a final position on stop | `sendMove` |
| Receiving | `getWorld` refetch every 4 s, plus server `ctx.invalidateQueries()` on **every** mutation (move, heartbeat, emote, chat…) so other clients refetch sooner | `worldQuery`, `actions.ts` |
| Remote rendering | Chase-the-target: move toward last known `(x,y)` at 210 px/s, snap if >240 px away, walk anim while chasing | remote loop in `App.tsx` |
| Presence | `lastSeen` updated by move/heartbeat (6 s)/emote/chat; `getWorld` returns players seen in last 25 s | `getWorld`, `heartbeat` |
| Identity | `identityKey` from viewer (peer/owner) or guest `sessionId` in `localStorage` | `identityKey`, `getSessionId` |
| Clock | `getWorld` returns `serverTime` — **client never uses it**; emote age computed with local `Date.now()` against server `emoteAt` | `App.tsx:614` |

Concrete defects this design fixes, in order of player visibility:

1. **Remote villagers stutter and cut corners.** A snapshot carries only a
   position — no velocity, no timestamp, no sequence. The chaser runs at
   210 px/s toward a point that is already ~220 ms + RTT old, so it lags,
   then lunges; on direction changes it cuts across the fountain/stalls; when
   the sender stops, the chaser keeps walking and stops abruptly.
2. **Lost final positions.** `lastSentRef` is updated *before* the request
   succeeds and failures are swallowed (`.catch(() => {})`). If the stop
   packet fails, everyone else sees you standing where you were mid-walk
   until you move again — heartbeat doesn't carry position, so it never
   self-heals.
3. **Out-of-order overwrites.** Parallel `move` POSTs can land in any order;
   there is no sequence number, so an older position can overwrite a newer
   one and you visibly jump backwards for everyone else.
4. **Refetch storm.** Every move (up to ~4.5/s per moving player) invalidates
   every other client, and each refetch is a full `getWorld`: all appearances,
   40 chat messages, counts, jukebox. Cost grows ~O(N²) with movers. This is
   the scaling ceiling of the current transport and must be measured before
   raising send rates.
5. **No reconnect behaviour.** Failures are silent; there is no offline UI, no
   backoff, no resync. Move offline and others see a ghost for 25 s, then you
   vanish; come back idle and your stale server position is what others see.
   Background tabs get timer-throttled, miss heartbeats, and pop in/out.
6. **Clock skew.** Emote/chat ages mix server timestamps with the local clock;
   a phone clock a minute off makes emotes never show or never expire.
7. **Server trusts position.** `move` validates only `0≤x≤960, 0≤y≤600` — no
   walk-area, obstacle, or speed check. Fine for a social village, but a
   buggy client can strand a villager inside the fountain for everyone.

## 2. Goals / non-goals

**Goals**

- Remote villagers move at constant, believable speed, turn where the sender
  turned, and stop where the sender stopped — at 0–300 ms RTT with jitter.
- Your own villager never waits on the network (already true; keep it).
- A dropped connection is visible, non-blocking, and self-healing: keep
  walking locally, resync on return, no duplicates, no ghost duplicates.
- Bounded cost: position traffic must not scale as full-world refetches.
- Every phase shippable alone, backwards-compatible with old clients.

**Non-goals**

- Competitive netcode: no lag compensation, no hit registration, no rollback
  of gameplay. IVEKOVO is a social village; 250 ms of remote delay is
  invisible socially and buys a lot of smoothness.
- WebSockets/WebRTC. Not available through the space action model as far as
  the current build shows; §10 defines the seam if that changes.
- Server-authoritative simulation. Server validates plausibility (§7); the
  client still simulates. Coins/economy stay server-authoritative as today.

**Design principles**

1. *Smoothness over immediacy for remotes; immediacy over everything for self.*
2. *Latest-wins, never queue stale positions.* A dropped move packet is fine;
   a delayed one is poison. Only the stop packet and chat are retried.
3. *Every packet self-describing:* sequence, velocity, server timestamp — so
   any single snapshot is enough to render believably.
4. *Fail soft socially:* offline ≠ frozen. The village stays walkable; only
   server-stakes actions (coins/interact) block.

## 3. Protocol v2 (wire + schema)

### 3.1 `move` request (additive, all new fields optional for old clients)

```ts
move: {
  sessionId, location, x, y, dir,   // existing
  seq: number,          // per-epoch monotonic, starts at 1
  epoch: number,        // connection epoch, increments every (re)connect (§8)
  vx: number, vy: number,        // px/s, ints, 0 when stopped
  moving: boolean,
  targetX?: number, targetY?: number,  // tap-to-walk destination, if any
  teleport?: boolean,   // travel / resync snap — remotes fade, don't slide
}
```

Why `targetX/Y`: tap-to-walk is the primary phone input. If remotes know the
destination they can reproduce the exact steering (including arrival stop)
instead of guessing from velocity. Keyboard/joystick sends velocity only.

### 3.2 `move` / `heartbeat` response (the ack)

```ts
{ ok: true, seq, serverTime, x, y, location }  // authoritative stored state
```

The ack is what makes reconciliation (§5.3), clock sync (§6.3), and
stop-packet retry (§4) possible. Today `move` returns only `{ok}`.

### 3.3 Schema additions (`players`, migration `0003_movement_sync.sql`)

```sql
ALTER TABLE players ADD COLUMN vx REAL NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN vy REAL NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN move_seq INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN move_epoch INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN move_at INTEGER NOT NULL DEFAULT 0; -- server ms
ALTER TABLE players ADD COLUMN target_x REAL;  -- nullable
ALTER TABLE players ADD COLUMN target_y REAL;
ALTER TABLE messages ADD COLUMN client_msg_id TEXT; -- chat dedupe, §8.4
```

`getWorld` player objects gain `vx, vy, seq, epoch, moveAt, targetX, targetY,
lastSeen`. Appearance/chat/counts/jukebox unchanged.

### 3.4 Server accept rules for `move`

- If `epoch < stored epoch` → stale tab/connection: ignore, return current
  state with `ok:false, reason:"stale-epoch"` (client stops sending, §8.5).
- If `epoch == stored epoch && seq <= stored seq` → duplicate/reordered:
  ignore, return ack of stored state. This kills defect #3.
- If `epoch > stored epoch` → new connection: accept unconditionally
  (this is the reconnect/travel teleport path), store epoch + seq.
- Otherwise validate plausibility (§7), store, `lastSeen = now`,
  `moveAt = now`, clear emote if `moving` (existing behaviour), invalidate.

## 4. Sending policy (client)

Replace the 220 ms / 3 px throttle with event-driven + periodic sending,
single-flight with latest-wins coalescing:

- **Send immediately on:** movement start, stop, direction change >30°,
  tap-target set/cleared, travel, emote-cancel-by-moving.
- **While moving:** every **150 ms** (≈6.7/s; 28 px per packet at full
  speed). Revisit after measuring invalidation cost (§10) — 150 ms is the
  starting point, 100 ms the floor, 220 ms (today) the fallback.
- **Single-flight:** at most one `move` in flight. If a send is due while one
  is in flight, keep only the newest state as `pendingMove` and send it when
  the flight lands. This alone removes most reordering and caps request rate
  on slow networks instead of piling up.
- **Stop packet is critical:** if it fails, retry with the reconnect backoff
  (§8.2) until acked or superseded by a newer seq. Moving packets are never
  retried — the next periodic send supersedes them.
- **Heartbeat carries position:** every 6 s (existing cadence) send
  `{location, x, y, dir, seq, epoch}` so any lost update self-heals within
  one heartbeat (fixes defect #2 even if retry logic has a hole).
- **Quantize:** x/y to 1 px, vx/vy to 1 px/s (already rounding x/y today).
  Payload ≈120 bytes; ≈0.8 KB/s up per mover. Downstream is the problem
  (§10), not upstream.
- **Hidden tab:** on `visibilitychange → hidden`, send final position +
  `moving:false` immediately; stop periodic sends. On visible, probe +
  resync (§8.3). On `pagehide`, best-effort final send (no guarantee —
  presence timeout is the backstop, as today).

## 5. Local prediction (self)

### 5.1 Keep instant local simulation, formalize it

The local villager is already fully client-predicted: input → move this
frame, network catches up. Keep that feel exactly — instant velocity, no
acceleration ramp, axis-slide collision, speed 185.

Two structural changes:

1. **Extract a shared step function** `stepMovement(state, input, dt,
   location)` into `client/src/movement.ts`, used by: local player, remote
   extrapolation (§6.4), and (copied or shared) server validation (§7). One
   implementation of walk-area clamp + obstacle slide, so prediction and
   validation can never drift apart. `WALK`/`OBSTACLES`/`SPAWNS` move with it
   out of `draw.ts` (re-exported so drawing code is untouched).
2. **Fixed-timestep accumulator:** simulate at 60 Hz steps, render
   interpolated between the last two steps. Today `dt` is clamped at 50 ms,
   so a 100 ms frame hitch makes you move at half speed (slow-motion) and
   desyncs from what you sent. Fixed steps make local motion frame-rate
   independent and make the shared step function deterministic for tests.

### 5.2 What prediction does *not* do

No input-delay, no server round-trip before moving, no rollback. In a social
village the only authority conflict is validation clamping (§7), which is
rare and small.

### 5.3 Reconciliation on ack

Compare ack `(x,y)` for seq *n* against where local simulation was when seq
*n* was sent (keep a small ring of sent states):

| Error | Action |
|---|---|
| < 2 px | Ignore (rounding). |
| 2–24 px | Smooth-correct: keep a render offset that decays to 0 over ~120 ms. Simulation state is corrected immediately; only the drawn position eases. |
| > 24 px, or location mismatch | Snap simulation to ack, clear target, brief fade. Means validation rejected us or another tab took over (§8.5) — rare, be honest visually. |

## 6. Remote interpolation

Replace chase-the-target with a **snapshot buffer + delayed render time**,
the standard approach, tuned for social tolerance.

### 6.1 Per-remote state

```ts
interface Remote {
  player: Player;
  buffer: Snapshot[];        // sorted by serverTime, keep last ~10
  renderX: number; renderY: number;  // drawn position
  walkPhase: number;         // advanced by distance, not time
  fade: number;              // 0..1 spawn/despawn/teleport fade
}
interface Snapshot {
  serverTime: number; seq: number; epoch: number;
  x: number; y: number; vx: number; vy: number;
  dir: number; moving: boolean;
  targetX: number | null; targetY: number | null;
  teleport: boolean;
}
```

Snapshots are appended from `getWorld` results, deduped by `(epoch, seq)`,
and dropped if older than the newest buffered. A snapshot with
`teleport:true`, a new epoch, a location change, or a >240 px jump from the
render position **clears the buffer and snaps with a fade** (existing 240 px
threshold kept) — never slide across the room.

### 6.2 Render time and interpolation

- Render remotes at `renderTime = estimatedServerNow − interpDelay`.
- `interpDelay` starts at **280 ms** (must exceed the 150 ms send interval +
  typical jitter, or the buffer starves) and adapts: track snapshot arrival
  jitter (EMA of inter-arrival deviation), `delay = clamp(180 + 2×jitter,
  180, 400)` ms. If send interval later drops to 100 ms, floor drops to
  140 ms.
- Between the two snapshots bracketing `renderTime`: **cubic Hermite**
  interpolation using both positions and both velocities — this is why
  velocity is on the wire. It reproduces turns and ease-to-stop far better
  than linear. Fall back to linear if velocities are zero/absent (old
  clients).
- Facing `dir`: from interpolated velocity with hysteresis (don't flip on
  near-diagonal noise); when speed < 10 px/s keep last dir / snapshot dir.
- Walk animation phase advances by **distance travelled** (`dist / stride`),
  not `dt × 11` as today — feet stop sliding when interpolation slows.

### 6.3 Clock sync

Estimate server clock from every ack and `getWorld.serverTime`:
`offset = serverTime + rtt/2 − performance.now()`, keep the median of the
last 5 samples, re-estimate continuously. All remote timing (buffer,
emote age, chat bubble age) uses `estimatedServerNow()`. This also fixes
defect #6 — emote/chat ages stop depending on the phone's wall clock.

### 6.4 Extrapolation (buffer starved)

When `renderTime` passes the newest snapshot (packet loss, sender tab
throttled, invalidation delay):

- Dead-reckon with the shared `stepMovement`: velocity input, or steer to
  `targetX/Y` if present (exact arrival), including obstacle slide — a
  villager walking into the fountain stops/slides instead of passing through.
- Cap extrapolation at **350 ms**, then ease velocity to 0 over 150 ms and
  idle. Never extrapolate a stopped snapshot.
- When a fresh snapshot arrives after extrapolation, don't snap: blend from
  extrapolated position into the buffer timeline over ~100 ms (the Hermite
  segment naturally absorbs small errors; large error >60 px → fade-snap).

### 6.5 Presence rendering

Derived from `lastSeen` age (server time): **active** <10 s normal;
**away** 10–25 s name tag dimmed, no walk anim, optional "💤" — they may be
reconnecting, don't vanish them; **gone** >25 s fade out over 400 ms and
remove (today: instant delete). New arrivals fade in. This turns reconnect
blips into a dimmed villager instead of pop-out/pop-in.

## 7. Server validation (light, social-grade)

On accepted `move` (same epoch, not teleport):

- Clamp/check against the location's `WALK` rect (+ small margin); reject
  positions inside `OBSTACLES` (with the same padding the client uses).
- Speed check: `dist(prev, new) ≤ 185 × elapsed × 1.35 + 24 px` slack
  (elapsed from `moveAt`; slack absorbs jitter, tab-throttle bursts, and
  the 150 ms quantization). First move after travel/epoch change exempt.
- On violation: **clamp to the furthest plausible point** along the segment
  rather than rejecting outright, store that, ack it — reconciliation (§5.3)
  then eases the sender back instead of rubber-banding. Log/count violations
  for tuning; no punishment UI. This is bug-proofing, not anti-cheat.
- Rate limit: accept at most one stored move per player per 80 ms; extras
  get the current ack (single-flight clients never hit this; it bounds abuse
  and retry storms).
- `heartbeat` must not overwrite location with a stale one (today it does):
  heartbeat carries seq/epoch and is subject to the same stale checks.

Requires `WALK`/`OBSTACLES` on the server: put them in a shared module both
bundles import (verify the space bundler accepts a `shared/` import from
server actions; if not, generate/copy with a comment pointing at the source
of truth — do not hand-maintain two copies silently).

## 8. Reconnect

### 8.1 State machine (client)

```
online ──1 failure or RTT>2s──▶ degraded ──2 more failures / offline event──▶ offline
  ▲                                │  success                                  │ probe timer
  │                                └──────────────▶ online                     ▼
  └──────────── resync ok ──── resyncing ◀────────────────────────────── reconnecting
```

- All network calls (move, heartbeat, getWorld, chat, emote) report into one
  `NetStatus` — today each swallows its own errors, so the app can't tell a
  blip from a dead connection.
- `navigator.onLine` / `online` / `offline` events and
  `visibilitychange → visible` / `focus` trigger an immediate probe instead
  of waiting out backoff (phone waking from sleep is the common case).
- **UI:** small non-blocking pill, existing toast styling, EN/HR:
  degraded → nothing (don't cry wolf); offline → "Connection lost — you can
  keep walking" / „Veza je pukla — možeš i dalje hodati"; resyncing →
  "Reconnecting…" / „Ponovno se spajam…"; back online → brief "Back in the
  village" / „Opet si u selu". Canvas and local movement never block.

### 8.2 Backoff

Probe = `heartbeat` with full state. Delays 0.5 s, 1, 2, 4, 8, cap 10 s,
±25% jitter. While offline: no periodic move sends (keep only latest state +
unacked stop), no `getWorld` polling (React Query `refetchInterval` paused
via `enabled`/custom interval reading NetStatus), remotes freeze in "away"
rendering rather than extrapolating forever.

### 8.3 Resync sequence (on first successful probe)

1. `epoch += 1`, `seq = 0`. New epoch makes the server accept our state as
   authoritative-over-our-old-self and makes remotes fade-snap us instead of
   sliding (we may have walked across the room offline).
2. Send full state as `move` with `teleport:true` **iff** position/location
   changed while offline; otherwise normal move. Location travelled offline
   is included — travel is local-first, server learns on resync.
3. Refetch `getWorld`; **rebuild remote buffers from scratch** (snap, fade
   in) — never interpolate across the outage gap.
4. Reconcile self against ack (§5.3). Who wins if server and local disagree?
   *Local wins* if we moved while offline and outage < 2 min (social game,
   your feet are truth). *Server wins* if another epoch was active meanwhile
   (another tab/device — §8.5) or outage ≥ 2 min (we were probably gone;
   spawn at saved position, matching today's `getMe` init).
5. Flush queued chat (§8.4), drop stale emotes, clear pill, resume cadences.

Presence grace is already 25 s server-side; keep it. Reconnect inside grace
= same villager, others saw "away" dimming at worst. Beyond grace = we had
vanished; resync re-adds us with fade-in. No row deletion either way —
`players` row is the saved villager, presence is purely `lastSeen`-derived.

### 8.4 Queuing rules while offline

| Action | Offline behaviour |
|---|---|
| Move / travel / emote-cancel | Local only; latest state sent on resync |
| Emote | Show locally; send on resync only if <5 s old, else drop |
| Chat | Queue max 3, each with `clientMsgId` (UUID); show as pending bubble; expire after 30 s with toast. Server dedupes on `(identityKey, clientMsgId)` so a retry after an ambiguous failure can't double-post |
| Interact (fountain/jukebox/coins) | **Never queue** — server-stakes. Disable with the offline pill as explanation; existing `catch` toast otherwise |
| Save character | Block with message (identity/appearance must be server truth) |

### 8.5 Multiple tabs / devices

Same identity in two tabs currently fights: both send positions, last writer
wins, villager teleports between tabs. Fix with epoch + leadership:

- Tabs coordinate via `BroadcastChannel("ivekovo")` + `localStorage`
  heartbeat: newest focused tab is leader and sends; others become
  watch-only (render world, no move/heartbeat sends) with a small
  "Playing in another tab" / „Igraš u drugoj kartici" note.
- Epoch (§3.4) is the server-side backstop when BroadcastChannel is
  unavailable: the older epoch's sends are rejected `stale-epoch`, and that
  client demotes itself to watch-only on seeing it.
- Different devices (peer identity): same epoch rule; last to (re)connect
  wins, the other gets `stale-epoch` and shows the note. Acceptable for a
  social village; no session merging.

## 9. Tunable constants (single `NET` config object)

| Constant | Start | Meaning |
|---|---|---|
| `SEND_INTERVAL_MS` | 150 | Periodic move while moving |
| `SEND_MIN_MS` | 80 | Server rate-limit floor |
| `DIR_CHANGE_RAD` | 0.52 (30°) | Immediate-send threshold |
| `INTERP_DELAY_MS` | 280 (adaptive 180–400) | Remote render delay |
| `EXTRAPOLATE_MAX_MS` | 350 | Dead-reckoning cap |
| `SNAP_DIST_PX` | 240 | Teleport/fade threshold (existing) |
| `RECONCILE_SMOOTH_PX` | 24 | Smooth vs snap correction |
| `HEARTBEAT_MS` | 6000 | Existing cadence, now with position |
| `PRESENCE_AWAY_MS` / `GONE_MS` | 10 000 / 25 000 | Dim / remove (25 s existing) |
| `BACKOFF_CAP_MS` | 10 000 | Reconnect probe cap |
| `SPEED_SLACK` | 1.35× + 24 px | Validation tolerance |

## 10. Transport cost — the open risk, and the seam

The design above improves *quality* per packet, but the current delivery
path — every mutation invalidates every client, each refetch is full
`getWorld` — means downstream cost ≈ movers × viewers × full-world payload.
Before Phase 2, **measure**: log invalidations/min, `getWorld` calls/min,
payload bytes, and p50/p95 move→visible-on-other-client latency at 2, 5, 10
simulated movers. Unknowns to verify with the space SDK: does
`ctx.invalidateQueries()` refetch *all* queries on all clients, or can it be
scoped? Is there any push/channel primitive beyond invalidation?

Mitigations, in order, all compatible with §§3–8:

1. **Split queries:** `getPositions(location)` (id, x, y, vx, vy, dir, seq,
   epoch, moveAt, lastSeen — tiny) separate from `getWorld` (appearance,
   chat, counts, jukebox). Positions refetch on invalidation; world on a
   slower cadence + chat/emote invalidation. Only helps if invalidation can
   be scoped or if position payload dominates — hence measure first.
2. **Coalesce invalidation server-side** if the SDK allows deferring:
   moves mark dirty, invalidate at most every 150 ms per location.
3. **Adaptive send rate:** if viewer count in location is 0, send at
   heartbeat cadence only (nobody to see it); scale interval 150→300 ms as
   movers grow. `getWorld.counts` already gives the client this signal.
4. **Transport seam:** client code talks to a `NetTransport` interface
   (`sendMove`, `onSnapshot`, `onStatus`) with today's RPC implementation
   behind it. If a realtime channel ever becomes available, only that file
   changes; prediction/interpolation/reconnect logic is transport-agnostic.

Do not raise send rate below 150 ms until measurement shows headroom.

## 11. Testing

- **Unit (deterministic, fake clock):** `stepMovement` collision/slide/arrival;
  Hermite interpolation through turn + stop; buffer dedupe/reorder/epoch
  reset; extrapolation cap + obstacle stop; clock-offset median; backoff
  schedule; server accept rules (stale seq/epoch, speed clamp).
- **Network simulator harness:** two headless clients, scripted paths
  (straight, circle, fountain orbit, tap-to-walk across room, stop/start),
  profiles: 0 ms, 100 ms, 300 ms RTT, ±80 ms jitter, 5% loss, reorder,
  2 s outage, 30 s outage, tab-hidden 60 s, duplicate tab. Assert: remote
  render error vs sender truth (target p95 < 20 px at 100 ms RTT, < 35 px
  at 300 ms), zero slides through obstacles, zero lost stop positions,
  zero duplicate chat, resync < 1 s after connectivity returns.
- **Load sanity:** 10 simulated movers in one room; record `getWorld`
  calls/s and bytes/s per client (§10 budget decision).
- **Manual phone check** (the real acceptance test, per project rules):
  two phones, walk circles around each other on Trg, one toggles airplane
  mode for 10 s mid-walk — other sees dim → fade → return, no teleport
  slide, chat queued offline arrives once.

## 12. Rollout phases

Each phase ships alone and is backwards-compatible (new fields optional;
old clients render via linear fallback and keep working).

- **P0 — Stop losing positions (small, do first).** Single-flight +
  latest-wins sending; seq/epoch + server stale-drop; ack with serverTime;
  heartbeat carries position; stop-packet retry; clock-offset estimate used
  for emote/chat ages. Fixes defects #2, #3, #6 with no visual change.
- **P1 — Smooth remotes.** Velocity + target on the wire; snapshot buffer,
  adaptive interp delay, Hermite, extrapolation with shared `stepMovement`,
  distance-based walk phase, fade in/out + away dimming. Fixes #1, most of #5's visuals.
- **P2 — Reconnect UX + cost.** NetStatus state machine, offline pill EN/HR,
  backoff + resync sequence, chat queue + `clientMsgId` dedupe, multi-tab
  leadership, query split / adaptive send rate per §10 measurements.
- **P3 — Validation.** Shared walk/obstacle data on server, speed/area
  clamping, reconciliation smoothing. Fixes #7; deliberately last because
  it touches feel and needs the P0 ack plumbing in place.

**Files touched:** `client/src/App.tsx` (send policy, remote render,
NetStatus UI), new `client/src/movement.ts` (shared step + constants),
new `client/src/net.ts` (transport seam, clock, buffer), `client/src/draw.ts`
(re-export geometry), `server/src/actions.ts` (accept rules, ack, validation),
`server/src/schema.ts` + `drizzle/0003_movement_sync.sql`.

## 13. Open questions for Matija

1. Expected max villagers in one room — friends-only (~5) or public (~50)?
   Decides whether §10 mitigation 1/2 is needed at P2 or never.
2. Offline walking: keep walking locally and sync on return (this spec), or
   freeze with a "reconnecting" overlay? Spec assumes walk — social game,
   freezing feels broken on flaky phone signal.
3. Away dimming + 💤 after 10 s: charming or noisy? Easy to drop to
   fade-only.
4. Is there a realtime/push primitive in the space SDK beyond
   `invalidateQueries`? If yes, P2 gets much cheaper; the seam in §10.4 is
   where it lands.
