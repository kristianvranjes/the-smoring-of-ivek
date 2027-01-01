THE SMORING OF IVEK — THE DESCENT (novi game mode)
===================================================
Base: v38 + Christmas Update (folder se i dalje zove v29; Descent je novi mode,
ne nova verzija osnovne igre). Originalni mode i Christmas su netaknuti.
Ulaz: gumb "THE DESCENT" na glavnom meniju. Kod: assets/data/descent.js
(isti stil i struktura kao v34-v39 data fileovi), grafika: alati-za-crtanje/
art_descent.py -> assets/descent/ (70 transparentnih PNG-ova).

LOOP: GRAD -> RECRUIT -> PRIPREMA -> EKSPEDICIJA -> BOSS -> NAGRADE -> GRAD
- Grad: 12 zgrada na plotovima (kafana, trening, kovac, trznica, ambulanta,
  oglasna ploca, riznica, opcina, zbirka, pivovara, farma, strazarnica),
  3 razine, vidljive promjene, proizvodnja bez cekanja. Zivotinjice s
  bozicnim kapicama lutaju gradom; selo od medenjaka se otkljucava trofejom.
- Ekipa: 8 likova (Ivek, Pivek, Mafija, Filip, Garfich Mačak, Bozicni, Baba Mara,
  Konobar Zeljko), role, lead + 2 companiona (prate, pucaju, support lijeci),
  ozljede + ambulanta, permadeath toggle (default OFF), bozicni kostim-kapice
  za trofeje (kozmetika).
- Ekspedicija: one-way, nema povratka ni savea usred puta. 3 stagea,
  branching mapa, sobe: combat/elite/boss/treasure/shop/event/rest/mystery.
  Poraz = 50% golda/materijala, trofej samo za final boss kill.
- Borba (Archero): stojis = auto-aim pucas, kreces se = izbjegavas.
  Dash (Space), rakija bomba (Q), cigareta (E), rakija buff (F).
  Namjere neprijatelja (ikone + telegraph), elite modifieri, valovi,
  stage bossovi + GAZDA TAME u 3 faze.
- Build: choose 1 of 3 nakon borbe, 20 upgradea, sinergije (dim+vatra =
  goruci oblak, ricochet/multishot/bounce, crit lanci, eksplozije).
- Stres, cigarete, rakija, hrana, gold/materijal/trofeji.
- 9 evenata (uklj. Selo od medenjaka), run summary, zbirka, izazovi,
  meta save odvojen od glavnih saveova.

Testirano: node --check, asset check, Node stub harness (grad/recruit/mapa/
sve sobe/borba/elite/boss faze/upgradei/eventi/poraz/pobjeda/meta save).
NIJE live-playtestano u browseru; balans nije human-testiran.
