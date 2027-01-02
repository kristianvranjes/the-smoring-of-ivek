# IVEKOVO — Real Multiplayer Architecture (Phase 1: Trg / Kafana / Plac / Breg)

Status: research + implementation plan, 2027-01-02. No fake multiplayer:
every other villager on screen is a real connected client, every shared
object state is decided by a server. NPCs are labelled NPCs and are
server-simulated so all players see the same NPC in the same place.

## 0. Where we start (audited current build, `~/workspace/ts-spaces/ivekovo/`)

What exists is already real multiplayer, but polling-grade:

- `getWorld` refetched every 4 s (+ `ctx.invalidateQueries()` on mutations),
  `move` sent at most every 220 ms, heartbeat every 6 s, presence = `lastSeen`
  within 25 s. Remote villagers therefore move in visible steps.
- Movement is **client-authoritative**: `move` accepts any x/y in 0–960/0–600.
  A modified client can teleport anywhere, into any location, instantly.
- `interact` (fountain/jukebox) is correctly server-rolled, but does not check
  the player is actually near the fountain/jukebox, or even in that location.
- `playerSchema.coins` is returned for **every** player (privacy leak, also
  noted in the economy spec).
- Identity is good: `peer:<museId>` / `owner:<userId>` verified by the space
  runtime; `guest:<sessionId>` is a client-held bearer token.
- The Muse space runtime runs request/response actions — it cannot host a
  persistent WebSocket game server. Smooth real-time needs one small external
  server process; the space stays the front door (identity, character,
  economy persistence).

## 1. Options compared

| Option | Authority | Rooms/instancing | Cost at IVEKOVO scale | Verdict |
|---|---|---|---|---|
| **Colyseus (self-hosted, MIT)** | Full: server room code owns state, binary delta patches (default 20 Hz, we use 10 Hz), matchmaking, seat reservation + reconnection built in | `joinOrCreate` filtered by `{location, shard}`; `maxClients` auto-locks full rooms | Framework €0. One EU VPS/container ~€6–17/mo (below) | **Recommended** |
| **Colyseus Cloud** | Same as above | Same | From **$15/mo per location**, no CCU/DAU/MAU limits, unlimited bandwidth, no free tier, cluster +$100/mo (not needed) — colyseus.io/pricing | Recommended if Matija prefers zero DevOps |
| **Raw WebSockets** (`ws`/uWebSockets.js, own protocol) | Full, but we write everything | We write matchmaking, delta sync, reconnection, rate limits ourselves | Same hosting as self-hosted Colyseus | Rejected: same server bill, weeks more netcode to get wrong; only win is total control we don't need for a social village |
| **Supabase Realtime** (Broadcast/Presence) | **None for movement**: clients broadcast their own positions; anyone can broadcast anything. Authority only via Postgres + RLS for slow data | Channels ≈ rooms, but no simulation, no tick, no collision | Free: 200 peak conn, 100 msg/s, 2M msg/mo. Pro $25/mo: 500 peak conn incl. (+$10/1,000), 5M msg incl. (+$2.50/1M), 2,500 msg/s ceiling. **Broadcast bills 1 + 1 per receiver** | Rejected for movement (math below). Fine as the *database* behind Colyseus if we ever leave the space DB |
| **Cloudflare Durable Objects** | Full, one DO per room instance, WebSocket hibernation | We write protocol/state sync; DO id = room instance | Workers Paid $5/mo incl. 400k GB-s; awake DO billed 128 MB wall-clock → one 24/7-awake room ≈ 332k GB-s/mo; 4 always-awake rooms ≈ $17.50/mo total, less if they hibernate when empty | Credible runner-up, esp. if other IVEKOVO parts move to Cloudflare (Cimerstvo already deploys there). More custom netcode than Colyseus |
| **Stay on space polling** | Partial (economy yes, movement no) | One global instance per location, no cap | €0 | Phase 1A stopgap only (hardening below); not the end state — 4 s world refresh will always feel like ghosts, not villagers |

### Why Supabase Realtime fails for movement (the decisive math)

One full room = 25 villagers. Each broadcasts position 5×/s.
Billed messages = senders × (1 + receivers) = 25 × 5 × 25 ≈ **3,125 msg/s** —
already above Pro's 2,500 msg/s ceiling, and ≈ 11M billed messages per
*full-room hour* ($25+ of overage per hour at $2.50/1M, after quota).
Even at 2 Hz it's 1,250 msg/s. Presence is worse (5 `track()` calls/client/30 s
hard limit — it is for join/leave, not positions). Supabase is a database with
notifications, not a game server. (Limits/pricing: supabase.com/docs/guides/realtime/limits, /pricing.)

## 2. Recommended architecture

```
Muse space (IVEKOVO client, unchanged art/App)
  │  1. api.getJoinToken()  → space action verifies peer/owner/guest,
  │     returns short-lived HMAC token {identityKey, playerId, exp}
  │  2. wss://ivekovo.<domain>  joinOrCreate("village", {location, token})
  ▼
Colyseus server (1 small EU instance, Node/TS — same language as the game)
  ├─ VillageRoom × N instances (trg-1, kafana-1, plac-1, breg-1, + overflow)
  ├─ LobbyRoom (counts per location/shard for the map UI)
  └─ Persistence calls back to the space actions / DB for character,
     coins, chat log, daily — economy stays where the economy spec put it
```

Key points:

- **Auth bridge:** the game server never trusts a client-supplied sessionId.
  The space action mints a 60-second HMAC-signed token after verifying
  identity the way it already does; Colyseus `onAuth` verifies signature +
  expiry, then loads appearance/coins from persistence. Appearance is never
  taken from join options (no impersonation, no invalid sprites).
- **One process, four canonical rooms** at launch. `autoDispose=false` for
  `*-1` so the village always exists; overflow shards `autoDispose=true`.
- **Region:** single EU location (Frankfurt/Nuremberg) — players are in
  Croatia/EU; one region keeps everyone in the same village, which is the
  point. No multi-region until there is a real non-EU population.

## 3. Room instancing (Trg / Kafana / Plac / Breg)

- **Cap 30 villagers per instance.** Readability at phone size (960×600,
  big-head sprites) dies before the server does; 30 is already a crowd.
  Social games shard for legibility, not just load.
- **Assignment:** `joinOrCreate("village", {location})` fills `trg-1` first;
  at cap, matchmaking creates `trg-2`. Map UI shows counts per location
  (from LobbyRoom) and, when sharded, "Trg 1 · 28 / Trg 2 · 12" so friends
  can pick the same shard. **Follow/party:** joining with `{shard}` or a
  friend's roomId always lands you with them if there's a seat — never split
  a group silently.
- **Travel = leave + join** with seat reservation: client leaves Kafana,
  joins Plac at the signpost spawn. Server sets spawn from the *door used*,
  not from client coordinates. Reconnection token held 30 s so a phone
  network blip or app-switch returns you to your exact spot/shard.
- **Shared objects are per-instance:** jukebox track, fountain, NPC position.
  That is correct and honest — Trg 2 has its own jukebox. Anything that must
  be village-global (events, announcements) goes through LobbyRoom broadcast,
  designed later, not faked now.
- **NPCs server-simulated:** one wanderer per location (existing design),
  position computed on the server tick from a seeded path; identical for
  everyone, name-tagged as NPC. No client-side NPC that only you see.

## 4. Server authority matrix

| System | Client sends | Server decides |
|---|---|---|
| Tap-to-walk | target point (once per tap) | Path integration on 20 Hz sim tick: speed clamp, walk-rect + obstacle collision (same rects as `draw.ts`), arrival. **This is the big win:** current UX is tap-to-walk, so authoritative movement costs ~1 message per tap, not a stream |
| Keyboard/joystick | direction vector, on change + 5 Hz while held | Same integration; vector normalised server-side (no speed hacks) |
| Position state | — | Server state patched at 10 Hz (binary delta); clients interpolate remote villagers with a ~120 ms buffer; own villager predicted locally, corrected by server |
| Emotes | emote id | Validated against enum, rate-limited (1/1.5 s), broadcast with server timestamp |
| Chat | text ≤120 chars | Rate limit (existing 700 ms), location = server's room (not client's claim), persisted async, broadcast to instance |
| Interact (fountain, jukebox, later stalls/jobs) | kind only | Proximity check (≤90 px of object, same instance), cooldown, server roll, coin delta via persistence with conditional update (economy spec §6 — never read-modify-write absolute balance) |
| Coins / inventory / daily | intention only | Persistence layer only; balances returned **self-only**; other players' coins never leave the server |
| Travel | destination + door | Spawn point, shard assignment, seat reservation |
| Appearance/name | via space character creator | Loaded from DB at join; changes require rejoin or a validated update message |

Anti-cheat is proportionate: speed/teleport impossible by construction
(server integrates), interact farming blocked by proximity + cooldown +
daily caps from the economy spec, chat/emote spam rate-limited,
`maxMessagesPerSecond` per client with disconnect on abuse. No client
anti-cheat software, no obfuscation theatre.

## 5. Tick, bandwidth, capacity (estimates — load-test before quoting)

- Sim 20 Hz, state patch 10 Hz. Social village, no projectiles: 10 Hz +
  interpolation is smooth; 20 Hz patch is a config change if it ever feels
  steppy.
- Per-client downstream with 30 moving villagers: delta ≈ 10–20 B/player/patch
  → roughly 1–3 KB/s. 120 CCU (4 full rooms) ≈ 0.4 MB/s worst case.
- One 1 vCPU / 1–2 GB instance should hold the 4 canonical rooms (120 CCU)
  comfortably and likely several hundred CCU of this workload; the honest
  number comes from a bot load test (Phase 1 step 6), not from this doc.
- Scaling path when needed: bigger instance first (vertical), then Colyseus
  presence/driver (Redis) across processes — room instances already shard
  cleanly because locations are independent. No redesign.

## 6. Hosting cost (checked 2027-01-02, verify before purchase)

| Route | Monthly | Notes |
|---|---|---|
| Colyseus Cloud, 1 EU location | **from $15** | Zero DevOps, managed SSL, unlimited bandwidth, no CCU limits; no free tier; cluster +$100 not needed |
| Fly.io self-host | **~$7–11** | shared-cpu-1x/1 GB ≈ $6.70 always-on + egress $0.02/GB (EU) + possible IPv4 $3.60; `fly deploy`, TLS included |
| Hetzner VPS self-host | **€5.99–16.99 + VAT** | CX23 €5.99 often out of stock (CX22 discontinued Dec 2026); CPX22 €16.99 ex-VAT is the reliably-available equivalent. Cheapest flat rate, but we own updates/backups/TLS (Caddy makes this small) |
| Railway | ~$15–30 | $5 Hobby incl. $5 usage; RAM $10/GB-mo + CPU $20/vCPU-mo makes always-on the priciest of the PaaS options |
| Cloudflare DO | ~$5–17.50 | Depends on awake hours; hibernation when rooms empty keeps it near the $5 floor |
| Supabase Pro (for comparison) | $25 + message overage | And still no movement authority — see §1 math |

Recommendation: **Colyseus Cloud $15/mo** if Matija wants it live with zero
server babysitting (matches his "ja se samo prijavim, ti napravi sve ostalo"
pattern); **Fly.io ~$7–11/mo** if minimising cost matters more. Either way
it's one small server — the village does not need a cluster, Redis, or
multi-region in Phase 1. Domain/subdomain + TLS: included on Cloud/Fly;
a subdomain of an existing domain is enough.

**Decision needed from Matija before build:** (a) approve ~$15/mo Colyseus
Cloud, (b) approve ~$7–11/mo Fly, or (c) stay €0 on hardened polling
(Phase 1A) for now. Account creation/payment is his tap; everything else
is ours.

## 7. Phase 1 plan

### Phase 1A — harden current polling build (shippable now, €0, no decision needed)
1. `move`: clamp by elapsed time × max speed from last stored position;
   reject teleports (except travel spawns); validate inside walk rect.
2. `interact`: require stored location matches + proximity to fountain/jukebox.
3. Remove `coins` from other players' payload (self-only).
4. Keep 4 s refetch + invalidation; add client interpolation between the
   220 ms move updates so remote villagers glide instead of stepping.
   Honest label: real players, polling smoothness.

### Phase 1B — Colyseus village (after hosting decision)
1. **Server skeleton:** Colyseus app, `VillageRoom` + `LobbyRoom`, shared
   location data module (walk rects, obstacles, spawns, NPC paths) imported
   by both client and server — one source of truth, no drift.
2. **Auth bridge:** `getJoinToken` space action (HMAC, 60 s) + `onAuth`;
   character/coins loaded from existing persistence; guest identity carried
   over so existing villagers keep their name/look/kune.
3. **Movement:** tap-to-walk target + joystick vector, 20 Hz server sim,
   10 Hz patch, remote interpolation, own-player prediction + correction.
4. **Social layer port:** chat, emotes, counts, map travel with shard
   picker, jukebox/fountain as room state + authoritative interact.
5. **Client swap behind a flag:** replace `getWorld`/`move`/`heartbeat`
   polling with the Colyseus client; polling code stays as fallback until
   the socket build is verified live, then is deleted (no dual truth).
6. **Verification (real, not claimed):** two browsers + phone seeing each
   other walk/chat/emote in all 4 locations; travel Trg→Kafana→Plac→Breg
   with shard counts; kill-network reconnect ≤30 s restores spot; cheat
   probes (teleport packet, speed vector, remote fountain interact, coin
   spoof) all rejected; bot load test 4 rooms × 30 = 120 CCU with tick-time
   and bandwidth recorded; screenshot at phone width.
7. **Deploy:** one EU instance, health check, restart-on-crash, log
   retention; client points at `wss://` endpoint; rollback = flip flag back
   to polling.

### Explicitly not Phase 1
Combat/PvP, trading between players (economy spec first), houses, global
events, multi-region, voice. Each gets designed against this authority
model later — the room/tick/token foundation is what makes them possible
without a rewrite.

## Sources
- Colyseus pricing/cloud: https://colyseus.io/pricing/ · https://colyseus.io/cloud-managed-hosting/
- Supabase Realtime limits/pricing: https://supabase.com/docs/guides/realtime/limits · https://supabase.com/docs/guides/realtime/pricing
- Fly/Railway/Hetzner 2026 pricing recomputes: https://bex.co/blog/2026/10/14/fly-io-edge-premium-vs-hetzner-single-region
- Cloudflare Durable Objects pricing/hibernation: https://leanopstech.com/blog/cloudflare-durable-objects-pricing/
- Current build audit: `~/workspace/ts-spaces/ivekovo/server/src/actions.ts`, `client/src/App.tsx`
