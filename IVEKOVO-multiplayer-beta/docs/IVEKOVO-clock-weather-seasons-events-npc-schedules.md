# IVEKOVO — Village Clock, Weather, Seasons, Events & NPC Schedules

Design spec for making IVEKOVO feel alive: one shared village clock drives
where every NPC is, what the sky looks like, what the weather does, which
season dresses the village, and which event gathers everyone. Written
against the current build (960×600 canvas, code-drawn art in
`client/src/draw.ts`, tap-to-walk/interact in `client/src/App.tsx`, EN/HR,
kuna, server `interact` actions, daily +5 kuna) and the planned 8 locations
(Trg, Kafana, Plac, Breg + Jezero, Groblje, Šuma, Pizzeria) with one home
NPC each: Baba Mara, Konobar Željko, Teta Slavica, Stari Lovac, Ribar Šime,
Grobar Joža, Lugar Pero, Pizza majstor Dario.

**Core promise:** a player who logs in at any real-world moment finds a
village that is *doing something* — NPCs at work, at lunch, at the kafana,
home asleep — and can always answer "where is everyone and what's on today?"
in one tap. Nothing is ever locked away by the clock: schedules move people
and change flavour, they never remove a service without a visible stand-in.

---

## 1. The village clock (one clock, server-anchored, deterministic)

### 1.1 Speed — commit to accelerated time

Real-time (Europe/Zagreb) was rejected: a player who only plays at 23:00
would only ever see night, and seasonal content would be invisible for
months. IVEKOVO is a hangout, so the village runs faster than life:

| Unit | Real duration | Why |
|---|---|---|
| 1 village hour | 5 real minutes | A schedule block (2–4 h) lasts 10–20 real min — long enough to find someone, short enough to see them move during one session |
| 1 village day | 2 real hours | A full day/night cycle per long session; every login time sees a different village |
| 1 village week | 14 real hours | Weekday rhythm (market Saturday, quiet Sunday) cycles daily in real terms |
| 1 season | 1 village week (7 days) | Spring→summer→autumn→winter every ~14 real hours; a "year" is ~56 real hours, so nobody waits months for snow or the lake |
| Weather slot | 3 village hours (15 real min) | Weather changes a few times per session, never flickers |

All constants live in one place (`DAY_REAL_MS = 2h` etc.) so Matija can
retune speed without touching logic. A slower alternative (4 h day) is a
one-constant change; do not build both.

### 1.2 Determinism — no DB state for time, weather or schedules

Everything is a **pure function of real time** from a fixed epoch, computed
identically on client and server:

```ts
const EPOCH = Date.UTC(2027, 0, 4, 5, 0); // a Monday, village 05:00 (dawn)
villageNow(realNow) -> {
  dayIndex,        // whole village days since epoch
  weekday,         // 0=Mon … 6=Sun, from dayIndex
  hour, minute,    // village clock time
  daypart,         // zora | jutro | podne | popodne | vecer | noc
  season,          // proljece | ljeto | jesen | zima, from floor(dayIndex/7)%4
  seasonDay,       // 1–7 within the season
  weather,         // from seeded hash (see §4)
  event,           // active event or null (see §6)
}
```

- Client renders from this; server recomputes it to validate any
  weather/event kuna bonus. No new tables, no cron, no drift between
  players: two phones opened at the same moment show the same village.
- The existing daily +5 kuna stays on **real** calendar days (it is a
  login reward, not village fiction). Do not tie it to the 2 h village day.
- Debug/time-travel: `?vt=<villageDay>.<hour>` URL param (dev only, ignored
  in production build) so every schedule/weather/event state can be
  screenshot-tested without waiting.

### 1.3 Dayparts

Six blocks; all schedules, lighting and lines key off these, not raw hours:

| Daypart | Village hours | Light | Village mood |
|---|---|---|---|
| **Zora** (dawn) | 05–08 | pale gold, long shadows, lamps still on | roosters, first coffee, Plac setting up |
| **Jutro** (morning) | 08–11 | bright, sky `#8fd0f0` | work: stalls open, fishing, forest rounds |
| **Podne** (midday) | 11–14 | full sun, shortest shadows | lunch, siesta pressure, shade matters |
| **Popodne** (afternoon) | 14–18 | warm gold deepening | errands, visits, gossip peak |
| **Večer** (evening) | 18–22 | dusk orange → blue, lamps/window glow | kafana & pizzeria prime time, kolo, events |
| **Noć** (night) | 22–05 | deep blue, moon, lamp pools, lit windows | village asleep, owl, one insomniac, quiet magic |

Lighting is a translucent tint + lamp/window glow layer over existing room
art — never a full-screen wash that hides sprites (standing readability
rule). Groblje keeps its dusk identity in all dayparts (tint range
compressed); Kafana/Pizzeria interiors change only window light + lamp
warmth. Breg keeps snow only in **zima** (see §5) — in other seasons it is
the green viewpoint; Jezero is its summer twin, so the pair finally makes
seasonal sense.

### 1.4 Clock UI (no popups, nothing hidden)

- **Top bar, always visible:** small sun/moon dial + village time `14:35` +
  season icon + weather icon, each with a text label on tap/hover (never
  icon-only meaning). Sits in the existing top HUD row, respects safe-area.
- **Tap the clock → "Danas u Ivekovu / Today in Ivekovo" panel:**
  daypart + season + weather now, forecast for the next 3 weather slots,
  today's event with countdown ("Sajam na Placu za 25 min"), and the
  **NPC finder**: all 8 NPCs with current location + activity
  ("Teta Slavica — Plac, prodaje sir"). This panel is what makes schedules
  a feature instead of a frustration.
- **Bulletin board (Trg)** gains two lines: today's event + tomorrow's
  weather ("Sutra: kiša poslije podne. Slavica kaže: ponesi kišobran.").
- **Trg bell** tolls at village 12:00 and 18:00 (soft `tone()`, pigeons
  scatter in a ring, reusing the bell mini-event visual). No toast, no
  popup — ever — for a clock change. One toast only when an event starts
  while the player has been in the village >30 s (standing popup rule).

---

## 2. Schedule system — how an NPC's place is decided

### 2.1 Priority stack (highest wins)

```
Event gathering  >  Weather shelter  >  Seasonal shift  >  Weekday shift  >  Base daily schedule
```

Each layer only overrides the fields it cares about (location, anchor,
activity, line set, prop). Example: base says Slavica is at Plac at podne;
rain (weather) moves her under the Kafana awning; but if the Saturday fair
(event) is on, she is at her fair stall under a big umbrella instead.

### 2.2 Data shape (extends the existing `Npc` in `draw.ts`)

```ts
interface ScheduleBlock {
  daypart: Daypart;
  loc: LocationId;
  cx: number; cy: number; rx: number; ry: number; // wander ellipse, as today
  speed: number;
  activity: string;        // 'prodaje sir' / 'selling cheese' — finder + name-tag subline
  activityEn: string;
  prop?: string;           // 'crate' | 'rod' | 'broom' | 'tray' … drawn in hand / beside
  pose?: 'stand' | 'sit' | 'sleep';
}
interface NpcSchedule {
  npcId: string;
  base: ScheduleBlock[];                    // exactly 6, one per daypart
  weekday?: Partial<Record<Weekday, Partial<Record<Daypart, ScheduleBlock>>>>;
  season?: Partial<Record<Season, Partial<Record<Daypart, ScheduleBlock>>>>;
  weatherShelter?: ScheduleBlock;           // where they go in rain/storm/snow
  eventRole?: Record<string, ScheduleBlock>;// per event id
}
npcStateAt(npc, villageTime): ScheduleBlock & { inTransit: boolean }
```

- Wander stays the existing ellipse system — schedules just swap the
  ellipse parameters per block. Every anchor must be validated against
  that room's `OBSTACLES` (unit test: ellipse sample points never inside a
  prop rect; NPCs never block spawn/signpost/interact points).
- **Transitions:** in the first 5 village minutes (≈25 real seconds) of a
  new block the NPC walks toward the room's signpost/door edge and fades;
  they appear at the destination room's signpost and walk to their anchor.
  If the player is not in either room, it is an instant swap. No NPC ever
  teleports in front of the player mid-room.
- **Sleep:** at noć most NPCs are `pose:'sleep'` at home — rendered as a
  lit/dark window + "Zzz" at their house/room corner, still tappable for
  one sleepy line ("…pet minuta još…"). They are *findable*, not deleted.
  Exactly one NPC is awake each night on rotation (the village insomniac),
  so night visits always have someone to talk to.
- **Services never vanish:** if Željko is at Plac buying lemons in the
  morning, the Kafana counter has a handwritten sign ("Odmah se vraćam —
  Željko") and jukebox/fountain-style interacts still work; only his
  dialogue moves. Same for Dario (oven stays warm, slice interact works,
  sign on counter), Slavica (stall covered, prices board visible). The
  schedule changes *who you talk to where*, never whether the room works.

### 2.3 Dialogue by context

Each NPC keeps their existing 4 EN + 4 HR base lines, plus contextual sets
selected by the same priority stack (event > weather > season > daypart):

- 2 lines per daypart they are awake (work lines in the morning, kafana
  lines in the evening…), 1 sleepy line.
- 1 line per weather type they react to (rain, snow, heat, bura).
- 1 line per season.
- 1 line per event they attend.
- Selection: contextual line first tap, base lines after — so the new
  content is seen, and repeat taps stay varied. All lines EN + HR,
  dialect-light, written per NPC voice (samples in §3.2).

That is ≈ 4 + 11 + 4 + 4 ≈ 23 short lines per NPC per language — write
them once in the data file, not in code.

---

## 3. The eight daily schedules (base layer)

Read each row as: **location — activity** (wander anchor style in brackets).
Home rooms stay the NPC's identity; schedules send them visiting each
other, which is what makes the village feel small and known.

### 3.1 Schedule table

| NPC | Zora 05–08 | Jutro 08–11 | Podne 11–14 | Popodne 14–18 | Večer 18–22 | Noć 22–05 |
|---|---|---|---|---|---|---|
| **Baba Mara** (Trg) | Trg — feeds pigeons/chicken [slow, fountain] | Plac — inspects Slavica's cheese, buys "just looking" | Kafana — soup, judges the soup | Trg — bench, gossip HQ [sitting] | Pizzeria — one slice, "for the grandchildren" | Trg — asleep, window + Zzz |
| **Konobar Željko** (Kafana) | Plac — buys lemons/coffee, argues prices | Kafana — opens, wipes tables [fast, counter] | Kafana — lunch rush | Kafana — slow hours, jukebox maintenance | Kafana — prime time, stage host | Kafana — asleep upstairs (sign on counter) |
| **Teta Slavica** (Plac) | Plac — sets up stall, crates [prop: crate] | Plac — sells, bargains hard | Plac — shade nap behind stall [sitting] | Jezero — sells cheese/honey to swimmers (ljeto) / Trg bench with Baba (other seasons) | Kafana — one drink, tells market news | Plac — asleep, stall covered |
| **Stari Lovac** (Breg) | Šuma — dawn rounds with Pero, checks traps (empty, always) | Breg — viewpoint, telescope, weather prophet | Breg — shade of pine, lunch from bag [sitting] | Trg — bench with Baba, two old friends | Kafana — one rakija, hunting stories grow | Breg — asleep in hut |
| **Ribar Šime** (Jezero) | Jezero — dawn fishing, best bite [dock, prop: rod] | Jezero — mends nets, ducks supervise | Pizzeria — lunch, trades fish story for slice | Jezero — afternoon fishing, siesta in boat shade | Kafana — fish tales, size increases hourly | Jezero — asleep in boathouse |
| **Grobar Joža** (Groblje) | Groblje — opens gate, waters flowers | Trg — coffee, reads bulletin board aloud | Groblje — tends paths, candle stand [prop: broom] | Šuma — collects firewood with Pero | Groblje — lights candles at dusk (his favourite hour) | Groblje — asleep, one candle always lit |
| **Lugar Pero** (Šuma) | Šuma — dawn patrol, owl reports to him | Šuma — mushroom check, signpost repair | Plac — sells mushrooms to Slavica | Šuma — campfire prep, shrine ribbon | Šuma — campfire, folklore stories (Fri: vila watch) | Šuma — asleep, owl on duty |
| **Pizza majstor Dario** (Pizzeria) | Plac — buys tomatoes/basil, rivals Slavica's prices | Pizzeria — dough, oven fire lit | Pizzeria — lunch rush, oven at full glow | Trg — coffee break, fountain wish (more customers) | Pizzeria — dinner rush, scooter deliveries [prop: tray] | Pizzeria — asleep, oven embers |

Design checks this table passes:

- **Every room has ≥1 NPC in jutro, podne, popodne and večer** except the
  deliberate quiet ones (Groblje at jutro is empty — Joža is at Trg having
  coffee; the candles and epitaphs carry it, and the finder says where he
  is). No room is ever empty at večer, the social peak.
- **Pairs meet:** Baba+Slavica gossip, Lovac+Pero at dawn, Pero→Slavica
  mushroom trade, Željko vs Dario never share a room except at events
  (rivalry preserved), Šime's fish grows from Jezero→Pizzeria→Kafana.
- **Animals follow the same system** (cheap, big life): chicken rules Trg
  by day, roosts on the linden at noć; cat sleeps in Kafana by day, hunts
  Groblje at dusk; ducks on Jezero, under dock in rain; owl only Šuma
  večer/noć, blinking; Plac dog follows Slavica's stall hours, sleeps
  under awning in rain; Breg goats pen by day, viewpoint at večer.

### 3.2 Sample contextual lines (voice check, EN/HR pairs)

- Baba Mara, rain: "Rain is good for the garden. Bad for my knees. The
  garden wins." / "Kiša je dobra za vrt. Loša za koljena. Vrt pobjeđuje."
- Željko, zora at Plac: "Lemons. A kafana without lemons is just a room
  with chairs." / "Limuni. Kafana bez limuna je samo soba sa stolicama."
- Slavica, zima: "Cheese keeps. I keep. We understand each other." /
  "Sir se drži. Ja se držim. Razumijemo se."
- Šime, storm shelter in Kafana: "The fish are hiding. So am I. We are
  both professionals." / "Ribe se skrivaju. I ja. Obojica smo profesionalci."
- Joža, večer: "Candles first, then dark. That is the correct order." /
  "Prvo svijeće, pa mrak. To je pravilan redoslijed."
- Pero, Friday večer: "Vila dances on Fridays. Allegedly. I bring extra
  lanterns, just in case." / "Vila pleše petkom. Navodno. Nosim dodatne
  lampe, za svaki slučaj."
- Dario, podne rush: "Oven is 450 degrees of love. Queue is also love,
  but slower." / "Peć je 450 stupnjeva ljubavi. Red je također ljubav,
  samo sporija."
- Lovac, bura: "Wind like this, even the goats hold onto something." /
  "Na ovakvom vjetru i koze se za nešto drže."

### 3.3 Weekday shifts (layer over base)

| Day | Shift |
|---|---|
| **Mon** | Slow village: Željko opens late (jutro at Trg bench), Dario closed podne (dough day — sign + slice interact still works), Baba's soup day at Kafana |
| **Tue** | Plac delivery day: Slavica + Dario + Željko all at Plac jutro (three-way price argument, rotating lines) |
| **Wed** | Baba visits Groblje popodne with Joža (flowers, stories); Šime mends nets at Trg fountain |
| **Thu** | Pero + Lovac long Šuma patrol popodne; Slavica early close → Pizzeria večer (tries the rival, denies enjoying it) |
| **Fri** | Kafana music night večer: Željko stage host, Lovac + Šime + Slavica attend, jukebox free; Pero vila watch in Šuma (split village, both worth visiting) |
| **Sat** | **Sajam (fair) at Plac** jutro–popodne (event, §6); evening kolo at Trg |
| **Sun** | Quiet morning: everyone zora/jutro slow or at Groblje/Trg; long podne lunch at Pizzeria (Dario + Baba + Joža); večer early, village sleeps by 22:00 sharp |

---

## 4. Weather

### 4.1 Types and seasonal odds

Weather is rolled per 3-village-hour slot by seeded hash
`hash(dayIndex, slot, WORLD_SEED)` with a Markov bias (previous slot's
weather weights the next, so fronts last 2–3 slots and rain doesn't
teleport in/out). Same result on every client and the server; the
forecast panel can honestly show the next 3 slots because they are
already determined.

| Weather | Proljeće | Ljeto | Jesen | Zima | Feel |
|---|---|---|---|---|---|
| Sunčano (sunny) | 40% | 60% | 30% | 30% | default village postcard |
| Oblačno (cloudy) | 25% | 15% | 30% | 30% | soft light, no penalty, gossip weather |
| Kiša (rain) | 25% | 10% | 25% | 5% | awnings, puddles, cozy interiors |
| Oluja (storm) | 5% | 10% | 5% | 0% | short (1 slot max), dramatic, everyone shelters |
| Magla (fog) | 5%* | 0% | 10%* | 5%* | *zora/jutro slots only; Groblje/Šuma at their best |
| Snijeg (snow) | 0% | 0% | 0% | 30% | Breg identity spreads to whole village |
| Vrućina (heatwave) | 0% | 5%† | 0% | 0% | †podne slots only; shade + Jezero pull |
| Bura (wind) | — | — | — | — | modifier, not a type: 15% chance on any non-storm slot; trees/awnings/laundry lean, pigeons struggle comically |

### 4.2 What weather changes (visuals first, mechanics gentle)

- **Visuals:** rain = clear droplet lines + splash rings in puddles
  (flat ground texture, no slip mechanic); storm = darker sky, occasional
  lightning silhouette flash + distant thunder `tone()` (never a white
  full-screen flash — accessibility + readability); snow = existing Breg
  particle system village-wide, roofs/stalls get white caps; fog = soft
  layered ellipses at backdrop, lamps glow bigger; heat = wavy air lines
  over Plac stones, everyone slower; bura = leaning trees/awnings, leaves
  or snow streaks sideways. Interiors: weather visible through
  windows/door, rain sound muffled, lamps warmer. Reduced-motion setting
  halves particle counts and disables lightning flash.
- **NPC shelter layer:** in kiša/oluja/snijeg, outdoor NPCs move to their
  `weatherShelter` block — under their own awning if they have one
  (Slavica, Dario's doorway), otherwise Kafana or Pizzeria. A rainy večer
  therefore *fills* the Kafana: the village's best social scene is bad
  weather. Baba never shelters from light rain ("I am not made of sugar")
  but does in storm — character beats system.
- **Gentle mechanics (bonus-only, capped, server-validated):**
  fishing +1 kuna outcome tier in rain (fish bite); mushrooms +1 tier in
  the first slot *after* rain; fountain wish sparkle in sun; pizza "on
  the house" chance up in storm (Dario feeds the stranded); heatwave:
  Jezero fishing/swim toasts + Slavica's honey sells (flavour). No weather
  ever reduces a payout, closes a room, or blocks travel. Total weather
  bonus capped at +3 kuna per village day so the economy (faucets:
  fountain/fishing/mushrooms; sink: pizza; daily +5) does not inflate.

---

## 5. Seasons

Each season is one village week (§1.1), so decor and schedules rotate
constantly. Seasonal layer = decor swap + a few schedule shifts + lines +
one festival (§6). Decor reuses existing palettes; ≤2 new colours per
season, same discipline as rooms.

| | Proljeće (spring) | Ljeto (summer) | Jesen (autumn) | Zima (winter) |
|---|---|---|---|---|
| **Village look** | flower pots everywhere, linden fresh green, Plac full of seedlings | deep green, awnings out, Jezero umbrellas, long večer light | orange/red tree crowns, leaf piles (flat texture), grape crates at Plac, earlier dusk tint | snow caps, Breg fully itself, Jezero frozen edge (walkable ice rim, ducks gone south — sign explains), string lights on Trg/Kafana |
| **Schedule shifts** | Baba plants at Trg jutro; Pero mushroom season starts | Slavica popodne at Jezero (base table); Šime večer stays at Jezero Fri/Sat; siesta: podne anchors move to shade, speeds −30% | Lovac + Pero berba (harvest) help at Plac popodne; Joža candle season — Groblje večer busier, Baba/Joža pair | Everyone's večer pulls indoors earlier (Kafana/Pizzeria full); Šime ice-fishing at Jezero jutro (hole in ice, same interact); Lovac at Breg with lantern |
| **Signature detail** | pigeon chicks at fountain | fireflies in Šuma/Groblje večer | leaf-fall particles, campfire always lit | chimney smoke curls (3 stacked circles, never obscuring), frozen fountain sparkle |
| **Festival** | Sajam cvijeća (flower fair) | Ivanje / Ljetna fešta | Berba + Dani sarme | Božićni sajam |

**Real-date overrides** (the one place real calendar wins): 24–26 Dec real
time forces zima decor + Božićni sajam regardless of village season;
31 Dec–1 Jan fireworks at Trg večer/noć; 14 Feb Baba gives everyone a
flower at Trg. These are announced on the bulletin as special days.
Everything else follows the village calendar — no other real-date logic,
so the system stays predictable.

---

## 6. Events

### 6.1 Three tiers, anti-FOMO by design

Events repeat on the village calendar, rewards are small kuna/cosmetic/
lines — never exclusive power, never one-time-only. If you miss the fair,
it is back in 14 real hours. A vendor/host lingers one daypart after an
event ends ("catch-up stall") so latecomers still get the flavour.

| Tier | Cadence | Duration | Example |
|---|---|---|---|
| **Daily micro-event** | 1 per village day, seeded pick | 1 daypart | "Kava kod Željka" happy hour, fishing hour, mushroom walk |
| **Weekly** | fixed weekday | 2–3 dayparts | Sat Sajam, Fri music night, Sun kolo |
| **Seasonal festival** | once per season (day 6–7) | jutro–večer | flower fair, Ivanje, berba, Christmas market |

### 6.2 Event catalogue

| Event | When | Where / who gathers | What happens | Reward (capped) |
|---|---|---|---|---|
| **Sajam na Placu** (market fair) | Sat jutro–popodne | Plac: Slavica host, Baba, Dario, Željko shopping, Pero selling | extra stalls (flowers, honey, mushrooms, pizza slices), price-argument lines, bulletin prices | fair stall interact: rotating bargain, ≤+3 kuna value/day |
| **Kafanska večer** (music night) | Fri večer | Kafana: Željko host, Lovac, Šime, Slavica | jukebox free, stage dance emote prompt, story lines | dance on stage → +1 kuna "applause" once |
| **Kolo na Trgu** | Sat večer | Trg: Baba leads, Joža, Pero, cat watches | NPCs form a slow circle around fountain (ellipse anchors phase-locked), players join by standing in circle + emote | join kolo → toast + +1 kuna once |
| **Ribolovni sat** (fishing hour) | daily micro, seeded daypart | Jezero: Šime host | fishing outcomes +1 tier, ducks excited | within weather cap |
| **Šetnja za gljivama** (mushroom walk) | daily micro | Šuma: Pero host | mushroom outcomes +1 tier, folklore line | within cap |
| **Kava kod Željka** | daily micro | Kafana | jukebox free that daypart, Željko's best lines | flavour |
| **Svijeće za sve** (candles for everyone) | Sun večer | Groblje: Joža + Baba | candle stand pre-lit rows, quiet lines, fireflies even out of season | flavour, no kuna (tone rule) |
| **Sajam cvijeća** | proljeće day 6 | Trg+Plac: Slavica, Baba | flower stalls, pigeon chicks, petals (flat texture) | flower emote unlock for the season* |
| **Ivanje / Ljetna fešta** | ljeto day 6 večer–noć | Šuma campfire + Jezero: Pero, Šime, everyone drifts between | krijes (bonfire) bigger, fireflies max, night swim toasts, vila "sighting" (light between trees, never a character model) | +2 kuna feast slice once |
| **Berba i Dani sarme** | jesen day 6 | Plac+Kafana: Slavica, Baba, Željko | grape crates, sarma pot at Kafana, harvest lines | sarma taste +1 kuna value once |
| **Božićni sajam** | zima day 6–7 (+ real 24–26 Dec) | Trg: all 8 NPCs rotate through | string lights, mulled-juice stall (family-friendly), gift stall, snow guaranteed that day | gift interact: small rotating cosmetic/emote* |

\* Cosmetics/emotes only if an emote-unlock system exists; otherwise a
toast + kuna within cap. Do not invent a new inventory for events.

### 6.3 Event data shape

```ts
interface VillageEvent {
  id: string;
  nameEn: string; nameHr: string;
  trigger: { weekday?: number; season?: Season; seasonDay?: number;
             dailySeeded?: boolean };
  dayparts: Daypart[];               // active window
  loc: LocationId;
  npcBlocks: Record<string, ScheduleBlock>; // who gathers, where they stand
  decor?: string;                    // draw flag: 'fairStalls' | 'kolo' | 'lights'…
  interactBonus?: { kind: string; tierUp: number; dailyCapKuna: number };
  bulletinEn: string; bulletinHr: string;
}
```

Event NPC blocks are the top priority layer (§2.1) — but an event never
empties the whole village: at most 5 of 8 NPCs gather; the rest keep
their schedules so other rooms stay alive. Weather still applies during
events (rainy fair = umbrellas up, same event, better lines).

---

## 7. Implementation plan (builder checklist)

1. **`client/src/villageTime.ts`** (new, pure, no imports from draw):
   epoch, constants, `villageNow()`, daypart/season/weekday derivation,
   seeded weather + forecast, event resolution. Mirror the same pure
   functions server-side (shared file if the stack allows, else copy with
   a "keep in sync" header — server only needs weather/event bonus checks).
2. **`client/src/schedules.ts`** (new data): 8 NPC base schedules +
   weekday/season/shelter/event blocks + contextual lines EN/HR.
   `npcStateAt()` resolver with the §2.1 priority stack.
3. **`draw.ts`**: lighting tint per daypart, weather overlays (rain/snow/
   fog/heat/bura particles reusing Breg snow code), seasonal decor flags,
   event decor flags, NPC prop/pose rendering (crate/rod/broom/tray,
   sit/sleep Zzz), sleep windows. `drawScene(c, loc, t, jukeboxTrack)`
   gains a `village` parameter — one object, not six new args.
4. **`App.tsx`**: clock HUD + "Today in Ivekovo" panel + NPC finder,
   bulletin lines, NPC rendering from `npcStateAt` instead of static
   `NPCS` filter, transition fade at signposts, bell toll, event-start
   toast (only if present >30 s), reduced-motion respect.
5. **`server/src/actions.ts`**: `interact` recomputes village time;
   applies weather/event tier-ups with the +3 kuna/day cap tracked per
   player (one new column `bonus_day` + `bonus_kuna`, or fold into
   existing daily fields — check schema first). Daily +5 unchanged.
6. **Validation before shipping:**
   - Unit: every NPC resolves to exactly one location for all
     7 weekdays × 6 dayparts × 4 seasons × 8 weathers × each event;
     every anchor ellipse stays out of `OBSTACLES` and off spawns/
     signposts; every room has ≥1 NPC at večer in all combos.
   - Screenshot matrix at phone size: each room × (zora/podne/večer/noć)
     × (sun/rain/snow) via `?vt=` — silhouettes still readable, tint
     never hides sprites, HUD clock never overlaps controls.
   - Two clients side by side show identical NPC places/weather/event.
   - Economy sim: max kuna/day from bonuses = cap; pizza sink still wins.
7. **Rollout order** (each step shippable alone): ① clock + lighting + HUD
   panel → ② base schedules + finder + transitions → ③ weather +
   shelter → ④ weekday/seasonal decor → ⑤ events. Screenshot each step
   for Matija's yes/no before stacking the next visual layer (standing
   rule).

## 8. What this deliberately does NOT do

No real-time clock (night-only players see the whole village), no
punishing weather, no closed shops, no NPC ever deleted or unreachable,
no one-time exclusive rewards, no popup announcements, no new currency,
no copied assets/names from reference games. The clock's job is to make
IVEKOVO feel *inhabited*, not to make players keep appointments.

## 9. Open choices for Matija (one line each)

- Day length 2 real hours (proposed) vs 4 — 2 h means you see NPCs move
  within one session; 4 h is calmer but a season takes ~28 real hours.
- Season = 1 village week (proposed, year ≈ 56 real hours) vs real
  calendar seasons with only decor changing — proposed keeps Jezero/Breg
  both relevant every week.
- Night insomniac rotation: fixed per weekday (learnable) vs seeded
  random (surprise) — proposed fixed, villages are learnable places.
