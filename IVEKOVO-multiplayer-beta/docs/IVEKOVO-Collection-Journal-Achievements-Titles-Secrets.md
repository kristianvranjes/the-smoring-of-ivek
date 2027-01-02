# IVEKOVO — Collection Journal, Achievements, Titles & Secrets

**Status:** Original design spec, ready to implement. No copied assets, layouts, names, music or text from reference games. All new art in the existing Smoring style: big round head, large black eyes, tiny body, thick dark outline, clean silhouette at phone size, no blob VFX, no decorative floor PNGs.
**Builds on:** `IVEKOVO-Phase1-Trg-Kafana-Plac-Breg.md` — Trg / Kafana / Plac / Breg, Tri pečata, Baba Ruža, Sumnjivi, Konobar Željko, Stari na klupi, Čuvar Vidikovca, and the cluster item pool (Mrvica sreće, Kafanska žličica, Placarski ceker, Bregova kapa, Zvono s Trga).
**Fit:** No new mode. This system lives inside the existing simplistic menu — **Zbirka** (journal) and **Postignuća** (achievements) gain an IVEKOVO section; titles are equipped from Likovi / Statistika; secrets are found in-world. Campaign, Christmas, THE DESCENT / Ivekova Utvrda and Surviving Ivek all *feed* the journal, but nothing in IVEKOVO requires grinding another mode to complete IVEKOVO itself.
**Hard rules carried over:** popups rare, never at game start or in the first 30 s, game pauses behind modals; every collectible item on a pedestal with a valid loaded sprite or it leaves the pool; no horizontal scrolling anywhere; text never truncated; Dynamic Island / safe-area inset respected; no `cimer` in display names; risks always chosen by the player with the price shown first.

---

## 1. The one idea

IVEKOVO is a place, not a checklist. So the meta-system is a **stamp book a villager would actually keep**: a worn notebook — **"Ivekova bilježnica"** — where things get *seen, met, tasted, beaten, and finally understood*. Completion is not "kill 10,000 pigeons." It is: **you know this town, the town knows you, and it shows** — in titles NPCs use for you, in journal pages that fill with handwriting, and in secrets that reward looking, not bombing every wall.

Four layers, one loop:

```
EXPLORE (rooms, NPCs, variants A/B/C)
   → JOURNAL records what you saw / did / mastered
      → ACHIEVEMENTS stamp milestones (pečati)
         → TITLES change how the town addresses you
            → SECRETS open because the town trusts / fears / owes you
               → back to EXPLORE, with new reasons to look closely
```

Design tests every entry must pass:
1. **Can a player discover it by playing normally and paying attention?** If it needs a wiki, it needs a better in-world hint.
2. **Does it say something about IVEKOVO?** Generic counters ("open 100 doors") are cut or re-skinned into a place-specific act.
3. **Is the reward identity, information, or access — not raw power?** Power rewards are item-pool unlocks only (the item still has to be found on a pedestal in a run), never permanent stat inflation.
4. **Can it be farmed in a boring way?** If yes, add a variety / once-per-run / different-variant condition until the fun way is the fast way.

---

## 2. Collection Journal — "Ivekova bilježnica" (Zbirka → IVEKOVO)

### 2.1 Structure: 7 chapters, one screen, no sideways scroll

Zbirka opens to a chapter list (vertical, all visible, phone-width). Each chapter shows `found / total` and a small stamp ring. Tapping a chapter opens a vertical grid (4 columns at 390 px, cell = sprite + name under it, name wraps to 2 lines, never truncated). Tapping an entry opens a detail card **in place** (panel slides up, grid dims, ✕ top-left of panel, game paused if opened in-run via pause menu).

| # | Chapter | Entries (Phase 1 scope) | What "complete" means |
|---|---|---|---|
| 1 | **Mjesta** (Places) | 12 — Trg, Kafana, Plac, Breg × variants A/B/C as sub-stamps | Entered each room; variant stamps are bonus, not required for chapter stamp |
| 2 | **Ljudi** (People) | 8 — Stari na klupi, Konobar Željko, Baba Ruža, Sumnjivi, Stranger with the tab, Regular, Čuvar Vidikovca, + 1 secret person (§6) | Met + talked to; mastery = heard all their rotating lines / resolved their choice |
| 3 | **Hrana i piće** (Food & drink) | 14 — Kava, Domaća juha, "Za hrabrost", Rajčica, Paprika, Kupus, Kruh/mrvice, + 7 existing campaign foods that can appear in IVEKOVO pools | Tasted/bought once; mastery = tasted in 2 different rooms or via 2 different sources |
| 4 | **Predmeti** (Items) | 5 cluster items + Parin joint is *not* here (campaign) + bottle-cap, wallet, crumb as "sitnice" sub-row | Seen on pedestal = silhouette fills; taken = full page |
| 5 | **Životinje i neprijatelji** (Animals & enemies) | 9 — Golub, Pas s placa, Koza, Divlji pijetao, Vrabac gnjevni, Kozlić tvrdoglav, Regular (fight), Prijatelj od regulara, Čuvar (fight) | Seen / fought / beaten-or-befriended (see §2.2 — befriending counts, often counts *more*) |
| 6 | **Pečati i događaji** (Stamps & events) | 10 — Tri pečata (3), bell event, pigeon-key event, bar fight, "Lopov!", wallet choice (both outcomes as 2 stamps), shrine blessing (both), telescope view | Triggered and resolved, either outcome recorded honestly |
| 7 | **Tajne** (Secrets) | 12 redacted pages (§6) | Found; until then the page shows only a torn corner + hint tier (§5.1) |

Total Phase 1 journal: **70 entries**. That is deliberately finishable. A journal nobody finishes teaches players to ignore it; 70 entries with mastery layers is a month of runs, not a year of grinding.

### 2.2 Entry states — seen is not known

Every entry has 4 states. This is the core anti-checklist mechanic:

| State | Visual | How | What the page shows |
|---|---|---|---|
| **Nepoznato** (unknown) | Dark silhouette, `???`, torn-paper edge | Never encountered | Chapter + a vague hint line only ("Netko u kafani duguje novce.") |
| **Viđeno** (seen) | Sprite in muted colour, name shown | Entered its room / saw it on a pedestal / it spawned | Name, one-line first impression, where it was seen (room + variant), date/run # |
| **Upoznato** (known) | Full colour sprite, stamp corner | Talked / tasted / bought / fought / resolved | Full description, mechanics in plain words (real numbers, no hidden math), 1 lore line in Ivek's voice |
| **Majstorstvo** (mastery) | Gold stamp ring + small star | Entry-specific mastery condition (§2.3) | Second lore line + "what the town says about you now" + linked title/achievement if any |

Rules:
- **Befriending beats beating where both exist.** Čuvar's page masters by ending the fight at 25% HP *and* buying crumbs from him after — not by damage dealt. The market dog masters by *never* triggering "Lopov!" across 3 Plac visits *or* by calming him with a crumb mid-chase (new interact: drop crumb while dog chases → he stops, eats, chase ends, prices still +30% — mercy has a price, shown).
- **Dishonest outcomes are recorded, not erased.** Keeping the wallet fills the wallet page with the dishonest stamp and Stari's line. A second run returning it adds the honest stamp beside it. The journal never judges with a red X; it remembers both. (Completion counts the entry once; mastery needs *both* outcomes across runs — the only mastery that requires being two kinds of person.)
- **Silhouettes must be honest.** A silhouette is the real sprite, darkened — never a fake shape. If a sprite fails to load, the entry shows a drawn placeholder frame with `?` and the item is out of pools anyway (pedestal rule).
- **No entry is missable forever.** Anything tied to a variant (Evening Trg, Rain Plac, Dusk Breg) rotates by seed; the journal hint names the variant ("Viđa se navečer.") so a player can seed-hunt or just wait. Daily run seed guarantees one un-mastered variant appears in the cluster that day (§7.3).

### 2.3 Mastery conditions (examples, one per chapter — pattern for all)

- **Mjesta / Breg:** clear Breg in all 3 variants (A/B/C) across runs.
- **Ljudi / Baba Ruža:** honest buy + sell (stamp), return the wallet to her, *and* buy from her on Discount day (variant B) — she remembers regulars.
- **Hrana / Domaća juha:** drink it while carrying a downside status (it cures one) — mastery is using it *right*, not drinking 10.
- **Predmeti / Zvono s Trga:** stun 5+ enemies with one ring, once.
- **Životinje / Golub:** feed 3 crumbs (Trg pečat) and recover a stolen key from the pigeon-key event without killing the pigeon (one hit, it drops the key — already the rule).
- **Pečati / Zvono (bell event):** ring correctly 3 times across runs, never 3 wrong in one visit.
- **Tajne:** mastery = find it *and* use what it gave you (e.g. spend the bottle-cap at Plac). Finding a hole in a wall is not mastery; knowing why it was there is.

### 2.4 Journal page layout (detail card)

```
┌──────────────────────────────┐
│ ✕        BABA RUŽA      ★    │  name, mastery star
│  [sprite, large, on paper]   │  real sprite, whole, unclipped
│  "Plac voli poštene."        │  her line / Ivek's note
│  ─────────────────────────   │
│  Gdje: Plac, honest stall    │  where found (room + variant)
│  Prvi put: Run #14, Floor 2  │  first seen
│  Kako: kupi + prodaj pošteno │  how to know / master (only the
│  Majstorstvo: vrati novčanik │   NEXT step is shown, not all)
│  ─────────────────────────   │
│  [linked: Placarski pečat]   │  chips → achievement / title
└──────────────────────────────┘
```

- Paper texture is flat cream `#E8D9B8` with a darker torn edge — ground-texture class, readable, not a photo.
- Handwriting font only for lore lines; mechanics in the normal UI font, normal labels. Flavour never hides numbers.
- **Next-step-only hints:** the page shows the next state to earn, not a full walkthrough. Curiosity is preserved; confusion is not.
- Progress header per chapter: `Ljudi — 6/8 · Majstorstvo 2/8` + stamp ring. Whole-journal header: `Bilježnica — 41/70` and, at 100%, the cover gets a gold stamp and the title **Kroničar Ivekova** (§4).

### 2.5 Cross-mode feeding (without forcing modes)

- Campaign foods/enemies already in Zbirka keep their pages; IVEKOVO chapters only contain IVEKOVO-relevant entries, cross-linked by chips ("Vidi i u: Kampanja").
- Surviving Ivek animals (dog, goat, chicken…) seen there mark the IVEKOVO animal entry **Viđeno** at most — **Upoznato/Majstorstvo must happen in IVEKOVO**. The journal respects where a memory was made.
- Utvrda NPCs who share a name/role (Konobar Željko) share the **Ljudi** page; lines heard in Utvrda count toward "heard all lines" only if the line exists in both places. No double-grinding the same conversation.

---

## 3. Achievements — Postignuća → IVEKOVO (48)

The game already has 96 achievements. IVEKOVO adds **48** in its own section with its own counter (`IVEKOVO 17/48`), so existing completion percentages are never silently diluted. IDs are namespaced `ivekovo_*`; display names never contain `cimer`.

### 3.1 Tiers and rewards

| Tier | Stamp | Count | Reward type |
|---|---|---|---|
| **Brončani pečat** | copper ring | 24 | Journal page auto-completes to Upoznato if related; small KM once (5–10) *only* where KM makes sense in-fiction |
| **Srebrni pečat** | silver ring | 16 | Title unlock (§4) or item-pool unlock (item enters future pedestal pools — still must be found) |
| **Zlatni pečat** | gold ring | 8 | Title + cosmetic (menu stamp, character-select frame, Utvrda banner colour) or secret hint upgrade (§5.1) |

No achievement grants permanent stats. The strongest reward in the system is *access*: a pool unlock, a shortcut that stays open in future runs once earned (§5.2), a person who will now talk to you.

### 3.2 The 48 (trigger = exact, testable condition)

**First steps (Bronze, teach the cluster)**
1. `prvi_korak` **Prvi korak na Trg** — enter Trg first time.
2. `tri_pecata_prvi` **Dva su dosta** — open the Breg gate with any 2 stamps.
3. `breg_prvi` **Breg je tvoj** — clear Breg (Čuvar sits down) first time.
4. `kava` **Prva kava** — buy Kava at the Kafana.
5. `posten_posao` **Pošten posao** — honest buy + sell at Baba Ruža (Placarski pečat).
6. `visa_niza` **Viša–niža** — win one gamble hand.
7. `golubovi` **Prijatelj golubova** — feed 3 crumbs (Trg pečat).
8. `zvono_tocno` **U pravi čas** — ring the Trg bell inside the glow window.
9. `teleskop` **Pogled s brega** — use the telescope after clearing Breg.
10. `blagoslov` **Blagoslov sa svetišta** — take a shrine blessing (either).
11. `sastojak` **Prvi sastojak** — bank Rajčica, Paprika or Kupus.
12. `sumnjivo` **Možda radi** — buy from Sumnjivi (either outcome).

**Town life (Bronze/Silver, choices and consequences)**
13. `tudji_racun` **Tuđi račun** — pay the stranger's 12 KM tab.
14. `novcanik_vracen` **Novčanik se vraća** — return the wallet.
15. `novcanik_zadrzan` **Nađeno–zadržano** — keep the wallet. *(Both 14 and 15 exist; neither blocks the other; journal records both.)*
16. `bez_tucnjave` **Mirna večer** — leave Kafana 3 visits in one run without a bar fight. *(Silver)*
17. `tucnjava` **Ovo ide na tvoj račun** — win the bar fight.
18. `lopov_mir` **Pas te pustio** — end a "Lopov!" chase by dropping a crumb.
19. `lopov_bijeg` **Brže od psa** — leave Plac mid-chase and return later in the run. *(dog calm, prices up — escape is a valid story)*
20. `dug` **Stari posuđuje** — take Stari's 12 KM loan **and** repay it fully from pickups.
21. `juha_lijek` **Juha liječi** — Domaća juha removes a downside status.
22. `za_hrabrost` **Za hrabrost** — finish the 3 buffed rooms *and* the 1 slow room without taking damage in the slow room. *(Silver — the downside is the achievement)*
23. `sumnjiv_dobar` **Ipak radi** — Sumnjivi item works normally.
24. `sumnjiv_los` **Rekao sam možda** — Sumnjivi item carries the labelled downside. *(23+24 across runs = the full gamble story)*
25. `kljuc_golub` **Golub s tuđim ključem** — recover your key from the pigeon event.
26. `koze` **Koze na slobodi** — bomb near the goat pen, goats wander, clear Breg anyway. *(Silver)*

**Mastery of place (Silver — variants, variety, no farm)**
27. `trg_sve` **Trg u svako doba** — visit Trg variants A, B and C across runs.
28. `kafana_sve` **Tri kafane** — Kafana A/B/C across runs (Music night, Quiet morning…).
29. `plac_sve` **Plac po kiši i suncu** — Plac A/B/C across runs.
30. `breg_sve` **Breg tri puta** — *clear* Breg in A, B and C. *(Gold)*
31. `bez_stete_breg` **Nijedan ogreb** — clear both Breg waves + Čuvar with no damage taken in Breg. *(Gold)*
32. `cuvareva_milost` **Čuvarova milost** — after clearing, buy crumbs from Čuvar in 3 different runs. *(he is a person now, not a boss)*
33. `sve_linije_stari` **Stari zna sve** — hear every Stari rotating line.
34. `sve_linije_zeli` **Željko te zna po imenu** — hear every Željko line + buy each menu item once across runs.
35. `redovan_gost` **Redovan gost** — in one run: Kava + honest trade + 1 crumb fed. *(the town routine, done in one visit — Silver)*
36. `sva_tri_pecata` **Sva tri pečata** — earn all 3 stamps in one run before opening the gate. *(Silver; gate only needs 2 — the third is pride)*

**Secrets & deep town (Silver/Gold — §6)**
37. `prva_tajna` **Nešto iza zida** — find any bombable secret.
38. `sve_tajne_zid` **Zidovi pamte** — find all 4 wall secrets across runs. *(Gold)*
39. `teleskop_tajna` **Glint** — open the secret the telescope marked, in the same run.
40. `stranac_tajna` **Stranac je rekao istinu** — follow the stranger's pointed wall and open it.
41. `nocni_trg` **Trg u ponoć** — the night event (§6). *(Gold, hidden)*
42. `sedmi_gost` **Sedmi gost** — meet the secret person (§6). *(Gold, hidden)*
43. `pecat_bez_km` **Bez ijedne kune** — open Breg gate with 2 stamps while spending 0 KM in the cluster that run. *(Gold — bell + pigeons + wallet-return routes make it possible; debt counts as spending)*
44. `sve_zivotinje` **Sve životinje mirne** — finish a run where no pigeon, dog, goat or rooster was harmed by you in IVEKOVO. *(Gold — roosters in wave 1 make this a real pacifist puzzle: kite them into Kozlić charges / lantern fire; if implementation can't attribute damage cleanly, this drops to "no pigeon/dog/goat harmed" — decide in code review, don't ship a broken tracker)*

**Completion (Gold)**
45. `biljeznica_pol` **Pola bilježnice** — 35/70 journal entries Upoznato or better.
46. `biljeznica_cijela` **Cijela bilježnica** — 70/70 Upoznato or better. *(Gold)*
47. `majstorstvo_20` **Majstor mjesta** — 20 mastery stamps.
48. `ivekovo_48` **Ivekovo te zna** — earn the other 47. *(Gold; hidden until 40/48 so it reads as a horizon, not a threat)*

### 3.3 Achievement rules (anti-annoyance, anti-farm)

- **Toast discipline:** unlock toast is a small stamp that presses into the bottom corner (above safe area, never over the attack slider), 2.5 s, no sound sting over combat, queued — max 1 visible, rest wait for room change or pause. Never in first 30 s of a run (queue holds), never during a boss/miniboss fight (queue holds until Čuvar sits / doors unlock). Tapping the toast opens Postignuća at that entry; ignoring it costs nothing.
- **Progress shown honestly:** countable achievements show `2/3` in Postignuća with the exact condition in plain words. Hidden ones (41, 42, 48) show `???` + a hint line that is *true* ("Netko dolazi kad je Trg prazan.").
- **Once-per-run caps where farming is possible:** crumbs fed, gamble hands, menu buys count toward achievements at most once per run unless the achievement is explicitly about one run.
- **Retroactive where the save already knows:** stamps, Breg clears, wallet choice, prices modifier etc. already in save state are evaluated on first load of this system and granted silently into a "Dok te nije bilo…" summary card in Postignuća — **one** card, not 20 toasts. Anything the save cannot prove is not granted and not faked.
- **No missable achievements.** Variant-, event- and choice-based ones all recur by seed/daily. If a future change removes a trigger, the achievement converts to its nearest equivalent and the journal notes it — completion % never drops because of a patch.
- **Difficulty honesty:** achievements earned with Christmas-ease or any assist toggle still count, except `bez_stete_breg` and `pecat_bez_km`, whose pages say so plainly. Assist is never shamed; it is labelled.

---

## 4. Titles — "Kako te zovu" (how the town calls you)

### 4.1 What a title is

One equipped title at a time, shown: under the character name in Likovi, on the Statistika header, on the run-end summary, and — the important one — **used by NPCs**. Stari, Željko, Baba Ruža and Čuvar each have 1 greeting line per title *category* (not per title — 6 categories × 4 NPCs = 24 lines, writable and voice-acted-by-text consistently). Titles grant **no stats**. Two titles grant *social* effects, labelled, tiny, and in-fiction (§4.3).

Equip UI: Likovi → tap title line → vertical list, unlocked in colour, locked as silhouette + condition. No horizontal scroll. Default title: **Gost** (Guest) — everyone starts as a guest in IVEKOVO; the whole system is earning the right to be called something else.

### 4.2 The 24 titles

| Title | Category | Unlock |
|---|---|---|
| **Gost** | — | Default |
| **Prolaznik** (Passer-by) | Putnik | Enter all 4 rooms once (any runs) |
| **Redovan gost** (Regular) | Kafana | Achievement `redovan_gost` |
| **Kafanski čovjek** | Kafana | Kafana A/B/C + `bez_tucnjave` |
| **Onaj što plaća tuđe** (Pays others' tabs) | Dobrota | Pay stranger's tab in 3 runs |
| **Pošten nalaznik** (Honest finder) | Dobrota | Return wallet + `posten_posao` |
| **Sumnjiv tip** (Shady type) | Sjena | Keep wallet **or** buy from Sumnjivi 3 times |
| **Lopov s placa** | Sjena | Trigger "Lopov!" and escape (`lopov_bijeg`) |
| **Prijatelj golubova** | Životinje | `golubovi` + `kljuc_golub` |
| **Kozi prijatelj** — display: **Prijatelj koza** | Životinje | `koze` + clear Breg that run |
| **Pas ga pušta** (The dog lets him pass) | Životinje | `lopov_mir` twice across runs |
| **Zvonar** (Bell-ringer) | Trg | Bell correct 3 times (journal mastery) |
| **Čuvar brega** (Keeper of the hill) | Breg | `breg_sve` |
| **Nijedan ogreb** — display: **Bez ogreba** | Breg | `bez_stete_breg` |
| **Placar** (Market man) | Plac | Plac A/B/C + honest buy/sell 5 runs |
| **Ceker pun** (Full market bag) | Plac | Own Placarski ceker + bank all 3 ingredients |
| **Kockar** (Gambler) | Kafana | Win 5 gamble hands across runs (max 1/run counts) |
| **Srećković** (Lucky one) | Sjena | `sumnjiv_dobar` + win a hand at stake 8 (Music night) |
| **Dužnik koji vraća** (Debtor who repays) | Dobrota | `dug` |
| **Tiho hoda** (Walks quietly) | Sjena | Find 2 wall secrets without the stranger/telescope hint |
| **Kroničar Ivekova** (Chronicler) | Znanje | Journal 70/70 Upoznato |
| **Majstor mjesta** | Znanje | 20 mastery stamps |
| **Sedmi gost** | Tajna | Meet the secret person (§6) |
| **Ivekovo te zna** (IVEKOVO knows you) | Tajna | 47/48 achievements — the final title; NPCs greet you by name + title together |

Categories: Putnik, Kafana, Plac, Trg, Breg, Dobrota, Sjena, Životinje, Znanje, Tajna — greeting lines written per category, with 4 hand-written exceptions (Gost, Sedmi gost, Ivekovo te zna, Lopov s placa — Baba Ruža has *words* for that one).

### 4.3 The two social effects (labelled, tiny, in-fiction)

- **Pošten nalaznik / Onaj što plaća tuđe** equipped → Baba Ruža / Željko prices −10% in IVEKOVO, shown in menu as "Za tebe, pošten čovječe: −10%". Stacks with nothing; wallet/bar-fight penalties still apply on top and are shown separately. Reputation you can read.
- **Sumnjiv tip / Lopov s placa** equipped → Sumnjivi offers a second pedestal item (same 40%-off, same 50% downside rule) and Baba Ruža prices +10% ("Znam ja tebe."). A real trade-off identity, chosen with open eyes — the IVEKOVO way.
- All other titles: pure identity + greetings + run-end summary line. No hidden numbers, ever.

### 4.4 Title rules

- Unlocking a title never auto-equips it. Toast: "Novo ime: **Zvonar** — opremi u Likovi." One tap equips from the toast; ignoring keeps current title.
- Titles are per save slot (3 Treasure Vault slots), exported/imported with the save code like everything else.
- A title that requires a dishonest act stays unlocked even if later runs are saintly. The town remembers; so does the book. Equipping it is the player's choice of who to be today.

---

## 5. Secrets — design law first, then the 12

### 5.1 The law (what makes a secret fair in IVEKOVO)

1. **A secret is findable by looking.** Every wall secret has a visible tell at phone size: jagged crack with darker mortar, a crate stack one crate too neat, a coat rack that sways with no wind, grass tufts leaning *toward* a rock. No secret requires bombing a blank wall. Bombing is the key, not the search method.
2. **Three hint tiers, escalating, all in-world:**
   - **Tier 1 — the town murmurs:** Stari line, notice-board rotating hint, journal Tajne page torn-corner line. ("Iza kaputa nešto miriše na podrum.")
   - **Tier 2 — someone points:** stranger's paid truth (exact wall), telescope glint (exact spot, same run), Čuvar after mastery ("Zid iza sanduka, dečko.").
   - **Tier 3 — the book remembers:** after 5 runs in the cluster without finding a given secret, its journal page gains a room name; after 10, the wall side. The game would rather you find it late than never.
3. **Secrets give story first, loot second.** Every secret contains one *thing that explains the town* (a note, a photo drawn as original art, a name carved in wood) plus modest loot. Loot-only secrets are just chests with extra steps.
4. **No secret is required for stamps, gate, or Breg clear.** Secrets are for the curious; the critical path is honest and visible.
5. **Seeded placement, stable identity.** Which wall/crate/spot hosts a secret rotates by seed among 2–3 authored spots per room (so memorising one pixel doesn't trivialise it), but *what* the secret is never changes. The stranger/telescope always point at this run's true spot — hints never lie. A hint that lies once teaches players to ignore all hints forever.

### 5.2 The 12 secrets

**Wall secrets (4 — bombable, one per room)**
1. **Kafana cellar nook** (behind coat rack — Phase 1): bomb + key + bottle-cap (8 KM at Plac) + carved names on the cellar beam, one name scratched out. Journal lore asks whose. (Answer: §6.)
2. **Plac crate cache** (behind crates — Phase 1): 14 KM in small coins + 1 ingredient + a folded price list from "prije rata cijena" — Baba Ruža's prices were once half; she'll comment if you talk to her after finding it.
3. **Trg linden hollow** (new): bombable cracked paving at the linden roots (tell: one root grows *around* a flat stone). Inside: **Stari's old bell-rope knot** (journal item, no stats) + 1 crumb ×3. Stari, next talk: "To sam ja sakrio. Zaboravio gdje." Unlocks his last rotating line.
4. **Breg shrine back** (new): cracked shrine rear wall (tell: candle smoke bends toward the crack). Inside: **Čuvar's spare lantern** — taking it makes Čuvar's lantern-toss fire patches last 3 s instead of 4 s in future runs (he uses the old one; labelled in journal, permanent, tiny). Plus a note in careful handwriting: a list of everyone who ever cleared Breg. Your name is added after your first clear — the list is real save data, shown in the journal page.

**Behaviour secrets (4 — no bomb, just noticing)**
5. **Pigeons know the way:** feed pigeons 3 crumbs, then follow the flock when they scatter after a correct bell ring — one pigeon lands on the *exact* secret spot of this run (any room) and pecks. A free Tier-2 hint earned by kindness + timing.
6. **The dog's bowl:** Plac dog has an empty bowl (visible prop). Drop a crumb in it on 3 different runs (not during a chase) → dog becomes **Pas s placa, prijatelj**: he will never chase you again (theft still raises prices — Baba Ruža is not the dog), and he digs up 5 KM at a random Plac spot once per run, marked by paw prints. Journal mastery for the dog.
7. **Goats on the viewpoint:** free the goats (`koze`), then clear Breg without any goat leaving the room → goats gather at the viewpoint bench for the telescope scene; telescope then marks **two** secrets instead of one that run.
8. **Željko's jukebox song:** Music night (Kafana B), interact with jukebox 3 times in one visit → third song is one Željko hums; he tells you the stranger's name (journal Ljudi page updates; stranger stops being "Stranac" in dialogue). Pure story, zero loot, players will love it more than loot.

**Choice secrets (2 — consequences with a door behind them)**
9. **The stranger, third time:** pay his tab in 3 different runs → on the third, he doesn't point at a wall; he gives you **Ključ od stražnjih vrata** (Back-door key, journal item): Kafana gains a back door to Plac (shortcut both ways, this and future runs once earned). He was never broke. He was testing the town's new face. (Title path: Onaj što plaća tuđe.)
10. **Sumnjivi's real stall:** buy from Sumnjivi 5 times across runs (any outcomes) → his stall gains a curtain; interact → **Stražnja tezga**: one pedestal item per run from the *campaign* pool at full price, guaranteed downside-free, "Za stalne mušterije." Access reward, honest price, still a pedestal.

**Time / seed secrets (2 — the deep ones)**
11. **Trg u ponoć (Midnight Trg):** if a run's cluster visit crosses a seeded "midnight" moment (bell glows *blue-white*, pigeons gone, lamps out — unmissable when it happens, ~1 in 6 runs, never first visit, daily seed guarantees it once a week), ringing the bell then opens **no door** — instead Stari is on his bench, awake, and tells the town's one true story (3 dialogue beats, journal Ljudi mastery for Stari, achievement `nocni_trg`). Nothing to loot. Everything to know.
12. **Sedmi gost (The Seventh Guest):** §6 below. The capstone secret; ties cellar beam, stranger, and midnight story together.

### 5.3 What secrets deliberately are not

No pixel-hunt interactables with no tell. No "stand still for 60 seconds" (waiting is not noticing). No real-clock requirements (midnight is in-game seeded, not the player's actual midnight — a game must never punish a bedtime). No secret behind a purchase with real money, ever. No secret that requires a specific character unless that character's page says so plainly (Phase 1: none do; Garfield smelling the cellar is a Phase 2 idea, noted, not built).

---

## 6. The secret person & the town's one story (narrative spine)

### Sedmi gost — how the threads tie

The cellar beam has 7 carved names, one scratched out. The stranger has a name Željko knows. Stari's midnight story is about "sedmi gost" — the seventh regular who stopped coming. These are one person: **the seventh guest**, who now only comes to Kafana on Quiet mornings (variant C) *if* you have (a) found the cellar secret, (b) learned the stranger's name, and (c) heard the midnight story — in any order, across runs. Then, Quiet morning, corner table: a figure with the regular's silhouette but older, a cup already poured for you. Talk → journal Ljudi entry 8 completes, title **Sedmi gost** unlocks (you are counted among them now), achievement `sedmi_gost`, and Kafana menu gains a permanent fourth line, free, once per run: **"Kava za sedmog"** — +½ heart, and the toast is just: "Netko je platio." No stats beyond that half heart, no explanation beyond what the town gave you. That restraint *is* the reward.

Implementation note: this is 3 boolean flags + 1 spawn condition + ~12 dialogue lines. The cheapest content in the game to build, and the one players will screenshot. Build the flags in Phase 1 even if the spawn ships in Phase 1.5 — retrofitting flags after players have done the acts is how secrets become missable.

---

## 7. Systems integration

### 7.1 Event-driven tracking (one bus, no scattered counters)

All four layers subscribe to a single event bus. Gameplay code emits facts; journal/achievements/titles/secrets never reach into gameplay state directly.

```js
// emitted by rooms/NPCs/combat — facts, not interpretations
emit('ivekovo.enter',   { room:'trg', variant:'C' })
emit('ivekovo.talk',    { npc:'stari', lineId:'stari_07' })
emit('ivekovo.buy',     { from:'baba_ruza', item:'kruh', km:3, honest:true })
emit('ivekovo.choice',  { id:'wallet', outcome:'returned' })
emit('ivekovo.secret',  { id:'kafana_cellar', via:'bomb' })   // via: bomb|hint|telescope|pigeon
emit('ivekovo.clear',   { room:'breg', variant:'B', damageTaken:0 })
```

- Each journal entry / achievement / title is a **declarative rule** over events + save flags: `{ id, when: e => …, count: 'oncePerRun'|'lifetime'|'distinct:variant', reward }`. Adding content = adding a rule row, not editing five systems.
- **Idempotent unlocks:** unlocking checks `save.ivekovo.unlocked[id]` first; re-emitting an event (save reload, seed replay) never double-grants KM, never re-toasts.
- **Seed replay honesty:** replaying a seed can earn journal Viđeno/Upoznato (you did see it) but countable achievements cap once per run *and* once per seed per day — farming one generous seed is not a strategy.

### 7.2 Save shape (inside existing meta, export/import carries it)

```js
meta.ivekovo = {
  journal: { [entryId]: { state:0..3, firstRun, firstFloor, seenVariants:[], flags:{} } },
  achievements: { [id]: { progress, doneAtRun } },
  titles: { unlocked:[], equipped:'gost' },
  secrets: { found:{ [id]: { via, run } }, hintTier:{ [id]:0..3 }, runsSinceSeen:{} },
  flags: { cellarBeam:false, strangerName:false, midnightStory:false,
           strangerTabsPaid:0, sumnjiviBuys:0, dogBowlRuns:0, backDoor:false },
  stats: { clusterVisits:0, bregClears:{A:0,B:0,C:0}, crumbsFed:0 }
}
```

- **Migration:** absent `meta.ivekovo` → initialise empty, then run the retroactive pass (§3.3) from existing Phase 1 state (stamps, walletChoice, bregCleared, pricesModifier, ingredients). Old export codes import cleanly; new codes carry the block; version field on the block (`v:1`) so Phase 2 cooking can extend it without breaking Phase 1 saves.
- **Per-slot:** all of the above lives per Treasure Vault slot. Titles/journal are *that* Ivek's reputation.

### 7.3 Daily & seed hooks

- Daily run: cluster variant set is chosen so at least one variant the player has not mastered appears; once a week the daily guarantees the midnight event. Shown on the Daily card in plain words: "Danas: Plac po kiši." — information, not a slot machine.
- Seed entry: journal/achievement rules apply normally; a seed shared by a friend is a legitimate way to see Evening Trg. Discovery shared is still discovery.

### 7.4 UI summary (all vertical, all labelled normally)

| Screen | Addition |
|---|---|
| Main menu | Nothing new. Zbirka / Postignuća already exist; IVEKOVO is a section inside each. Menu stays simplistic, nothing important hidden. |
| Zbirka | Chapter list (§2.1) → grid → detail card (§2.4). Filter chips row: Sve / Nepoznato / Majstorstvo (chips wrap, never scroll sideways). |
| Postignuća | IVEKOVO section, tier rings, progress `2/3`, hidden as `???` + true hint. |
| Likovi | Equipped title under name; tap → title list (§4.1). |
| Statistika | Header shows title; IVEKOVO block: bilježnica %, pečati, tajne `7/12`, Breg clears per variant. |
| In-run pause | "Bilježnica" button (opens journal, game paused) + current stamps. No journal popups during play. |
| Run-end summary | New journal entries, achievements, titles earned this run — one quiet list, the place toasts deferred to. |

### 7.5 Art & audio needs (drawn in existing style, checklist for production)

- Journal: cover, paper card, torn-edge mask, 4 stamp rings (copper/silver/gold + mastery star), silhouette = existing sprites darkened (no new art).
- New sprites: secret person (regular silhouette, older — grey at temples, same proportions), dog bowl, linden hollow stone, shrine crack overlay, cellar beam with carved names (drawn, legible-ish, one scratched), back door, Sumnjivi curtain, blue-white bell glow variant, paw-print decal (flat ground texture class).
- Every new sprite: whole, unclipped, thick outline, checked at actual size and enlarged; animation frames same cell size, aligned, transparent background.
- Audio (original/synthesised only): stamp press (soft thud + paper), page turn, distant bell (midnight variant = same bell, lower, slower), pigeon scatter. No licensed pack audio redistributed.

---

## 8. Build order & validation

**Phase 1a (the book):** event bus + save block + journal chapters/states/detail card + retroactive pass. *Done when:* entering rooms, talking, buying, fighting visibly fill pages; old save imports without loss; 390×844 probe, zero console errors, no horizontal scroll, no truncated names.

**Phase 1b (the stamps):** 48 achievement rules + toast queue + Postignuća section. *Done when:* each achievement has an automated trigger test (emit events → assert unlock once, assert no double-grant on re-emit, assert toast suppressed in first 30 s / during Čuvar fight).

**Phase 1c (the names):** 24 titles + equip UI + category greetings + 2 social effects with labelled prices. *Done when:* equipping Lopov s placa visibly changes Baba Ruža's prices with the reason shown; NPC greeting changes; no stat changes anywhere (assert in test).

**Phase 1d (the secrets):** 12 secrets + hint tiers + flags for Sedmi gost (spawn may slip to 1.5, flags may not). *Done when:* every secret is findable from its Tier-1 hint by a fresh tester who has not read this doc; stranger/telescope hints verified true across 20 seeds; BFS door validation still passes with back door open and closed.

**Balance checks before shipping:**
- KM faucet audit: total one-time KM from achievements + secrets ≈ 90–120 KM across the whole system (a run's cluster economy is 15–35 KM entering, §8 of Phase 1 doc) — spread over dozens of runs, never a reason to farm.
- Pool-unlock audit: no achievement unlocks a deal item, a downside item without its label, or a duplicate; sprite-load check runs before any unlocked item enters a pool.
- Completion-time sanity: journal 70/70 Upoznato should land around 25–40 cluster visits for an attentive player; if sim/probe suggests >60, cut mastery friction, not entries.
- **Human verification debt, stated plainly:** like the rest of the game, this is design + probe-verified until Matija plays it. The specific things only his eyes can settle: stamp toast size/position on his phone, journal grid density, whether Sedmi gost lands emotionally or reads as a bug. Show screenshots at phone size; ask yes/no per screen; do not stack the next layer on an unconfirmed look.

---

## 9. What this system deliberately does NOT do

No new mode. No daily-login streaks, no expiring content, no real-money anything. No permanent stat progression (PowerUps stay in Surviving, where they belong). No achievement that requires another mode's grind, a specific character, real-clock time, or hurting the pigeons. No hidden numbers: every price, downside, discount and condition is written in plain words where the player decides. No popup at game start, no toast over the attack slider, no horizontal scrolling, no truncated names, no empty pedestals, no blob VFX, no copied assets.

The town remembers what you did. That is the whole system — the journal is just where it writes it down.
