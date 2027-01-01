# Stil audit (2027-01-01)

Mjereno po grupama slika: broj boja, udio tamnog obruba, poluprozirni pikseli.

## Jezgra je dosljedna
- Likovi/neprijatelji (v31, mega, odred, descent): medijan 9–13 boja,
  tamni obrub ~(22,10,10), bez poluprozirnosti, 44x48 / 88x76 celije.
- Itemi (48x48): 6 boja, ~30% obruba. Oruzja: 9 boja. Menu ikone: 5 boja.
- foods34 (128x128): 10 boja, ~45% obruba. UI/CSS: image-rendering:pixelated,
  canvas imageSmoothingEnabled=false posvuda.

## Popravljeno u ovom prolazu
- Garfild Macak: vracen PRVI Garfield (2026-12-09, narancasti chibi), ne
  kasnija siva macka. Svijetlocrvena dlaka, bijela Master Shifu brada/obrve,
  sijedi cuperci, paleta ogranicena na ~12 boja, obrub (22,10,10), bez
  poluprozirnosti. Sve upotrebe zamijenjene (campaign/descent/surviving/
  odred/master/pet/item/portreti). Prazne celije u sheetovima popunjene
  (p_garfield up red, anim-surviving hero 15/15, anim-descent atk).
  Generator: alati-za-crtanje/art_garfild_prvi.py (+ garfild-prvi/ izvori).
- Surviving/expansion ikone hrane: detaljne assets/foods/ (~4600 boja)
  zamijenjene pixel assets/foods34/ (10 boja) — isti id-jevi.
- foods-karsiori: dodan 1px tamni obrub (prije 0% obruba), platno +2px.
  Generator: alati-za-crtanje/art_style_outline.py.

## Namjerno ostavljeno (stari likovi/kuce i posebni detalji)
- assets/deals/ portreti i assets/sprites/folk + portrait: detaljni stari
  likovi, vlasnik ih zeli zadrzati (besplatna igra, kul detalji).
- assets/stands/ (512px, poluprozirnost): veliki signature Standovi.
- VFX (vfx50, anim-surviving/vfx2): poluprozirnost je glow, ne greska;
  siluete su jasne, prioriteti/reduced-motion postoje.
- Pozadine soba/Utvrde i stare kuce: netaknute.
- assets/master/ detaljni propsi (pedestal, skrinje): stari master sheet.

## Nije provjereno
- Ljudski playtest, pravi iPhone, Garfild u svakom modu ocima vlasnika.
