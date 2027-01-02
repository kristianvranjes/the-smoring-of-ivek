# IVEKOVO — Real Multiplayer Architecture: Rooms & Instancing

Aspect 17/200. Research + plan only. No fake multiplayer, no trailer.
Grounded in the actual Phase 1 build (`~/workspace/ts-spaces/ivekovo/`,
read 2027-01-02) and the standing IVEKOVO spec (8 locations, homes, pets,
≥8 minigames, Kune, server-authoritative identity/currency/inventory/
trading/persistence, mobile + desktop/PWA).

---

## 0. Verdict in one page

1. **What exists is already real multiplayer** — shared DB state, other
   real players' positions/emotes/chat. It is *not* fake. But it is
   **one single global instance per location, with no cap, no sharding,
   client-trusted movement, and a polling/invalidation transport that
   will fall over first** (see §1). Calling it "instanced" today would
   be false.
2. **Instancing does not require a rewrite.** Track A adds instance
   assignment + caps + scoped queries on top of the current Muse-space
   actions/DB. That is the correct next step and keeps everything
   testable in-app.
3. **Public scale needs a room server.** Track B: one Cloudflare
   Durable Object per room instance (WebSocket + Hibernation), persistent
   account/economy data in a real DB (D1 or Supabase Postgres — Matija
   already runs Cloudflare Pages + Supabase for Cimerstvo), client as
   static PWA. Colyseus is the credible alternative if minigames later
   need tick simulation/prediction; Supabase Realtime alone is **not**
   an authoritative game server and must not be sold as one (§3).
4. **The small-population rule matters more than the cap:** fill-first
   packing, never round-robin. With 5 friends online, IVEKOVO must put
   all 5 in `trg#1`, not one per shard. Instancing exists to stop
   overcrowding, not to fragment a village that is not crowded yet.
5. **Movement authority is the real cheat hole**, not currency (coins
   are already server-side). Fix by sending *intent* (click target /
   input vector) and simulating/validating on the server with the same
   `WALK`/`OBSTACLES` data the client uses (§6).

---

## 1. Audit of the current build (what is actually true today)

Source: `server/src/actions.ts` (382 lines), `server/src/schema.ts`,
`client/src/App.tsx`, `client/src/draw.ts`, `drizzle/0002_*.sql`.

| Area | Today | Consequence |
|---|---|---|
| Locations | 4 (`trg, kafana, plac, breg`), enum in schema + actions | 8-location expansion touches enum, counts object, map — already specced in `ivekovo-rooms-design.md` |
| Instances | **None.** `players.location` is the whole address | Everyone in Trg is in the same Trg, forever, uncapped |
| Transport | Typed RPC actions (POST) via `@hatch/space-sdk`; mutations call `ctx.invalidateQueries()`; client also polls `getWorld` every **4 s** | No documented WebSocket surface in the space SDK — verify before promising push; treat invalidation+poll as the transport |
| Presence | `heartbeat` every 6 s; active = `lastSeen` within 25 s | Ghosts linger up to 25 s; heartbeat also *sets location* (see below) |
| Movement | Client sends absolute `x,y,dir,location`, throttled ≥220 ms / ≥3 px; server stores verbatim (only bounds 0–960 / 0–600) | **Teleport / speed / walk-through-walls / location-hop cheat is trivial** — one crafted action call |
| Remote rendering | Lerp toward last known pos at 210 px/s, snap if >240 px | Fine for polling rates; will rubber-band under jitter |
| Chat | Server-scoped to sender's stored `location`, 700 ms rate limit, 120 chars, last 40 / 10 min | Correct pattern — extend scope key from `location` to `instanceId` |
| Emotes | Stored on player row + timestamp | Works; scope follows player row |
| Economy | Coins server-side; fountain/jukebox server rolls + cooldown | Correct authority split already |
| Jukebox | One global `world_state` row | With Kafana instances: decide per-instance track (recommended) vs village-global |
| Identity | `peer:<museId>` / `owner:<userId>` / `guest:<sessionId>` (client-generated session id) | OK inside Muse; **not a public account system** — guest id is a bearer secret in local storage, no recovery, no ban durability |
| NPCs | Client-side `npcPos(npc, tNow)` from local clock | Two clients see the NPC in slightly different places; harmless now, fix with server-time offset (§6.4) |
| Spectator | `viewer.you.role === "view"` blocks mutations client-side | Server does not re-check role — a viewer crafting calls is not stopped server-side. Fix in Track A |
| Counts | `getWorld` loads **all** active players, counts in memory | O(all online) per poll per client; fine at tens, wasteful at hundreds |

**The scaling cliff, quantified:** every `move` (up to ~4.5/s per moving
player) calls `invalidateQueries()`. If invalidation refetches every
watcher's `getWorld`, 20 moving players in one location ⇒ ~90 moves/s
⇒ up to ~1,800 `getWorld` refetches/s, each scanning all active players
+ 40 messages. Whether the runtime coalesces invalidations is
undocumented — **measure it before trusting it** (§8, test T0). Even
with coalescing, DB-write-per-move + full-snapshot-per-poll is the
wrong shape past ~30–50 concurrent. That, not rendering, is why
instancing + delta sync is on the roadmap.

**What must never be claimed:** instanced rooms, caps, friend-join,
"MMO scale", or anti-cheat — none exist yet. What *can* be claimed:
real shared presence/chat/emotes/economy for everyone in the same
location.

---

## 2. Vocabulary (use these words exactly, everywhere)

- **Location** — a place design: `trg`, `kafana`, `plac`, `breg`,
  `jezero`, `groblje`, `suma`, `pizzeria`. Art, walk area, obstacles,
  NPCs, interactions. There are 8.
- **Instance** — one live copy of a location: `trg#1`, `trg#2`. Players
  only see/hear players in their own instance. Chat, emotes, jukebox,
  interactables are instance-scoped unless explicitly village-global.
- **Room** — the server object that owns one instance (a DB shard key
  in Track A; a Durable Object in Track B). Also the generic term for
  non-location instances:
  - **Home instance** — `home:<ownerId>`, owner-controlled access.
  - **Minigame instance** — `game:<kind>:<id>`, created by matchmaking,
    disposed at match end (Club Penguin's "waddle" pattern: lobby
    queue → dedicated game room at capacity).
  - **Party** — not a place; a group that travels/joins together and
    gets slot reservations.
- **Village** — the whole world across all instances. Village-global
  things: identity, Kune, inventory, friends, achievements, clock/
  weather/season, announcements. Never position/chat.

Club Penguin reference points (structure only, no assets): ~300 users
per named server, ~75 per room in community server implementations,
full room ⇒ popup + map; its later CPNext design removed named servers
in favour of multiple copies of one room so the island never feels
empty, with jump-to-friend. IVEKOVO should start from the CPNext end:
**invisible instancing + jump-to-friend**, no server-picker screen.
A server list is a 2005 answer to a problem IVEKOVO does not have yet.

---

## 3. Transport / hosting options, honestly compared

### 3.1 Stay in the Muse space (actions + DB + invalidation/poll)
- ✅ Zero new hosting, identity already solved in-app, builder workflow
  exists, Matija can playtest immediately.
- ❌ No documented WebSocket; latency floor is invalidation/poll-bound;
  every move is a DB write; fan-out is full snapshots.
- **Verdict:** correct for Track A (instancing logic, caps, validation,
  friend-join) and for playtests up to a few dozen concurrent. Not the
  public launch transport.

### 3.2 Cloudflare Workers + Durable Objects (recommended for Track B)
- One DO per instance, addressed by name (`trg#1`): Cloudflare
  guarantees a single live copy worldwide, single-threaded ⇒ join races,
  slot claims, trade locks are trivially serialised; co-located SQLite
  storage; WebSocket Hibernation ⇒ idle rooms cost ~nothing and sockets
  survive eviction (state must be rebuilt from storage/attachments —
  design for it, §5.3).
- Matija already deploys to Cloudflare Pages (Cimerstvo); same account,
  same mental model. Client stays a static PWA (Pages or GitHub Pages
  alongside Smoring).
- Free tier (verify at build time): ~100k requests/day — **WebSocket
  messages count as requests**, which is exactly why movement must be
  intent-based (§6): one click-to-move message per walk instead of
  4.5 position messages/s. Paid tier is $5/mo class, not a server bill
  that grows while nobody plays.
- ❌ You write the room protocol yourself (join/snapshot/delta/reconnect).
  PartyServer (Cloudflare's PartyKit successor) is a thin layer over DOs
  providing room routing/broadcast/connection state — evaluate as an
  accelerator, pin version, don't depend on magic.
- ❌ DO is one object in one place: a room is capped by one thread
  (~hundreds of req/s with storage writes as a soft guideline) — fine
  for ≤32-player social rooms, wrong for one giant seamless world.
  IVEKOVO is room-based by design, so this is a fit, not a limitation.

### 3.3 Colyseus (Node, authoritative rooms + schema delta sync + matchmaking)
- ✅ Purpose-built: `maxClients` auto-locks, matchmaking/lobby/queue
  rooms, binary delta patches, reconnection, prediction netcode in 0.18.
  Least protocol code to write; best if minigames become tick-simulated.
- ❌ Always-on process to host/pay for/operate (Fly.io/Railway/VPS);
  scaling past one process needs Redis + load balancing; another ops
  surface for a solo project. Pin exact version — 0.18 API differs from
  older guides.
- **Verdict:** keep as the named fallback. Trigger to switch: a minigame
  genuinely needs server tick simulation + prediction (e.g. real-time
  football), or DO protocol work stalls. Do not run both.

### 3.4 Supabase Realtime (Broadcast + Presence) — not a game server
- ✅ Already in Matija's stack (Cimerstvo); channels map temptingly to
  instances; Presence gives join/leave.
- ❌ Broadcast is client-trusted relay: any client can broadcast any
  position/chat/economy claim; authority would still need RPC/Edge
  validation per message. Presence is rate-limited (5 `track()` calls
  per client per 30 s) and billed per delivery — movement fan-out is
  O(n²) messages (20 players × 5 Hz × 19 recipients ≈ 1,900 msg/s,
  blowing the free tier's 100 msg/s and eating Pro quota fast).
- **Verdict:** Supabase Postgres = good persistent store + auth + RLS
  for Track B. Supabase Realtime ≠ room authority. Never present it as
  the multiplayer server.

### 3.5 Socket.IO / raw `ws` on a VPS
- Full control, rooms are just a `Map`. Also: you own TLS, deploys,
  restarts, scaling, abuse. Only if Matija explicitly wants a server
  box. Not recommended.

**Decision needed from Matija (one line):** Track A now inside Muse
(recommended), and is a public launch outside Muse (own accounts,
Cloudflare) actually wanted — or is IVEKOVO a Muse-space world for
friends/peers? Everything in Track B depends on that answer; Track A
is needed either way.

---

## 4. Instancing design (applies to both tracks)

### 4.1 Caps — social density, not server limits
960×600 stage, ~94 px-tall characters, chat bubbles, phone viewport
with camera. Club Penguin's 75/room would be unreadable soup here.
Proposed (tune after playtest, one config table, server-enforced):

| Location | Soft cap (stop auto-assigning) | Hard cap (friend/party/reconnect only) |
|---|---|---|
| Trg | 24 | 32 |
| Plac | 20 | 26 |
| Kafana / Pizzeria | 16 | 20 |
| Breg / Jezero / Šuma / Groblje | 16 | 20 |
| Home | 12 | 12 (owner can lower) |
| Minigame | per game spec (2–8 typical) | same |

Soft/hard split is the whole trick: auto-assignment packs to soft cap,
the hard-cap headroom is reserved so **jump-to-friend and reconnect
almost never fail**. A friend-join that says "room full" teaches
players instancing is hostile; reserve slots so it doesn't.

### 4.2 Assignment algorithm (fill-first, friend-first)
On travel/login, server picks instance by score, highest wins:
1. Instance containing party members / the friend being joined (if
   under hard cap) — explicit join bypasses soft cap.
2. Player's previous instance of that location, if still alive and
   under soft cap (continuity: your conversation is still there).
3. **Fullest instance under soft cap** (packing ⇒ village feels alive,
   fewest shards). Tie-break: lowest index.
4. No instance under soft cap ⇒ create `loc#(max+1)`.

Never round-robin, never random scatter, never auto-merge live
instances (teleporting people mid-conversation is worse than a quiet
shard; shards drain naturally as people travel). Spawn-point jitter
within the spawn area so arrivals don't stack on one pixel.

### 4.3 Instance lifecycle
`created → active → (empty) → closing (60 s grace, still joinable,
keeps jukebox/candle state) → disposed`. Index numbers are reused
only after disposal + grace, so `trg#2` in a screenshot/log means one
thing at a time. Home instances: created on owner/guest entry,
disposed when empty (layout persists in DB, not in the room).
Minigame instances: created by matchmaking, locked at start,
disposed at results. Event instances (seasonal) are just locations
with a schedule flag — no special machinery.

### 4.4 Join / travel flow (atomic, idempotent)
```
client: travel(location, joinTarget?)          // intent only
server: authenticate → resolve instance (§4.2) → claim slot atomically
        → set player.instanceId, spawn pos → return snapshot
          { instanceId, players[], recentChat[], roomState, serverTime }
client: render snapshot, then apply deltas/polls scoped to instanceId
```
- Slot claim must be atomic: in a DO it's free (single thread); in
  Track A DB it needs a conditional claim (count-and-insert in one
  statement/transaction — check what the space SDK actually exposes;
  its README notes `transaction` is not exposed in one runtime, so
  design the claim to be a single conditional UPDATE or accept and
  document the tiny race + hard-cap backstop).
- Every join carries a client-generated `joinNonce`; retries return the
  same assignment instead of double-claiming. Travel while a travel is
  in flight: last one wins, server-side.
- Leaving is explicit on travel; disconnect is lease expiry (§4.5).
  Both release the slot; reconnect within grace reclaims it (§4.6).

### 4.5 Presence & duplicate sessions
- Presence = lease, not a boolean: `lastSeen` + instanceId. Track A:
  heartbeat 6 s / expiry 25 s (current) is acceptable; add immediate
  `leave` on `pagehide`/`visibilitychange` best-effort.
  Track B: socket close = leave after reconnect grace; ping/pong
  keepalive answered without waking hibernated rooms where possible.
- **One avatar per account:** second tab/device takes over, first gets
  `session_replaced` and drops to spectator/read-only. Prevents
  duping-by-two-tabs and ghost doubles. Spectator role enforced
  server-side (fix current client-only check).
- Counts for the map = sum over instances per location, plus per-
  instance counts in a "where are my friends" list. Never expose exact
  counts of private/home instances to non-friends.

### 4.6 Reconnect & failure
- Resume token (server-issued, short-lived, bound to account+instance):
  reconnect ≤60 s ⇒ same instance, same spot, slot was held.
- Snapshot resync on every (re)join; deltas are disposable. Protocol
  carries `protocolVersion`; old clients get "refresh to play", never
  silent desync. Deploys: drain — new joins to new version, existing
  rooms finish naturally (DO) / no-op (Track A actions are stateless).

---

## 5. Room state model

### 5.1 Authority matrix (server owns, client requests)
| State | Owner | Notes |
|---|---|---|
| Identity, name, appearance | Server (DB) | Appearance validated against catalogue ranges (already done) |
| Kune, inventory, pets, home layout, trading | Server (DB, transactional) | Trading = two-phase confirm, server escrow, never client-to-client |
| Instance assignment, slots, caps | Server | Client cannot name its instance except via friend/home join intent |
| Position | Server-simulated from intent (§6) | Client predicts own avatar only |
| Chat, emotes | Server-relayed, moderated, rate-limited | Instance-scoped; DM/friend chat is a separate channel |
| Room props (jukebox track, candles, minigame score) | Room instance | Per-instance, resets on disposal unless designed persistent |
| Clock/weather/season/NPC schedule | Village-global, derived from server time | Deterministic function of time ⇒ all instances agree, no sync traffic |
| Achievements/titles/journal | Server (DB) | Awarded by server events only |

### 5.2 Ephemeral vs durable — stop writing every move to the DB
Position/emote/presence are ephemeral: keep in room memory (Track B)
or in the player row but **write-behind** (Track A: persist position at
most every ~10 s + on travel/leave; presence lease is the only hot
field). Durable writes only for economy/inventory/home/trades/chat-log
(moderation retention). This one change removes most DB load in
Track A before any transport change.

### 5.3 Track B room internals (DO)
- In-memory: players map, positions, room props, chat ring buffer.
- Storage: only what must survive hibernation/eviction (room props,
  slot reservations with expiry). Rebuild player list from
  `ctx.getWebSockets()` + per-socket attachments (accountId, name,
  appearance ref) after wake — never trust class fields across sleep.
- One alarm per room for lease/grace cleanup; no per-player timers.
- Directory: a tiny index (KV/D1 or a single `directory` DO — careful:
  one global DO is a bottleneck/anti-pattern; prefer D1/KV rows written
  by rooms on occupancy change, read on assignment, with stale-tolerant
  scoring + atomic claim at the room as the real check).

---

## 6. Movement & synchronisation

### 6.1 Intent, not coordinates
Current client already has both input styles; map them to intents:
- **Tap-to-walk:** send `{type:"goto", x, y, seq}` once. Server
  simulates straight-line + axis-slide with shared `WALK`/`OBSTACLES`
  at 185 px/s (current speed), broadcasts arrival/path. One message
  per walk — cheapest and fully authoritative.
- **Keys/joystick:** send input vector on change + heartbeat while
  held (`{type:"input", vx, vy, seq}`); server integrates at tick.
- Server validates every intent: inside walk area (clamp), not inside
  obstacle (slide/stop, same rects + margins as client `tryMove`),
  speed cap, seq monotonic, rate limit. A crafted client can then only
  walk legally, slightly optimally. That is the correct anti-cheat
  bar for a social village — no kernel anti-cheat theatre.
- Track A interim (no tick loop): validate reported positions instead —
  max delta = 185 px/s × Δt × 1.5 tolerance + slack, inside walk area,
  outside obstacles, location changes only via `travel` action
  (heartbeat/move must **stop** accepting a location field). Reject +
  snap back on violation, count strikes. This closes teleport/speed/
  noclip with the current transport.

### 6.2 Broadcast shape
- Track B: server tick 10 Hz, batched delta per room (only players who
  moved/emoted/joined/left), positions quantised to integers.
  Bandwidth at cap: 24 players × ~16 B × 10 Hz ≈ 3.8 KB/s per client,
  ~92 KB/s room egress — trivial. JSON deltas are fine at this scale;
  binary schema (Colyseus-style) is optimisation, not necessity.
- Client: own avatar predicted locally (already does), remote avatars
  interpolated from a 120–200 ms buffer, dead-reckoning capped at
  ~250 ms then hold (no skating through walls). Current 210 px/s lerp
  is the seed of this; replace snap-at-240px with buffer logic.
- Chat/emote/join/leave: immediate events, not tick-batched.

### 6.3 Interest management
One instance = one interest set; no spatial partitioning inside a
960×600 room. If a future location is huge (festival ground), raise
cap + add coarse grid filtering then — not now.

### 6.4 Shared deterministic ambience
NPC wander, weather, clock, seasonal dressing: pure functions of
`(serverTime, locationId, seed)`. Server sends `serverTime` in
snapshot; client keeps an offset. Every instance of Šuma sees Pero in
the same place at the same moment, zero sync traffic, and NPCs are
honestly NPCs (labelled, never counted in player counts).

---

## 7. Homes, minigames, parties, friends (instancing consequences)

- **Homes:** `home:<ownerId>` instance; access policy on the home row
  (open / friends / invite / locked) checked at join; owner kick =
  server move-to-Trg; furniture edits owner-only, server-validated
  against owned inventory; guests see layout from DB snapshot.
- **Minigames:** queue ("waddle") per game in the location where it
  lives → matchmaking fills 2–8 → dedicated instance → server-run
  rules/score → Kune payout server-side → return to previous instance
  if slot held, else reassign by §4.2. Solo-vs-NPC fallback must be
  labelled as such, never dressed as a player.
- **Party:** leader travel pulls party (with confirm), slot reservation
  = party size held for 30 s in target instance; party chat channel
  separate from instance chat.
- **Friends:** online state + location/instance visible to friends;
  jump-to-friend = join intent with hard-cap access (§4.1); block =
  cannot join your instance/home, cannot DM; report carries instanceId
  + chat-log slice for moderation.
- **Trading:** only same-instance, server escrow, both confirm final
  offer hash; instance hop mid-trade cancels it. (Economy detail lives
  in `ivekovo-economy-design.md`; this is the instancing constraint.)

---

## 8. Build plan & proof tests

### Track A — instancing in the current Muse space (do first)
1. Schema: `players.instance_id` (text, e.g. `trg#1`), `instances`
   table (`id, location, created_at, last_empty_at`), `messages.
   instance_id`; indexes on `(instance_id, last_seen)`.
2. Actions: `travel(location, joinPlayerId?)` doing §4.2+§4.4;
   `getWorld(instanceId)` scoped; `move`/`heartbeat` lose the location
   field; movement validation §6.1 interim; spectator check server-side;
   position write-behind §5.2; counts aggregated per location+instance.
3. Client: instance label in UI ("Trg · #1 · 7 here"), map shows total
   + friend locations, jump-to-friend button, "room full — placed in
   Trg #2" toast (honest, friendly, HR/EN).
4. Caps config shared server/client for display; server enforces.

### Track B — room server (only if public launch is chosen)
1. Cloudflare Worker: auth (account tokens), directory reads, WS
   upgrade routed to DO by instance name; D1/Supabase for accounts/
   economy/homes; static PWA client reusing current canvas/draw code.
2. Room DO implementing §5.3/§6 protocol; migration = new client talks
   to rooms, Muse space remains the playtest build until parity.
3. Load/abuse hardening: per-IP/account join rate limits, message size
   caps, chat moderation pipeline, ban list enforced at join.

### Proof tests (definition of "real", all must pass, no screenshots-only)
- **T0 Transport measure:** 2 clients, one walks; log invalidation→
  refetch latency + count. Decides how far Track A can go.
- **T1 Two-device truth:** two real devices/accounts see each other
  move/chat/emote in `trg#1` with <1 s perceived delay (Track B) /
  measured delay stated honestly (Track A).
- **T2 Cap & spill:** bots (real protocol clients, test-only accounts,
  never in production counts) fill Trg to soft cap; next join lands in
  `trg#2`; chat in #1 invisible in #2; map total = sum.
- **T3 Friend-join into soft-full:** friend joins `trg#1` past soft
  cap; stranger still spills to #2; hard cap refuses with clear message.
- **T4 Race for last slot:** N simultaneous joins, exactly the allowed
  number admitted, no over-cap, no double-claim on retry (joinNonce).
- **T5 Cheat attempts:** crafted teleport/speed/noclip/location-hop/
  spectator-mutation calls all rejected server-side; avatar snaps back.
- **T6 Reconnect:** kill client mid-walk, return ≤60 s to same
  instance/spot; after grace, slot released and counts correct.
- **T7 Duplicate session:** second tab takes over, first becomes
  read-only, counts never double.
- **T8 Soak:** 32 bots in one instance + 32 across others, 30 min;
  record req/s, DB writes/s, p95 join latency; no unbounded growth.
- **T9 Home/minigame instances:** access policy, kick, queue→match→
  payout→return flow, each with two real accounts.

---

## 9. Risks & open decisions

1. **Public or Muse-only?** (Matija, §3) — decides Track B + accounts.
2. **Guest identity:** fine for playtest; public needs real accounts
   (email/OAuth) or Kune/inventory/trading are stealable by session-id
   theft and bans are meaningless.
3. **Empty-village feel** is a bigger risk than overcrowding at launch:
   packing (§4.2), events that concentrate players, NPC life clearly
   labelled. Never fake player counts or seed bots as "villagers".
4. **Chat safety at scale:** instance scoping helps moderation load;
   filters/report/block are specced in
   `IVEKOVO-chat-friends-moderation-safety.md` — instancing must carry
   instanceId into every report/log line.
5. **Cost guardrails (Track B):** intent-based movement, hibernation,
   spend limits/alerts on Cloudflare; free-tier exhaustion must degrade
   to a clear "village is resting" message, not silent breakage.
6. **Don't build:** server picker, cross-instance chat, seamless world,
   spatial partitioning, binary protocol — until a measured need exists.

## Sources (research, accessed 2027-01-02)
- Current build: `~/workspace/ts-spaces/ivekovo/server/src/actions.ts`,
  `schema.ts`, `client/src/App.tsx`, `client/src/draw.ts`
- Club Penguin servers/rooms & CPNext: https://clubpenguin.fandom.com/wiki/Server ;
  room capacity/spawn/player-room mechanics: https://deepwiki.com/sticks-stuff/CPSC/5.1-navigation-and-world-management ;
  waddle matchmaking: https://deepwiki.com/sticks-stuff/CPSC/4.3-waddle-system
- Colyseus rooms/matchmaking/state sync: https://colyseus.io/framework/ ;
  https://developer.playcanvas.com/tutorials/real-time-multiplayer-colyseus/
- Durable Objects one-object-per-room + hibernation:
  https://farboard.ehsanr-web.workers.dev/docs/architecture ;
  pricing/limits: https://leanopstech.com/blog/cloudflare-durable-objects-pricing/
- Supabase Realtime limits/pricing (per-delivery billing, presence caps):
  https://wowsql.com/blog/supabase-realtime-limits
- Authoritative movement validation / interpolation:
  https://swe-forge.vercel.app/topics/game-server/notes/01-multiplayer-networking-models
