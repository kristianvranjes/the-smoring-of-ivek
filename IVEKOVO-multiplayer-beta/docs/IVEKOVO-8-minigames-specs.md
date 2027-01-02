# IVEKOVO — 8 Minigames: Full Specs, Scoring, Rewards & Multiplayer

**Mode identity:** IVEKOVO is the village-fair party mode of *The Smoring of Ivek* — a Balkan sajam / kafana / seoska slava where Ivek and friends compete in absurd village contests. It is NOT a generic party game reskin: every minigame is built from food, rakija, roštilj, pijaca, kolo, baba, vukodlak and kafana culture already established in Campaign / Descent / Surviving. Same pixel-art characters (big round head, large black eyes, tiny body), same food/enemy sprites reused where possible, clear silhouettes, no blob VFX.

**Design pillars**
1. **Read in 3 seconds:** one-sentence goal on screen, one verb per game, tutorial = 5s animated demo, never a wall of text.
2. **Funny because of the system, not random jokes:** spills, over-roasted ćevapi, a baba who lies, a pig that escapes.
3. **Skill wins, chaos equalises:** best player wins ~70% of rounds; rubber-banding is visible and capped, never hidden RNG deciding the winner.
4. **60–90 seconds per game, 8–12 min per party match.** No dead time: results in 4s, next game voting in 6s.
5. **Playable solo, local, or online with identical rules.** Bots fill empty seats so a match never waits.

---

## 1. Match Structure

| Mode | Players | Length | Structure |
|---|---|---|---|
| **Brza Igra (Quick Play)** | 1–4 | 1 game, ~90s | Pick or random minigame, instant rematch button |
| **Sajam (Party)** | 2–4 (+bots) | 5 or 10 rounds, 8–15 min | Random minigame each round (no repeats until all 8 played), vote between 2 choices every 3rd round |
| **Turnir (Tournament)** | 4–8 | Bracket, ~20 min | 4-player heats, top 2 advance, final = best of 3 minigames |
| **Dnevni Izazov (Daily)** | Solo async | 3 games, seeded | Same seed for everyone that day, leaderboard by total score, 1 scored attempt + unlimited practice |
| **Suradnja (Co-op Sajam)** | 2–4 vs Baba | 5 rounds | Team total vs target score set by "Baba" (AI benchmark); all win or all lose together |

**Round flow (state machine, identical for every minigame):**
`LOBBY → INTRO (3s: name + one-line goal + controls icon) → COUNTDOWN (3-2-1) → PLAY (60–90s) → FINISH (freeze + slow-mo 0.5s) → RESULTS (4s: placement, points earned, funny title) → NEXT / PODIUM`

Skippable intro after first play of that minigame. Game pauses behind any modal; no popups at start (per Smoring polish rules).

---

## 2. Unified Scoring System

Every minigame produces a **raw score** (its own units: ćevapi served, seconds survived, etc.), converted to **Sajam Points (SP)** so rounds are comparable:

| Placement | SP |
|---|---|
| 1st | 10 |
| 2nd | 7 |
| 3rd | 4 |
| 4th | 2 |

**Performance bonus (capped, anti-runaway):** +1 SP if raw score ≥ 90% of winner's (close second), +1 SP for a "Majstor" feat (game-specific, e.g. zero spills, perfect order streak ×5). Max +2 bonus per round. Winner cannot earn the close-second bonus.

**Tiebreaks, in order:** (1) fewer mistakes/fouls, (2) who reached the tied score first (timestamp), (3) sudden-death 10s micro-round of the same game, (4) shared placement (both get higher SP) — only in Quick Play.

**Comeback mechanic — "Baba pomaže":** player in last place overall at round start gets a visible, game-specific small aid (e.g. +10% tray stability, one free mistake). Announced on screen ("Baba pomaže zadnjem!"), never hidden, never applies in the final round, never stacks. This keeps party matches close without punishing the leader.

**Final podium:** total SP → winner crowned **Kralj Sajma** (golden šajkača + prase trophy animation). Ties for 1st overall → one tiebreak minigame chosen at random from the 8, winner takes all.

**Funny titles per round** (no points, pure flavour, shown on results): e.g. "Najviše prolio", "Babin miljenik", "Roštilj terorist". One per player, based on tracked stats.

---

## 3. Rewards & Progression (no power creep)

Rewards are **cosmetic + collection + convenience only** — IVEKOVO never grants stats that make Campaign/Descent/Surviving easier, so party play can't be farmed for power.

**Currencies**
- **Čepovi (bottle caps)** — soft currency, earned every game: `10 + placement bonus (1st +10 / 2nd +6 / 3rd +3 / 4th +1) + Majstor feat +5`. Daily Challenge ×2.
- **Zlatne Šljive (Golden Plums)** — rare: win a Sajam match, win Tournament, 7-day Daily streak, or specific achievements. ~1–3 per week for a regular player.

**Spend Čepovi on:** character hats/outfits (šajkača, opanci, kafana waiter apron, svadba suit), tray/roštilj skins, victory animations, kafana table decorations for the IVEKOVO hub, emotes ("Živjeli!", kolo spin).
**Spend Zlatne Šljive on:** premium character variants (Božićni Ivek party skin, Gazda party skin — visual only), golden prase trophy for hub, exclusive emotes.

**Cross-mode unlocks (the real hook):**
- Win each of the 8 minigames at least once → unlock **Sajamski Ivek** character skin in Surviving + Campaign.
- 25 total minigame wins → **Zlatna Kuhača** collectible enters Campaign treasure pool (pedestal item, real sprite, normal balance review).
- Complete Co-op Sajam on Hard → **Baba's Blessing** mutator available in Campaign (fun mutator, not a buff).
- Tournament champion → title + animated border on profile/leaderboards.

**Achievements (12, examples):** "Nijedna kap" (win Rakija Relay with 0 spills), "Roštilj Majstor" (serve 20 perfect ćevapi in one game), "Baba te voli" (win Gatanje without a single wrong pair), "Vukodlakov strah" (survive full time as prey in 1v3), "Kralj Sajma ×10", "Sve osam" (win all 8), "Lokalni heroj" (win a 4-human local match), "Dnevni šampion" (top 10% Daily).

**Anti-farm:** Čepovi from bot-only matches capped at 50/day; Daily scored attempt once/day; rewards require finishing the game (disconnect = no reward, see §4).

---

## 4. Multiplayer Spec

**Local (same device) — primary mode**
- 1–4 humans, bots fill to 4 (toggleable: play with 2–3 and no bots, SP table scales 10/6/3).
- Controls: P1 keyboard WASD+Space / touch left half; P2 arrows+Enter / touch right half (2P touch split-screen); P3/P4 gamepads. Any mix of keyboard/gamepad/touch per seat, shown in lobby with icons.
- Shared-screen design: every minigame is single-screen arena — no split-screen cameras, everyone always visible (readability rule).

**Online**
- Room code (6 chars) + invite link; Quick Match matchmaking by rough skill (win-rate band, not strict MMR — party game).
- **Host-authoritative with deterministic seed:** host simulates, clients send inputs only; seed sent at round start so spawns/orders are identical. Input delay compensation: 100ms input buffer, client-side prediction for own character movement only, server/host correction for scoring events (catch, serve, tag) — scoring events are never client-trusted.
- Reconnect: 30s grace, bot takes over seat meanwhile (marked "🤖 zamjena"), player reclaims seat on return with score intact.
- Disconnect/quit mid-match: seat becomes bot permanently, quitter gets no rewards for that match, SP frozen. Repeat quitters get matchmaking cooldown (5 min after 3 quits/day).
- Spectators: up to 8, see full arena + can send emotes only (no gameplay interference), 10s delay in Tournament to prevent coaching.
- Cross-play: web/PWA/Electron all same pool; version check in lobby (mismatch = update prompt, never silent desync).

**Bots (3 difficulties, named village characters, not "CPU 1")**
- **Mali** (easy): reaction 450ms, mistake rate 25%, never uses optimal path.
- **Susjed** (normal): reaction 300ms, mistake rate 12%.
- **Gazda** (hard): reaction 180ms, mistake rate 5%, uses Majstor-feat strategies.
- Bots have personalities affecting style only (e.g. Baba bot is slow but never makes memory mistakes in Gatanje; Prase bot is fast but spills often) — difficulty numbers stay as above so it's fair.
- Bot difficulty auto-suggested: match the lowest human's recent win-rate so mixed-skill families stay close.

**Fairness & anti-grief**
- No player elimination before final 15s of any game (eliminated-feeling players quit party games); instead: respawn/stun/setback.
- Friendly-fire / sabotage only where the game explicitly says so (marked with ⚔ icon in intro); otherwise players pass through each other.
- Emotes mutable per player; chat = preset phrases only in public matchmaking ("Živjeli!", "Ajde!", "Baba!"), free text only in private rooms.
- Accessibility: colour-blind safe player colours + shapes (● ▲ ■ ◆) always paired, remappable keys, hold-vs-mash alternative for every mashing input, screen-shake toggle, subtitles for audio cues (roštilj sizzle = visual steam icon too).

---

## 5. The 8 Minigames

### 1. 🥃 NOŠENJE RAKIJE (Rakija Relay) — balance / physics
- **Fantasy:** Waiter crossing a crowded kafana with a tray of full rakija glasses while guests bump you.
- **Players/format:** 4P FFA (also 2v2 relay variant). **Duration:** 75s.
- **Controls:** Move (stick/WASD/touch-drag) + tilt tray (left/right or gyro optional). One button: "Živjeli!" toast — brief speed boost, big wobble risk.
- **Loop:** Pick up tray (4 glasses) at šank → cross arena dodging moving guests, dancing kolo circle, and a roaming prase → deliver to highlighted table → return for next tray. Glasses slide with acceleration; sharp turns spill. Spilled glass = empty slot until next tray; dropping whole tray (tilt past limit) = 3s stun + tray reset.
- **Raw score:** glasses delivered intact (full glass = 2 pts, half-spilled = 1). **Majstor feat:** 0 spills all game.
- **Multiplayer twists:** ⚔ bumping allowed — shoulder-check a rival to wobble their tray (cooldown 4s, you wobble a little too). 2v2: partners alternate legs of the relay, handoff zone in middle.
- **Baba pomaže:** +15% tray stability. **Assets:** kafana tables/guests, existing food/drink sprites.

### 2. 🔥 ROŠTILJ MAJSTOR (Grill Master) — order-matching / time management
- **Fantasy:** Four grill masters, one roštilj each, hungry svadba guests shouting orders.
- **Players/format:** 4P FFA, each own grill station (no direct interference). **Duration:** 90s.
- **Controls:** Move between grill slots / tap slot to flip; one button to serve. Touch: tap ćevap to flip, drag to plate.
- **Loop:** Orders appear as speech bubbles (e.g. "5 ćevapa + luk, bez ajvara!"). Ćevapi/pljeskavice/kobasice cook through stages raw→perfect→burnt (visual colour + sizzle icon). Flip at perfect, assemble exact order, serve before guest patience runs out. Wrong order = guest rejects, −time. Order complexity ramps every 20s.
- **Raw score:** points per served order (perfect-cooked item +2, good +1, burnt served = 0 and guest angry). Combo multiplier ×2/×3 for consecutive perfect orders, resets on mistake. **Majstor feat:** combo ×3 reached.
- **Multiplayer twists:** Shared ingredient crate in centre — grabbing the last kobasica denies rivals (soft sabotage, no ⚔). 1v3 variant: solo is head chef with bigger grill vs 3 helpers with small grills, team score vs solo ×1.6.
- **Baba pomaže:** guest patience +25%. **Assets:** existing Bosnian food sprites — this is the flagship food game.

### 3. 🐷 PRASE NA RAŽNJU (Spit-Roast Pig) — rhythm / timing
- **Fantasy:** Turning the spit at exactly the right speed while the whole village judges your prase.
- **Players/format:** 4P FFA. **Duration:** 60s.
- **Controls:** One button / tap / stick rotation — press in rhythm with the turning indicator; hold to baste (limited sauce meter).
- **Loop:** Each player turns their own ražanj. A timing ring pulses; pressing in the golden zone = perfect turn (even browning), early/late = uneven (one side pale, one side dark). Random events: wind gust (fire flares — baste now or burn), prase slips (mash/hold to re-secure), Baba tastes and comments. Final 10s: "Služi!" — stop in the golden zone for serving bonus.
- **Raw score:** evenness % + perfect turns; burnt patches subtract. Judged 0–100 like a village jury with scorecards (comedy presentation). **Majstor feat:** ≥95 evenness.
- **Multiplayer twists:** Pure parallel race — tension from seeing rivals' pigs brown. Co-op: 4 players turn one giant prase, each controls one quarter-turn; sync or it wobbles.
- **Baba pomaže:** golden zone 20% wider. **Assets:** prase sprite rotates, browning via palette swap (no blob shading).

### 4. 🔮 BABINO GATANJE (Baba's Fortune) — memory
- **Fantasy:** Baba lays tarot-like village cards (šljiva, vuk, svadba, novac, smrt…) and lies about one of them.
- **Players/format:** 4P FFA turn-based within real-time timer. **Duration:** ~75s (6 rounds of flips).
- **Controls:** Move cursor / tap card to flip; one button to accuse ("Baba laže!").
- **Loop:** 4×4 grid face-down. On your turn flip 2 cards; match = keep pair + flip again; miss = cards flip back, next player. **The twist:** exactly one card per game is Baba's lie — it changes identity when flipped the second time. Accusing correctly (button before flipping, once per game) = +3 pts and Baba cackles; wrong accusation = skip next turn.
- **Raw score:** pairs kept (1 pt each) + correct accusation bonus. **Majstor feat:** win with zero missed flips.
- **Multiplayer twists:** Everyone watches everyone — memory + reading Baba. Online: turn timer 8s, timeout = auto-flip random. 2v2: partners share pairs, can ping a card (visible only to partner).
- **Baba pomaže:** one free peek at 2 cards at game start. **Assets:** card faces = existing item/character icons, big readable silhouettes.

### 5. 🥬 SARMA TORNJEVI (Sarma Stacking) — physics stacking
- **Fantasy:** Stacking sarma, kupus heads and lonci into the tallest tower for the slava table before it topples.
- **Players/format:** 4P FFA, side-by-side towers. **Duration:** 75s.
- **Controls:** Move crane left/right, one button to drop; rotate piece (second button / tap sides).
- **Loop:** Pieces drop from a swinging crane (sarma rolls = stable, kupus head = round/rolly, lonac = wide/heavy, paprika = tiny filler). Physics stacking; tower height measured at buzzer, but pieces that fall off the table are lost. Wind gusts telegraphed 2s ahead (flags flap). Final 5s: "Ne diraj!" — hands off, tower must survive.
- **Raw score:** stable height in cm at end (fallen pieces don't count). **Majstor feat:** tower survives final 5s with zero pieces lost all game.
- **Multiplayer twists:** ⚔ optional "potres" — once per game, stomp to shake rivals' tables slightly (they get warning icon; using it shakes yours a little too). Co-op: one shared mega-tower, alternating drops.
- **Baba pomaže:** crane swing 20% slower. **Assets:** food sprites with simple rigid-body physics (reuse Descent town collision conventions).

### 6. 🐺 BJEŽI OD VUKODLAKA (Run From the Vukodlak) — arena survival, 1v3
- **Fantasy:** One player IS the vukodlak under a full moon; three villagers with baklje (torches) try to survive / drive it off.
- **Players/format:** 1v3 asymmetric (role rotates each time this game appears in a match so everyone plays vukodlak). **Duration:** 75s.
- **Controls:** Move + dash (villager) / lunge (vukodlak, cooldown, telegraphed howl + shadow). Villager button: throw češnjak (garlic) — brief vukodlak slow, limited ammo, refill at crkva bell zone.
- **Loop:** Vukodlak tags villagers → they become "zaraženi" (slowed, spooky) and after 10s turn into mini-vukodlaci who can tag others but score less. Villagers score per second survived + bonus for ringing the church bell (channel 3s in centre, risky). Vukodlak scores per tag + full-team conversion bonus.
- **Raw score:** villagers = survival seconds + bell bonuses; vukodlak scored on same scale (tags × 15s-equivalent) so SP placement works across roles. **Majstor feat:** survive full time untouched, or convert all 3 before 45s.
- **Multiplayer twists:** This is the asymmetric flagship — balance target: vukodlak wins (1st place) ~30% vs equal-skill villagers. FFA variant "Svi vukodlaci": everyone tags, last human standing wins.
- **Baba pomaže:** applies to last-place player whichever role (extra garlic / shorter lunge cooldown). **Assets:** folklore enemy sprites from Campaign, moonlit village arena.

### 7. 🎻 KOLO LUDILO (Kolo Madness) — rhythm / dance
- **Fantasy:** The whole village in a kolo circle, violin speeding up, whoever breaks step is out of the circle (but not out of the game).
- **Players/format:** 4P FFA. **Duration:** 60s, tempo ramps 90→160 BPM.
- **Controls:** 4 directions (arrows/WASD/swipe/tap quadrants) matching step prompts on the beat; one button for "OPA!" shout on golden beats.
- **Loop:** Step prompts (← → ↑ ↓, later doubles) scroll to the beat ring; hit on-beat = Perfect/Good, miss = stumble (character flails, combo resets). Golden beats: shout OPA together — if ≥3 players hit it, everyone gets harmony bonus (encourages listening, funny in local play). Folk band visually speeds up; Baba conducts.
- **Raw score:** Perfect 3 / Good 1 / Miss 0, combo multiplier up to ×2. **Majstor feat:** full combo (zero misses).
- **Multiplayer twists:** Characters dance in one shared circle — your stumble visually bumps neighbours (no score effect, pure comedy). 2v2: pair scores combined, synchronised perfects bonus.
- **Baba pomaže:** timing window +30ms. **Audio:** original folk-style loop, generated/recorded in-house — no ripped music; visual beat ring always present (playable muted).

### 8. 🧺 PIJACA BLAF (Market Bluff) — bidding / deception
- **Fantasy:** Saturday pijaca. A mystery crate (could be vrhunski sir… or truli kupus). Everyone bids čepovi; Baba the seller hints — and sometimes lies.
- **Players/format:** 4P FFA. **Duration:** ~90s (5 crates).
- **Controls:** Bid +/− buttons or slider; one button "Kupujem!" (lock bid) / "Prolaz" (pass).
- **Loop:** Each crate: Baba gives a hint ("Ovo je sir od mog brata, majke mi!") with a reliability tell regulars can learn (she touches her nose when lying — subtle animation). Players secretly bid 0–20 čepovi from a 50-čep purse, reveal simultaneously, highest bid wins crate and pays; crate value revealed (0–40). Overpaying for rotten kupus is the comedy. Final crate is "Babin specijal" — double value range, Baba always lies about it (known rule, mind games).
- **Raw score:** final purse + crate values − bids paid. **Majstor feat:** win a crate for ≤ half its value twice.
- **Multiplayer twists:** The social/deception game — best with humans, bots bid by personality (Gazda bot overbids, Baba bot snipes). Online: 10s bid timer, preset taunt phrases during bidding. No real-money anything, čepovi are in-game only and reset each game (purse ≠ meta currency).
- **Baba pomaže:** last-place player gets one true hint whispered ("Baba ti šapće…") per game. **Assets:** pijaca stalls, food crates, Baba character.

**Coverage check:** balance/physics (1), time-management (2), timing (3), memory (4), stacking physics (5), asymmetric chase (6), rhythm (7), deception/bidding (8) — eight distinct verbs, no two games play alike, every one is village/kafana/food/folklore, none needs new character art.

---

## 6. Implementation Notes (existing stack: HTML/CSS/JS, Canvas 2D, LocalStorage, PWA/Electron)

- **One shared minigame framework:** each game = module implementing `init(seed, players) / update(dt, inputs) / render(ctx) / getScores() / getStats()`; framework owns lobby, countdown, SP conversion, results, rewards, bot input injection, online input sync. Adding a 9th game later = one module, zero framework changes.
- **Deterministic sim:** fixed timestep 60Hz, seeded RNG (same as Campaign seeded runs) — required for online host-authority and Daily Challenge fairness.
- **Input abstraction:** per-seat action map (`moveX, moveY, action1, action2`) from keyboard/gamepad/touch/bot/network — minigames never read raw devices.
- **Save:** LocalStorage profile (Čepovi, Šljive, unlocks, achievements, per-game stats/win counts) with versioned migration, same conventions as main save; export/import includes IVEKOVO profile.
- **Performance:** single-screen arenas, sprite reuse, particle caps; target 60fps on mid phone, Dynamic Island / safe-area insets respected, buttons only at top except context action (per Utvrda rules).
- **Testing per game:** bot-vs-bot sim 1,000 matches (win-rate spread by difficulty, average duration, Majstor feat rate target 5–15%), then human playtest — sim-verified ≠ fun-verified; do not ship on sim alone.

## 7. Open Decisions for Matija
1. Online at launch, or local+bots first (recommended: local+bots first, online as update — framework already supports it)?
2. Zlatna Kuhača cross-mode item: approve entering Campaign pool, or keep IVEKOVO rewards purely cosmetic?
3. Pijaca Blaf bot tells: is Baba's nose-touch tell too subtle / just right?
4. Tournament size 4 or 8 as default?
