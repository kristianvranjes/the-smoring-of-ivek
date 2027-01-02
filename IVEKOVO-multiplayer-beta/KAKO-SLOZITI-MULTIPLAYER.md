# IVEKOVO (multiplayer beta) — kako složiti multiplayer

Za Claudea / tko god gradi iz ovog foldera. Ovo je točan opis kako multiplayer
mora funkcionirati. Playable kod živi u Muse Spaceu "IVEKOVO" i ne može se
exportati — ovaj dokument + docs/ su specifikacija po kojoj se gradi iznova.

## Što je IVEKOVO

Club Penguin-inspiriran multiplayer social virtual world u Smoring univerzumu.
Balkan selo, pixel art isti kao The Smoring of Ivek (velika četvrtasta glava,
ogromne crne oči s bijelim sjajem, malo tijelo, 44×48 skala, Character Maker
stil: tamna šljiva/zlato UI). Igrač hoda po lokacijama, priča, radi emote,
igra minigameove, zarađuje Kune, uređuje kuću, ima petove.
NIKAD fake igrači — multiplayer je pravi ili ga nema.

## Lokacije (8)

Trg (fontana, oglasna ploča, Baba Mara, mačak Paro), Kafana (šank, kamin,
pozornica, stolovi za sjedenje, jukebox koji mijenja pjesmu svima), Plac
(štandovi, Teta Slavica), Breg (snijeg, žičara, snjegović, smrznuto jezero),
Jezero (pecanje), Groblje (magla, duhovi), Šuma (istraživanje), Pizzeria
(co-op kuhanje). Phase 1 = Trg/Kafana/Plac/Breg.

## Arhitektura — kako multiplayer radi

### Princip
Server-authoritative za sve što vrijedi: identitet, Kune, inventory, trading,
nagrade, room membership. Klijent smije predviđati vlastito kretanje
(prediction + interpolation tuđih igrača), ali server odlučuje istinu.

### Stack (preporuka)
- Realtime: Colyseus (Node) na malom EU serveru — authoritative rooms,
  schema sync, matchmaking. Alternativa: Cloudflare Durable Objects.
- Perzistencija: Supabase/Postgres — profili, inventory, kuće, petovi,
  friends, achievements. NE za kretanje.
- Klijent: vanilla HTML/CSS/JS Canvas, isti stil kao Smoring. WASD/strelice/
  tap-to-walk + touch joystick, follow-camera na mobitelu.
- Auth: guest token za brzi ulaz + opcionalni pravi račun. Token se u bazi
  sprema HASHIRAN, nikad raw.

### Rooms / instance
- Svaka lokacija = room tip. Instanca ima: id, tip lokacije, listu igrača,
  kapacitet (npr. 30), NPC-e, event state, chat kanal.
- Kad se instanca napuni, otvori novu. Friend join = uđi u istu instancu.
- Prelazak lokacije = leave room A, join room B, server šalje snapshot
  (igrači, pozicije, izgled, NPC state) pa delta updateove.

### Sinkronizacija
- Kretanje: klijent šalje input/cilj, server validira brzinu i koliziju
  (anti-teleport: max pomak po ticku), broadcast pozicija ~10-20 Hz,
  klijent interpolira tuđe igrače.
- Izgled: appearance objekt (koža, kosa, odjeća, šešir, dodatak, preset
  TI/IVEK/GAZDA/BABA) dio player statea, sync svima u roomu.
- Emote/quick emote wheel, chat speech bubbles: server relay s rate limitom
  (npr. chat 1/2s, emote 1/1s), profanity filter, mute/block/report.
- Interakcije (sjedenje, jukebox, fontana coin toss): server validira
  blizinu (proximity check) prije nego primijeni efekt svima.
- Heartbeat/presence: disconnect = ukloni iz rooma, reconnect = vrati u
  istu instancu ako ima mjesta, state iz baze.

### Ekonomija (Kune)
- Ledger na serveru: svaka transakcija zapis (izvor, iznos, vrijeme).
  Klijent nikad ne šalje "imam X kuna", samo traži akciju.
- Zarađivanje: minigameovi, daily +5, daily collectible, achievements.
  Trošenje: odjeća, namještaj, petovi, emote.
- Trading: obostrana potvrda, prikaži sve iteme, server transakcija
  atomski, log, cancel prije finalne potvrde, account-bound itemi ne idu.

### Sigurnost / moderacija (obavezno prije javnog)
- Chat filter + rate limit + spam zaštita, report/block/mute.
- Ne broadcastaj tuđe Kune ni numerički ID drugim igračima.
- Validiraj sve klijentske inpute (pozicija, brzina, iznosi, item ID-evi).
- Bez privatnih podataka u profilima, bez nefiltriranog voice chata.

## Sadržaj po fazama

1. Phase 1: pravi multiplayer, character creation (Character Maker stil),
   Trg/Kafana/Plac/Breg, kretanje/chat/emote/jukebox, daily Kune.
2. Phase 2: customization katalog, profili, friends/invite, inventory,
   shopovi, collectibles.
3. Phase 3: kuće + namještaj (grid placement), petovi koji prate.
4. Phase 4: 8 minigameova — pecanje, sanjkanje, pizzeria, disco ritam,
   belot (bez pravog novca), prepreke, lov na duhove, seoski nogomet.
   Svaki: upute, score, nagrada u Kunama, leaderboard, replay.
5. Phase 5: sat/dan-noć, vrijeme po lokaciji, NPC rasporedi, daily/weekly/
   seasonal eventi.
6. Phase 6: trading, grupe/klubovi, tajne, još lokacija.

Detaljne specifikacije svake faze i sustava su u docs/.

## Pravila koja se ne krše

- Isti art style kao Smoring, konzistentan pixel art, bez AI-blobova.
- EN default, HR toggle; EN mod = sve engleski, bez miješanja.
- Bez pay-to-win, bez pravog novca u kartanju, bez kaznenih streakova.
- Test obavezan: DVA istovremena prava klijenta vide jedan drugog, hodaju,
  pričaju i emote-aju u istoj lokaciji. Bez toga multiplayer nije dokazan.
