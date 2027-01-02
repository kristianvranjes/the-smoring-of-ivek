# IVEKOVO — Auth, Profile, Privacy & Server-Authoritative Design

Status: design spec, ready to implement in phases. Grounded in the current
build (`~/workspace/ts-spaces/ivekovo/`, Phase 1: Trg/Kafana/Plac/Breg) and
compatible with `~/workspace/ivekovo-economy-design.md` (Kune/ledger/trading —
that doc owns money; this doc owns identity, profile, privacy, and the
authority rules every other system must obey).

**One-sentence law:** the client sends *intentions* ("walk toward x,y",
"equip hat 3", "send this chat"); the server decides who you are, where you
are, what you own, what others may see of you, and what actually happened.
Anything the client claims about itself is a suggestion, never a fact.

---

## 0. Where we start (audited, 2027-01-02)

Current state in `server/src/actions.ts` + `schema.ts`:

**Identity**
- `identityKey(ctx, sessionId)`: `peer:<museId>` / `owner:<userId>` come from
  verified `ctx.viewer` — good. Everyone else is `guest:<sessionId>`, where
  `sessionId` is generated client-side with `Math.random()` and kept in
  `localStorage` (`ivekovo-session`). It is a **bearer credential with low
  entropy, stored raw in `players.identity_key`** — a DB leak or a guessed /
  copied token is full impersonation, forever, with no revocation or expiry.
  Clearing storage silently mints a fresh villager (unlimited alts).
- Spectator (`viewer.you.role === "view"`) is enforced **only in the client**.
  Server actions never check role; a view-only visitor calling actions
  directly is not stopped by anything in `actions.ts`.
- No logout / "forget this device", no token rotation, no multi-device rule
  (two tabs/devices fight over one row's position).

**Authority holes**
- `move` accepts any `location` + `x,y` in 0..960/0..600: **teleport anywhere,
  any room, through walls**, no speed, collision, portal-adjacency or
  spawn validation. `heartbeat` can also change `location` by itself.
- `saveCharacter` allows unlimited instant renames (impersonation, name
  squatting churn), duplicate names, no reserved/profanity check, and
  appearance as arbitrary hex colours + hat/accessory indexes with **no
  ownership/unlock check** (future cosmetics would be free for anyone who
  edits the request).
- Daily bonus and fountain are read-modify-write races (economy doc §0);
  daily uses UTC date, not Europe/Zagreb.
- No idempotency keys, no optimistic versions, no audit log anywhere.
- No room instancing or capacity: `getWorld` loads **all** active players,
  filters in memory; one crowded Trg is unbounded.

**Privacy / safety holes**
- `playerSchema.coins` is returned for **every** player in `getWorld`
  (economy doc already flags this). Balances are self-only, full stop.
- Chat: no filter (profanity, links, phone/email/address), only a 700 ms
  rate limit, messages kept **forever** in DB (only the query window is
  10 min), stored with raw `identity_key` and a name snapshot.
- No profile, friends, block, mute, report, moderation, DMs, privacy
  settings, age gate, consent, data export, or account deletion.

None of this is fatal for a Phase-1 village among friends. All of it must be
fixed before IVEKOVO is public, tradable, or marketed to strangers.

---

## 1. Identity & auth

### 1.1 Two runtimes, one identity model

IVEKOVO lives in two worlds; design once for both:

| | A. Muse space (now) | B. Public standalone (GitHub/PWA/Electron) |
|---|---|---|
| Verified identity | `ctx.viewer`: owner, peer | Managed auth provider (see §1.4) |
| Guest | Device-bound guest token (§1.3) | Same guest token |
| Passwords | **Never invented by us** | Provider's problem, never ours |

Internal model is provider-agnostic: a `players` row is the villager; an
`identities` table links it to one or more external subjects. The client
never supplies, sees, or chooses its own identity key.

```
identities(player_id, provider, subject_hash, verified_at, created_at,
           UNIQUE(provider, subject_hash))
-- provider: 'muse-owner' | 'muse-peer' | 'guest' | 'supabase' | 'google' | ...
-- subject_hash = SHA-256(provider || ':' || subject)  -- raw subject never stored
```

`players.identity_key` is migrated into `identities` and then dropped; it is
never returned by any action in the meantime.

### 1.2 Trust tiers (capability gates, server-enforced)

| Capability | Guest | Verified (peer/owner/provider) |
|---|---|---|
| Enter village, walk, emote | ✅ | ✅ |
| Public room chat | ✅ (stricter filter + rate) | ✅ |
| Profile page, handle reservation | handle reserved, profile basic | ✅ full |
| Friends | accept + request (cap 50) | ✅ (cap 200) |
| DMs | ❌ (friends can DM *after* guest upgrades) | ✅ friends-only default |
| Earn/spend bound kune, NPC shop | ✅ | ✅ |
| Player trading / market | capped, account-age gated (economy §3/§6.7) | ✅ |
| Home hosting (public/invite) | invite-only, small cap | ✅ |
| Report / block / mute | ✅ (safety is never paywalled) | ✅ |
| Moderator / admin | ❌ | owner-granted role only (§6) |

Tier is derived server-side from `identities`, never sent by the client.
Upgrading a guest (linking a verified identity) keeps the same villager,
handle, inventory and bound kune — see §1.5.

### 1.3 Guest token hardening (P0)

- Generate with `crypto.getRandomValues`, **128-bit minimum**, base64url.
  `Math.random()` tokens are retired; existing ones are rotated on next
  `getMe` (server issues a new token once, old one dies).
- Server stores **only `SHA-256(token)`** (`guest_tokens` table). A DB leak
  yields no usable credentials. Token is never logged, never in a URL,
  never returned after issuance.
- `guest_tokens(token_hash PK, player_id, created_at, last_used_at,
  expires_at, revoked_at)`. Expiry: 180 days sliding; revocation on
  "forget this device", account deletion, or ban.
- Client keeps it in `localStorage` (only option in the space) — document
  honestly: shared device = shared villager until "forget this device"
  (§5.4) is used. No fingerprinting to "fix" this; that trades a small
  problem for a privacy problem.
- Optional recovery code: shown once at creation ("zapiši kod sela"),
  stored hashed, single-use, lets a guest move to a new device. No code =
  no recovery, and the UI says so plainly before they invest in the villager.

### 1.4 Public standalone auth (when IVEKOVO leaves Muse)

- Use a managed provider; **do not hand-roll passwords**. Recommendation:
  Supabase Auth (Matija already runs Supabase for Cimerstvo; Postgres + RLS
  familiarity transfers), with email magic-link + Google/Discord OAuth +
  passkeys when available. Auth0/Clerk are acceptable substitutes — the
  `identities` abstraction makes this a config choice, not a rewrite.
- Game server validates the provider JWT (JWKS, `iss`/`aud`/`exp`) on every
  action/connection; `sub` becomes the identity subject. Email is **never**
  a primary key, never displayed, never required to be the handle.
- Email verification required before trading/DMs; MFA (TOTP/passkey)
  offered, required for moderator/admin accounts.
- Session: short-lived access token + rotating refresh token with reuse
  detection; "sign out everywhere" revokes refresh families; device list
  with per-device revoke.
- Bot/abuse at the door: Turnstile (or provider equivalent) on signup and
  guest creation, per-IP + per-account rate limits, disposable-email block
  for trading tier only (not for playing).

### 1.5 Account linking & merging

- Guest → verified: while authenticated as the guest (token present), link
  the verified subject to the same `player_id`. One villager, no data move.
- Verified identity already has a villager + guest also has one: **never
  auto-merge economies.** Player picks which villager survives; the other is
  archived (read-only, deletable), its tradable assets do *not* transfer.
  This kills the "farm guests, merge into main" exploit by construction.
- One verified subject = one villager, enforced by the unique index.

### 1.6 Concurrent sessions

One active presence lease per villager. A second device/tab taking control
increments `presence_epoch`; the older session gets `SESSION_TAKEN_OVER`
and drops to spectator of itself. Prevents position fighting and
double-claim races. Move/chat actions carry the epoch; stale epoch = reject.

### 1.7 Spectators

Server-side guard on **every** mutating action: resolve actor, assert
`canAct` (not view-only, not banned, not deleted). Confirm what `ctx.viewer`
exposes for role in the space SDK; if role is not server-visible, that is a
platform gap to raise — client-side hiding is not enforcement.

---

## 2. Profile

### 2.1 Three DTOs, allowlisted — never serialize a row

```
PublicPlayer   public_id, handle, display_name, title, appearance (equipped),
               shown_pet, selected_badges[≤3], joined (month+year), status_text
FriendPlayer   PublicPlayer + online, location (coarse: room name), home_open
SelfPlayer     FriendPlayer + wallet, inventory, settings, trust_tier,
               friends, blocks, mutes, exact last_seen, account state
```

- `public_id`: opaque ULID/UUID, backfilled for existing players. Numeric
  `players.id` is internal only (enumerable ids invite scraping/IDOR probes).
- In a shared room, name + appearance + position are inherently public —
  privacy settings govern everything *beyond* that (§3). The UI must not
  promise invisibility it cannot deliver.

### 2.2 Names: handle + display name

- **Handle** `@ivek_mali`: 3–20 chars `[a-z0-9_]`, unique on a normalized
  form (NFKC, casefold, diacritic-folded: čć→c, ž→z, š→s, đ→d) so
  `@Čačak`/`@cacak` cannot impersonate each other. Changeable every 30 days;
  old handle reserved 90 days (anti-impersonation), history visible to mods
  only.
- **Display name**: 2–16 graphemes, duplicates allowed (handle is the
  identity), changeable every 7 days. Both pass the name filter (§5.2):
  profanity HR/EN, reserved words (`admin, moderator, sustav, system, ivek,
  gazda, konobar, slavica, …` + all NPC names), no URLs, no zero-width /
  homoglyph tricks (strip format chars, reject mixed-script confusables).
- Existing Phase-1 names become display names; handle is claimed on next
  login (suggested from display name, player confirms).

### 2.3 Profile content

Bio ≤160 chars, status text ≤40, both filtered like chat, rendered as
**text, never HTML**. No custom image URLs, no external links in bio
(initially) — avatar is the villager's own sprite + catalog background.
Title/badges/pet shown must be owned (server-checked against achievements/
inventory at save time and at read time; unowned → silently omitted).
Profile edits are rate-limited and versioned (`profile_version`) so two
devices cannot clobber each other.

---

## 3. Privacy

### 3.1 Settings (defaults are the product)

| Setting | Default | Options |
|---|---|---|
| Profile visibility | public basic | public / friends / nobody* |
| Discoverable by handle search | exact-match only | exact / off |
| Online status | friends | everyone / friends / nobody |
| Current location | friends (room name only) | friends / nobody |
| Friend requests | everyone | everyone / friends-of-friends / nobody |
| DMs | friends | friends / nobody |
| Trade requests | nearby players | everyone / friends / nobody |
| Home entry | invite | public / friends / invite / closed |
| Shown in room player list | yes | (no off — you are visibly there) |

\* "Nobody" still shows name+sprite in-room; it hides the profile page,
search, status and location. Say exactly that in the UI.

Settings stored as validated enums (`profile_settings` row or JSON column
checked against a zod schema — never free-form client JSON persisted raw).
Every read path (`getProfile`, `getWorld`, search, friend list, home entry)
applies the *viewer's* relationship (self / friend / blocked / stranger)
server-side. Blocked viewers get the same `PROFILE_NOT_FOUND` as a
nonexistent handle — no enumeration oracle.

### 3.2 Data minimization & retention

- No real name, no precise location, no contacts, no device fingerprint.
  Age: self-declared **band only** (§5.1), no date of birth stored.
- Public chat: delete after **30 days** (query window stays 10 min);
  reported-message snapshots kept 180 days for moderation, then deleted.
  DMs: kept while account lives, deletable by either party (tombstone).
- Presence (`last_seen`, position) is overwritten, not historized. No
  movement trails. Security/audit logs: 90 days, IPs hashed if the platform
  exposes them at all.
- Analytics: aggregate counts only (DAU, room occupancy), no per-player
  behavioural tracking, no third-party trackers in the client.
- Ledger/economy records survive account deletion only in anonymized form
  (`player:<deleted-id>`), because other players' balances depend on them.

### 3.3 Player rights (GDPR-shaped, HR/EU)

- **Export**: one action returns JSON of profile, settings, friends,
  inventory, ledger entries, chat sent, achievements. Rate-limited, self-only.
- **Delete**: self-service, password/token-confirmed, 30-day grace with
  cancel-by-login, then purge/anonymize per §3.2. Guest deletion = token
  revoked + villager purged on the same schedule. Handle freed after grace
  + 90-day reservation.
- **Consent**: terms + privacy notice versioned; acceptance recorded
  (`consent_records(player_id, doc, version, accepted_at)`); material changes
  re-prompt. Plain-language HR + EN, no dark patterns.
- Standalone launch needs a named data controller + contact in the privacy
  notice; inside Muse, platform terms apply and we still honour export/delete.

### 3.4 Client-side privacy

- `localStorage` holds only: guest token, language, sound/UI prefs.
  No chat history, no friend list, no wallet cache beyond the session.
- "Forget this device" (§5.4) wipes token + prefs and revokes server-side.
- All user text rendered as text (React default — keep it that way; no
  `dangerouslySetInnerHTML` anywhere near names/bio/chat).

---

## 4. Server-authoritative rules (all systems)

### 4.1 Authority matrix

| System | Client sends | Server decides / validates |
|---|---|---|
| Identity | credential (token/JWT) | who you are, tier, ban state |
| Movement | target / direction + seq | speed cap, collision, room bounds, portal adjacency, instance, spawn point, final position |
| Travel | destination room | adjacency graph, capacity, instance assignment |
| Presence | heartbeat | online derivation, privacy-filtered visibility |
| Chat/DM | text + channel intent | actual channel from server location/instance, filter, rate, block/mute application, recipients |
| Emote/action | emote id | unlock ownership, cooldown |
| Appearance | catalog ids / palette ids | ownership of cosmetics, palette validity |
| Profile/settings | proposed values | name rules, uniqueness, filter, enum validity |
| Friends/block/mute | target public_id | state machine, caps, block supremacy |
| Currency/items/trade | intention + idemKey | everything (economy doc) |
| Minigames | inputs, timestamped | simulation/scoring, reward, one-time claim |
| Home/pets | placement intent | ownership, grid bounds/overlap, visitor permission per action |
| Achievements/titles | — (nothing) | server event bus grants; client never claims |
| Events/daily | claim intention | eligibility, server date (Europe/Zagreb), once-only |

### 4.2 Movement & rooms (fixing the teleport)

- `moveIntent {seq, targetX, targetY}` (click-to-move fits the current
  client) or direction vector; server integrates at max speed
  (e.g. 260 px/s + small latency allowance), samples the segment against
  server-side walkable areas per room (shared map data, server copy is
  truth), and stores the authoritative position. Response returns the
  authoritative position; client reconciles (snap if divergence > threshold).
  Local prediction stays for feel; remote players interpolate.
- `seq` monotonic per presence epoch; stale/duplicate seq ignored.
- Travel only through the portal graph (Trg↔Kafana/Plac/Breg, later
  Jezero/Groblje/Šuma/Pizzeria, homes, minigame lobbies); spawn points are
  server-assigned per entry portal. `heartbeat` can no longer change
  location — it only refreshes presence.
- **Instancing**: `(location, instance_no)`, capacity ~40/room instance
  (tune by feel), assignment = friends' instance first, else least-full,
  else new instance. `getWorld` returns only your instance; room counts
  elsewhere are aggregates without names. Homes and minigames are private
  instances with their own permission checks. This also bounds `getWorld`
  cost — no more load-all-active-players.
- Position writes throttled server-side (min interval, ignore no-op moves);
  `invalidateQueries` storms from movement are capped by design, not hope.

### 4.3 Every mutating action, same pipeline

1. Resolve actor from credential (never from args). Assert canAct, tier,
   ban/mute state, presence epoch.
2. Strict zod validation (`.strict()`, enums, bounded ints/strings).
   Unknown fields = reject, not ignore.
3. Rate limit (token bucket per player per action class; §5.3).
4. Idempotency for anything with side effects beyond position/chat:
   client UUID `idemKey`, stored receipt, replay returns original result
   (economy doc §6.3 pattern, generalized to `action_receipts`).
5. Conditional/versioned writes + `db.batch` atomicity with the assertion
   guard (economy doc §6.2) — no read-modify-write of shared state, ever.
6. Response = authoritative post-state slice (DTO per §2.1), so the client
   reconciles instead of guessing.
7. Audit-log security-relevant mutations (identity link, rename, privacy
   change, block/report, mod action, deletion) — who/what/when, no chat
   bodies, no tokens.

Error codes are stable strings, localized client-side (HR/EN):
`NOT_AUTHENTICATED, SESSION_TAKEN_OVER, ACCOUNT_SUSPENDED, RATE_LIMITED,
PROFILE_NOT_FOUND, HANDLE_TAKEN, NAME_NOT_ALLOWED, STALE_STATE,
MOVE_REJECTED, ROOM_FULL, BLOCKED, DM_NOT_ALLOWED, IDEMPOTENCY_MISMATCH`.

### 4.4 Minigames, homes, pets (authority notes)

- Minigame session is a server state machine: `lobby → running → scored →
  rewarded`, secret server seed, inputs accepted only in-window with
  plausible timing; score computed server-side (or bounds-checked where
  full simulation is impractical — bounds must be tight enough that the
  reward cap, not trust, limits damage). Reward claim is idempotent and
  ledger-backed; replayed inputs score nothing twice.
- Home placement: server grid, ownership of every furniture instance,
  overlap/bounds checks, visitor permissions re-checked on *every* action
  inside (entry check alone is not enough — permissions can change while
  inside; kick-on-revoke).
- Pets: ownership, equipped-pet uniqueness, naming filter; pet shown on
  profile must be owned.

---

## 5. Safety & abuse

### 5.1 Age floor — decision needed, recommendation: 16+

IVEKOVO has a kafana, rakija, free chat, DMs and trading. That is not a
children's world, whatever Club Penguin inspired. Recommend **16+**
(self-declared band at creation: "imam 16+ godina"), which also matches
Croatia's digital-consent age and avoids parental-consent machinery.
If Matija ever wants younger players, that is a separate design: no free
chat (phrase menu), no DMs, no trading, stricter moderation — do not just
lower the number.

### 5.2 Chat & name filtering

- Server-side filter, HR + EN: profanity (with leet/diacritic/spacing
  normalization), slurs (hard block), personal-info patterns (phone, email,
  address-like, social handles → block with a friendly warning), URLs
  (blocked for guests, warning + no auto-link for verified).
- Actions: clean → deliver; borderline → deliver masked (`****`) or hold
  with "poruka nije poslana" depending on category; hard block → reject +
  strike counter. Repeated strikes escalate mute automatically (§6).
- Filter runs on chat, DMs, names, bio, status, pet names, home name,
  market listing text — one shared module, one test corpus.

### 5.3 Rate limits (starting points, tune live)

Chat 1/700 ms burst 5, then 10/min sustained · DM 20/min · emote 1/s ·
friend requests 20/day · reports 10/day · profile edits 10/day ·
search 30/min · guest creation per IP (standalone) 5/day ·
economy per economy doc §6.6. Limits are per-player server-side;
client throttling is UX, not security.

### 5.4 Block / mute / report

- **Block** is supreme and silent: blocked player cannot DM, friend-request,
  trade, enter your home, or see your profile/status/location; their chat
  is hidden from you and yours from them; matchmaking/lobbies avoid pairing.
  Avatar: hidden from each other in public rooms (no PvP, so no tactical
  cost; counts may differ by one — acceptable). Block removes friendship
  and cancels pending requests/trades between the pair.
- **Mute**: chat-only, synced server-side (follows the account, not the
  device), list private.
- **Report**: categories (harassment, hate, sexual, scam/trade fraud,
  impersonation, other), optional note, server attaches context snapshot
  (recent messages between parties / in room, trade id if relevant).
  Reporter identity never disclosed to the reported player. Rate-limited,
  false-report abuse is itself actionable.

### 5.5 Anti-abuse economics

Unlimited guest alts are assumed (economy doc §2 bound kune is the main
defence). Additionally: new-account caps on trade volume, friend requests
and chat rate that relax with account age + verified tier; ban evasion
handled proportionately (verified-identity bans stick; guest bans are
speed bumps and we don't pretend otherwise; no fingerprinting arms race).

---

## 6. Moderation

- Roles: `player`, `moderator` (scoped: mute/suspend ≤7d, rename-force,
  chat purge), `admin` (owner: bans, role grants, economy freeze).
  Role stored server-side, granted by admin action only, never a client flag.
- Actions: warn → mute (1h/24h/7d) → suspend → ban; every action logged
  with reason + evidence link (report id), visible to the sanctioned player
  (reason + duration + appeal path), appeal reviewed by a different mod
  where possible.
- Mod tooling is separate actions with their own authz checks; mod accounts
  require verified identity + MFA (standalone) / owner-peer (in Muse).
- Transparency: periodic aggregate counts (reports, actions) if the village
  grows; never publish names.

---

## 7. Schema (additive migration; coordinate numbering with economy 0003)

```sql
-- players: add columns (existing name -> display_name semantics)
ALTER TABLE players ADD COLUMN public_id TEXT;              -- ULID, unique idx
ALTER TABLE players ADD COLUMN handle TEXT;
ALTER TABLE players ADD COLUMN handle_norm TEXT;            -- unique idx
ALTER TABLE players ADD COLUMN bio TEXT NOT NULL DEFAULT '';
ALTER TABLE players ADD COLUMN status_text TEXT NOT NULL DEFAULT '';
ALTER TABLE players ADD COLUMN title_id TEXT;
ALTER TABLE players ADD COLUMN account_state TEXT NOT NULL DEFAULT 'active';
  -- active|suspended|banned|deleting|deleted
ALTER TABLE players ADD COLUMN presence_epoch INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN instance_no INTEGER NOT NULL DEFAULT 1;
ALTER TABLE players ADD COLUMN move_seq INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN profile_version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN handle_changed_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN name_changed_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN age_band TEXT;               -- '16+' attestation
ALTER TABLE players ADD COLUMN deleted_at INTEGER;
CREATE UNIQUE INDEX players_public_id ON players(public_id);
CREATE UNIQUE INDEX players_handle_norm ON players(handle_norm);

CREATE TABLE identities (
  player_id INTEGER NOT NULL, provider TEXT NOT NULL,
  subject_hash TEXT NOT NULL, verified_at INTEGER, created_at INTEGER NOT NULL,
  PRIMARY KEY (provider, subject_hash));
CREATE INDEX identities_player ON identities(player_id);

CREATE TABLE guest_tokens (
  token_hash TEXT PRIMARY KEY, player_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL, last_used_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL, revoked_at INTEGER);

CREATE TABLE profile_settings (
  player_id INTEGER PRIMARY KEY,
  profile_visibility TEXT NOT NULL DEFAULT 'public',   -- public|friends|nobody
  discoverable TEXT NOT NULL DEFAULT 'exact',          -- exact|off
  online_visibility TEXT NOT NULL DEFAULT 'friends',   -- everyone|friends|nobody
  location_visibility TEXT NOT NULL DEFAULT 'friends', -- friends|nobody
  friend_requests TEXT NOT NULL DEFAULT 'everyone',
  dms TEXT NOT NULL DEFAULT 'friends',                 -- friends|nobody
  trade_requests TEXT NOT NULL DEFAULT 'nearby',       -- everyone|friends|nobody
  home_entry TEXT NOT NULL DEFAULT 'invite');          -- public|friends|invite|closed

CREATE TABLE friendships (
  a_id INTEGER NOT NULL, b_id INTEGER NOT NULL,  -- canonical a_id < b_id
  status TEXT NOT NULL,                          -- pending|accepted
  requested_by INTEGER NOT NULL, created_at INTEGER NOT NULL,
  PRIMARY KEY (a_id, b_id));

CREATE TABLE blocks (
  blocker_id INTEGER NOT NULL, blocked_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL, PRIMARY KEY (blocker_id, blocked_id));
CREATE TABLE mutes (
  muter_id INTEGER NOT NULL, muted_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL, PRIMARY KEY (muter_id, muted_id));

CREATE TABLE reports (
  id TEXT PRIMARY KEY, reporter_id INTEGER NOT NULL, target_id INTEGER NOT NULL,
  category TEXT NOT NULL, note TEXT NOT NULL DEFAULT '',
  context_json TEXT NOT NULL DEFAULT '{}',       -- server snapshot, §5.4
  status TEXT NOT NULL DEFAULT 'open',           -- open|actioned|dismissed
  created_at INTEGER NOT NULL, resolved_at INTEGER, resolved_by INTEGER);

CREATE TABLE moderation_actions (
  id TEXT PRIMARY KEY, target_id INTEGER NOT NULL, actor_id INTEGER NOT NULL,
  kind TEXT NOT NULL,                            -- warn|mute|suspend|ban|rename|unban
  reason TEXT NOT NULL, report_id TEXT,
  starts_at INTEGER NOT NULL, ends_at INTEGER, created_at INTEGER NOT NULL);

CREATE TABLE consent_records (
  player_id INTEGER NOT NULL, doc TEXT NOT NULL, version TEXT NOT NULL,
  accepted_at INTEGER NOT NULL, PRIMARY KEY (player_id, doc, version));

CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, player_id INTEGER, actor_id INTEGER,
  event TEXT NOT NULL, detail_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL);

CREATE TABLE action_receipts (                   -- generalized idempotency
  player_id INTEGER NOT NULL, idem_key TEXT NOT NULL, action TEXT NOT NULL,
  payload_hash TEXT NOT NULL, result_json TEXT, created_at INTEGER NOT NULL,
  PRIMARY KEY (player_id, idem_key));

-- messages: add channel/instance/filter/deletion; drop raw identity_key use
ALTER TABLE messages ADD COLUMN player_id INTEGER;
ALTER TABLE messages ADD COLUMN instance_no INTEGER NOT NULL DEFAULT 1;
ALTER TABLE messages ADD COLUMN channel TEXT NOT NULL DEFAULT 'room';
  -- room|dm|home|party ; dm uses dm_pair canonical key column
ALTER TABLE messages ADD COLUMN dm_pair TEXT;
ALTER TABLE messages ADD COLUMN client_msg_id TEXT;   -- dedupe on retry
ALTER TABLE messages ADD COLUMN deleted_at INTEGER;
```

Retention jobs (lazy sweep on read/write paths, no cron dependency — same
pattern as economy listing expiry): chat >30d, report context >180d,
receipts >7d, audit >90d, expired guest tokens, deleting accounts past grace.

---

## 8. Action API (all resolve actor server-side; `sessionId` arg is retired)

The current `sessionId` argument on every action is replaced by credential
resolution: in Muse, `ctx.viewer` for verified + guest token header/arg
(hash-looked-up) for guests; standalone, JWT. Args never contain "who I am".

```
Read:   getMe (SelfPlayer), getProfile(handle|publicId) -> Public/Friend DTO,
        searchPlayers(exactHandle), getFriends, getSettings,
        getWorld(location) [own instance only, privacy-filtered],
        getDmThread(publicId), exportMyData
Write:  claimHandle, updateProfile, updateSettings, saveAppearance,
        moveIntent, travel, heartbeat, emote, chatSend, dmSend,
        friendRequest / friendRespond / friendRemove,
        block / unblock, mute / unmute, reportPlayer,
        rotateGuestToken, forgetDevice, linkIdentity, deleteAccount,
        interact / economy / minigame / home actions (their own docs,
        same pipeline §4.3)
Mod:    modQueue, modAction, modRename   (role-checked, audited)
```

`getWorld` changes: remove `coins` (economy doc), return `public_id` +
handle instead of numeric id, exclude blocked/muted chat, exclude blocked
avatars, counts as aggregates, messages only from own instance/channel.

---

## 9. Test matrix (must pass before public/trading launch)

1. **Impersonation**: guessed/old/rotated guest token → rejected; DB dump
   contains no usable credential (hashes only); token never in logs/responses.
2. **Spectator**: view-only viewer calling every mutating action → all rejected.
3. **Teleport**: move to other room / through wall / 10× speed / stale seq →
   rejected or clamped, authoritative position returned; heartbeat cannot
   change location; travel only via portal graph.
4. **Privacy leak scan**: snapshot every action response as stranger/friend/
   blocked; assert no coins, email, identity subject, exact last_seen,
   settings, block list, or numeric id ever appears for another player.
5. **Block supremacy**: blocked pair — no chat either way, no DM/request/
   trade/home entry/profile; block during pending trade/friendship cancels both.
6. **Names**: duplicate handle, diacritic-fold collision, reserved/NPC name,
   homoglyph/zero-width, profanity variants → rejected; rename cooldowns and
   old-handle reservation enforced.
7. **Chat safety**: PII/link/profanity corpus HR+EN filtered as specced;
   rate limits hold under burst; reported snapshot contains context,
   reporter not exposed; 30-day retention sweep actually deletes.
8. **Races**: concurrent friend accept+block, handle claim ×2, profile edit
   from two devices (version conflict), session takeover mid-move,
   idempotent replay of every mutating action → single effect.
9. **Appearance**: unowned hat/cosmetic, off-palette colour, unknown catalog
   id → rejected; owned equip works and shows in PublicPlayer.
10. **Lifecycle**: guest→verified link keeps villager; merge-conflict path
    never transfers tradable assets; export contains own data only;
    delete → grace → purge, handle reservation, anonymized ledger intact.
11. **Capacity/instance**: fill instance → next player lands in new instance,
    friends co-located, `getWorld` cost bounded, counts correct.
12. **Minigame/home**: replayed inputs/claim → no double reward; visitor
    permission revoked mid-visit → next action rejected; placement overlap/
    unowned furniture rejected.

---

## 10. Rollout phases

- **P0 — stop the bleeding** (with economy P1): crypto guest token + hashed
  storage + rotation, spectator server guard, remove `coins` from
  `getWorld`, movement validation (speed/bounds/portal), heartbeat location
  lock, name filter + reserved list, chat filter + retention sweep,
  Europe/Zagreb daily date. No new features; same village, trustworthy floor.
- **P1 — profile & privacy**: public_id + handles, profile page + settings,
  friends/block/mute/report, DTO split, search, export/delete, consent +
  age band. This is the "real social world" gate.
- **P2 — scale & depth**: room instancing, DMs, home permissions, minigame
  authority, moderation tooling + roles.
- **P3 — public standalone**: provider auth + linking, Turnstile, MFA for
  mods, privacy notice/controller, pen-test pass on §9 matrix.

---

## 11. Open decisions for Matija

1. Age floor 16+ (recommended, §5.1) — or younger with the separate
   safe-mode design that implies?
2. Guest public chat: allowed with stricter filter (design assumes yes), or
   verified-only chat and guests use phrase-menu/emotes?
3. Blocked players invisible in-room (design) vs visible avatar, hidden chat?
4. Handle required at creation, or display-name-only until first profile visit?
5. Standalone auth provider: Supabase (recommended) vs Clerk/Auth0 — only
   matters at P3, identities table keeps it reversible.
6. DM retention: keep-until-deleted (design) vs auto-delete after 90 days?
