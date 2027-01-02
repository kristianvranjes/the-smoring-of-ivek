# IVEKOVO — Homes / Furniture / Pets System Design

*The Smoring of Ivek — multiplayer social village. Balkan fantasy, Club Penguin/Habbo/Webkinz/Animal Crossing structure-and-feel only, all art original, in the existing Smoring pixel style (big round head, large black eyes, tiny body; thick outlines; one pixel density/perspective/palette). Currency: **Kune (kn)**. No pay-to-win: everything here is cosmetic, social, or comfort. Server-authoritative identity, currency, inventory, placement, pets, and trading — the client only requests, the server decides.*

---

## 1. Design pillars

1. **Your house is your identity.** A visitor should know whose home it is in 3 seconds — exterior, wallpaper, one signature piece, pet greeting them at the door.
2. **Hosting is the gameplay.** Homes exist to be visited: parties, belot nights, pet playdates, showing off a rare drop. Every feature must answer "what do guests do here?"
3. **Pets are family, not stats.** No pet ever dies, starves, or gives competitive advantage. Care is a ritual that builds bond and unlocks expressions, never a punishment timer.
4. **Earned, not bought.** Kune come from minigames/events/jobs. Rare furniture is a story ("got it from the Deda Mraz event"), not a wallet flex.
5. **Never blocks the door.** Placement validation guarantees every home stays walkable and exitable, always (BFS door check, same rule as Utvrda).

## 2. Homes

### 2.1 Getting a home
- Every account gets a **free starter home** on first login: *Seoska sobica* (1 room), placed on a personal instanced plot reached from the village map ("Moja kuća" button + walking to the residential lane, **Sokače**, off Trg).
- The exterior is visible in Sokače as your house frontage (roof/wall/door colours, garden props, name sign, pet in the yard). Interiors are instanced per owner.
- Upgrades are bought with Kune at **Općina** (town hall desk) — a little ceremony: clerk stamps the paper, scaffold appears outside for 60 s of real time, confetti of paper. No multi-day timers; IVEKOVO is social, not a builder game.

### 2.2 Home tiers

| Tier | Name | Rooms | Grid per room | Furniture cap | Guests | Price |
|---|---|---|---|---|---|---|
| 0 | Seoska sobica | 1 (soba) | 12×9 | 40 | 8 | free |
| 1 | Kućica s dvorištem | 2 (soba + kuhinja) + yard | 14×10 | 80 | 12 | 1,500 kn |
| 2 | Katnica | 3 (+ spavaća) + yard | 16×11 | 140 | 16 | 4,500 kn |
| 3 | Gazdina kuća | 4 (+ podrum/kafanski kutak) + big yard | 18×12 | 220 | 24 | 12,000 kn |
| 4 | Vila na Bregu | 5 (+ terasa) + big yard | 20×13 | 320 | 32 | 30,000 kn |

- Rooms connect by doors on fixed wall slots (owner picks which wall segment, from 2–3 legal slots per wall). Each room has its own wallpaper/floor.
- **Yard** (tier 1+): outdoor grid (fences, garden beds, štala corner, roštilj spot, pet house). Yard is where pets roam when not following.
- Exterior customisation: roof colour/shape (6), wall colour (12), door style (6), window shutters, chimney smoke toggle, name sign text (moderated), garden props count toward yard cap.
- **Second homes / moving:** one home per account in v1; tier upgrades keep all placed furniture (auto-packed to storage if a room shrinks — it never shrinks, tiers only grow).

### 2.3 Visiting & hosting
- **Privacy modes:** Zaključano (locked) / Samo prijatelji / Otvoreno svima (listed in the Sokače directory board with live guest count) / Pozivnica (invite link/code, expires 24 h).
- Owner controls while hosting: kick, mute-in-home, lock door mid-party, "tišina" (disable pet sounds/emote spam), set **house rules** banner (preset lines + moderated free text), toggle guest furniture interaction.
- **Guestbook** by the door: guests leave a stamp + one preset/moderated line; owner gets a notification; stamps collect into the journal.
- **Party tools:** invite-all-friends button, party playlist (gramofon/radio furniture plays synced village music tracks), "slava mode" — one tap: string lights on, table set with sarma/pečenje props, NPC Baba Mara arrives with a tray and roasts guests affectionately. Slava mode is the signature IVEKOVO screenshot.
- Visiting rewards: first visit to a friend's home each day +5 kn both sides (cap 25 kn/day) — rewards socialising, can't be farmed with alts (account-age + friendship-age gate).

## 3. Furniture

### 3.1 Placement model (technical)
- Tile grid, 1 tile = 32 world px at 1×. Layers: **floor** (rug/tile, walkable) → **wall** (painting, shelf, window dressing; wall slots only) → **object** (footprint w×h, solid or sittable) → **surface** (small items on tables/shelves: each surface item exposes N surface slots).
- Every item def: `id, name, category, footprint, layer, solid, rotatable (0/90/180/270 or flip-only), seats, surfaceSlots, interaction, price, source, rarity, setId, sprite, anchor`.
- **Validation (server, on every placement batch):** inside room bounds, no footprint overlap on same layer, wall items on wall slots, **BFS from door to every room door and to at least one tile adjacent to each sittable/interactive item** — if a placement would seal the room, it's rejected with a friendly shake + red ghost. Door tiles + 1 tile in front are always keep-clear.
- Edit mode: tap item → drag with ghost preview (green/red), rotate button, "u skladište" (to storage), duplicate-look eyedropper. Multi-select drag for rugs+table sets. Undo stack (session). "Spremi raspored" saves named layouts (3 slots) — swap party layout ↔ cozy layout in one tap. All edits are batched and sent as one server transaction; guests see a gentle "gazda uređuje…" and items fade-swap, nobody gets stuck inside a wardrobe (players on a newly-solid tile are nudged to nearest free tile).
- Storage is unlimited and separate from inventory; placed items are instances with unique IDs (anti-dupe, see §6).

### 3.2 Categories & starter catalogue (~64 pieces at launch)
Prices anchored to target earnings: casual play ≈ **100–150 kn/hour** (minigames 15–40 kn per session, dailies ~60 kn). A chair is one session; a sofa is an evening; a tier-2 home is ~2–3 weeks casual.

| Category | Examples (launch) | Price band |
|---|---|---|
| Sjedenje | drvena stolica, klupica, fotelja, kauč, ljuljačka, sjedalo od gajbe, tron od bureta | 40–600 |
| Stolovi | mali stol, trpezarijski stol, šank, radni stol, kartaški stol (belot!), roštilj | 60–800 |
| Spavanje | krevet, bračni krevet, kauč na razvlačenje, viseća mreža, baba's perina | 150–900 |
| Kuhinja | šporet na drva, hladnjak "Obodin", sudoper, kredenac, polica sa zimnicom | 120–700 |
| Pohrana | ormar, škrinja, polica za knjige, vitrina za trofeje, stalak za rakiju | 80–650 |
| Rasvjeta | lampa, luster od flaša, svijeće, fenjer, neonski natpis "KAFANA" | 50–500 |
| Zid | slike (pejzaž, Ivek portret), goblen "Jelen u šumi", sat s kukavicom, ogledalo, zastava | 60–550 |
| Pod | tepih, ćilim (3 uzorka), rogožina, parket/pločice (floor skins) | 80–700 |
| Biljke | fikus, muškatle, limun u tegli, paprika u tegli, božićna jelka (seasonal) | 40–350 |
| Zabava | gramofon, radio, TV "Ei Niš", pikado, šah, harmonika na stalku, karaoke mikrofon | 200–1,200 |
| Kupaonica | kada, umivaonik, ogledalo s lampicama, paravan | 150–600 |
| Vanjski | klupa, ljuljačka za dvorište, bunar, strašilo, kokošinjac, drva za zimu, ograda (per tile) | 50–800 |
| Ljubimci | kućica, krevetić, zdjelica, grebalica, akvarij, ptičja krletka, igračka miš | 60–500 |
| Posebno | trofeji (boss/event drops), pedestal za kolekciju, oltar od gajbi, zlatni WC (joke grail) | earned / 5,000 |

- **Wallpaper & floors:** ~18 wallpapers, ~12 floors at launch (kreč, lamperija, cigla, kafanska zelena, baka's floral…), 100–400 kn per room, applied per room.
- **Sets & themes:** Kafana set, Bakina kuća set, Lovačka koliba, Morska kuća, Božić set (seasonal), Groblje/gothic set. Owning/placing a full set grants a room title plaque + journal stamp — cosmetic only.
- **Interactive furniture** (the soul of hosting): sit (all seats, correct facing + idle), sleep (Zzz, restores nothing — pure roleplay, pet may curl up), kartaški stol (starts belot minigame in-home), gramofon/radio (synced music + dance emote radius), šporet (cook animation; if owner has ingredients from Plac, serve guests a dish prop + "mmmm" emote), ogledalo (opens appearance editor), vitrina (shows owner's trophies/achievements to guests), pikado/šah (mini 2-player), kada (bubbles, rubber duck), harmonika (playable 8-note toy). Guests can use interactives if owner allows; owner can lock individual items ("samo gazda").

### 3.3 Acquisition
- **Plac shops:** Namještaj kod Jože (core catalogue, rotating weekly stock of 12 + staples always), Antikvarijat (rare/vintage rotation, higher prices), Biljke kod Babe (plants + zimnica props).
- **Crafting-lite:** Radionica bench — combine village materials (drvo, tkanina, željezo from minigames/jobs) into ~15 rustic pieces. No fail chance, no energy timers.
- **Rewards:** minigame milestones, event/seasonal pieces (Božić, Uskrs, slava season), achievement furniture (e.g. "100 posjeta" → zlatna klupa), secret pieces hidden in world (ghost-hunting drop: prozirna stolica).
- **Trading:** furniture is tradeable player-to-player (server-authoritative, §6), except event/achievement pieces marked *soulbound* ("uspomena — ne prodaje se"). No auction house in v1; Plac notice board lists player offers.

## 4. Pets

### 4.1 Roster — reuse the 10 Surviving pets, redrawn to IVEKOVO scale
Mačak Mijo, Tux Mačka, Pas Rex, Sova Mudra, Svinja Pepa, Kokoš Kata, Zmija Ljuta, Vuk Sivi, Papiga Pero, Koza Roga — same names/identities players know, new social animations (idle, walk, sit, sleep, happy hop, trick). Plus IVEKOVO-original additions over time: jež (hedgehog), magarac (donkey, yard only), zlatna ribica (aquarium), pčela (bee, follows with buzz trail). Original art only, validated sprite sheets, same outline/palette as characters; pets are ~60% character height, never bigger than the player except magarac.

### 4.2 Adoption & ownership
- Adopt at **Staja / Utočište** (Breg edge): first pet free (choose Mijo/Rex/Kata — the village trio), further pets 800–3,000 kn by rarity, some unlocked by deeds (Sova: ghost-hunting milestone; Vuk: sled-race champion; Zmija: Šuma secret). Max **6 pets** owned in v1 (+1 per home tier above 1, cap 10) — a household, not a warehouse.
- Each pet instance: name (player-chosen, moderated), species, coat variant (3–5 per species; rare coats from events/bond milestones, never paid RNG), accessory slot (marama, šeširić, ogrlica, naočale — crafted/shop, cosmetic), bond level, mood, hunger, home spot.
- **No breeding, no gacha, no pet death, no selling pets.** Rehoming back to Utočište is allowed (bond resets, no Kune back) with a sad-but-kind dialog — prevents pet-flipping economy.

### 4.3 Care loop (ritual, not chores)
- Needs: **sitost** (hunger) and **raspoloženje** (mood), each 0–100, decay slowly over real days (hunger −20/day, mood −10/day), floor at "tužan" — pet gets droopy ears and slower walk, nothing worse. Logging in after a week = a hungry happy-to-see-you pet, never a corpse or a bill.
- Actions (tap pet → radial): **Pomazi** (+mood, hearts), **Nahrani** (food items: meso, riba, kukuruz, sarma — from Plac/cooking/fishing; species preferences, favourite food = bonus bond + special animation), **Igraj se** (throw ball/stick minigame-lite, 20 s), **Kupaj** (bubbles, +mood, clean sparkle), **Trik** (once bond ≥ thresholds: sjedi, okreni se, daj šapu, zapjevaj/kukurijekni), **Spavaj** (sends to its bed).
- **Bond (veza) 0–10:** grows from care variety (diminishing returns per action per day — optimal play is 3 varied actions/day, ~2 minutes). Milestones: 2 name tag colour, 4 trick 1, 6 accessory unlock + follows closer, 8 trick 2 + rare coat option, 10 "najbolji prijatelj" title, golden heart trail, pet portrait for the wall.
- Daily care streak is celebrated (journal stamps), never punished when broken.

### 4.4 Pets in the world & at home
- **One active companion** follows you everywhere (village, minigame lobbies — spectates from the side in minigames, cheers on win). Others live at home: roam yard/rooms with simple routines (sleep in bed, sit by šporet, chase butterflies in yard, greet guests at door, beg at table during slava mode). Guests can pet/feed (with owner's toggle) — social glue.
- Pet furniture matters: kućica/krevetić = sleep spot, zdjelica = auto-feed point (owner stocks it; pet eats when hungry, max 3 meals stocked), grebalica/akvarij/krletka = species stations, igračke scattered = play animations. A home without pet furniture still works; with it, the pet visibly *lives* there.
- Pet interactions between players' pets: sniff, play bow, chase circle when two companions meet (owner-toggleable). Papiga Pero repeats nearby chat bubbles in squeaky caps (filtered, opt-in per owner — comedy gold, spam-safe with cooldown).
- Sounds: species voice (mjau/vau/hu/grok/koko/sss/auu/kre/mee — reuse Surviving PET_GLAS identity), volume by distance, mutable per player.

## 5. Journal, achievements, seasons
- **Dnevnik (collection journal):** furniture sets, pet coats, guestbook stamps, home titles ("Najbolja kafana u selu" — weekly guest-vote plaque, purely honorary).
- Achievements: first guest, 10/50/200 visits hosted, full set placed, bond 10, slava mode with 8+ guests, pet trick performed for an audience.
- Seasonal overlays: Božić (jelka, lampice, Deda Mraz visits open homes and leaves a gift prop), ljeto (terasa, roštilj season), jesen (zimnica props), Noć vještica/groblje season (bundeve, svijeće). Seasonal items return yearly — no FOMO extortion, they're memories not investments.

## 6. Server authority, data model, anti-abuse
- **Tables:** `homes(owner_id, tier, privacy, exterior_json, sign_text)`, `rooms(home_id, idx, wallpaper, floor, door_slots)`, `item_instances(id, owner_id, def_id, state: storage|placed, room_idx, x, y, rot, surface_parent_id)`, `pets(id, owner_id, species, name, coat, accessory, bond_xp, hunger, mood, last_care_at, home_spot)`, `guestbook(home_id, visitor_id, stamp, text, at)`, `layouts(home_id, slot, placements_json)`.
- Every mutation is a server transaction with validation: ownership, Kune balance, placement BFS, caps, name/text moderation, rate limits. Item instances move, never copy — trading swaps instance ownership atomically in one transaction with both-party confirm + 5 s undo window before finalise. Client sends intents (`place`, `move`, `buy`, `feed`, `trade_offer`), server broadcasts authoritative deltas to the home instance.
- Home instances spin up on first entry, despawn when empty (state persisted). Guest cap by tier; queue message if full. Owner offline + "otvoreno" = home visitable read-only-social (no item interaction that mutates) if owner enabled "otvoreno i kad me nema" — off by default.
- Moderation: sign/guestbook/pet names through chat filter + report; home directory delists reported homes pending review; block list prevents visits both ways.

## 7. UX / mobile rules
- Edit mode is thumb-first: big rotate/store buttons, snap-to-grid with haptic tick, ghost preview readable at 390×844, safe-area insets (Dynamic Island), buttons top-only except the contextual action button (Utvrda rule carries over).
- Catalogue UI: category tabs, search, "samo ono što si mogu priuštiti" filter, owned count badges, preview-in-room before buying (ghost placement from shop — try before you buy, pay on confirm).
- Pet radial menu ≤6 actions, icons + labels, never icon-only.

## 8. Phased rollout
- **Phase A (with Phase 1 village):** starter home, 1 room, ~30 furniture pieces, placement+validation, storage, privacy modes, guestbook, first-pet adoption (Mijo/Rex/Kata), follow + pet/feed/pet actions, Plac furniture shop.
- **Phase B:** tiers 1–2, yard, full catalogue, sets, interactive furniture (belot table, gramofon, šporet), layouts, trading, bond/tricks, remaining 7 pets.
- **Phase C:** tiers 3–4, slava mode, seasonal events, home directory voting, crafting bench, pet-pet interactions, accessories/coats.
- **Later:** second plot (vikendica at Jezero), home photo mode/share card, NPC tenant (Baba Mara rents your spare room and pays in sarma).

## 9. Open decisions for Matija
1. Starter pet trio (Mijo/Rex/Kata) or free choice of all 10 with rarity pricing after?
2. "Open while offline" homes default off (proposed) — yes/no?
3. Belot table in-home uses the minigame belot rules with Kune stakes capped/no-stakes friendly mode (no real-money gambling, per spec) — confirm stakes cap.
4. Home tier names/prices above — gazda enough?
