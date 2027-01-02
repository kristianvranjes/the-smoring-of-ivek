# IVEKOVO — Economy Design: Kune, Trading, Anti-Dupe (Server-Authoritative)

Status: design spec, ready to implement. Grounded in the current build
(`~/workspace/ts-spaces/ivekovo/`, Phase 1 social village).

## 0. Where we start (audited, 2027-01-02)

Current state in `server/src/actions.ts` + `schema.ts`:

- `players.coins INTEGER DEFAULT 25` is the only money. No items, no inventory,
  no shop, no trading, no ledger.
- Faucets: starting 25, daily +5 (`saveCharacter`, keyed on `lastDaily` date string).
- Sink/faucet: fountain gamble in `interact` (8% +4, 22% +1, 70% −1 → EV −0.16/toss, a mild sink).
- **Race bug already present:** both daily and fountain do read-modify-write with an
  absolute value (`coins: existing.coins + dailyBonus`). Two concurrent calls can
  double-credit or lose a debit. This pattern must never be used for money again.
- **Privacy leak:** `playerSchema.coins` is returned for *every* player in `getWorld`.
  Balances must become self-only.
- Identity: `peer:<museId>` / `owner:<userId>` are verified; `guest:<sessionId>` is
  a client-held bearer token — clearing storage mints a fresh villager with 25 kune.
  The economy must assume unlimited guest alts (see §3, bound kune).
- Runtime constraint (from `@hatch/space-sdk` server-contract): **no SQL
  transactions** — D1 rejects Drizzle BEGIN/SAVEPOINT. Atomicity = `db.batch([...])`
  (one atomic multi-statement write set on both libSQL local and D1) plus
  conditional updates and an assertion-rollback guard (§6). This shapes everything.

## 1. Principles (non-negotiable)

1. **Server is the only authority.** Client sends *intentions* ("buy item X",
   "confirm trade T at version V"), never amounts, prices, balances, or outcomes.
   Prices, rolls, fees, and eligibility are computed server-side from server data.
2. **Money and items move, never copy.** Every mutation is a transfer between
   accounts (player ↔ player, player ↔ escrow, player ↔ SYSTEM faucet/sink) and
   is written to an append-only ledger in the same atomic batch.
3. **Escrow before agreement.** Anything offered in a trade/listing is locked the
   moment it is offered, not at settlement. A locked asset cannot be spent,
   re-offered, or listed elsewhere — enforced by status + conditional updates,
   not by UI state.
4. **Every mutating call is idempotent.** Client generates a UUID per intention;
   replaying it returns the original result and moves nothing twice.
5. **Fail closed.** If any precondition changed since the read, the whole batch
   rolls back (§6 assertion guard). No partial settlement, ever.
6. **Integer kune only.** No lipa, no floats anywhere near money. All amounts
   `INTEGER`, validated `1 .. 1_000_000`, balance cap 10,000,000.

## 2. Currencies

Two balances per player, one display number in the HUD (sum), split shown in wallet UI:

| Balance | Name (HR/EN) | Source | Can trade to players | Can spend at NPCs |
|---|---|---|---|---|
| `kune` | Kune | jobs, quests, market sales, trade | yes | yes |
| `kune_vezane` | Vezane kune / Bound kune | starting 25, daily +5, fountain wins, login events | **no** | yes (spent first) |

Why: guest alts are free. If starting/daily money were tradable, one person mints
unlimited kune into their main. Bound kune keep the friendly faucets while making
alt-farming worthless for the player economy. Tradable kune enter only through
gameplay other players value (jobs with daily caps, selling gathered/crafted goods).

Escrow is a third bucket per balance type: `kune_escrow` (tradable only — bound
kune can never enter a trade, so they never escrow).

Invariant per player, always: `kune ≥ 0`, `kune_vezane ≥ 0`, `kune_escrow ≥ 0`.

## 3. Faucets, sinks, and balance targets

Target: a casual villager earns ~40–80 tradable kune/day, prices feel like a village
(burek 8 kn, rakija 25 kn, a good hat 300 kn). Inflation control = capped faucets +
% fees burned + cosmetic sinks.

**Faucets (tradable, all server-rolled, all daily-capped per player):**
- Village jobs (chop drva, carry crates at Plac, sweep Kafana): 6–12 kn, max 5/day, 10-min cooldown between jobs. Job completion is server-timed (start action stamps `job_started_at`; claim requires elapsed ≥ duration and player still in location) — client cannot claim instantly or twice (job row status flip).
- Gathering (šljive, gljive, med): items, not kune; kune arrives via selling to NPC (capped) or players.
- Quests/events: fixed rewards from server table.
- Market/trade: redistribution, not creation.

**Faucets (bound):** start 25, daily 5 (keep current numbers), fountain wins, welcome-back events.

**Sinks:**
- NPC shop purchases (bound spent first, then tradable).
- Market fee 5% (min 1 kn) and direct-trade fee 2% on kune side — burned to SYSTEM_SINK, shown before confirm.
- Fountain (keep EV −0.16; add cap 20 tosses/day so it stays flavour, not a slot machine; wins pay bound kune).
- Kafana: jukebox 1 kn, piće za selo (round for the village) 15 kn — social sinks.
- Cosmetics/housing: hats, house plot, furniture — the long-term sink. Cosmetics bought with bound kune are account-bound items.

**Anti-farm rules:**
- NPC buy-back at 40% of shop price, max 60 kn/day/player from NPC sales → no gather→NPC infinite loop; the real money is selling to players.
- Daily caps keyed on server date (Europe/Zagreb), reset by date comparison in the action, not by cron.
- New guest villagers (<24h old or guest identity): trade value cap 100 kn/day; verified peer/owner identities: 5,000 kn/day. Caps raise with account age.

## 4. Items & inventory

- **Catalog is server code**, versioned (`ITEMS` map in `server/src/economy.ts`):
  `id, nameHr, nameEn, category, stackable, tradable, boundOnAcquire, npcPrice, npcSellPrice, maxStack`.
  Client receives a read-only copy for display; it can never invent an item id the
  server doesn't know (unknown id → reject).
- **Stackable goods** (burek, ćevapi, rakija, ajvar, sir, med, drva, šljive, gljive):
  `inventory(player_id, item_id, qty, qty_escrow, version)`, PK `(player_id, item_id)`.
- **Unique items** (cosmetics, rare finds, crafted named goods):
  `item_instances(id UUID, item_id, owner_id, status: owned|escrow|listed|consumed, bound, provenance JSON, version)`.
  One row = one physical object; ownership transfer = one conditional UPDATE.
  Provenance appends `{from, to, at, via}` on every transfer — dupes become visible.
- Item flags: `tradable=false` for quest/bound cosmetics; server rejects offering them.
- Inventory cap: 40 stacks / 200 unique instances; trades that would overflow the
  receiver are rejected *before* confirm (checked at offer time and again at settle).

Starter catalog (prices in kune): burek 8, ćevapi 14, sarma 12, rakija 25,
šljivovica 30, ajvar 10, sir 16, med 22, drva (stack) 3, šljive 2, gljive 5,
kava 6, pivo 9, šešir (cosmetic, bound) 150, zlatna potkova (rare, unique) — no NPC price.

## 5. Trading

### 5.1 Direct trade (both online, same location — the Plac/Kafana ritual)

State machine: `proposed → open → settling → settled | cancelled | expired`

1. `tradePropose(targetPlayerId)` — server checks: both exist, same `location`,
   both `lastSeen` within 25 s, distance ≤ 140 px from stored positions, neither
   already in an open trade, not self. Creates trade row, `version=1`, expiry 120 s.
2. `tradeSetOffer(tradeId, kune, items[])` — the anti-dupe core:
   - Server validates ownership/quantities/binding/caps from DB, never from payload amounts beyond intent.
   - Offered kune/items move to escrow **in the same batch** (decrement available,
     increment escrow / flip instance status to `escrow` with `escrow_trade_id`).
   - Changing an offer first releases the previous escrow, then locks the new one — one batch.
   - Any offer change: `version += 1`, **both confirmations reset to false**,
     `offer_hash` recomputed (SHA-256 of canonical both-sides offer + version).
     This kills the bait-and-switch: you can only confirm the exact hash you saw.
3. `tradeConfirm(tradeId, version, offerHash)` — rejected unless version+hash match
   current row exactly. First confirm marks that side; second confirm triggers settle.
4. Settle (one batch, §6): escrowed kune A→B and B→A minus 2% fee to sink,
   instances change owner, stacks decrement/increment, trade → `settled`,
   ledger rows for every leg. Preconditions re-checked by conditional updates +
   assertion guard; any mismatch rolls everything back and trade stays `open`.
5. `tradeCancel` by either side, or expiry sweep on any trade action touching an
   expired trade: escrow returns to owners in one batch, status → `cancelled/expired`.
   Disconnect = expiry; escrow is never stranded because return doesn't need the owner online.

### 5.2 Market listings (async, Plac board)

- `marketList(item, qty, priceKune)` — escrows the item immediately, listing
  `active`, expiry 48 h, max 10 active listings/player, price 1..100,000.
- `marketBuy(listingId)` — one batch: buyer kune −price (tradable only),
  seller +price −5% fee, fee → sink, item escrow→buyer. Conditional on
  `status='active' AND expires_at > now`; two buyers racing → exactly one wins,
  the other's batch assertion fails and rolls back (no charge).
- `marketCancel` — seller only, returns escrow. Expired listings return escrow
  lazily on next market read/action (no cron dependency), status → `expired`.
- Self-buy rejected. Listing your own item to wash-trade with an alt is blunted by
  the 5% fee + guest caps + bound kune.

### 5.3 NPC shop (Slavica at Plac, Konobar at Kafana)

- `shopBuy(npcId, itemId, qty)` / `shopSell(...)`: price from server catalog,
  optional per-day stock for rare goods (`shop_stock(npc_id, item_id, day, remaining)`
  decremented conditionally — last-one races resolve to one buyer).
- Spend order: bound first, then tradable; ledger records both legs.
- Sell: 40% price, daily cap 60 kn, only stackable gathered/cooked goods.

## 6. Anti-dupe mechanics (the actual engineering)

**6.1 No read-modify-write.** All balance changes are relative conditional updates:
```sql
UPDATE players SET kune = kune - :amt, wallet_version = wallet_version + 1
WHERE id = :id AND kune >= :amt
```
Never `SET kune = :computedInJs`. (Fixes the existing daily/fountain race too.)

**6.2 Atomic batch + assertion rollback.** `db.batch()` can't branch mid-flight:
if statement 3's condition fails (0 rows), statements 1–2 still apply. So every
economy batch ends with an assertion insert that verifies all postconditions and
aborts the whole batch on failure:
```sql
CREATE TABLE _assert (ok INTEGER NOT NULL CHECK (ok = 1));
-- final statement of every economy batch:
INSERT INTO _assert(ok) SELECT CASE WHEN (
  (SELECT wallet_version FROM players WHERE id=:a) = :aVer+1 AND
  (SELECT wallet_version FROM players WHERE id=:b) = :bVer+1 AND
  (SELECT status FROM trades WHERE id=:t) = 'settled' AND
  (SELECT COALESCE(SUM(delta),0) FROM ledger WHERE tx_id=:tx) = 0
) THEN 1 ELSE 0 END;
DELETE FROM _assert; -- same batch, keeps table empty (or periodic cleanup)
```
Constraint violation ⇒ entire batch rolls back on D1 and libSQL. Verify this with a
deliberate-failure test on both runtimes before shipping (test matrix §9).

**6.3 Idempotency.** Every mutating economy action takes `idemKey` (client UUID).
`economy_tx(id, player_id, idem_key, action, payload_hash, result_json, created_at)`,
`UNIQUE(player_id, idem_key)`. Flow: insert tx row first in the batch; on unique
conflict, fetch and return stored `result_json` (same payload) or reject
`IDEMPOTENCY_MISMATCH` (same key, different payload). Double-click, retry, and
reconnect-replay all collapse to one execution. Client keeps the key until it
gets a definitive response.

**6.4 Optimistic versions.** `wallet_version`, inventory `version`, trade `version`
increment on every touch; conditional updates include expected version where a
stale read would be dangerous (trade settle, offer change). Version conflict →
`STALE_STATE`, client refetches; server may auto-retry once for simple ops
(shop buy), never for trade confirm (user must re-see the offer).

**6.5 Ledger (append-only, double-entry).**
`ledger(id, tx_id, account, delta, balance_after, reason, ref_id, created_at)`
where `account` is `player:<id>:kune`, `player:<id>:vezane`, `player:<id>:escrow`,
`system:faucet`, `system:sink`, `system:npc`. Every tx's deltas sum to 0
(asserted in-batch, §6.2). Balances on `players` are a cache; the ledger is truth.
Reconciliation query (admin action, owner-only): per account,
`SUM(delta) = cached balance`; any drift flags the account `frozen` (trading
disabled, play continues) until reviewed. Item movements get `item_events`
(instance_id, from, to, via, tx_id) likewise.

**6.6 Validation & limits at the action boundary (zod):** integer amounts,
`qty 1..999`, item ids from catalog enum, trade item list ≤ 12 entries, no
duplicate item entries (merge server-side), price bounds, string lengths.
Rate limits per player: economy mutations ≤ 30/min, trade proposes ≤ 10/min
(counter table or last-action timestamps; reject with `RATE_LIMITED`).

**6.7 Identity hardening:** economy actions require an existing player row bound
to the verified identity key (already the pattern). Guest players can earn/spend
bound kune and use NPC shop, but player-to-player trading requires either a
verified identity (peer/owner) **or** guest account age ≥ 24 h + caps (§3).
Never accept a target/balance/owner id from the client as authority — target ids
are looked up and re-validated (location, online, distance) server-side.

**6.8 What the client may predict:** optimistic UI for *display only* (grey out
button, show pending). Displayed balance always reconciles to the server response;
on any error the client refetches wallet. No client-side inventory is ever sent back.

## 7. Schema (migration 0003, additive)

```sql
ALTER TABLE players ADD COLUMN kune INTEGER NOT NULL DEFAULT 0;          -- tradable
ALTER TABLE players ADD COLUMN kune_vezane INTEGER NOT NULL DEFAULT 0;   -- bound
ALTER TABLE players ADD COLUMN kune_escrow INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN wallet_version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN frozen INTEGER NOT NULL DEFAULT 0;
-- backfill: existing coins -> kune_vezane (they came from bound faucets), opening ledger rows
UPDATE players SET kune_vezane = coins;
-- coins column dropped in a later migration once client no longer reads it

CREATE TABLE economy_tx (
  id TEXT PRIMARY KEY, player_id INTEGER NOT NULL, idem_key TEXT NOT NULL,
  action TEXT NOT NULL, payload_hash TEXT NOT NULL, result_json TEXT,
  created_at INTEGER NOT NULL, UNIQUE(player_id, idem_key));

CREATE TABLE ledger (
  id INTEGER PRIMARY KEY AUTOINCREMENT, tx_id TEXT NOT NULL, account TEXT NOT NULL,
  delta INTEGER NOT NULL, balance_after INTEGER NOT NULL, reason TEXT NOT NULL,
  ref_id TEXT, created_at INTEGER NOT NULL);
CREATE INDEX ledger_account ON ledger(account, id);
CREATE INDEX ledger_tx ON ledger(tx_id);

CREATE TABLE inventory (
  player_id INTEGER NOT NULL, item_id TEXT NOT NULL,
  qty INTEGER NOT NULL DEFAULT 0, qty_escrow INTEGER NOT NULL DEFAULT 0,
  version INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(player_id, item_id));

CREATE TABLE item_instances (
  id TEXT PRIMARY KEY, item_id TEXT NOT NULL, owner_id INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'owned',       -- owned|escrow|listed|consumed
  escrow_ref TEXT, bound INTEGER NOT NULL DEFAULT 0,
  provenance TEXT NOT NULL DEFAULT '[]', version INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL);
CREATE INDEX instances_owner ON item_instances(owner_id, status);

CREATE TABLE trades (
  id TEXT PRIMARY KEY, a_id INTEGER NOT NULL, b_id INTEGER NOT NULL,
  status TEXT NOT NULL,                        -- proposed|open|settled|cancelled|expired
  offer_a TEXT NOT NULL DEFAULT '{"kune":0,"items":[]}',
  offer_b TEXT NOT NULL DEFAULT '{"kune":0,"items":[]}',
  offer_hash TEXT NOT NULL DEFAULT '', confirm_a INTEGER NOT NULL DEFAULT 0,
  confirm_b INTEGER NOT NULL DEFAULT 0, version INTEGER NOT NULL DEFAULT 1,
  expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL, settled_at INTEGER);
-- one open trade per player enforced in action logic + partial unique indexes:
CREATE UNIQUE INDEX trades_open_a ON trades(a_id) WHERE status IN ('proposed','open');
CREATE UNIQUE INDEX trades_open_b ON trades(b_id) WHERE status IN ('proposed','open');

CREATE TABLE listings (
  id TEXT PRIMARY KEY, seller_id INTEGER NOT NULL, item_id TEXT NOT NULL,
  instance_id TEXT, qty INTEGER NOT NULL DEFAULT 1, price INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',       -- active|sold|cancelled|expired
  expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX listings_active ON listings(status, item_id, price);

CREATE TABLE daily_counters (
  player_id INTEGER NOT NULL, day TEXT NOT NULL, kind TEXT NOT NULL,
  amount INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(player_id, day, kind));
-- kinds: job_kune, npc_sell_kune, fountain_tosses, trade_volume, jobs_done

CREATE TABLE _assert (ok INTEGER NOT NULL CHECK (ok = 1));
```

Note: SQLite `CHECK (kune >= 0)` can't be added to existing `players` via ALTER;
conditional updates (§6.1) + assertion guard enforce it. New tables get CHECKs
(`qty >= 0`, `price > 0`) in the real migration.

## 8. Action API (all take `sessionId` + `idemKey` unless read-only)

Read: `getWallet` (self only: balances, inventory, instances, open trade, my listings),
`getMarket(itemId?)`, `getShop(npcId)`, `getTrade(tradeId)` (participants only).
Write: `shopBuy`, `shopSell`, `jobStart`, `jobClaim`, `gatherClaim` (server-rolled yield, node cooldown),
`tradePropose`, `tradeRespond(accept|decline)`, `tradeSetOffer`, `tradeConfirm(version, offerHash)`,
`tradeCancel`, `marketList`, `marketBuy`, `marketCancel`, `giftKune` (same rails as trade, fee 2%, caps — no separate un-audited path).
Existing `interact` fountain and daily bonus are reworked onto §6.1+ledger.
`getWorld`/`playerSchema`: **remove `coins`** (privacy); HUD reads `getWallet`.

Error codes (stable strings, client localizes HR/EN): `INSUFFICIENT_KUNE`,
`INSUFFICIENT_ITEM`, `ITEM_BOUND`, `STALE_STATE`, `TRADE_EXPIRED`, `TOO_FAR`,
`TARGET_OFFLINE`, `DAILY_CAP`, `RATE_LIMITED`, `ACCOUNT_FROZEN`, `IDEMPOTENCY_MISMATCH`.

Every write response returns the authoritative post-state slice
(`{wallet, ...}`) so the client never guesses.

## 9. Test matrix (must pass before trading ships)

1. Double-click / replay same `idemKey` on buy, trade confirm, market buy → one execution, identical responses.
2. Same `idemKey`, different payload → `IDEMPOTENCY_MISMATCH`, nothing moves.
3. Two concurrent buys of the last shop stock / same listing → exactly one succeeds, loser uncharged (assertion rollback proven on D1 **and** local libSQL).
4. Concurrent fountain + shop spend racing one balance → balance never negative, ledger reconciles.
5. Bait-and-switch: A confirms, B changes offer → A's confirm void, settle impossible until A re-confirms new hash.
6. Offer item, then try to list/spend/consume it → rejected (escrow lock).
7. Disconnect mid-trade → expiry returns all escrow; ledger sums zero.
8. Trade with self, offline target, other location, >140 px → rejected.
9. Guest alt: starting/daily kune cannot be offered in trade or gifted; guest caps enforced.
10. Negative/zero/float/huge amounts, unknown item ids, duplicate offer entries → zod/server rejection.
11. Inventory-overflow receiver → settle blocked with clear error, escrow intact.
12. Reconciliation: after a randomized fuzz run (1k mixed ops, concurrent), per-account ledger sum = cached balance, total kune = faucets − sinks, no instance has two owners, escrow totals match open trades+listings.

## 10. Rollout phases

- **P1 (foundation):** migration 0003, ledger + idempotency + conditional updates,
  rework daily/fountain, `getWallet`, remove coins from `getWorld`, NPC shop + jobs.
  No player trading yet — economy proves itself against NPCs first.
- **P2 (market):** listings with escrow + fees. Async = simpler than live trade, same rails.
- **P3 (direct trade):** propose/offer/confirm/settle UI at Plac/Kafana.
- **P4 (depth):** gathering nodes, crafting (šljive → rakija), house/cosmetic sinks,
  weekly village events with kune prizes (server-awarded, ledger `reason='event'`).

## 11. Open decisions for Matija

1. Guest trading: verified-identity-only, or guests allowed after 24 h with caps? (Design assumes the latter; stricter is one flag.)
2. Fees: market 5% / direct 2% — or fee-free direct trade between friends and market-only fee?
3. Should bound kune be visible as a separate number, or hidden (single total, tooltip explains)? Design: show split in wallet, single number in HUD.
4. Item loss on… nothing — IVEKOVO is a social village; no PvP theft/death drops recommended. Confirm.
