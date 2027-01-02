# IVEKOVO — Chat / Friends / Moderation / Safety Design

**Status:** Design spec, ready to implement in phases. Written against the current build
(`~/workspace/ts-spaces/ivekovo`): React client, server actions in `server/src/actions.ts`,
Drizzle/SQLite schema in `server/src/schema.ts`, EN/HR strings, 4 locations
(trg/kafana/plac/breg, expanding to 8), identity via `identityKey`
(`peer:<museId>` / `owner:<userId>` / `guest:<sessionId>`), sync via
`ctx.invalidateQueries()` + refetch (no websockets).

**Current state (the gaps this spec closes):**
- Chat is location-only: 120 chars, 700 ms throttle, last 40 messages / 10 min shown —
  but rows are **never deleted** from `messages`.
- No filter of any kind: links, phone numbers, slurs, spam all pass.
- Names are 2–16 chars, unfiltered, not unique — anyone can be "Željko" or "Matija".
- No friends, no DMs, no mute/block/report, no moderator tools at all.
- `playerSchema` exposes every nearby player's `coins` to everyone (minor, fix in P0).

**Identity of the system:** IVEKOVO is a village, not a Discord server. Social tools are
named and framed in-world (Prijatelji = "Susjedi"? No — keep plain labels per Matija's
standing rule: normal labels, themed skin). Moderation is "Redar" (village warden) in
flavour text, but buttons say what they do: Mute / Block / Report / Utišaj / Blokiraj /
Prijavi. Balkan swearing is part of the game's humour — the filter targets abuse, not
village language (see §5.2). Every safety control must be reachable in ≤2 taps from the
offending message or character, on a phone, with no horizontal scrolling.

---

## 1. Principles (non-negotiable)

1. **Server decides, client displays.** Every rule below (filter, rate limit, block,
   mute, friend-only DM) is enforced in server actions. The client may pre-check for
   UX, but a modified client gains nothing.
2. **Never expose `identityKey`.** Clients only ever see numeric `playerId` + display
   name + friend code. Blocks/friends/reports reference player ids server-side.
3. **Safety controls are instant and unilateral.** Mute/block work immediately, need no
   approval, and the other person is never notified.
4. **No public shaming.** Sanctions are private. No wall of banned names, no chat
   announcement when someone is muted. (Village gossip is NPC flavour, not a feature.)
5. **Collect less.** No age, no email, no real location, no image uploads, no clickable
   links. If we don't store it, it can't leak and can't be used to target anyone.
6. **Assume mixed ages in public spaces.** Public/location chat is the strictest tier;
   friend DMs are the loosest. Nothing in the design requires knowing anyone's age.
7. **Honest states.** If a message is filtered, say so to the sender. If you're muted,
   say until when and why. No shadow-banning, no silent message eating (except the
   blocked-sender case, §4.3, which is standard and necessary).

---

## 2. Identity tiers & trust

| Tier | Who | Chat | DM | Friend requests | Notes |
|---|---|---|---|---|---|
| **Guest** | `guest:<sessionId>` | Location only, 1 msg / 3 s | ✗ | Send max 5/day, receive ✓ | Identity lives in localStorage; clearing browser data = new villager. Warn once, plainly, on first friend action: "Gost si — prijatelji se čuvaju samo na ovom uređaju." |
| **Villager** | `peer:` / `owner:` | Location, 1 msg / 1.5 s (burst 3) | Friends only | 20/day | Durable identity across devices. |
| **New villager** | Any identity < 10 min old OR < 5 messages sent | Location, 1 msg / 5 s, links/numbers blocked harder (§5) | ✗ until friend accepted | 5/day | Anti-spam-bot ramp; lifts automatically, shown as nothing (no badge, no stigma). |
| **Redar (moderator)** | `players.role = 'mod'` | + system announcements | + DM anyone for moderation (marked) | — | Granted by owner only, in DB. Phase 2. |
| **Owner** | Matija (`owner:`) | All | All | — | Only role that can grant Redar, ban permanently, see report queue in full. |

- **Friend code:** every player gets a permanent code `IVK-XXXX` (4 chars, unambiguous
  alphabet, no 0/O/1/I) shown on their own profile. This is how you add someone who
  isn't standing next to you, and it disambiguates duplicate names: profile shows
  `Ivek · IVK-7K2P`. Codes are for adding, never for login — the UI says so wherever a
  code is shown ("Kod je samo za dodavanje prijatelja. Nikad ga ne trebaš nikome slati
  da bi se prijavio." — anti-scam line, §6.4).
- **Names:** duplicates allowed (village full of Iveks is fine and funny), but:
  reserved names blocked (NPCs: Željko, Baba Ruža, Stari, Sumnjivi, Čuvar, Šime, Joža,
  Pero, Dario + "Matija", "Ivek Jr", "Admin", "Redar", "IVEKOVO", "Muse" and obvious
  variants with spacing/diacritic tricks — compare on a normalised form: lowercase,
  strip diacritics, collapse repeats); name filter same wordlist as chat Tier 2 (§5.2);
  rename cooldown 7 days (first rename free) so report-dodging by rename doesn't work —
  and reports attach to player id, never to name, so it wouldn't help anyway.
- **Presence:** online = `lastSeen` within 25 s (existing rule). Friends see location
  ("u Kafani") + online dot. **Invisible mode** toggle: friends see you offline, you
  still appear in location counts and in-world (it's privacy from the friend list, not
  a ghost mode — say exactly that in settings so nobody feels tricked).

---

## 3. Chat design

### 3.1 Channels

| Channel | Who sees it | Persistence | Filter tier |
|---|---|---|---|
| **Ovdje (location)** — existing | Everyone in the same location | Shown 10 min / 40 msgs; rows purged after 24 h (§7) | Strict |
| **Šapat (DM)** | Two friends only | Kept 30 days, unread badge | Loose (friend setting) |
| **Družina (party)** — Phase 3, for minigame lobbies | Party members (2–8) | Session only, purged at party end + 1 h | Medium |
| **Selo (system)** | Everyone / location | Not stored as chat; toasts + log line | n/a — server-generated only, gold + shield icon, unforgeable style |

No global/world chat. Ever. A village of 8 locations doesn't need a shout channel, and
global chat is where spam and drama concentrate. If two friends are in different
locations, that's what Šapat + "Dođi ovamo" invites are for.

### 3.2 Location chat (upgrade of existing)
- Keep: speech bubbles over heads (7 s), chat log sheet, 120-char limit.
- Add: tap a message in the log **or** tap a character → profile card (§4.1) with
  Mute / Block / Report. This is the single most important safety UX in the spec.
- Add: `@name` mention highlight (only if that player is in the same location; no
  push, just gold highlight + soft blip if sound on). Mentions of blocked/muted
  players don't highlight.
- Add: quick phrases row (one tap, no typing): "Živjeli!", "Ajde!", "Baba!", "Hvala!",
  "Oprosti", "Dođi ovamo", "GG / Svaka čast", "😂" — EN equivalents. These double as
  the **only** chat available while chat-muted-by-filter-escalation (§5.3) and the
  default for brand-new guests' first 2 minutes if abuse appears (feature-flagged,
  off at launch).
- System lines in log (toggleable, default on): "X je stigao u Kafanu", jukebox
  changes, candle lit at Groblje. Never "X je utišan/kažnjen".
- Timestamps in log (HH:MM), grouped; bubbles stay clean.

### 3.3 Šapat (DM)
- **Friends only, both directions.** No stranger DMs, no "message requests" folder
  (that's just a spam inbox with extra steps). If you're not friends, the Whisper
  button doesn't exist on their profile card.
- Unfriending or blocking instantly closes the DM thread for both sides (history
  becomes read-only for 7 days for report evidence, then purged; neither side can send).
- Unread badge on the Prijatelji button + per-thread dot. No read receipts (village,
  not surveillance), no "typing…" in v1 (polling architecture makes it laggy anyway).
- Same 120-char limit, 1 msg / 1 s, images/links impossible by design.

### 3.4 Rate limits & anti-spam (server-side, all channels)
- Per-identity token bucket per §2 tiers; exceeding = friendly error with countdown
  ("Polako, selo ne bježi. Pričekaj 3 s."), never a silent drop.
- Duplicate detection: same normalised text 3× in 60 s → 60 s chat cooldown + toast.
  Caps-lock ratio > 80% on > 20 chars → auto-lowercased (not blocked; village shouting
  is allowed, just quieter).
- Emote spam: existing emotes get 1 / 1.5 s server throttle (currently unthrottled —
  an emote-spam vector today). Muted players' emotes are hidden from the muter too.
- Movement/presence spam is out of scope here except: `move`/`heartbeat` already
  invalidate queries for everyone — add server-side min-interval (e.g. ignore `move`
  updates < 150 ms apart) so one client can't DoS the village's refetches.

---

## 4. Friends design

### 4.1 Profile card (the social hub)
Tap any character (or their name in chat log / friend list) → bottom sheet:
mini character preview (existing draw code), name + friend code, location or
"offline · viđen prije 2 h" (friends only; strangers see only current location),
villager since (month/year), and contextual buttons:
- **Mahni (Wave)** — triggers wave emote toward them + they get a toast if nearby.
- **Dodaj prijatelja** / **Prihvati** / **Prijatelji ste ✓** / **Ukloni**
- **Šapat** (friends only)
- **Pozovi ovamo** (friends only, §4.4)
- **Utišaj / Blokiraj / Prijavi** — always present, never buried in a submenu.
Own profile card: friend code + copy, invisible toggle, profanity setting (§5.2),
"Obriši moj lik i podatke" (§7).

### 4.2 Friend lifecycle
- Request → pending (expires 14 days) → accept / decline (decline is silent; requester
  just sees the request gone after expiry or immediately shows "Dodaj" again after
  7 days — no rejection notification, no drama).
- Caps: 100 friends, 20 pending sent, 50 pending received (beyond that, new requests
  get "Ovaj seljak ima punu listu zahtjeva" — protects popular players from floods).
- Request spam guard: 20/day (villager) / 5/day (guest/new); 5 declined-or-expired
  requests to the same person → 30-day cooldown on re-requesting them.
- No friend-of-friend discovery, no "people you may know", no searchable directory.
  You add people you met in the village or whose code they gave you. This is a
  deliberate anti-harassment choice: nobody can enumerate the player base.
- Add-by-code: enter `IVK-XXXX` → shows that player's card → send request. Wrong-code
  attempts rate-limited (10/hour) so codes can't be brute-forced into a directory.

### 4.3 Mute & Block (distinct, both one-tap)
| | **Utišaj (Mute)** | **Blokiraj (Block)** |
|---|---|---|
| Their chat/DM/emotes | Hidden from you | Hidden from you |
| Their character | Visible normally | Semi-transparent ghost to you; name tag hidden |
| Friend status | Unchanged | Removed both ways; requests/DM/invites impossible |
| They see you | Normally | As offline in friend contexts; in-world you're a ghost to them too (mutual fade — avoids "why is that person following me" confusion in both directions) |
| Duration | Until unmuted (list in settings) | Until unblocked (list in settings, confirm dialog to unblock) |
| Notified? | No | No |

Caps: 200 blocks, 200 mutes. Blocked/muted lists live in Settings → Sigurnost, with
unmute/unblock. Blocking from a report flow is offered as a checkbox ("Blokiraj i
ovog igrača", default on) so reporting always immediately protects the reporter.

### 4.4 Presence, join & invites
- Friend list sorted: online first (by location), then offline by last seen.
  Each online friend: location name + **"Idi tamo"** (travel to their location,
  spawn at location spawn point with small random offset — never on top of them).
- **"Pozovi ovamo"**: friend gets a toast + entry in Prijatelji sheet:
  "Ivek te zove u Kafanu" [Idi] [Ne hvala]. Invite expires 5 min, max 1 active invite
  per pair, 10 invites/hour. Declining is silent. Blocked/muted can't invite.
- Minigame lobbies (when they land): invite carries room code; same flow.
- **Personal space toggle** (Settings, default off): other characters fade to 30%
  when overlapping yours. Cheap, client-only, kills the "stand on top of someone"
  grief without collision physics.

---

## 5. Moderation & filtering

### 5.1 Report flow
Report from profile card or chat-log message → sheet with reason chips (one tap,
HR/EN): **Uznemiravanje / Vrijeđanje · Spam · Neprimjereno ime · Prijetnje ·
Traženje osobnih podataka · Prijevara (scam) · Sigurnost djeteta · Drugo** +
optional 200-char note + "Blokiraj i ovog igrača" (default on) → send.
- Server snapshots evidence automatically: the reported message (if any) + 10 messages
  before/after in that channel + both players' names/codes at the time. Reporter
  never has to screenshot anything.
- Confirmation toast: "Hvala. Redar će pogledati." No case number theatre, but the
  reporter gets one follow-up toast when action is taken ("Tvoja prijava je
  riješena.") — without revealing the sanction.
- Report abuse guard: 10 reports/day per player; reports against the same player from
  the same reporter collapse into one case. False-report patterns are visible in the
  queue (reporter history) and themselves sanctionable (§5.4).

### 5.2 Text filter (HR + EN, village-aware)
Three tiers, applied server-side to chat, DMs, names, and report notes:
- **Tier 1 — always blocked (message rejected with explanation):** threats of real
  violence with specifics, sexual content involving minors / solicitation, doxxing
  patterns (phone numbers, emails, street addresses, OIB-like 11-digit runs),
  links/URLs/domains (any `http`, `www.`, `*.com/hr/net/…` pattern — IVEKOVO has no
  legitimate reason to share links), "send me your password/code" scam patterns.
  Rejection message is plain: "Poruka nije poslana: linkovi i osobni podaci nisu
  dopušteni u selu."
- **Tier 2 — masked in public, setting-controlled:** slurs and targeted hate terms
  (HR/EN list, maintained in code, normalised matching: diacritics stripped, leetspeak
  and spacing tricks collapsed — `j e b e m`, `j3b3m` still match). Masked as `***`
  for viewers; sender sees their own message masked too (honest state, §1.7).
- **Tier 3 — village language (allowed):** ordinary Balkan psovke and kafana talk
  ("jebote", "sranje", "pizda" as exclamation, rakija/burek humour) are **not**
  filtered by default — this is the game's established tone. Player setting
  **"Jezik sela: Čisto / Selo / Bez filtera"** (default: Selo): Čisto additionally
  masks Tier 3 for that viewer only; Bez filtera unmasks Tier 2 in friend DMs only
  (never in public, never Tier 1). Filtering is per-viewer where possible: store raw
  text + filter verdict, render per viewer's setting. (Raw text retention is bounded
  by §7 purge rules.)
- Filter hits are logged (count per player, not a public score). Repeated Tier 1/2
  hits feed the escalation ladder (§5.3) — the filter is a sensor, not just a sieve.

### 5.3 Automatic escalation (no human needed for the common cases)
1. 3 filter-blocked messages in 10 min → 10-min location-chat cooldown (quick
   phrases + emotes still work; DM to friends still works).
2. 3 distinct reporters against one player within 1 hour → auto-mute (location chat)
   1 hour + case flagged priority in queue. Distinct-reporter rule prevents one
   grudge from muting someone.
3. "Sigurnost djeteta" report → immediate chat suspension (all channels) pending
   owner review + priority flag. This is the one category where we act first and
   review second; the suspension notice says exactly that and how it gets reviewed.
4. Every auto-action writes a `mod_actions` row (actor = `system`) and is reversible
   by Redar/owner in one tap. Auto-actions never ban permanently.

### 5.4 Human moderation (Redar queue, Phase 2)
In-game sheet visible only to `role IN ('mod','owner')` — no separate admin site:
- Queue: open cases sorted by priority then age; each case shows evidence snapshot,
  reporter + reported history (prior cases, sanctions, filter hits), one-tap actions.
- Sanction ladder (pick reason template HR/EN, duration presets):
  **Upozorenje** (private toast + log) → **Utišavanje chata** 1 h / 24 h / 7 d
  (location only or all channels) → **Preimenovanje** (force name to `Seljak-XXXX`,
  player picks a new compliant name next login) → **Suspenzija** 7 d / 30 d (can't
  enter village; sees reason + end date + appeal button) → **Trajni ban** (owner only).
- Sanctioned player always sees: what, why (template + category), until when, and
  **Žalba (appeal)** — one appeal per sanction, 300 chars, decided by owner (or a
  different Redar than the one who acted). Appeal outcome is final; no appeal chains.
- Redar powers are scoped: cannot sanction owner/other Redars, cannot see DMs except
  evidence snapshots attached to a case, every action audit-logged with actor + reason.
- Owner additionally: grant/revoke Redar, permanent ban, unban, view audit log.

### 5.5 What moderation deliberately does NOT do
No reading DMs proactively, no keyword surveillance beyond the send-time filter, no
public ban list, no XP/coin fines as punishment (economy stays clean), no moderator
invisibility/ghost mode in-world (Redar badge on name tag when acting; off-duty they
can hide the badge but actions still log).

---

## 6. Safety specifics

1. **Personal data:** Tier 1 filter blocks phone/email/address patterns in every
   channel including DMs. First-run hint in chat placeholder rotation:
   "Ne dijeli broj mobitela ni adresu u selu." Report category exists for asking.
2. **No images, no voice, no links** — by absence of feature, not by policy. This
   removes whole abuse classes (CSAM, shock images, phishing) from a small-team game.
   If voice ever ships, it's friends-only, push-to-talk, off by default — separate spec.
3. **Scams / economy:** no player-to-player coin trading or gifting in Phase 1–2
   (nothing to scam for). System messages have an unforgeable style (gold, shield,
   "SELO:" prefix) and the help sheet states: "Selo nikad ne traži tvoju lozinku,
   kod ni kune." Friend codes can't log anyone in (§2).
4. **Impersonation:** reserved names (§2) + Redar/owner name tags carry a small
   shield mark that can't be typed into a name (filter strips the glyphs).
5. **Following/stalking:** block = mutual ghost (§4.3); invisible mode hides location
   from friends; "Idi tamo" only works for friends; strangers can't see where you
   went when you change location (no "X left to Plac" system line for non-friends).
6. **Self-harm / crisis:** if Tier 1 patterns match self-harm language, message is
   not punished; sender privately gets a supportive toast + HR crisis line info
   (design the exact copy with care at implementation; keep it short, warm, in-world
   tone is wrong here — plain and human). No sanction, no case, aggregate count only.
7. **Accessibility of safety:** report/block buttons are text-labelled (not icon-only),
   ≥ 44 px targets, work with screen readers (aria-labels like existing chat), and
   the whole flow is usable one-handed at 390×844 with safe-area insets.

---

## 7. Privacy & data retention

| Data | Kept | Then |
|---|---|---|
| Location chat | 24 h | Hard-deleted (scheduled purge in a server action, run opportunistically on `getWorld` at most hourly — no cron dependency) |
| DMs | 30 days after last message in thread | Hard-deleted |
| Report evidence snapshots | 90 days after case closed | Deleted; case metadata (category, outcome) kept anonymised |
| Mod actions / sanctions | 1 year | Anonymised (actor/target → role only) |
| Presence (`lastSeen`, location) | Current value only | Overwritten; "last seen" shown to friends rounded ("prije 2 h"), never exact timestamps |
| Friend/block/mute lists | Until user removes / deletes account | — |

- **Delete my villager** (own profile → confirm twice): deletes player row, messages,
  DMs, friendships, blocks/mutes; reports they filed or received keep anonymised
  metadata only. Guest deletion = same + clear localStorage session.
- **Export:** "Preuzmi moje podatke" — JSON of own profile, friends, blocks, own
  messages still retained. Cheap to build from existing tables; do it in Phase 2.
- Coins stop being broadcast: `coins` removed from `playerSchema` for other players
  (own coins via `getMe` only). Nobody needs to know who's rich in the kafana.

---

## 8. Data model (Drizzle additions)

```ts
// players: add columns
role: text enum ['player','mod','owner'] default 'player'
friendCode: text unique            // IVK-XXXX, generated at creation
nameNormalized: text               // for reserved-name + filter checks
invisible: integer boolean default 0
profanitySetting: text enum ['clean','village','off'] default 'village'
chatMutedUntil: integer default 0  // location chat
allMutedUntil: integer default 0   // all channels
suspendedUntil: integer default 0
banReason: text nullable
createdAt already exists

friendships: id, requesterId, addresseeId,
  status enum ['pending','accepted','declined','expired'],
  createdAt, respondedAt, expiresAt
  UNIQUE(requesterId, addresseeId)  // + app-level check for reverse pair

blocks: blockerId, blockedId, createdAt, PK(blockerId, blockedId)
mutes:  muterId, mutedId, createdAt, PK(muterId, mutedId)

directMessages: id, senderId, recipientId, text, filterVerdict,
  createdAt, readAt nullable
  INDEX(recipientId, readAt), INDEX(senderId, recipientId, createdAt)

// messages (existing): add filterVerdict, hiddenAt nullable (mod-removed),
//   clientMsgId text nullable UNIQUE per sender (idempotent resend)

reports: id, reporterId, reportedId, category, note,
  evidenceJson,           // snapshot: messages + names/codes at the time
  status enum ['open','actioned','dismissed'], priority integer,
  createdAt, closedAt, closedBy
modActions: id, actorId nullable (null = system), targetId,
  kind enum ['warn','mute_chat','mute_all','rename','suspend','ban','unban','auto_mute','auto_suspend'],
  reasonCategory, reasonText, expiresAt nullable, reportId nullable, createdAt
appeals: id, modActionId, playerId, text, status, decidedBy, createdAt, decidedAt
invites: id, fromId, toId, location, roomCode nullable,
  status enum ['pending','accepted','declined','expired'], createdAt, expiresAt
filterHits: id, playerId, tier, channel, createdAt   // counts only, no raw text
```

All foreign references are player ids; `identityKey` never leaves the server.
Deleting a player cascades/anonymises per §7 in one transaction.

## 9. Server actions (new/changed)

```
chat(text, clientMsgId)            // + filter, tiers, mute/block checks, idempotent
sendDm(toPlayerId, text, clientMsgId)   // friends-only enforced server-side
getDmThread(withPlayerId, before?) / getDmInbox()  // unread counts
markDmRead(withPlayerId)
getProfile(playerId)               // card data, visibility rules per relationship
addFriendByCode(code) / requestFriend(playerId)
respondFriend(requestId, accept) / removeFriend(playerId)
getFriends()                       // friends + pending in/out + presence + unread
block(playerId) / unblock(playerId) / mute(playerId) / unmute(playerId)
getSafetyLists()                   // blocks + mutes for settings
inviteFriend(playerId) / respondInvite(inviteId, accept) / getInvites()
report(playerId, category, note?, messageId?, alsoBlock)
setSettings(invisible?, profanitySetting?)
deleteMyVillager() / exportMyData()
// Redar/owner only (role checked server-side on every call):
modGetQueue() / modAct(reportId?, targetId, kind, duration?, reasonCategory)
modAppeals() / modDecideAppeal(appealId, uphold)
ownerSetRole(playerId, role)       // owner only
// changed:
getWorld(...)  // exclude blocked/muted senders' messages for viewer;
               // ghost flag on blocked players; drop coins from others;
               // include my unread DM + pending friend/invite counts (badges)
saveCharacter  // name filter + reserved names + rename cooldown + friendCode gen
emote          // + throttle; hidden from muters/blockers via getWorld filtering
```

Every action: resolve identity → load my row → check suspension/mute → check
relationship (friend/block) → rate limit → filter (if text) → write → invalidate.
That order, everywhere, no exceptions.

## 10. Client UI (phone-first, existing style)

- **Top bar** (existing): location + count + total online; add Prijatelji button with
  badge (pending requests + unread DMs + invites, one number) next to map button.
- **Chat bar** (existing bottom): input + send + log toggle; add quick-phrase row
  above input when input focused (horizontal chip row is the one allowed sideways
  scroll — or wrap 2 rows; decide at build, no page-level horizontal scroll ever).
- **Chat log sheet:** tabs [Ovdje] [Šapat] — Šapat tab lists DM threads; tap message
  → profile card; own messages marked; system lines gold.
- **Prijatelji sheet:** sections Zahtjevi (accept/decline) · Online (location, Idi
  tamo, Pozovi, Šapat) · Offline · Dodaj po kodu (input + own code shown).
- **Profile card sheet:** §4.1. **Report sheet:** §5.1. **Settings → Sigurnost:**
  invisible toggle, language setting, mute/block lists, delete/export.
- **Redar sheet** (role-gated): queue + case detail + sanction picker + appeals.
- All sheets: bottom-sheet pattern like existing log/map, EN/HR strings in `STR`,
  diacritics correct (Šapat, Prijatelji, Utišaj, Žalba), buttons ≥ 44 px,
  safe-area insets, Dynamic Island respected.

## 11. Build phases

**Phase 0 — Safety floor (before sharing the link publicly):**
filter (Tier 1 + Tier 2 masking + name rules), rate limits + emote throttle,
mute + block, report (writes case + evidence; owner reads queue via DB until Phase 2
UI), 24 h chat purge, remove coins broadcast, reserved names, friend codes generated
(not yet usable). *This phase alone makes the village safe to open.*

**Phase 1 — Friends & Šapat:**
friendships + requests + add-by-code, profile card, friend list + presence +
Idi tamo + invites, DMs + unread badges, invisible mode, personal-space fade,
quick phrases, mention highlight.

**Phase 2 — Redar:**
mod queue UI, sanction ladder + appeals, auto-escalation rules, audit log view,
export/delete-my-data, profanity per-viewer rendering, crisis-response copy.

**Phase 3 — Party:**
Družina channel for minigame lobbies, lobby invites with room codes,
spectator emote-only chat (per minigames spec), trust-tier tuning from real data.

## 12. Test checklist (abuse cases, not just happy paths)

- Blocked player: DM/request/invite/mention all fail server-side even with crafted
  requests; ghost rendering both ways; unblock restores nothing automatically
  (friendship stays removed).
- Filter evasion corpus: diacritics, leetspeak, spacing, repeated letters, HR + EN,
  names and chat; Tier 3 village phrases pass in Selo mode, mask in Čisto.
- Rate limits: burst, duplicate-spam, emote-spam, code-guessing, request-flooding,
  report-flooding; errors are friendly and show countdowns.
- Guest lifecycle: friends survive reload, die with localStorage clear (with warning
  shown beforehand); guest→peer identity change does not inherit sanctions wrongly
  (new identity = new villager, but IP/device fingerprinting is explicitly NOT used).
- Report evidence: snapshot correct even if reported messages are later purged/hidden;
  reporter follow-up toast fires once; child-safety category auto-suspends.
- Sanctions: muted player can still walk/emote/quick-phrase; suspended player sees
  reason + appeal; appeal decided by non-actor; expired sanctions lift automatically.
- Privacy: coins not in other players' payloads; identityKey absent from every
  response; invisible friend shows offline; delete-my-villager leaves no orphan rows.
- Phone probe 390×844: profile card, report flow, friend list, DM thread — one-handed,
  no horizontal scroll, keyboard doesn't cover send button.

## 13. Open decisions for Matija (one line each)

1. Default language setting "Selo" (psovke allowed, slurs masked) — or stricter "Čisto" default?
2. Guests: allow location chat immediately (proposed), or quick-phrases-only until they create a durable identity?
3. Friend cap 100 / DM retention 30 days — fine, or smaller village numbers?
4. Redar badge visible always, or only while acting (proposed: hideable off-duty)?
5. Phase 0 before any public link — agreed? (Strongly recommended.)
