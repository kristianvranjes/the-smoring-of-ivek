# IVEKOVO — New Rooms Design: Jezero / Groblje / Šuma / Pizzeria

Design spec for expanding IVEKOVO from 4 locations (Trg, Kafana, Plac, Breg)
to 8. Written against the current build: 960×600 canvas, code-drawn art in
`client/src/draw.ts` (helpers `box/circ/tri/line/tree/pine/lamp/house/signpost`,
outline `#2a1a12`, big-head/tiny-body characters), tap-to-walk + tap-to-interact
in `client/src/App.tsx`, EN/HR strings, kuna coins, emotes, one wandering NPC
per location, signpost travel + map travel.

## Global rules (all four rooms)

- **Identity first:** each room must read in one second at phone size and not
  duplicate an existing room. Jezero = summer water (Breg is the frozen one),
  Groblje = quiet dusk (not horror), Šuma = deep green folklore, Pizzeria =
  warm red/cream interior (Kafana is brown/green with stage + jukebox).
- **Layout grammar:** backdrop (y 0–~320, non-walkable scenery) / walk band
  (y ~318–556) / foreground props. Spawn bottom-center-ish, clear of obstacles.
  Every obstacle rect must match a drawn prop; no invisible walls, no
  decorative floor clutter in the walk path.
- **Social core:** open floor in the middle-lower area stays empty for groups
  to gather, chat and emote. Props hug the top and sides.
- **One NPC per room**, elliptical wander path that never crosses an obstacle,
  4 EN + 4 HR lines, name tag green like existing NPCs.
- **Three interactions per room:** one signature interaction (gold "!" hint),
  one sit spot, one flavour tap. Signature interactions that move kuna go
  through the server `interact` action (like fountain/jukebox) with a cooldown;
  flavour taps are client-only toasts/emotes.
- **Travel:** map gains 4 cards (grid 2×4 on phone, scrolls if needed).
  In-world signpost chain so the village feels connected:
  Trg → Groblje (church path), Plac → Šuma, Breg → Jezero, Kafana → Pizzeria.
  Each new room has a return signpost. Existing rooms each gain one signpost.
- **Palette discipline:** reuse existing hexes where possible
  (`#e8a91c` gold, `#b23a2e` red, `#2e6b4f` green, `#f4e3c2` cream,
  `#5a3d26` wood, `#8fd0f0` sky) + at most 2 new signature colours per room.
- **Animation budget:** 2–3 ambient motions per room (water, fireflies,
  candle flicker, oven flame), all cheap sine/particle loops like snow/clouds.
- **Sound:** reuse `tone()` blips; one signature jingle per room max.
  No new audio files.

---

## 1. JEZERO — "Ljeto na vodi" / "Summer by the water"

**Fantasy:** the village swimming/fishing spot in high summer. The warm twin
of Breg's frozen lake — same water, opposite season. Bright, lazy, splashy.

**Palette:** sky `#8fd0f0`→`#dff3e4` (same as Trg), water `#3fa8d8` /
deep `#2b7fb8`, sand `#eed9a8`, reeds `#4d9153`, dock wood `#8a5a34`,
accent lifebuoy red `#c22e2e` + white.

**Layout (960×600):**
- Backdrop: sun top-left, drifting clouds (reuse Trg cloud code), far shore
  hills (reuse Trg ellipses, greener), 2–3 pines + leafy trees on far shore,
  tiny distant rowboat silhouette drifting slowly left-right.
- Water occupies y ~250–430 as a big rounded shape spanning x 60–900,
  i.e. the lake is the room's centrepiece, not a corner prop (Breg's lake is
  a small ellipse bottom-right; this one dominates). Animated ripple rings +
  sparkle dashes; a couple of ducks (reuse chicken body shape, white/yellow
  beak) paddling in a slow ellipse — the room's "animal", like Trg's cat/chicken.
- Wooden dock from bottom-centre shore into the water: planks x 430–530,
  y 400–520, posts + rope. Walkable — the one place you stand "on" the lake.
  Fishing spot at dock end (480, 415).
- Sandy shore foreground y 430–600 left and right of dock: picnic blanket
  (red/white checks) left (170, 500) = sit spot for 2; beach umbrella +
  towel right (770, 495); lifebuoy on a post (640, 455); reeds + rocks at
  water edges; bucket & spade near blanket (flavour).
- Signpost bottom-left "← BREG" (the thawed path), spawn (480, 545) at dock foot.

**Walk/obstacles:**
- WALK `{x:40, y:400, w:880, h:156}` for shore + dock handled by obstacle
  carve-outs: water left `{x:60,y:300,w:360,h:130}`, water right
  `{x:540,y:300,w:360,h:130}` — dock corridor x 420–540 stays open.
  (Verify tap-to-walk pathing: straight-line movement + axis-slide already
  handles this; walking into water edge slides along shore, acceptable.)
- Obstacles: umbrella pole `{x:758,y:452,w:24,h:40}`, lifebuoy post
  `{x:628,y:438,w:24,h:34}`, picnic basket `{x:120,y:478,w:36,h:26}`.
  Blanket itself walkable (sit spot).

**NPC — Ribar Šime** (fisherman): straw hat (hat 3), green shirt, sits/wanders
slowly along shore right side cx 700 cy 520 rx 90 ry 18, speed 0.07.
Lines: fish are biting / the big one got away in '98 / ducks run this lake /
Breg ice is just the lake sleeping. (HR equivalents, dialect-light.)

**Interactions:**
1. **Fishing (signature, server `interact: "fishing"`, 20s cooldown):**
   tap dock end → walk there, cast animation (emote point + line arc drawn
   1.2s), outcome roll: small fish +1 kuna (sold to Slavica), big fish +3,
   old boot 0 ("someone's boot. Size 43."), golden fish +5 rare,
   nothing ("the fish are on lunch break"). Toast EN/HR per outcome.
2. **Picnic blanket:** tap → walk + sit emote. Toast: "Burek crumbs. Someone
   was here before you."
3. **Lifebuoy / umbrella:** tap → splash toast + laugh emote
   ("You dip your toes. The lake approves.").

**Map card:** bg `#bfe6f7`, sub EN "Swimming, fishing & ducks" / HR
"Kupanje, ribolov i patke".

---

## 2. GROBLJE — "Tiho, ali naše" / "Quiet, but ours"

**Fantasy:** the village graveyard behind the church at dusk. Peaceful,
slightly funny, zero horror. Balkan graveyards are social places — candles,
benches, gossip about the deceased. Respectful humour only: no jump scares,
no skeletons, no mocking real death. The joke is village life continuing.

**Palette:** dusk sky `#5a4a7a`→`#e8a87c` (new), grass `#3f6b4a` dark,
stone `#b9c4c9` / `#8fa3ab`, candle glow `#ffd873`, cypress `#1f4a38` (new),
iron fence `#33302e`.

**Layout:**
- Backdrop: dusk gradient, low sun / early moon, church silhouette left
  (reuse Trg tower, darkened, one lit window), distant hills dark green,
  a few stars fading in top.
- Cypress trees (tall dark teardrops — new simple shape: stacked ellipses or
  one tall tri+circ) at x 120, 840 and mid-back; they are THE silhouette of
  this room.
- Rows of gravestones in the mid-band y 330–450: 2 rows × 5 stones, varied
  heights/tilts (±3°), each with a tiny carved line + flower pot or candle
  jar at base. One big family tomb centre-back (480, 350) with roof slab —
  the landmark. Stones are obstacles; aisles between rows stay walkable so
  players can stroll the rows.
- Wrought-iron fence + gate along the bottom edge (foreground, low) with
  stone pillars; gate gap centre = visual entrance. Path of pale gravel
  from gate to family tomb.
- Candle stand (iron rack with rows of red glass jars) right side (770, 470)
  = signature interaction. Bench left (170, 490) = sit spot. Old water pump /
  watering cans near gate (flavour, real graveyard detail).
- Fireflies drifting (reuse snow particle code, warm colour, slow) — dusk magic.
- Signpost by gate "TRG ↓", spawn (480, 545) inside gate.

**Walk/obstacles:**
- WALK `{x:40, y:330, w:880, h:226}`.
- Obstacles: each gravestone row as 2 long rects with aisle gaps, family tomb
  `{x:420,y:322,w:120,h:52}`, candle stand `{x:724,y:448,w:92,h:40}`,
  bench `{x:124,y:472,w:92,h:22}`, cypress trunks small rects.
  Keep at least 70px aisles; test tap-to-walk to every interaction.

**NPC — Grobar Joža** (gravedigger/caretaker): šubara (hat 2), dark green
tracksuit, slow wander cx 480 cy 505 rx 190 ry 22, speed 0.06 — he tends
the paths. Lines: everyone here is resting, nobody complains / he knows
every family story / candles keep the place warm / the cypresses are older
than the village. Warm, not spooky.

**Interactions:**
1. **Light a candle (signature, client-only, no kuna):** tap candle stand →
   walk there, a new candle jar lights up with flicker + glow for the rest
   of the visit (local state, resets on leave — or persist per-player later).
   Toast rotates: "For someone you miss." / "The flame stands straight.
   Good sign." Quiet tone, no reward farming. Gold "!" hint here.
2. **Read a gravestone (flavour, rotating epitaphs):** tap any stone →
   toast with a gentle village epitaph: "Here rests Dida Pero. He finally
   won the argument." / "Baba Anka — her sarma is still talked about." /
   "Unknown hero of the 1974 harvest." 6 epitaphs EN/HR, cycle per tap.
3. **Bench:** sit emote. Toast: "Best sunset in the village. They knew."

**Map card:** bg `#d8cfe8`, sub EN "Candles, cypresses & quiet" / HR
"Svijeće, čempresi i tišina".

---

## 3. ŠUMA — "Gdje šuma šapće" / "Where the forest whispers"

**Fantasy:** deep Balkan forest at golden hour — folklore edge (vila,
mushrooms, carved signs) but still a hangout: campfire clearing in the middle.
Darker and denser than Plac/Breg tree dressing; the trees ARE the walls.

**Palette:** canopy greens `#2e6b4f` / `#1f4a38` / `#4d9153`, trunk `#4a3524`,
clearing grass `#6cab68`, path dirt `#c9a86a`, mushroom red `#c22e2e`,
firefly/fire gold `#ffd873`, sky sliver `#f7dfae` (golden hour, mostly hidden).

**Layout:**
- Backdrop: layered tree wall — back row of dark pines (reuse `pine`, no snow)
  y-base ~330 across full width, mid row leafy trees offset, canopy blobs
  hanging from top corners framing the scene (foreground vignette). Light
  shafts: 2–3 translucent gold triangles from top, very subtle.
- Clearing centre: campfire (stone ring + logs + animated flame, reuse Kafana
  fireplace flame shapes) at (480, 465) with log benches around = social heart,
  sit spots. This is where groups gather; keep 260px clear around it.
- Dirt path entering bottom-left, curving to clearing, exiting top-right
  (visual only). Carved wooden signpost cluster at path entry (120, 520):
  arrows "TRG", "?", "NE IDI TAMO" (don't go there — pointing into dark trees,
  pure flavour joke).
- Mushroom patch right (760, 500): cluster of red-cap mushrooms, one
  occasionally golden = signature interaction. Fallen log left (180, 440)
  with moss + a carved face? Keep simple: log + axe stuck in stump (flavour).
- Hanging lanterns from branches (2, reuse lamp glow), fireflies everywhere
  (more than Groblje, greener-gold), owl silhouette on a branch top-right
  that blinks (two dot eyes toggling) — small delight, cheap.
- A tiny shrine / carved totem back-left (250, 360): stacked stones + red
  ribbon — folklore flavour tap.
- Signpost bottom-left "← PLAC", spawn (300, 545) on the path.

**Walk/obstacles:**
- WALK `{x:40, y:350, w:880, h:206}` (tree wall blocks top).
- Obstacles: campfire `{x:442,y:440,w:76,h:44}`, fallen log
  `{x:120,y:428,w:130,h:30}`, stump `{x:640,y:420,w:44,h:36}`,
  shrine `{x:222,y:338,w:56,h:40}`, mushroom patch edge
  `{x:724,y:486,w:80,h:30}` (tap target in front of it).
  Log benches walkable-adjacent sit spots (tap → sit facing fire).

**NPC — Lugar Pero** (forester): green tracksuit (shirtStyle 2), cap (hat 1),
wander cx 620 cy 520 rx 130 ry 24 speed 0.09. Lines: mushrooms know when
you're looking / the owl reports everything / vila dances here on Fridays,
allegedly / never whistle in the forest at night. Folklore played straight-faced.

**Interactions:**
1. **Mushroom picking (signature, server `interact: "mushrooms"`, 25s
   cooldown):** tap patch → outcome: basket of vrganji +2 kuna (Slavica buys),
   one perfect mushroom +1, "only the red ones with dots. Pero shakes his
   head." 0, rare golden mushroom +6. Never poison/death — it's a hangout.
2. **Campfire:** tap log bench → sit emote + toast rotating campfire lines
   ("Someone should tell a story." / "The fire crackles in agreement.").
3. **Shrine / signpost:** tap → folklore toast ("A red ribbon for luck.
   It seems to work.") / signpost reads itself ("'NE IDI TAMO.' Noted.").

**Map card:** bg `#cdeac0` (darker than Plac: `#a8d8a0`), sub EN
"Campfire, mushrooms & folklore" / HR "Logorska vatra, gljive i predaje".

---

## 4. PIZZERIA — "Vruća peć, hladno piće" / "Hot oven, cold drinks"

**Fantasy:** the village pizzeria — Kafana's friendly rival. Where Kafana is
brown wood + stage + jukebox, Pizzeria is cream/red checkerboard + glowing
wood-fired oven + open kitchen counter. You watch your pizza being made.
Interior, warm, appetising. Name on the wall: "PIZZERIA KOD IVEKA".

**Palette:** wall cream `#f7ead0`, checker floor cream `#f4e3c2` / red
`#b23a2e`, oven brick `#a34a34`, oven fire `#e8731c`/`#f2c230`,
tablecloth red-check, basil green `#2e6b4f`, scooter red `#c22e2e`.

**Layout:**
- Back wall: big arched wood-fired oven centre-back (480, 210) — brick dome,
  black arch mouth with animated flame + glowing coals, chimney, stacked
  firewood beside it. THE landmark; visible from everywhere.
- Open counter left-back (x 60–360, y 300): glass display with pizzas on
  trays (circles with topping dots), hanging menu board above with 4 items
  + prices in kuna (drawn text, EN/HR same — pizza names travel well:
  Margherita / Slavonska / Burek-Pizza / Kod Iveka specijal).
- Right wall: framed photos (reuse Kafana photo frames, pizza/Italy-postcard
  colours), a clock, string of garlic + dried peppers hanging (Balkan kitchen
  detail), "PIZZERIA KOD IVEKA" sign in display font over the oven.
- Floor: red/cream checkerboard (perspective-flattened rows), worn rug none —
  checkers are the identity. 3 round tables with red-check cloths
  (200,460) (480,500) (740,460), chairs, a pizza + drinks on each (reuse
  Kafana table code, swap cloth colour + pizza top).
- Delivery scooter parked bottom-right foreground (830, 530): red Vespa-ish
  silhouette, delivery box on back = flavour tap (honk). Crates of tomatoes
  + flour sacks by the counter. Basil pots on windowsill left.
- Door bottom-centre with striped awning visible inside? Keep simple:
  doorway arch bottom-left with signpost "KAFANA ←" (rivalry joke: the two
  doors face each other). Spawn (480, 545).

**Walk/obstacles:**
- WALK `{x:46, y:330, w:868, h:226}` (same as Kafana).
- Obstacles: counter `{x:56,y:296,w:310,h:52}`, oven front
  `{x:396,y:300,w:168,h:44}`, tables 3× `{x:tx-48,y:ty-20,w:96,h:40}`,
  scooter `{x:782,y:500,w:100,h:44}`, crates `{x:640,y:318,w:70,h:34}`.

**NPC — Pizza majstor Dario:** white shirt, red scarf accessory (accessory 3
reads as neckerchief), hairStyle 1, wander behind counter cx 210 cy 330
rx 90 ry 8 speed 0.12 (he works the counter; keep his path out of player
obstacles — NPCs don't collide, but visually he must stay behind counter).
Lines: dough rises, people should too / Slavonska has kulen, obviously /
Željko's coffee is fine, his pizza opinions are not / oven is 450 degrees
of love. Kafana rivalry = running gag across both rooms' NPCs.

**Interactions:**
1. **Order a slice (signature, server `interact: "pizza"`, cost 3 kuna,
   15s cooldown):** tap counter → Dario serves rotating special, toast:
   "Margherita, still bubbling. -3 kuna." / broke outcome: "Dario: 'Pay
   Željko first. Then we talk.'" (ties economy + rivalry). Small chance
   "on the house" free slice. This is the village's first kuna sink —
   balances fountain/fishing/mushroom faucets.
2. **Table:** tap → sit emote, toast "The chair wobbles. Every pizzeria
   has one. You found it."
3. **Scooter:** tap → honk (two-tone `tone()`), toast "Beep beep. Pizza
   waits for no one." + point emote.

**Map card:** bg `#f7d9b8`, sub EN "Wood-fired pizza & rivalry" / HR
"Pizza iz krušne peći i rivalstvo".

---

## Cross-room systems

- **Bulletin board** gains 4 lines (one per room), e.g. "JEZERO: Šime swears
  the golden fish is real." / "PIZZERIA: Dario vs Željko, round 12."
- **Economy:** faucets = fountain (existing), fishing, mushrooms;
  sink = pizza. Daily +5 stays. Cooldowns server-side like jukebox.
- **Counts/map:** `counts` object + map grid extend to 8; total online sums all.
- **Chat/emotes/presence:** work unchanged per location (already location-scoped).

## Implementation checklist (for the builder)

1. `draw.ts`: `LocationId += "jezero"|"groblje"|"suma"|"pizzeria"`;
   WALK/OBSTACLES/SPAWNS entries; `drawJezero/drawGroblje/drawSuma/drawPizzeria`;
   new helpers as needed (`cypress`, `gravestone`, `duck`, `campfire`,
   `pizzaOven`, `scooter`) in the same chunky-outline style; 4 NPCs in `NPCS`;
   `drawScene` dispatch. Add 1 signpost to each existing room
   (Trg→Groblje near church, Plac→Šuma left, Breg→Jezero right, Kafana→Pizzeria).
2. `App.tsx`: LOC_NAMES + map card colours; STR EN/HR (toasts, bulletin,
   stall-style lines); interact hints per room; tap zones in `onCanvasTap`
   (walk-to points in front of obstacles, never inside them); counts default.
3. `server/src/actions.ts`: LOCATIONS += 4; counts schema + init;
   `interact` kinds `fishing|mushrooms|pizza` with cooldowns + outcomes
   (mirror fountain implementation); pizza cost/broke/on-the-house.
4. `server/src/schema.ts`: location enums += 4 (players + messages).
   No migration needed if enum is app-level text — verify.
5. Verify: every tap target reachable (walk-to point outside obstacles),
   NPC paths don't cross props visually, phone viewport map grid 2×4 fits,
   HR strings with diacritics (Šuma, Groblje fine; ids stay ASCII).
6. Screenshot each room at phone size for Matija's yes/no before stacking
   more visual layers (standing rule).

## Open choices for Matija (one line each)

- Pizzeria name "Kod Iveka" — or his own name for it?
- Groblje dusk (proposed) vs daytime — dusk reads instantly different from Trg.
- Fishing/mushroom kuna amounts assume fountain economy; tune after playtest.
