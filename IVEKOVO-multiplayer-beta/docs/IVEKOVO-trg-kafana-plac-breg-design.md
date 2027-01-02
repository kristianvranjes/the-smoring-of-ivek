# IVEKOVO — Trg / Kafana / Plac / Breg Design (Aspect 18)

*Core four social rooms of IVEKOVO, the multiplayer Balkan village in The
Smoring of Ivek universe. Structure-and-feel inspiration only from classic
social virtual worlds (one-screen rooms, hangout centre, activity anchors,
catalogues, stamps, parties): every name, layout, prop, NPC, joke and pixel
is original Balkan village material, drawn in the existing Smoring style —
big round head, large black eyes, tiny body, thick outline `#2a1a12`, one
pixel density/perspective. Currency: **Kune (kn)**. No trailer, no video
asset, no ripped art/music. Server-authoritative: presence, chat, kuna,
interactions, seats and minigame results are decided by the server; the
client only requests. Never fake multiplayer — NPCs are labelled NPCs.*

Written against the current build conventions: 960×600 canvas, code-drawn
art (`box/circ/tri/line/tree/pine/lamp/house/signpost` helpers in
`client/src/draw.ts`), tap-to-walk + tap-to-interact, EN/HR strings (full EN
when EN is selected — mixed HR/EN is a bug), kuna coins, emotes, signpost
travel + map travel, Dynamic Island / safe-area inset at top, buttons only
at the top except the context talk/interact button.

---

## 1. Shared room grammar (all four rooms)

These four rooms are the village's front door. A new player must understand
the whole game from them in two minutes: *walk, talk, sit, emote, earn
kune, spend kune, go somewhere else.*

- **One screen, one idea.** Each room reads in one second at phone size:
  Trg = fountain + church tower, Kafana = warm interior + stage,
  Plac = striped awnings, Breg = snowy hill + sled track. If a screenshot
  needs a caption, the room failed.
- **Layout bands:** backdrop y 0–~320 (non-walkable scenery, sky/wall,
  building fronts) / walk band y ~318–556 / foreground props at the very
  bottom edge (never covering name tags or the interact button). Spawn
  bottom-centre-ish, clear of obstacles, facing the room's landmark.
- **Social core:** the middle-lower floor stays open. Props hug the top and
  sides. Groups of 6–10 must be able to stand in a loose circle, chat and
  emote without anyone standing inside a table. This open floor is the
  actual gameplay of a social world — protect it from decoration.
- **Three interactions per room:** one signature (gold `!` hint, server
  `interact` action with cooldown, moves kuna or state), one sit spot
  (correct facing + idle, chat bubble still works), one flavour tap
  (client-only toast/emote, no kuna). More than three per room at launch
  dilutes the landmark; add later via events.
- **One wandering NPC per room**, elliptical path that never crosses an
  obstacle, green name tag, 4 EN + 4 HR lines, one line per tap, never a
  popup on room entry. NPCs hint at real systems (prices, secrets, event
  times) — never lie, never wall-of-text.
- **One animal per room** (cat, dog, chickens, goat): ambient loop,
  pettable flavour tap, no stats, never an enemy in IVEKOVO.
- **Travel:** every room has ≥2 visible exits (door/signpost with a drawn
  arrow + destination name, never a hidden hotspot) plus map travel.
  Exit hotspots glow subtly on hover/tap-hold and show the destination
  label before committing on touch.
- **Palette discipline:** shared hexes `#e8a91c` gold, `#b23a2e` red,
  `#2e6b4f` green, `#f4e3c2` cream, `#5a3d26` wood, `#8fd0f0` sky,
  outline `#2a1a12`; at most 2 signature colours per room (below).
- **Animation budget:** 2–3 ambient motions per room, cheap sine/particle
  loops (clouds, snow, smoke, water sparkle). No full-screen tint that
  hides sprites; night variants use lamp glows, not a dark overlay.
- **Sound:** synthesized `tone()` blips + one signature loop/jingle per
  room max, all original. Mute respects the global setting; rooms never
  autoplay loud.
- **Capacity & instancing:** soft cap ~30 visible players per room shard;
  over cap, server spins a parallel shard ("Trg 2") and friends/party
  members are routed together. Name tags never truncate; chat bubbles
  stack with a cap and fade, newest wins.
- **Accessibility:** interact targets ≥44 px touch area, colour is never
  the only signal (gold `!` also pulses), reduced-motion setting stills
  ambient particles, text scales with the UI setting.

### Village graph (core four + hooks to the other four)

```
            BREG  (snow, sled, viewpoint)
              |
   PLAC ——  TRG  —— KAFANA
 (market)  (hub)   (hangout)
```

Trg connects to all three; Plac↔Kafana only via Trg at launch (the village
feels bigger when the hub matters). Later rooms hang off these four
(Groblje off Trg, Šuma off Plac, Jezero off Breg, Pizzeria off Kafana —
see `ivekovo-rooms-design.md`), so each core room reserves one backdrop
slot for a future signpost without moving existing props.

---

## 2. TRG — "Svi se nađu na Trgu" / "Everyone meets at the square"

**Fantasy:** the village living room outdoors. Church tower, fountain,
linden tree, notice board, pigeons. Spawn point for new players, default
meet-up, event stage. If IVEKOVO has a postcard, this is it — drawn
original, no borrowed skyline.

**Palette:** sky `#8fd0f0`→`#dff3e4`, stone `#cfc4ae`, roof red `#b23a2e`,
linden green `#4d9153`, fountain water `#3fa8d8`, signature gold `#e8a91c`
(bell + notice-board pins).

**Layout (960×600):**
- Backdrop: drifting clouds (2 layers, slow), far hills (green ellipses),
  church tower left (x ~90–210, clock face showing real village time,
  bell window), row of house fronts centre-right with red roofs and one
  smoking chimney, Kafana building front far right with a hanging sign
  (door = exit to Kafana), market arch far left (exit to Plac), stone
  steps + wooden gate centre-back (exit up to Breg, signpost "BREG ↑").
- Fountain centre (480, 400): two-tier stone basin, animated sparkle arcs
  (3-frame, clear droplet silhouettes — never a blue blob), rim is a sit
  spot for 4. This is the room landmark; nothing taller in the walk band.
- Linden tree right (760, 380): big round canopy, bench under it (sit 2),
  string of small flags to the lamp post during events only.
- Notice board left (250, 430): cork board, pinned papers; tap opens the
  village board UI (events, daily jobs, friend requests summary).
- Lamp posts at (180, 470) and (800, 470); flower planters flanking the
  fountain; cat asleep on the church step, tail flick loop; pigeon flock
  zone bottom-left (peck/walk 2-frame, scatter when a player runs through,
  regroup after 4 s — pure joy, zero mechanics).
- Spawn (480, 545) facing the fountain. Signposts: "← PLAC", "KAFANA →",
  "BREG ↑" all visible from spawn. First-login camera hint: none — the
  room itself is the tutorial; one gold `!` over the fountain.

**Walk/obstacles:** WALK `{x:40, y:330, w:880, h:226}`; obstacles:
fountain `{x:400,y:360,w:160,h:64}` (rim sit spots are interact anchors
outside the rect), linden trunk `{x:744,y:420,w:32,h:40}`, notice board
`{x:218,y:402,w:64,h:44}`, planters, lamp bases. Every obstacle rect
matches a drawn prop; no invisible walls; no decorative floor clutter in
the walk path.

**NPC — Stari na klupi** (old man on the bench, but he wanders bench →
fountain → board, slow ellipse cx 620 cy 500 rx 130 ry 26, speed 0.05):
lines hint at real systems — fountain coins, Plac prices, Breg sled,
tonight's event. EN/HR, dialect-light, affectionate, never mocking.

**Interactions:**
1. **Fountain wish (signature, server `interact:"fountain"`, 60 s
   cooldown):** tap → walk to rim, coin toss arc + splash, roll: mostly
   +1–3 kn "the fountain gives back", sometimes a wet sock (0 kn, laugh
   emote), rare golden coin +10 kn. Toast EN/HR per outcome. This is the
   new player's first kuna and teaches cooldowns honestly (timer shown).
2. **Notice board:** opens board UI (not a popup on entry — only on tap).
3. **Pigeons / cat:** flavour — scatter + heart-free emote (no heart
   emoji rule: use the drawn sparkle/notes emotes), cat purr toast.

**Events on Trg:** village gatherings, seasonal decoration swaps (Božić
tree replaces fountain flags, Uskrs eggs in planters, slava string
lights), countdown clock on the tower for event starts. Decoration swaps
change backdrop/props only — walk band and obstacles never move, so
muscle memory survives events.

**Map card:** bg `#bfe6f7`, sub EN "Fountain, board & meet-ups" / HR
"Fontana, oglasna ploča i druženje".

---

## 3. KAFANA — "Kafana Kod Zadnje Šanse" / "The Last Chance Kafana"

**Fantasy:** the warm interior hangout. Brown wood, deep green walls,
stage, jukebox, long tables. Where groups sit, music plays, belot starts,
and nobody is in a hurry. Alcohol is theme only — drinks are props and
emotes (kava, sok, mineralna), never a drunk mechanic, never counted.

**Palette:** wall green `#2e6b4f` darkened `#234f3a`, wood `#5a3d26` /
`#8a5a34`, cream `#f4e3c2`, signature amber `#e09a3c` (lamps, jukebox
glow) + stage curtain red `#b23a2e`.

**Layout:**
- Backdrop wall y 0–300: stage left (x 60–340) with curtain, microphone
  stand, harmonika on a stool; bar counter right (x 640–920) with
  shelves of bottles (silhouettes + labels as colour blocks, no brands),
  hanging lamps with warm glow pools; framed goblen "Jelen u šumi" and a
  crooked picture of Ivek centre wall; window centre showing Trg sky
  (day/night follows village clock).
- Floor: wooden planks, one big ćilim rug centre (walkable, the social
  core — dance/emote circle forms here naturally).
- Long table centre-left (sit 6, 3 per side) and two round tables right
  (sit 3 each): table props are cups/plates/flower vase silhouettes,
  drawn once, never random floor PNGs. Sitting shows a cup prop in hand.
- Jukebox right of stage (380, 430): glowing arch, song title marquee.
  Belot table near bar (700, 470): green felt, cards prop — tap starts /
  joins the belot minigame queue (see minigames spec; this room is its
  home anchor).
- Door bottom-left back to Trg (visible door + "TRG" sign), future
  Pizzeria door slot reserved on the right wall, currently a coat rack.
- Spawn (200, 545). Dog asleep by the stove corner (stove = warm glow +
  kettle steam loop), ear twitch when the jukebox changes song.

**Walk/obstacles:** WALK `{x:40, y:330, w:880, h:226}`; obstacles: stage
`{x:60,y:300,w:280,h:60}` (stage is enterable only via its steps anchor
during performance emote — v1: not walkable, performers stand on the rug),
bar `{x:640,y:310,w:280,h:56}`, tables, jukebox, stove. Sit anchors sit
outside obstacle rects; server reserves seats so two players never share
a chair (seat state is server-authoritative, released on walk/leave).

**NPC — Konobar Željko** (waiter): path bar → tables → jukebox, tray in
hand, speed 0.08. Lines: today's special (real: matches Plac ingredient
prices), jukebox requests, belot taunts, event reminders. Tapping him
opens the kafana menu UI (food/drink props for kuna — cosmetic hand props
+ emote, small kuna sink, prices honest and listed).

**Interactions:**
1. **Jukebox (signature, server `interact:"jukebox"`, 5 kn, queue):**
   pick from the village song list (all original synthesized loops);
   song plays room-wide, marquee shows title + who queued it, dance
   emote radius on the rug gets note particles. Queue max 3, cooldown
   per player, refund if the room shard closes. This is the room's
   social engine: paying to change everyone's mood.
2. **Sit at a table:** seat + cup prop; group chat bubbles anchor above
   the table so a seated group reads as one conversation.
3. **Stage mic / harmonika:** flavour — tap walks you to the rug edge,
   sing emote + note particles; if 3+ players sing together, Željko
   applauds (toast) — emergent group moment, no reward farming.

**Events in Kafana:** music nights (Željko DJs, stage lights), belot
tournaments (bracket board by the bar), quiz night questions on the
goblen wall. Event dressing = lamps/bunting/curtain colour only.

**Map card:** bg `#3a2a1c`, sub EN "Music, belot & long tables" / HR
"Glazba, belot i dugi stolovi".

---

## 4. PLAC — "Plac" / "The market"

**Fantasy:** the economy with a face. Striped awnings, crates, scales,
baba selling paprike, everyone haggling. Shops are people, not menus —
but the menu is one tap away once you reach the stall.

**Palette:** awning red/white `#b23a2e`/`#f4e3c2` + teal `#2e7f86`
(second stall), crate wood `#8a5a34`, produce pops (paprika red, kupus
green, rajčica red, sir yellow), stone ground `#cfc4ae` warmer than Trg.

**Layout:**
- Backdrop: house fronts + church tower tip visible far right (you can
  see Trg from here — village coherence), laundry line between two
  houses (shirts sway), distant Breg slope top-left with tiny sledder
  silhouette occasionally crossing.
- Three stalls across the back walk band, each a drawn counter + awning +
  goods silhouettes + stallholder NPC behind it:
  - **Baba Ruža — povrće i zimnica** (left): paprike, kupus, rajčice,
    teglice zimnice. Sells ingredients + home/pet food staples.
  - **Slavica — odjeća i sitnice** (centre): clothing rack, hats, emote
    props; the customization catalogue anchor (rotating weekly stock).
  - **Jožo — namještaj i alat** (right): chair, lamp, toolbox props;
    furniture catalogue anchor (see homes spec), weekly rotation.
- Crates, sacks and a hand-cart as side props; scale (vaga) prop on Baba
  Ruža's counter with a needle that wiggles when a purchase happens in
  the room — shared-room feedback, cheap and delightful.
- Chickens pecking between crates (2, wander small ellipses, scatter
  like pigeons); market dog asleep under Slavica's stall (different dog
  from Kafana's — the village has two dogs and strong opinions).
- Open centre floor = haggling circle / player stall spot: one marked
  ćilim square where a player can open a **player stall** (list up to 6
  own items, server-validated prices, trade window rules from economy
  spec; stall despawns on leave, items never at risk).
- Exits: arch left-bottom "← TRG", reserved Šuma path slot right side
  (currently crates + signpost "ŠUMA — uskoro" only if that room is
  announced; otherwise plain crates, no fake doors).
- Spawn (480, 545) facing the stalls.

**Walk/obstacles:** WALK `{x:40, y:340, w:880, h:216}`; obstacles: three
stall counters `{w:220,h:52}` each, crates, cart. Stall interact anchors
in front of each counter; queueing is social, not mechanical — multiple
players can shop the same stall simultaneously (UI per player, stock and
kuna server-side).

**NPCs:** stallholders are stationary (behind counters, idle bob + wave
when tapped); the one wandering NPC is a kid with a ceker bag running errands stall to stall
(speed 0.14, pauses, lines about prices/deliveries). Stallholder lines
live in their shop UI header, rotating daily.

**Interactions:**
1. **Shop stalls (signature):** tap stall → walk to anchor → catalogue
   UI (vertical list, all visible, names never truncated, price + owned
   state honest, buy = server transaction, insufficient kuna = friendly
   shake + exact shortfall). Daily rotating stock seeded server-side so
   everyone sees the same Plac today; staples always in stock.
2. **Player stall ćilim:** tap → set up / browse others' stalls.
3. **Vaga / chickens:** flavour — weigh yourself toast ("S cekerom ili
   bez?"), chickens scatter.

**Economy role:** Plac is the main kuna sink (clothes, furniture,
ingredients) balancing Trg fountain / minigame faucets. Prices anchored
to casual earnings ≈100–150 kn/hour (see economy spec); no pay-to-win,
everything cosmetic/social/comfort. Haggling is flavour only — a daily
"pogodba" discount on one rotating item, shown honestly, no fake
negotiation minigame.

**Events on Plac:** market day (extra flower stall prop + bunting, same
obstacles), seasonal produce (božićne jelke in December, jagode in
spring), travelling antikvarijat stall on announced days.

**Map card:** bg `#f7e3b8`, sub EN "Stalls, clothes & furniture" / HR
"Štandovi, odjeća i namještaj".

---

## 5. BREG — "Breg" / "The hill"

**Fantasy:** the village's playground and viewpoint. Snowy slope, sled
track, frozen pond edge, pine trees, the whole village below. The one
room that is a toy first and a hangout second — but the bench at the top
is where screenshots happen.

**Palette:** snow `#f4f8fb` / shadow `#cfe3f2`, pine `#1f4a38`, sky dusk
gradient `#8fd0f0`→`#f4e3c2` at the horizon, signature sled red `#c22e2e`
+ scarf gold `#e8a91c`. Breg is snowy year-round (it is *the* Breg; Jezero
is the summer twin) — seasonal events add decorations, never melt it.

**Layout:**
- Backdrop: gradient sky, low sun, distant village rooftops below-left
  (Trg tower + Kafana roof recognisable — original silhouettes), pine
  forest band right, falling snow particles (density by weather system).
- Slope occupies the upper walk band: sled track from top-centre
  (520, 330) curving down to bottom-right (820, 520), drawn as packed
  snow with banked edges + start flags. Track is a minigame anchor, not
  walkable decoration: tapping the start sign queues the sled run
  (see minigames spec); spectators stand along the bank.
- Viewpoint bench top-left (220, 380, sit 2) + telescope prop: tap =
  framed postcard view of the village (drawn backdrop, original) with
  the day's event location glinting — a real hint, never a lie.
- Frozen pond bottom-left ellipse (200, 500): walkable ice with slide
  physics-lite (low friction, capped speed, no falling through, ever),
  skate emote anchor; cracks are drawn lines, purely visual.
- Snowman near the bench (carrot, scarf, stick arms) — build/hat flavour
  tap cycles his hat from the player's owned hats for the room to see
  (server-broadcast cosmetic, resets daily). Goat by the pines with a
  bell (ambient graze, bell ding on pet).
- Wooden signpost bottom-centre "TRG ↓" (exit), reserved Jezero path
  slot left edge. Spawn (480, 545) at the slope foot.

**Walk/obstacles:** WALK `{x:40, y:330, w:880, h:226}`; obstacles: pine
trunks, bench, telescope, snowman, sled-track banks (track corridor
carved out of walk area except start/finish anchors). Ice ellipse is a
surface modifier zone, not an obstacle. Slope itself is walkable —
players climb it slowly (speed ×0.7 uphill by y-gradient), slide emote
downhill is flavour, the timed run is the minigame.

**NPC — Stric s lopatom** (uncle with a shovel)
(uncle with a shovel) clearing the path, ellipse along the slope foot,
lines about snow, sled times, and who is fastest today (real: today's
sled leaderboard top name, server-fed). In December he wears the Božić
hat; he is not Deda Mraz and will tell you so.

**Interactions:**
1. **Sled run (signature, minigame anchor):** tap start sign → queue →
   timed descent, kuna by placement/time band, daily leaderboard on the
   signpost board. Spectators see sledders pass in-room (ghost of the
   run broadcast to the shard) — the room watches itself play.
2. **Viewpoint bench + telescope:** sit / postcard view + event glint.
3. **Snowman hat / goat / ice:** flavour taps as above; snowball emote
   allowed everywhere on Breg (cosmetic, no hit/kuna, cannot target
   players by name — anti-grief by design).

**Events on Breg:** Božić (lights on pines, Deda Mraz visit event),
sled cup weekends, aurora nights (sky swap + sparkle, same layout).

**Map card:** bg `#dceefb`, sub EN "Sledding, ice & the viewpoint" / HR
"Sanjkanje, led i vidikovac".

---

## 6. Cross-room systems these four must support

- **Presence & chat:** room shard presence list, chat bubbles + log,
  emotes, friend "join room" routing. Chat safety/moderation per chat
  spec — rooms add no private channels of their own.
- **Stamps/journal:** first visit, sit spots used, jukebox queued, stall
  bought, sled finished — stamp hooks emitted server-side per room
  (`ivekovo.enter`, `ivekovo.interact`, …), journal design owns display.
- **Daily loop across the four:** fountain wish (Trg) → check board →
  Plac rotating stock → Kafana jukebox/belot → Breg sled leaderboard.
  Each room gives one reason to visit daily; none punishes skipping.
- **Weather/clock:** village clock drives Trg tower, Kafana window,
  lamp glow, Breg sky; weather adds rain on Trg/Plac (awnings drip,
  pigeons under linden), snow density on Breg, never blocks travel.
- **Performance:** code-drawn props only, ≤3 ambient loops/room, sprite
  count capped, 30-player shard renders at phone size without name-tag
  overlap collapse (tags fade by distance-to-centre when crowded).

## 7. Build order & acceptance

1. **Trg first** (spawn, fountain, board, exits stubbed to room cards),
   then Kafana (seats + jukebox), Plac (catalogues + player stall),
   Breg (sled anchor + ice). Each room ships only when its signature
   interaction is server-authoritative end-to-end.
2. **Acceptance per room:** readable screenshot at 390 px width; spawn →
   signature interaction → exit without instructions; 10-player circle
   chat test on the social core; obstacle rects visually match props;
   EN and HR both complete; safe-area top inset respected; no popup on
   entry; NPC lines hint true systems.
3. **Never:** copied layouts/names/art/music from any reference game,
   fake players, client-decided kuna, invisible walls, decorative floor
   clutter in walk paths, heart emoji, drunk mechanics, trailer/video
   assets. Original Balkan village, Smoring style, real multiplayer.
