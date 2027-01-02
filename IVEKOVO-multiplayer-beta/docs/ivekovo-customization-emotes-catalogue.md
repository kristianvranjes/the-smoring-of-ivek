# IVEKOVO — Customization & Emotes Catalogue

Design spec for expanding villager customization and emotes in IVEKOVO
(the social village: Trg / Kafana / Plac / Breg today, 8 locations with the
rooms expansion). Written against the current build in
`~/workspace/ts-spaces/ivekovo/`: 960×600 canvas, code-drawn art in
`client/src/draw.ts` (big round head r20, tiny body 30×23, outline
`#2a1a12`, helpers `box/circ/tri/line`), EN/HR strings, kuna coins,
server actions in `server/src/actions.ts`.

**Current state (the baseline this extends, nothing here is removed):**
- Appearance fields: `skin` (6 swatches), `hairStyle` 0–5 (Short, Spiky,
  Long, Bun, Bald, Mohawk), `hairColor` (9), `shirt` (10), `shirtStyle`
  0–2 (Plain, Stripes, Tracksuit), `pants` (7), `hat` 0–5 (None, Cap,
  Šubara, Straw hat, Santa hat, Crown), `accessory` 0–4 (None, Glasses,
  Sunglasses, Scarf, Gold chain). Everything is free today.
- 12 emotes: wave, dance, laugh, cry, sit, sleep, angry, celebrate,
  shrug, flex, clap, point. Timed ones last 3.6s; sit/sleep persist
  until movement. Emote = pose params (`bob/lean/armL/armR/jump/sit`)
  + optional floating marks (Zzz, HA!, angry cross).
- Economy: daily +5 kuna, fountain toss (EV ≈ −0.16, a mild sink),
  planned faucets fishing/mushrooms, planned sink pizza (3 kuna).
  There is currently **no shop and nothing to buy** — this catalogue is
  the kuna sink that gives the currency a purpose.

---

## 1. Design rules (non-negotiable)

1. **Nobody loses anything.** Every item free today stays free forever
   (grandfathered). Skin tones and basic colours are never paywalled —
   identity is free, *flair* costs kuna.
2. **Cosmetic only.** No stats, no speed, no gameplay advantage, ever.
   A rich villager looks funnier, not stronger.
3. **Readable at phone size.** Every item must read as a clear silhouette
   on the big-head/tiny-body villager at in-world scale (~90px tall).
   One bold shape + one accent colour max. No detail that disappears,
   no blob effects — floating marks are clear shapes (star, note,
   snowflake, leaf), same rule as Smoring VFX.
4. **Balkan village first.** Items come from kafana / plac / svadba /
   baba / lovac / ribar / folklore life, not generic fantasy loot.
   The joke is recognition: "that's my dida's šajkača."
5. **Prices shown before buying, no gambling.** No loot boxes, no
   random rolls, no expiring real-money anything. Kuna only, earned
   in the village. Seasonal items return every year.
6. **Try before you buy.** In the creator/shop, tapping a locked item
   previews it on your villager (preview only, marked with a price tag
   icon) — you see exactly what you get.
7. **EN/HR names for everything**, ids stay ASCII. No horizontal
   scrolling anywhere in the UI (standing rule); grids wrap vertically.

## 2. Rarity tiers & pricing

| Tier | HR | Colour | Meaning | Price band |
|---|---|---|---|---|
| Village | Selo | `#8fa3ab` grey | everyday village wear | 5–15 kn |
| Homemade | Domaće | `#2e6b4f` green | made by someone's baba | 20–35 kn |
| Gazda | Gazda | `#e8a91c` gold | show-off pieces | 45–80 kn |
| Legend | Legenda | `#6b3f7a` purple | the whole village notices | 100–150 kn / special unlock |

**Economy sanity:** a casual player earns ~5 kn/day (daily) plus
~2–6 kn from fishing/mushrooms/fountain luck. So: a Selo item = 1–3
days, Domaće ≈ a week, Gazda ≈ 2–3 weeks, Legenda ≈ a month or a
feat. First purchase must be reachable on day 1–2 (several 5 kn items
+ the daily 5) so the shop teaches itself immediately. Total catalogue
cost ≈ 1,900 kn — a long-term collection goal, not a grind wall,
because ~40% of items unlock by doing things, not paying.

**Where you buy:** the Plac clothes stall ("Clothes stall: tracksuits
in every color of confidence" already exists as a stall line) becomes
the shop — tap it, walk there, catalogue opens. The creator screen
(Customize button) shows the same catalogue with buy buttons, so nobody
is forced to walk to Plac to spend. Slavica sells; her toast lines
rotate on purchase ("Looks good. I would know, I tasted— I mean, I
chose it.").

## 3. New slots (schema additions)

Existing fields keep their indices; new items append. Three new fields
plus titles, all defaulting to 0 so old saves/rows just work:

| Field | Type | Values | Layer order in `drawCharacterRaw` |
|---|---|---|---|
| `pantsStyle` | int 0–5 | §5.4 | with legs |
| `held` | int 0–8 | §5.6 | after arms, in right hand (front), left hand if dir=2 |
| `back` | int 0–6 | §5.7 | **before** legs/body (behind everything) |
| `aura` | int 0–6 | §5.8 | particles around feet/head, drawn last, subtle |
| `title` | int 0–10 | §5.9 | under name tag, small caps |

`accessory` stays one slot (face + neck combined, as today) and grows
to 0–12 — splitting it would break existing rows for little gain.
Conflict rule: headscarf (accessory 8) hides hair like a hat does;
hats draw over hair as today; long hair + hat is allowed (it already
looks fine — hair sides show under the brim).

**Draw-space budget:** the offscreen character canvas is 104×136 at
K=0.72, feet at y=122 → ~169 units above feet, ±72 units sideways.
Tallest current item (crown) tops out ~86 units above feet, floating
marks at ~80. New items must stay within y ≥ −110 (above feet) and
|x| ≤ 46 so nothing clips and name tags stay clear. Held items anchor
to the hand position the arm code already computes (`hx, hy`).

## 4. Starter set (free, day one)

Everything currently free, plus these so a new villager immediately
feels the catalogue is generous: hair 6 (Curly), hat 6 (Šajkača),
shirtStyle 3 (Plaid), accessory 5 (Bow tie), held 1 (Ceker),
emotes: bow, thumbs-up, kolo. Colours: +4 hair dyes free (white,
orange, teal, purple), +2 shirt colours (teal `#2e7f86`, plum
`#7a2e4f`), +2 pants colours (khaki `#b8a888`, burgundy `#6e2434`).

## 5. The catalogue

Price = kuna at Slavica's stall. "Unlock" = earned instead of bought
(some items offer both paths — pay or earn, player's choice).

### 5.1 Hair styles (append 6–13)

| # | EN | HR | Tier | Price/Unlock | Draw spec |
|---|---|---|---|---|---|
| 6 | Curly | Kovrčava | Selo | Free | 5 overlapping circs r7–9 along top arc + 2 side puffs; reads as cloud of hair |
| 7 | Braids | Pletenice | Selo | 10 | Top cap like style 0 + two segmented braids (stacked circs r4) down both sides to body, red tie dots |
| 8 | Ponytail | Konjski rep | Selo | 10 | Top cap + tail: tapered box from back-top curving to one side, swings with walk bob |
| 9 | Bangs | Šiške | Selo | 5 | Style 0 cap extended: straight fringe line across forehead above eyes |
| 10 | Wavy bob | Valovita | Domaće | 20 | Side boxes like Long but shorter (to chin) with wavy bottom edge (3 bumps) |
| 11 | Quiff | Frizura nazad | Domaće | 20 | Swept wedge: tri + arc leaning back, taller at front — kafana singer energy |
| 12 | Double buns | Dvije punđice | Domaće | 25 | Two circs r7 at top corners + thin top cap |
| 13 | Baba perm | Baba frizura | Gazda | Unlock: talk to Baba Mara 10× | Big grey-blue cloud (style 6, larger, `#c9c9c9` tinted `#b9c4d8`), the village's most respected hair |

### 5.2 Hats (append 6–19)

| # | EN | HR | Tier | Price/Unlock | Draw spec |
|---|---|---|---|---|---|
| 6 | Šajkača | Šajkača | Selo | Free | Flat-topped cap, V-fold line on top, small brim front — dida's hat |
| 7 | Knit beanie | Pletena kapa | Selo | 8 | Dome + ribbed band (vertical ticks) + pompom circ |
| 8 | Bucket hat | Ribarska kapa | Selo | 8 | Cylinder + wide soft brim ellipse, olive |
| 9 | Flower crown | Vijenac od cvijeća | Domaće | 20 | Arc band + 5 flower dots (pink/white/yellow) with green leaf ticks |
| 10 | Chef hat | Kuharska kapa | Domaće | 25 | White band + big puffy cloud top (3 circs) |
| 11 | Hunter hat | Lovački šešir | Domaće | Unlock: visit Breg 5 days | Green felt brim + band + one feather (thin tri, red tip) |
| 12 | Mushroom cap | Kapa gljiva | Gazda | 45 | Red dome with white dots, cream underside brim — Šuma mascot |
| 13 | Kauboj hat | Kaubojski šešir | Gazda | 50 | Wide curved brim + pinched crown, brown |
| 14 | Vila tiara | Vilinska kruna | Gazda | 60 | Thin gold arc + 3 star points + tiny gem; subtle sparkle every 2s |
| 15 | Burek hat | Burek kapa | Legenda | 120 | Golden spiral disc on head (concentric arcs, flaky edge ticks) — the village's highest honour |
| 16 | Bunny ears | Zečje uši | Seasonal (Uskrs) | 15 | Headband + two tall ears, pink inner |
| 17 | Pumpkin hat | Bundeva kapa | Seasonal (Jesen) | 15 | Orange ribbed dome + green stem |
| 18 | Snowman head | Snjegović glava | Seasonal (Božić/zima) | 20 | White dome + carrot tri nose sticking forward + coal dots |
| 19 | Fašnik mask | Maškare maska | Seasonal (Fašnik) | 20 | Half-mask over eyes, red/gold, feather tri on side |

### 5.3 Shirt styles (append 3–12; colour still player's choice unless noted)

| # | EN | HR | Tier | Price/Unlock | Draw spec |
|---|---|---|---|---|---|
| 3 | Plaid | Karirana | Selo | Free | 2 vertical + 2 horizontal translucent white/dark lines over shirt colour |
| 4 | Hoodie | Hudica | Selo | 12 | Hood bump behind head (arc at neck) + kangaroo pocket box + drawstring dots |
| 5 | Football jersey | Dres | Selo | 12 | White side panels + big number "10" centre (Baloo, white) |
| 6 | Folk vest | Narodni prsluk | Domaće | 30 | Dark vest panels over cream shirt + red/gold trim lines + 3 button dots |
| 7 | Waiter apron | Konobarska pregača | Domaće | Unlock: change jukebox 10× | White shirt fixed + black apron box + bow tie; Željko approves |
| 8 | Fishing vest | Ribarski prsluk | Domaće | 25 | Olive vest + 4 pocket squares + tiny lure dot |
| 9 | Leather jacket | Kožna jakna | Gazda | 55 | Near-black `#241722` fixed + diagonal zip line + collar tris |
| 10 | Wedding suit | Svadbeno odijelo | Gazda | 70 | Dark suit + white shirt V + red tie + flower dot on lapel |
| 11 | Pizza apron | Pizza pregača | Domaće | 25 (Pizzeria) | Cream shirt + red-check apron (mini checker) — Dario's colours |
| 12 | Christmas sweater | Božićni džemper | Seasonal (Božić) | 20 | Red fixed + white zigzag row + tiny pine tri centre |

### 5.4 Pants styles (new field `pantsStyle` 0–5; 0 = today's plain)

| # | EN | HR | Tier | Price | Draw spec |
|---|---|---|---|---|---|
| 0 | Plain | Obične | — | Free | Current legs |
| 1 | Tracksuit stripes | Trenirka s prugama | Selo | 8 | White line down outer leg — pairs with shirtStyle 2 |
| 2 | Jeans | Traperice | Selo | 8 | Fixed denim `#2e4a6b` + stitch ticks + pocket arcs |
| 3 | Shorts | Kratke hlače | Selo | 10 | Legs half skin below knee — Jezero-ready |
| 4 | Skirt | Suknja | Domaće | 20 | Trapezoid over hips to knees, colour = pants colour, legs below |
| 5 | Folk trousers | Narodne hlače | Domaće | 25 | Cream fixed + red side stripe + embroidered cuff ticks |

### 5.5 Accessories (append 5–12)

| # | EN | HR | Tier | Price/Unlock | Draw spec |
|---|---|---|---|---|---|
| 5 | Bow tie | Leptir-mašna | Selo | Free | Two tris + centre dot at neck, red |
| 6 | Flower | Cvijet u kosi | Selo | 6 | 5-petal flower circ cluster at hair side |
| 7 | Earring | Naušnica | Selo | 6 | Gold circ r2.5 at ear, tiny sparkle |
| 8 | Baba headscarf | Babina marama | Domaće | 20 | Triangle scarf over hair, knot under chin, floral dots — hides hair |
| 9 | Moustache | Brkovi | Domaće | 15 | Two curved wedges under nose, hair-colour matched |
| 10 | Beard | Brada | Domaće | 18 | Rounded wedge under chin to chest, hair-colour matched |
| 11 | Monocle | Monokl | Gazda | 45 | Gold ring over one eye + chain line to ear |
| 12 | Bell necklace | Zvončić | Gazda | Unlock: ring Trg bell / 50 fountain tosses | Cord arc + small gold bell (trapezoid + dot) that swings with bob |

### 5.6 Held items (new field `held` 0–8, right hand)

| # | EN | HR | Tier | Price/Unlock | Draw spec |
|---|---|---|---|---|---|
| 1 | Ceker bag | Ceker | Selo | Free | Striped market bag box + handles — every baba has one |
| 2 | Coffee cup | Šalica kave | Selo | 10 | White cup + saucer line + steam curls (2 arcs) |
| 3 | Burek slice | Komad bureka | Domaće | 20 | Golden spiral wedge; pairs with burek-bite emote |
| 4 | Bouquet | Buket | Domaće | 22 | Paper cone + 3 flower circs |
| 5 | Lantern | Fenjer | Domaće | 28 | Frame box + warm glow circ (alpha) — Groblje/Šuma at dusk |
| 6 | Fishing rod | Ribički štap | Domaće | Unlock: catch 10 fish (Jezero) | Long diagonal line + reel dot + dangling line + bobber |
| 7 | Umbrella | Kišobran | Gazda | 45 | Wide arc canopy over head + shaft to hand; rain-proof silhouette |
| 8 | Tamburica | Tamburica | Legenda | Unlock: dance on Kafana stage 25× | Round body + long neck held across body; air-play emote strums it |

Held items hide during emotes that need both hands (dance, clap,
celebrate, flex, kolo) — they reappear after; simpler and funnier than
clipping through arms. Wave/point use the free (left) arm when holding.

### 5.7 Back items (new field `back` 0–6, drawn behind body)

| # | EN | HR | Tier | Price/Unlock | Draw spec |
|---|---|---|---|---|---|
| 1 | Backpack | Ruksak | Selo | 12 | Rounded box peeking both sides + top loop; straps over shoulders |
| 2 | Basket | Košara | Domaće | 20 | Woven trapezoid + mushroom dots on top — Šuma forager |
| 3 | Cape | Plašt | Gazda | 50 | Flowing shape behind body to knees, sways with walk; deep red |
| 4 | Vila wings | Vilinska krila | Gazda | 65 | Two translucent ellipse wings, slow flutter (sin), pale gold |
| 5 | Skis | Skije | Domaće | 30 | Two crossed ski tips above shoulders — Breg local |
| 6 | Golden wings | Zlatna krila | Legenda | 150 | Layered gold feather tris, gentle shimmer — pure gazda |

### 5.8 Auras (new field `aura` 0–6, subtle particles, max ~6 alive)

| # | EN | HR | Tier | Price/Unlock | Draw spec |
|---|---|---|---|---|---|
| 1 | Sparkles | Zvjezdice | Domaće | 25 | 4-point stars drifting up around body, gold |
| 2 | Music notes | Note | Domaće | Unlock: 20 jukebox changes | ♪ shapes (dot + stem line) floating up, alternating sides |
| 3 | Snowflakes | Pahulje | Domaće | 25 | Small 6-tick flakes falling slowly — Breg anywhere |
| 4 | Leaves | Lišće | Domaće | 25 | Green/orange leaf ellipses swirling at feet |
| 5 | Fireflies | Krijesnice | Gazda | 55 | Warm dots with soft glow, lazy orbit — Šuma/Groblje dusk |
| 6 | Gazda glow | Gazdin sjaj | Legenda | 130 | Thin gold ring at feet + rising coin sparkles; tasteful, not a blob |

Aura toggle in settings ("Effects: on/off") for players who find them
busy; turning off hides everyone's auras locally.

### 5.9 Titles (new field `title` 0–10, under name tag)

Titles are earned, never bought — they say what you *did* in the village.

| # | EN | HR | Unlock |
|---|---|---|---|
| 1 | New in the village | Novi u selu | Create villager (default-available) |
| 2 | Old acquaintance | Stari znanac | Visit 7 different days |
| 3 | Kafana regular | Kafanski gost | Dance on stage 10× |
| 4 | Market friend | Prijatelj placa | Buy 5 catalogue items |
| 5 | Fountain's favourite | Miljenik fontane | Win fountain jackpot once |
| 6 | Breg local | Bregovac | Visit Breg 5 different days |
| 7 | Village chatterbox | Seoski brbljavac | Send 100 chat messages |
| 8 | Chicken's friend | Prijatelj kokoši | Tap the Trg chicken 10× |
| 9 | Gazda / Gazdarica | Gazda / Gazdarica | Own 25 catalogue items (both forms offered, player picks) |
| 10 | Village legend | Legenda sela | Own 50 items + 30 visit days |

### 5.10 Outfit sets (one tap equips a bundle; pieces also sold singly)

Set price = sum of pieces −20%. Owning a piece already discounts the set.

| Set | EN / HR | Pieces | Set price |
|---|---|---|---|
| Konobar | Waiter / Konobar | shirtStyle 7 + bow tie + plain pants | earned (jukebox) / 35 |
| Baba | Baba / Baba | baba perm + headscarf + skirt + ceker | 45 |
| Lovac | Hunter / Lovac | hunter hat + tracksuit shirt + skis | 55 |
| Ribar | Fisherman / Ribar | bucket hat + fishing vest + rod + shorts | 60 |
| Svadba | Wedding guest / Svadbeni gost | suit + bow tie + bouquet | 85 |
| Vila | Vila / Vila | tiara + flower crown alt + wings + sparkles | 130 |
| Božić | Christmas / Božić | Santa hat (existing) + sweater + snowflakes | 40 (seasonal) |
| Gazda | Gazda / Gazda | crown (existing) + gold chain (existing) + suit + gazda glow | 190 |

## 6. Emotes catalogue

Existing 12 stay free. **24 new emotes** in four families. Each spec
uses the existing pose params; durations: timed 2.4–3.6s, poses persist
until movement (like sit/sleep). Sounds are `tone()` blips only, one
short signature per emote max, respecting the sound toggle.

### 6.1 Social (free or cheap — expression is not a luxury)

| id | EN / HR | Price | Animation spec |
|---|---|---|---|
| `bow` | Bow / Naklon | Free | Lean forward 0.35 rad, arms swept back, hold, rise; 1.8s |
| `thumbsup` | Thumbs up / Palac gore | Free | Right arm up bent, thumb tick; small nod bob; "👍" never drawn — hand shape only |
| `wink` | Wink / Namigni | 5 | One eye closes, head tilt, grin; sparkle mark at eye |
| `surprised` | Surprised / Iznenađen | 5 | Jump small, arms out, "!" mark pops above head |
| `think` | Think / Razmišljaj | 8 | Hand to chin, lean, "?" mark drifts; pose-persist |
| `facepalm` | Facepalm / Joj | 8 | Hand covers face, head shake slow, sigh lean |
| `blowkiss` | Blow a kiss / Pošalji poljubac | 10 | Hand to mouth then extends; small pink heart *shape* floats (drawn, not emoji) |
| `scold` | Scold / Grdi | 10 | Finger wag (arm oscillates), other hand on hip, brow lines — full baba |

### 6.2 Dance & music (learned at the Kafana — Željko teaches)

| id | EN / HR | Price/Unlock | Animation spec |
|---|---|---|---|
| `kolo` | Kolo / Kolo | Free | Spin in place (flip oscillation + bob), arms out holding invisible neighbours; **group sync §7** |
| `polka` | Polka hop / Polka | 15 | Side-to-side hops, alternating arm swing, lean with hop |
| `disco` | Disco point / Disco | 15 | Alternating diagonal arm points on beat, hip bob |
| `airtambura` | Air tamburica / Sviraj tamburicu | 20 (free with held tamburica) | Strumming arm circles, head nod on beat, note marks |
| `conductor` | Conduct / Dirigiraj | 25 | Both arms wave patterns, lean sways; notes rise |
| `breakdance` | Spin / Vrti se | 40 | Fast spin + low bob + arms windmill; dizzy stars after |

### 6.3 Village life

| id | EN / HR | Price/Unlock | Animation spec |
|---|---|---|---|
| `zivjeli` | Cheers! / Živjeli! | 10 | Raise right arm high (glass shape drawn if hand empty), clink sparkle; **group sync §7**; toast text bubble "Živjeli!" |
| `coffee` | Sip coffee / Srk kave | 10 | Cup rises to mouth (drawn if not holding), steam, contented lean back |
| `burek` | Burek bite / Zalogaj bureka | 15 | Bite motion, cheeks puff, crumbs fall (tiny dots), happy closed eyes |
| `snowball` | Snowball / Gruda | 10 | Scoop, aim, throw arc — snowball flies toward facing, splat star; Breg favourite |
| `fishing` | Cast line / Zabaci udicu | Unlock: first fish | Cast swing + line arc + bobber plop ring; works anywhere, funnier on Trg |
| `chicken` | Chicken dance / Kokošji ples | Unlock: chicken's friend title | Elbow flaps + head pecks + strut bob; the Trg chicken approves |
| `moneyrain` | Make it rain / Bacaj kune | 80 (Legenda) | Arms up, coin circles rain around feet for 2s — pure gazda theatre, costs nothing |

### 6.4 Poses (persist until movement, like sit/sleep)

| id | EN / HR | Price | Animation spec |
|---|---|---|---|
| `lie` | Lie down / Lezi | 12 | Body horizontal, head propped on hand, legs crossed — Jezero/Šuma grass |
| `lean` | Lean / Nasloni se | 12 | Side lean, arms crossed, one leg bent — kafana wall energy |
| `meditate` | Meditate / Meditiraj | 20 | Sit cross-legged, hands on knees, slow breathing bob, calm ring mark |
| `freeze` | Freeze / Smrzni se | 15 | Shiver fast small bob, arms hugged, breath puff marks — Breg |
| `kneel` | Kneel / Klekni | 15 | One knee down, head bowed — Groblje candle respect / proposal joke |

**Emote UI:** the current 12-button wrap row becomes **8 favourite
slots + "More / Više"** opening a sheet: family tabs (Social / Dance /
Village / Poses), vertical wrap grid, locked emotes show price and
preview on your villager when tapped. Favourites are set by long-press
(or star toggle in the sheet) and stored per player. Keyboard 1–8
triggers favourites on desktop. No horizontal scrolling; sheet scrolls
vertically, max-height like the chat log.

## 7. Group sync emotes (the social payoff)

Client-side only — the server already broadcasts each player's emote +
`emoteAt`, so sync needs no new actions:

- **Kolo circle:** if 3+ players in the same location start `kolo`
  within 2s of each other and stand within ~180px, they get a shared
  ring of music notes + a toast "Kolo! / Kolo se vrti!" and their spin
  phases align. Works best on Trg/Kafana stage — exactly where groups
  already gather.
- **Živjeli clink:** 2+ `zivjeli` within 1.5s within 120px → clink
  sparkle between them + soft glass `tone()` pair.
- **Wave chain:** 3+ waves in a location within 3s → each waver gets a
  tiny star mark. Silly, delightful, free.

## 8. Seasonal rotation

Shop gets a seasonal shelf; items return yearly, owned ones stay owned.

| Season | Window | Items |
|---|---|---|
| Božić | Dec 1 – Jan 7 | Santa hat (existing, stays free), sweater 12, snowman hat 18, Božić set, snowflake aura discount |
| Fašnik | Feb (maškare) | Fašnik mask 19, disco emote discount |
| Uskrs | Easter ±1 week | Bunny ears 16, flower crown 9, bouquet discount |
| Ljeto | Jun–Aug | Shorts, bucket hat, umbrella, lie pose — Jezero shelf |
| Jesen / Berba | Sep–Oct | Pumpkin hat 17, mushroom cap 12, basket, leaves aura |

## 9. Data model & server rules

```ts
// shared catalogue (client + server import the same table)
interface CatalogueItem {
  id: string;              // "hat.burek" — stable forever, never reused
  slot: "hair"|"hat"|"shirtStyle"|"pantsStyle"|"accessory"|"held"|"back"|"aura"|"emote"|"title"|"set";
  index: number;           // appearance field value (emotes use id string)
  en: string; hr: string;
  tier: "selo"|"domace"|"gazda"|"legenda"|"seasonal";
  price?: number;          // kuna, if buyable
  unlock?: UnlockRule;     // e.g. { counter: "jukebox", need: 10 }
  season?: "bozic"|"fasnik"|"uskrs"|"ljeto"|"jesen";
}
```

- **Ownership:** new `owned` JSON column on players (array of item
  ids) + `stats` JSON column for counters (`jukebox`, `stageDance`,
  `fountainToss`, `fountainJackpot`, `chat`, `chickenTap`, `fish`,
  `visitDays` set, `bregDays` set). Counters increment inside existing
  actions (`interact`, `chat`, `emote` when on stage coords, etc.) —
  no new client-trusted claims.
- **`buy` action:** `{ itemId }` → server looks up price/season,
  checks coins + not owned, deducts, appends to `owned`, returns new
  balance. Prices live server-side; client display is cosmetic.
- **`saveCharacter` validation:** every appearance index must be free
  or in `owned`; otherwise reject with the item id (client then
  unequips it). Emote action validates against owned emotes the same
  way. This is the anti-cheat line — appearance is otherwise
  client-sent today.
- **Migration:** new columns default `0` / `'[]'` / `'{}'`; existing
  players keep every look they have (all current indices are free).
  `randomLook()` ("Surprise me") only picks from free + owned items.
- **NPCs** keep hand-set appearances; optionally dress Slavica in the
  folk vest and Željko in the waiter set so the catalogue is visible
  in-world before anyone buys.

## 10. Creator / shop UI

- Creator gains tabs: **Body / Clothes / Extras / Emotes / Titles**
  (HR: Tijelo / Odjeća / Dodaci / Emote / Titule). Body = skin, hair,
  colours (all free). Clothes = shirt/pants styles + hats. Extras =
  accessory/held/back/aura. Each item chip shows name, tier colour dot,
  price or lock + unlock hint ("Dance on stage 10× — 4/10").
- Preview canvas keeps its wave/dance/walk cycle; tapping any item
  (owned or not) previews it; locked preview shows a small price-tag
  badge on the preview. Buy button appears under preview when a locked
  buyable item is selected; insufficient kuna → toast with how to earn
  ("Daily +5 tomorrow · fish at Jezero · mushrooms in Šuma").
- Everything wraps vertically, chips ≥36px tall, text never truncated
  (names wrap to two lines max — HR names are short by design above).

## 11. Rollout phases

| Phase | Ships | Why first |
|---|---|---|
| **A — Shop opens** | `owned`/`stats`/`buy`, validation, Plac stall + creator tabs, starter freebies, ~20 Selo/Domaće items (hair 6–10, hats 6–10, shirts 3–6, pants 1–4, accessory 5–8, held 1–4), emotes social 8 + kolo/zivjeli, favourites bar | Kuna gets a purpose; first purchase day 1 |
| **B — Village identity** | Sets, titles, unlock counters wired to NPCs/locations, held/back/aura slots, dance + village emotes, group sync | Reasons to visit every location and talk to NPCs |
| **C — Gazda & seasons** | Legenda items (burek hat, tamburica, golden wings, money rain), seasonal shelf + rotation, remaining items | Long-term collection + return visits |

## 12. Verification checklist (before calling any phase done)

- Every new item screenshotted on the villager at in-world scale and
  enlarged, front + back (dir=1) + side, with long hair and with a hat
  (conflict pairs), on phone viewport 390×844.
- No clipping against the offscreen canvas bounds (§3 budget); held
  items track the hand through wave/point/walk; hidden during
  two-hand emotes.
- Buy flow: exact kuna deduction, double-buy rejected, insufficient
  funds toast, season-gated item unbuyable out of window, owned item
  equippable after relog, unowned index rejected by `saveCharacter`.
- Emotes: remote players see them (emoteAt window), poses persist and
  cancel on move, favourites persist, group sync triggers at 3 kolo /
  2 živjeli and not below.
- HR strings with diacritics render (šajkača, živjeli, pletenice);
  no horizontal scroll in creator/shop/emote sheet at phone width.
- Zero console errors; screenshot set shown to Matija for yes/no on
  the look before stacking the next phase (standing rule).

## Open choices for Matija (one line each)

- Burek hat at 120 kn as the top prestige item — or should the crown
  stay king and burek be cheaper/funnier?
- Titles under the name tag always visible, or only in creator/profile?
- Seasonal items buyable only in-window (proposed) vs always buyable
  at +50% out of season?
- Živjeli glass: rakija glass, coffee cup, or player's held item?
