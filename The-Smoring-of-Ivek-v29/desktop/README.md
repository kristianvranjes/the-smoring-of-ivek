# Desktop (Electron) verzija

Pokretanje za razvoj: `npm install && npm start` (iz ove mape).
Gradnja instalacijskih paketa: `npm run dist` (electron-builder: Windows NSIS, macOS dmg, Linux AppImage).

- Igra se učitava iz `../index.html?desktop=1`; u desktop modu skrivaju se gumbi
  "Instaliraj app" i "Download za PC", a gore desno su "Puni zaslon" i "Izlaz".
- Puni zaslon: gumb ili F11. Izlaz: gumb "Izlaz" (spremljene igre ostaju).
- Kontroler: lijeva palica/D-pad kretanje, desna palica pucanje, A dash/napad,
  B/Start pauza, X bomba, Y aktivni predmet, Back puni zaslon.
- Spremljene igre: localStorage u stalnoj Electron `userData` mapi
  (partition `persist:smoring-ivek`), ne brišu se ažuriranjem igre.
  Za Steam Cloud kasnije: sinkronizirati tu mapu ili izvoz saveova iz igre.
- Stari PC ZIP s GitHuba nije osnova — ova mapa je nova, čista osnova.
