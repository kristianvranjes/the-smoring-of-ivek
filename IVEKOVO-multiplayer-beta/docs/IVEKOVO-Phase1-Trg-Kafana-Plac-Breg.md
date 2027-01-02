# IVEKOVO — Phase 1 Rooms: Trg / Kafana / Plac / Breg

**Status:** Original design spec, ready to implement. No copied assets, characters, layouts, music or names from reference games. All art drawn in the existing Smoring style: big round head, large black eyes, tiny body, thick dark outline, readable silhouette at phone size, no blob VFX.
**Fit:** Works as (a) a 4-room cluster inside a campaign floor, or (b) the first walkable quarter of Ivekova Utvrda / a Descent expedition node. Same room data, two entry points. No new mode.
**Room standard:** Fixed 720×540 room, letterboxed, never stretched. Playable inset x 72–648, y 84–492. Grid 12×8 cells of 48 px for placement/collision authoring (cell coords below are col 0–11, row 0–7 inside the inset). Doors centred on walls. Mobile twin-stick unchanged; interact = walk into / tap the single context button that appears bottom-centre above the attack slider, never covering it. Safe-area inset respected at top.

---

## 1. The cluster loop (why these four, in this order)

```
        BREG  (climb / combat / viewpoint reward)
          |
TRG —— KAFANA   (hub —— rest, buff, gamble)
  |
 PLAC         (trade, crafting inputs, theft risk)
```

- **Trg** is the safe hub and quest board. No combat on first entry. It teaches the cluster in 10 seconds: fountain centre, notice board, three visible exits, one locked gate to Breg.
- **Kafana** is rest + risk: heal/buff for KM, a card-gamble, and a fight you can accidentally start. You leave stronger or poorer, never both for free.
- **Plac** is economy: buy ingredients cheap, sell loot, one honest stall, one shady stall, theft with consequences.
- **Breg** is the test: a short uphill gauntlet ending in a miniboss on the viewpoint. Clearing it opens the shortcut back to Trg and stamps the cluster complete.

**Phase 1 objective — "Tri pečata" (Three Stamps):** Breg gate needs any **2 of 3** stamps, so no single room is mandatory grinding:
1. **Kafanski pečat** — win one gamble hand OR pay the tab of a stranger (12 KM).
2. **Placarski pečat** — complete one honest trade (buy+sell) OR return a dropped wallet found in Plac.
3. **Trg pečat** — feed the fountain pigeons 3 crumbs (dropped by Plac bread stall / Kafana table) OR ring the Trg bell at the correct moment in the bell mini-event.

Reward for clearing Breg: **1 pedestal item** (from the cluster pool §7), +20 KM, shortcut gate permanently open in that run, and the Trg fountain starts healing ½ heart once per floor thereafter. This respects the floor item cap: the Breg pedestal counts as one of the floor's items; if the cap is already reached, it converts to +30 KM + 1 bomb + 1 key, shown honestly on the pedestal as those pickups — never an empty pedestal.

**Seeded variation:** Each room has variants A/B/C chosen by run seed. Variant changes prop/enemy placement only — never door positions, never the objective logic. A player who learned the room can still read it.

---

## 2. Shared rules for all four rooms

- **Pedestal rule:** Every collectible item sits on a pedestal with its real loaded sprite. If a sprite fails to load, that item is removed from the pool for the run. Pickups (KM, hearts, bombs, keys, crumbs) may drop loose; items may not.
- **No decorative floor PNGs** the player walks over. Every prop is either collidable, interactable, or a flat ground texture (stone, boards, dirt) that reads as ground.
- **VFX:** Small clear silhouettes matching their name — a lightning effect is a jagged bolt, a smoke puff is 3 stacked circles, a coin sparkle is a 4-point star. Effects spawn **on the enemy at hit**, with a distinct tear trail per attack style. Characters do not wobble while attacking; walking is subtle, feet grounded.
- **NPCs:** Stand on paths/plaza spots, idle = 2-frame breathing + occasional look-around. They never wander into doorways or block a path (occupancy grid, BFS door validation like Utvrda: every door must path to every other door with NPCs at home spots).
- **Combat lock:** Doors lock only during an active fight the player started or a Breg wave. Trg/Kafana/Plac never lock on entry.
- **Sound (all original, synthesized/recorded in-house):** Trg = distant bell + pigeon flutter; Kafana = muffled accordion loop at low volume, glass clinks; Plac = crate thuds, scale ding; Breg = wind rising with height, goat bell. No licensed/raw pack audio redistributed.
- **Palette (shared, per-room accent):** Base stone #6B6257, dark outline #1E1A17, warm wood #7A4A2B, roof red #9E3B2E, plaster cream #E8D9B8. Accents: Trg gold #D4AF37, Kafana amber #E09A3C + deep green #2E5B4F, Plac awning stripes red/white + teal #2E7F86, Breg grass #5C8A3C + sky dusk #3E5C7A. Lighting: warm centre, darker corners, no full-screen tint that hides sprites.

---

## 3. TRG — "Ivekov Trg" (hub)

**Fantasy:** A small Balkan town square at golden hour. Fountain, linden tree, notice board, one bench with an old man who knows everything and says half of it.
**Function:** Hub, quest board, stamp #3, tutorialisation, shortcut return point.

### Layout (variant A)
```
row0:  [bell post] . . . [BREG GATE ↑] . . . [linden tree]
row1:  . [bench+Stari] . . . . . . [notice board] .
row2:  . . . . . [FOUNTAIN 2×2] . . . . .
row3:  [PLAC ←] . . . [FOUNTAIN] . . . . [KAFANA →]
row4:  . . . . . . . . . [crumb spot] .
row5:  . [flower pots] . . . . . [flower pots] .
row6:  . . . [pigeon flock zone 3×2] . . . . .
row7:  . . . . . [entry ↓] . . . . .
```
- Fountain 2×2 cells centre (cols 5–6, rows 2–3), collidable rim, animated water = 3-frame sparkle arcs, not a blue blob. Sitting on rim (interact) = rest: +½ heart, once per floor, only after Breg cleared; before that, text: "Voda je hladna. Još nisi zaslužio."
- Notice board (col 9, row 1): interact opens the Tri pečata checklist + one rotating hint line. This is the only "menu" in the cluster; everything else is in-world.
- Bell post (col 0, row 0): bell mini-event — every ~40 s the bell glows and a soft tone plays; ringing it within 3 s of the glow = Trg pečat + pigeons scatter in a ring (pure visual, no damage). Ringing it wrong 3 times = Stari comments, nothing punishing.
- Pigeon flock zone (cols 4–6, row 6): 7 pigeons, each a tiny grey body + iridescent neck dot, peck/walk 2-frame. Dropping a crumb (interact when carrying ≥1) makes them converge; 3 crumbs total = Trg pečat. Pigeons are never enemies here.
- Stari na klupi (bench, col 1, row 1): NPC. Rotating lines that hint at real mechanics ("U kafani se ne pita za račun dok ne popiješ." = gamble hint; "Plac voli poštene. I one druge, al' kraće." = theft hint). One line per visit, never a wall of text, never a popup at room entry.

### Variants
- **B:** Market-day Trg — two extra flower stalls flank the fountain (collidable), pigeon zone moves to cols 2–4 row 5, Stari's bench mirrored right. Bell timing window 2.5 s.
- **C:** Evening Trg — lamps lit (warm radial glow, readable), fountain sparkle dimmer, pigeons roost on the linden (crumb drop point moves under tree), Stari gone home, his bench holds a dropped crumb.

### Enemies / hazards
None by default. Optional event (seeded 25%, once): "Golub s tuđim ključem" — one pigeon steals a key if you carry ≥2 and flies a slow circle; shoot it (any hit, no HP bar) to recover the key + 5 KM. It never steals your last key, never triggers in the first 30 s, and is announced by a clear key-icon above the pigeon, not a popup.

### Rewards
Trg pečat; post-Breg fountain heal; Stari gives 1 crumb free on first talk.

---

## 4. KAFANA — "Kafana Kod Zadnje Šanse" (rest / buff / gamble)

**Fantasy:** Low ceiling, wood tables, green-shaded lamps, a counter with bottles that are silhouettes with labels, not brown blobs. Warm, slightly smoky — smoke is 3 drifting translucent circles near the ceiling, never obscuring sprites.
**Function:** Heal, temporary buff, gamble for stamp #1, optional bar fight with real consequences.

### Layout (variant A)
```
row0:  [bottle shelf] [bottle shelf] . [counter] [counter] [Željko] . [jukebox]
row1:  . . . . . . . . . .
row2:  [table+2 chairs] . . [table] . . [table+regular] .
row3:  [TRG ←] . . . . . . . . .
row4:  . . [table] . . [card table: 2 gamblers] . .
row5:  . . . . . . . [stranger with tab] .
row6:  [coat rack] . . . . . . [crumb table] .
row7:  . . . . [entry] . . . . .
```
- Counter (cols 3–4, row 0) + Konobar Željko behind it (existing character, old sprite style). Menu interact — three honest options, prices shown before choosing:
  - **Kava (6 KM):** +1 heart. Once per visit.
  - **Domaća juha (10 KM):** +2 hearts + remove one downside status (diarrhea/heartburn/heavy stomach/greasy hands) if present.
  - **"Za hrabrost" (8 KM):** +15% damage and +10% speed for the next 3 rooms, then −10% speed for 1 room (labelled downside, shown in the menu before buying). Stacks max once.
- Card table (cols 6–7, row 4): gamble mini-game, deliberately simple and readable — **"Viša–niža"**: a card is shown, pick Viša (higher) or Niža (lower), next card reveals. Stake 5 KM, win = 12 KM + Kafanski pečat (first win), lose = stake gone. Max 5 hands per visit, odds are fair 50/50 adjusted for shown card (no hidden house edge — the fun is variance, not a rigged sink). Cards are big white rectangles with a clear suit pip and number, readable at phone size.
- Stranger with tab (col 8, row 5): "Fali mi 12 KM za račun…" Pay it = Kafanski pečat + he tells you a true secret (points at the exact wall in Plac or Breg where a bombable crack is this run — real information, generated from the seed). Refuse = nothing happens; he orders another drink.
- Regular at table (col 9, row 2): if you shoot any table/bottle or use a bomb in Kafana, **bar fight** starts: Regular + 2 "Prijatelji od regulara" stand up. Enemies: chair-swing melee (clear arc telegraph, chair silhouette overhead before swing), bottle-thrower (bottle arcs, breaks into a small glass-shard hazard patch for 3 s, drawn as sharp triangles). Željko ducks behind counter, never fights, never dies. Winning: +15 KM dropped, Željko: "Ovo ide na tvoj račun." — menu prices +50% for the rest of the run. Losing/fleeing: doors unlock after 20 s, prices still +50%. The fight is always player-caused; it never ambushes.

### Variants
- **B:** Music night — jukebox playing, one extra regular, card table stake 8 KM / win 20 KM, "Za hrabrost" lasts 4 rooms.
- **C:** Quiet morning — no gamblers (stamp via stranger only, tab 9 KM), juha 8 KM, crumb table gives 2 crumbs, no bar fight (regular asleep, head on table, Zzz).

### Enemies
Only via bar fight (above). HP tuned early-game: Regular 60, Prijatelj 40 each; chair swing 1 heart, bottle ½ heart + shard patch ½ heart. No enemy spawns behind the counter or in doorways.

### Secrets
Bombable crack behind coat rack (col 0, row 6) → tiny cellar nook: 1 bomb + 1 key + a bottle-cap pickup worth 8 KM at Plac. Crack is drawn as a clear jagged line, subtly darker mortar — findable by looking, not by bombing every wall.

---

## 5. PLAC — "Plac" (market / trade)

**Fantasy:** Open-air market, striped awnings, crates, a big scale, produce drawn as recognisable silhouettes (tomato = red circle + green star top; pepper = curved horn shape; cabbage = layered green arcs) — never coloured blobs.
**Function:** Buy cheap, sell loot, stamp #2, theft risk/reward, ingredient inputs for later phases.

### Layout (variant A)
```
row0:  [honest stall 3 wide: Baba Ruža] . . [scale] . [shady stall 2 wide: Sumnjivi]
row1:  . . . . . . . . . .
row2:  [crates] . [bread stall] . . . [crates] . [wallet spot]
row3:  [TRG →] . . . . . . . . .
row4:  . [produce stall] . . [fountain pump] . [produce stall] .
row5:  . . . . . . . . [dog sleeping] .
row6:  [crates] . . [crumb sack] . . . [crates] .
row7:  . . . . [entry] . . . . .
```
- **Baba Ruža, honest stall** (cols 0–2, row 0): sells 3 rotating goods on small pedestals on her counter (pedestal rule applies even here): e.g. Srce (½ heart, 5 KM), Bomba (7 KM), Ključ (7 KM), Kruh (crumb ×2, 3 KM), seasonal ingredient (see below). Prices fair and fixed. She also **buys**: any pickup you don't need (bomb/key/heart) at 60% of her sell price, and bottle-caps at 8 KM. One honest buy + one sell (either order) = Placarski pečat.
- **Sumnjivi, shady stall** (cols 9–10, row 0): one pedestal item at 40% off the normal shop price, but the item is **"sumnjiv"**: 50% it works normally, 50% it carries a labelled downside from the existing downside list, revealed only after purchase, and the downside is shown in the pickup text immediately — a gamble the player chose with open eyes ("Možda radi. Možda ne."). He never sells items already in your build, never sells deal items.
- **Dropped wallet** (col 10, row 2, seeded position among 3 spots): pick up → choice prompt (in-world, two buttons): **Vrati** (return to Baba Ruža: Placarski pečat + she gives a free crumb + hint) or **Zadrži** (+18 KM, but Baba Ruža's prices +30% for the run and Stari on Trg knows: "Čuo sam za novčanik." — social consequence, no combat).
- **Theft:** Shooting a crate/stall or bombing in Plac starts **"Lopov!"**: stallholders shout (text bubble, no popup), the market dog (col 8, row 5, existing Surviving dog model) wakes and chases — fast, 30 HP, bite ½ heart, clearly telegraphed lunge. Other NPCs never fight. If you leave and return, dog is calm but prices +30% (stacks with wallet penalty max +50%). Crates broken by accident in a dog fight don't retrigger.
- **Crumb sack** (col 3, row 6): interact once = +1 crumb ("Uzeo si mrvice. Golubovi će znati.").
- **Ingredients (Phase 1 = collect, Phase 2 = cook):** 3 ingredient pickups exist now so the economy is real from day one — Rajčica, Paprika, Kupus — bought at produce stalls (4 KM each) or dropped rarely by Breg enemies. In Phase 1 they sell back for 6 KM at Baba Ruža (a small honest arbitrage if bought on a discount variant) and are banked in the save as "sastojci" count for the future cooking system. They are never dead weight: worst case they are +2 KM and a stamp path.

### Variants
- **B:** Discount day — Baba Ruža −20%, Sumnjivi absent ("Nije došao. Sumnjivo."), extra produce stall, wallet spot moves.
- **C:** Rain — awnings dripping (clear droplet lines), dog under awning (theft chase starts 2 s later), bread stall sells crumb ×3 for 3 KM, puddle patches are flat ground texture only (no slip mechanic — readability first).

### Secrets
Bombable crack behind crates (col 0, row 6): +14 KM in small coins + 1 ingredient. Stranger in Kafana can point here.

---

## 6. BREG — "Breg" (climb / gauntlet / viewpoint)

**Fantasy:** A grassy hill above the town: stone steps, a leaning pine, a small chapel-like shrine (original design, no real-world copy), goats, and a viewpoint with a telescope. Sky gets duskier as you climb — background gradient only, sprites stay readable.
**Function:** The cluster's combat test and payoff. Two waves + miniboss, shortcut unlock, pedestal reward.

### Layout (variant A) — vertical read, entered from south, viewpoint north
```
row0:  [shrine] . . [VIEWPOINT + telescope] . . [pine]
row1:  . . [pedestal spot — appears after boss] . . .
row2:  [rocks] . . . . . [goat pen fence] .
row3:  . . [steps] [steps] . . . .
row4:  [bush] . . . . . [bush] .
row5:  . . [broken cart] . . . . .
row6:  [fence] . . . . . [fence] .
row7:  . . . . [entry from Trg gate] . . . .
```
- Steps (cols 3–4, row 3) are a visual choke point, not a collision wall: wave enemies funnel through, teaching positioning. Rocks/bushes/cart are collidable cover (block enemy projectiles, not player tears — generous to the player, stated in the help line on the notice board).
- Goat pen (cols 8–9, row 2): 2 goats (Surviving goat model), decorative, bell sound when you pass. If a bomb explodes near the pen, goats jump the fence and wander the room for the rest of the visit — pure life, no damage, no blocking (they use path occupancy and yield).
- Telescope (col 5, row 0): interact after clearing = look at the town: brief framed view of Trg/Kafana/Plac rooftops (original drawn backdrop), + the exact location of one unopened secret in the cluster is marked with a glint. Before clearing: "Prvo raščisti breg."
- Shrine (col 0, row 0): interact, free, once per run: choose 1 of 2 small blessings — **Mirna ruka** (+10% accuracy/tear speed) or **Lagan korak** (+10% speed, −5% damage). Labelled trade-off, no hidden numbers.

### Waves (doors lock, clear telegraphs, no spawns on top of player)
- **Wave 1 — "Staza":** 3× **Divlji pijetao** (rooster: ground peck-charge, head-down telegraph, straight dash, 25 HP) + 2× **Vrabac gnjevni** (sparrow: slow sine flight, dives with a shadow marker on the ground before impact, 15 HP).
- **Wave 2 — "Kamenjar":** 2× **Kozlić tvrdoglav** (young goat: pauses, scrapes hoof = telegraph, headbutt charge that stuns itself on rocks/cart for 2 s — cover matters, 45 HP) + 2× pijetao.
- **Miniboss — "Čuvar Vidikovca"** (the Viewpoint Keeper): an old groundskeeper with a rake and a lantern, original character, big-head style, 220 HP (early-game scale; +8% HP per floor above the cluster's first appearance). Three readable attacks, each with a distinct silhouette telegraph:
  1. **Rake sweep:** rake raised high (silhouette), then a wide arc in front; safe behind him.
  2. **Lantern toss:** lantern arcs to a marked circle, breaks into a fire patch (drawn as 3 clear flame tongues) for 4 s.
  3. **Whistle (at 50% HP, once per 20 s):** summons 2 vrapci, max 2 alive from whistle.
  - At 25% HP he stops, sits on the viewpoint bench: "Dosta. Breg je tvoj." — fight ends without a death animation. Reward drops, pedestal rises at row 1 with a clear rise animation and light column (thin, not a blob). He becomes an NPC: one hint line + sells crumb ×2 for 2 KM forever.

### Variants
- **B:** Windy Breg — grass tufts lean, vrapci sine amplitude larger, lantern fire patches last 3 s (wind), telescope glint also marks the Kafana cellar.
- **C:** Dusk Breg — lanterns on posts lit, Čuvar starts with whistle available, shrine offers Mirna ruka / **Topla kapa** (+1 temporary heart that fades at floor end).

### Rewards
Pedestal item (§7) or cap-conversion pickups; +20 KM; shortcut gate Trg↔Breg open; fountain heal unlocked; Čuvar as NPC; telescope secret glint.

---

## 7. Cluster item pool (pedestal only, original)

| Item | Effect | Downside (labelled) | Pool |
|---|---|---|---|
| **Mrvica sreće** (Lucky Crumb) | Pigeons/sparrows occasionally drop a crumb or 1 KM when killed near you | — | Breg |
| **Kafanska žličica** (Kafana Spoon) | Tears leave a short steam trail; enemies in steam 10% slower | — | Breg / Sumnjivi |
| **Placarski ceker** (Market Bag) | +1 bomb and +1 key capacity effect: pickups worth +1 extra KM | Speed −5% | Breg / Sumnjivi |
| **Bregova kapa** (Hill Cap) | +1 heart container | — (rare) | Breg only |
| **Zvono s Trga** (Trg Bell, active) | Ring: nearby enemies stunned 1.5 s, 20 s cooldown, clear bell silhouette + ring waves | — | Breg / Sumnjivi |

Sumnjivi sells from this pool at 40% off with the 50% labelled-downside risk (§5). No deal items, no duplicates, sprite-load check before entering any pool.

## 8. Economy sanity (Phase 1 numbers)
- Expected KM entering cluster: ~15–35. Kafana heal 6–10, gamble stake 5, honest goods 3–7, wallet +18 (dishonest) vs stamp+hint (honest), bar fight +15 but +50% prices, Breg +20.
- A player who does everything honestly leaves with roughly what they brought, plus a buff, a stamp set, and a pedestal item. A greedy player leaves richer but with worse prices and no fountain goodwill. Neither path soft-locks: stamps have 3 routes, gate needs 2, and if a player somehow has 0 KM and no stamps, Stari offers "Posudi" — borrow 12 KM, repaid automatically from the next 12 KM picked up (shown in HUD as a small debt tag). No dead ends.

## 9. Implementation notes
- **Data shape:** one object per room: `{ id:'ivekovo_trg', doors:{N:'breg',E:'kafana',W:'plac',S:'entry'}, variants:['A','B','C'], props:[{type,x,y,w,h,collide,interact}], npcs:[...], waves:[...], secrets:[{wall:'W',cell:[0,6]}] }`. Variants = prop/enemy deltas on the base, not duplicate rooms.
- **State to save:** stamps{kafana,plac,trg}, pricesModifier, walletChoice, barFightDone, bregCleared, shortcutOpen, fountainHealUsed, debt, ingredients{rajcica,paprika,kupus}, shrineBlessing. All in existing save/meta structure; export/import codes carry them.
- **Validation before shipping:** BFS door-to-door pathing with props+NPC home spots; pedestal sprite-load audit; no enemy spawn within 2 cells of a door or the player; text at phone width (390×844 probe) with safe-area inset; zero console errors; screenshot each room at actual size and enlarged, check silhouettes (pigeon, rooster, goat, Čuvar's rake/lantern) read instantly.
- **Phase 2 hooks (designed now, built later):** cooking with banked ingredients at Kafana counter; Plac price changes by time of day; Breg night variant; Čuvar quest chain. Phase 1 must be fun without any of these.

## 10. What Phase 1 deliberately does NOT do
No new mode, no horizontal scrolling, no popup tutorials, no copied reference-game assets/layouts/music, no empty pedestals, no blob VFX, no mandatory grind, no punishment for refusing the wallet/gamble/fight. Every risk in IVEKOVO is one the player chose with the price shown first.
