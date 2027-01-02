"use strict";
/* Oruzja (24+24), standovi (24) i VFX3 (40) — generira alati-za-crtanje/art_weapons_stands.py, ne ureduj rucno.
   Ugovor: SMORING_WS={WEAPONS:{id:{name,desc,icon,proj,pattern,dmg,cd,projSpeed,pierce,knockback,vfx,color,evoName,evoPassive}},
   STANDS:{id:{name,ability,abilityKind,desc,cd,dmg,color,unlock,sheet,icon,frames,frameW,frameH}}, VFX3:{name:[frames,fps,path]}}
   Stand sheet: 8 stupaca x 6 redova (idle/hover/summon/barrage/ability/heavy), frame 64x80 (~1.6x igrac 44x48).
   Weapon proj: traka 6x32x32 (spin/bob). VFX3: traka 12x128x128. */
window.SMORING_WS = {
 "WEAPONS": {
  "viteski_mac": {
   "name": "Viteški mač",
   "desc": "Širok zamah ispred sebe, pouzdan kao nedjeljni ručak.",
   "icon": "assets/weapons/viteski_mac.png",
   "proj": "assets/weapons/viteski_mac_proj.png",
   "pattern": "melee_arc",
   "dmg": 16,
   "cd": 0.85,
   "projSpeed": 0,
   "pierce": 3,
   "knockback": 140,
   "vfx": "rez",
   "color": "#b8bcc4",
   "evoName": "Mač zlatnog dvora",
   "evoPassive": "snaga",
   "group": "classic",
   "range": 86,
   "count": 1,
   "projKind": "slash",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "bojna_sjekira": {
   "name": "Bojna sjekira",
   "desc": "Težak polukrug koji ruši sve što stoji.",
   "icon": "assets/weapons/bojna_sjekira.png",
   "proj": "assets/weapons/bojna_sjekira_proj.png",
   "pattern": "melee_arc",
   "dmg": 24,
   "cd": 1.35,
   "projSpeed": 0,
   "pierce": 4,
   "knockback": 240,
   "vfx": "rez",
   "color": "#8a8f9a",
   "evoName": "Sjekira starog grada",
   "evoPassive": "snaga",
   "group": "classic",
   "range": 82,
   "count": 1,
   "projKind": "slash",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "dugi_luk": {
   "name": "Dugi luk",
   "desc": "Strijele lete daleko i probijaju redove.",
   "icon": "assets/weapons/dugi_luk.png",
   "proj": "assets/weapons/dugi_luk_proj.png",
   "pattern": "projectile",
   "dmg": 13,
   "cd": 0.7,
   "projSpeed": 560,
   "pierce": 2,
   "knockback": 60,
   "vfx": "vjetar",
   "color": "#8a5a33",
   "evoName": "Luk šumskog lovca",
   "evoPassive": "brzina_napada",
   "group": "classic",
   "range": 520,
   "count": 1,
   "projKind": "arrow",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "samostrel": {
   "name": "Samostrel",
   "desc": "Spor, ali svaki hitac boli kao račun.",
   "icon": "assets/weapons/samostrel.png",
   "proj": "assets/weapons/samostrel_proj.png",
   "pattern": "projectile",
   "dmg": 30,
   "cd": 1.6,
   "projSpeed": 640,
   "pierce": 4,
   "knockback": 180,
   "vfx": "munja",
   "color": "#6e4a2a",
   "evoName": "Samostrel gradske straže",
   "evoPassive": "krit",
   "group": "classic",
   "range": 560,
   "count": 1,
   "projKind": "arrow",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "koplje": {
   "name": "Koplje",
   "desc": "Dug ubod u smjeru kretanja.",
   "icon": "assets/weapons/koplje.png",
   "proj": "assets/weapons/koplje_proj.png",
   "pattern": "melee_arc",
   "dmg": 18,
   "cd": 0.95,
   "projSpeed": 0,
   "pierce": 5,
   "knockback": 160,
   "vfx": "rez",
   "color": "#b8bcc4",
   "evoName": "Koplje konjanika",
   "evoPassive": "doseg",
   "group": "classic",
   "range": 118,
   "count": 1,
   "projKind": "shard",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "ratni_cekic": {
   "name": "Ratni čekić",
   "desc": "Spor udarac, velika rupa u podu.",
   "icon": "assets/weapons/ratni_cekic.png",
   "proj": "assets/weapons/ratni_cekic_proj.png",
   "pattern": "melee_arc",
   "dmg": 34,
   "cd": 1.9,
   "projSpeed": 0,
   "pierce": 6,
   "knockback": 340,
   "vfx": "eksplozija",
   "color": "#5c6068",
   "evoName": "Čekić kovača groma",
   "evoPassive": "snaga",
   "group": "classic",
   "range": 78,
   "count": 1,
   "projKind": "fist",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "buzdovan": {
   "name": "Buzdovan",
   "desc": "Šiljci kruže oko tebe i čuvaju leđa.",
   "icon": "assets/weapons/buzdovan.png",
   "proj": "assets/weapons/buzdovan_proj.png",
   "pattern": "orbit",
   "dmg": 15,
   "cd": 0.5,
   "projSpeed": 0,
   "pierce": 99,
   "knockback": 200,
   "vfx": "aura_zlatna",
   "color": "#8a8f9a",
   "evoName": "Buzdovan kraljevske garde",
   "evoPassive": "oklop",
   "group": "classic",
   "range": 92,
   "count": 2,
   "projKind": "ball",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "bodez": {
   "name": "Bodež",
   "desc": "Brz, tih i uvijek za leđima.",
   "icon": "assets/weapons/bodez.png",
   "proj": "assets/weapons/bodez_proj.png",
   "pattern": "projectile",
   "dmg": 10,
   "cd": 0.42,
   "projSpeed": 620,
   "pierce": 1,
   "knockback": 40,
   "vfx": "rez",
   "color": "#cfd4dc",
   "evoName": "Bodež noćnog lopova",
   "evoPassive": "krit",
   "group": "classic",
   "range": 430,
   "count": 2,
   "projKind": "shard",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "carobni_stap": {
   "name": "Čarobni štap",
   "desc": "Vatrene kugle koje eksplodiraju na dodir.",
   "icon": "assets/weapons/carobni_stap.png",
   "proj": "assets/weapons/carobni_stap_proj.png",
   "pattern": "projectile",
   "dmg": 22,
   "cd": 1.15,
   "projSpeed": 420,
   "pierce": 0,
   "knockback": 150,
   "vfx": "vatreni_stup",
   "color": "#6b4226",
   "evoName": "Štap pepela i žara",
   "evoPassive": "magija",
   "group": "classic",
   "range": 470,
   "count": 1,
   "projKind": "ball",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "vilinska_palica": {
   "name": "Vilinska palica",
   "desc": "Zvjezdice traže najbližeg neprijatelja.",
   "icon": "assets/weapons/vilinska_palica.png",
   "proj": "assets/weapons/vilinska_palica_proj.png",
   "pattern": "homing",
   "dmg": 12,
   "cd": 0.65,
   "projSpeed": 480,
   "pierce": 1,
   "knockback": 30,
   "vfx": "ui_iskra",
   "color": "#d4af37",
   "evoName": "Palica šumske vile",
   "evoPassive": "magija",
   "group": "classic",
   "range": 500,
   "count": 2,
   "projKind": "star",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "kosa_smrti": {
   "name": "Kosa smrti",
   "desc": "Ogroman luk oko cijelog tijela.",
   "icon": "assets/weapons/kosa_smrti.png",
   "proj": "assets/weapons/kosa_smrti_proj.png",
   "pattern": "melee_arc",
   "dmg": 26,
   "cd": 1.5,
   "projSpeed": 0,
   "pierce": 8,
   "knockback": 190,
   "vfx": "sjene_ruke",
   "color": "#b8bcc4",
   "evoName": "Kosa posljednje žetve",
   "evoPassive": "doseg",
   "group": "classic",
   "range": 112,
   "count": 1,
   "projKind": "slash",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "lanac_s_kuglom": {
   "name": "Lanac s kuglom",
   "desc": "Kugla se vrti sve brže što dulje traje.",
   "icon": "assets/weapons/lanac_s_kuglom.png",
   "proj": "assets/weapons/lanac_s_kuglom_proj.png",
   "pattern": "orbit",
   "dmg": 17,
   "cd": 0.45,
   "projSpeed": 0,
   "pierce": 99,
   "knockback": 260,
   "vfx": "aura_bordo",
   "color": "#5c6068",
   "evoName": "Lanac tamničara",
   "evoPassive": "brzina_kretanja",
   "group": "classic",
   "range": 104,
   "count": 1,
   "projKind": "ball",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "viteski_stit": {
   "name": "Viteški štit",
   "desc": "Blokira i odbija neprijatelje unatrag.",
   "icon": "assets/weapons/viteski_stit.png",
   "proj": "assets/weapons/viteski_stit_proj.png",
   "pattern": "shield",
   "dmg": 12,
   "cd": 1.1,
   "projSpeed": 0,
   "pierce": 4,
   "knockback": 380,
   "vfx": "stit_mjehur",
   "color": "#7a1f2b",
   "evoName": "Štit zlatne kule",
   "evoPassive": "oklop",
   "group": "classic",
   "range": 74,
   "count": 1,
   "projKind": "ring",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "top": {
   "name": "Top",
   "desc": "Topovske kugle padaju s neba na gomile.",
   "icon": "assets/weapons/top.png",
   "proj": "assets/weapons/top_proj.png",
   "pattern": "lob",
   "dmg": 36,
   "cd": 2.4,
   "projSpeed": 300,
   "pierce": 0,
   "knockback": 300,
   "vfx": "eksplozija",
   "color": "#3a3848",
   "evoName": "Top gradskih zidina",
   "evoPassive": "podrucje",
   "group": "classic",
   "range": 340,
   "count": 3,
   "projKind": "ball",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "kristalna_kugla": {
   "name": "Kristalna kugla",
   "desc": "Predviđa udarce i šalje munje.",
   "icon": "assets/weapons/kristalna_kugla.png",
   "proj": "assets/weapons/kristalna_kugla_proj.png",
   "pattern": "chain",
   "dmg": 18,
   "cd": 1.25,
   "projSpeed": 0,
   "pierce": 4,
   "knockback": 70,
   "vfx": "munja",
   "color": "#7a4ab8",
   "evoName": "Kugla proročice",
   "evoPassive": "magija",
   "group": "classic",
   "range": 380,
   "count": 1,
   "projKind": "bolt",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "knjiga_carolija": {
   "name": "Knjiga čarolija",
   "desc": "Stranice lete i režu poput noževa.",
   "icon": "assets/weapons/knjiga_carolija.png",
   "proj": "assets/weapons/knjiga_carolija_proj.png",
   "pattern": "boomerang",
   "dmg": 15,
   "cd": 1.05,
   "projSpeed": 440,
   "pierce": 3,
   "knockback": 80,
   "vfx": "ui_iskra",
   "color": "#7a1f2b",
   "evoName": "Knjiga zabranjenih recepata",
   "evoPassive": "magija",
   "group": "classic",
   "range": 360,
   "count": 2,
   "projKind": "shard",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "kandze": {
   "name": "Kandže",
   "desc": "Tri brza reza u nizu.",
   "icon": "assets/weapons/kandze.png",
   "proj": "assets/weapons/kandze_proj.png",
   "pattern": "melee_arc",
   "dmg": 11,
   "cd": 0.5,
   "projSpeed": 0,
   "pierce": 2,
   "knockback": 90,
   "vfx": "rez",
   "color": "#e6dcc4",
   "evoName": "Kandže noćne zvijeri",
   "evoPassive": "brzina_napada",
   "group": "classic",
   "range": 76,
   "count": 3,
   "projKind": "slash",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "trozubac": {
   "name": "Trozubac",
   "desc": "Tri mlaza vode u lepezi.",
   "icon": "assets/weapons/trozubac.png",
   "proj": "assets/weapons/trozubac_proj.png",
   "pattern": "projectile",
   "dmg": 16,
   "cd": 1.0,
   "projSpeed": 500,
   "pierce": 2,
   "knockback": 130,
   "vfx": "slap",
   "color": "#d4af37",
   "evoName": "Trozubac riječnog kralja",
   "evoPassive": "podrucje",
   "group": "classic",
   "range": 480,
   "count": 3,
   "projKind": "drop",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "helebarda": {
   "name": "Helebarda",
   "desc": "Sjekira i koplje u jednom, za svaku priliku.",
   "icon": "assets/weapons/helebarda.png",
   "proj": "assets/weapons/helebarda_proj.png",
   "pattern": "melee_arc",
   "dmg": 23,
   "cd": 1.3,
   "projSpeed": 0,
   "pierce": 5,
   "knockback": 210,
   "vfx": "rez",
   "color": "#b8bcc4",
   "evoName": "Helebarda straže",
   "evoPassive": "doseg",
   "group": "classic",
   "range": 110,
   "count": 1,
   "projKind": "slash",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "katana": {
   "name": "Katana",
   "desc": "Jedan rez, pola sekunde tišine.",
   "icon": "assets/weapons/katana.png",
   "proj": "assets/weapons/katana_proj.png",
   "pattern": "melee_arc",
   "dmg": 21,
   "cd": 0.9,
   "projSpeed": 0,
   "pierce": 4,
   "knockback": 110,
   "vfx": "rez",
   "color": "#cfd4dc",
   "evoName": "Katana putujućeg majstora",
   "evoPassive": "krit",
   "group": "classic",
   "range": 96,
   "count": 1,
   "projKind": "slash",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "bojna_rukavica": {
   "name": "Bojna rukavica",
   "desc": "Šake lete dalje nego što bi smjele.",
   "icon": "assets/weapons/bojna_rukavica.png",
   "proj": "assets/weapons/bojna_rukavica_proj.png",
   "pattern": "projectile",
   "dmg": 19,
   "cd": 0.8,
   "projSpeed": 520,
   "pierce": 1,
   "knockback": 290,
   "vfx": "buff",
   "color": "#8a8f9a",
   "evoName": "Rukavica prvaka arene",
   "evoPassive": "snaga",
   "group": "classic",
   "range": 390,
   "count": 1,
   "projKind": "fist",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "bumerang": {
   "name": "Bumerang",
   "desc": "Ode, pogodi sve i vrati se kući.",
   "icon": "assets/weapons/bumerang.png",
   "proj": "assets/weapons/bumerang_proj.png",
   "pattern": "boomerang",
   "dmg": 16,
   "cd": 1.2,
   "projSpeed": 460,
   "pierce": 4,
   "knockback": 100,
   "vfx": "vjetar",
   "color": "#b07d4a",
   "evoName": "Bumerang povratnika",
   "evoPassive": "brzina_napada",
   "group": "classic",
   "range": 380,
   "count": 2,
   "projKind": "slash",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "gromov_stap": {
   "name": "Gromov štap",
   "desc": "Munja skače s neprijatelja na neprijatelja.",
   "icon": "assets/weapons/gromov_stap.png",
   "proj": "assets/weapons/gromov_stap_proj.png",
   "pattern": "chain",
   "dmg": 20,
   "cd": 1.35,
   "projSpeed": 0,
   "pierce": 5,
   "knockback": 90,
   "vfx": "munja",
   "color": "#f2c63c",
   "evoName": "Štap olujnog neba",
   "evoPassive": "magija",
   "group": "classic",
   "range": 400,
   "count": 1,
   "projKind": "bolt",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "zmajev_zub": {
   "name": "Zmajev zub",
   "desc": "Oštrica koja ostavlja vatreni trag.",
   "icon": "assets/weapons/zmajev_zub.png",
   "proj": "assets/weapons/zmajev_zub_proj.png",
   "pattern": "melee_arc",
   "dmg": 25,
   "cd": 1.1,
   "projSpeed": 0,
   "pierce": 4,
   "knockback": 170,
   "vfx": "vatreni_stup",
   "color": "#e6dcc4",
   "evoName": "Zub starog zmaja",
   "evoPassive": "krit",
   "group": "classic",
   "range": 92,
   "count": 1,
   "projKind": "slash",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "pivski_cekic": {
   "name": "Pivski čekić",
   "desc": "Krigla puna pjene, glava prazna od briga.",
   "icon": "assets/weapons/pivski_cekic.png",
   "proj": "assets/weapons/pivski_cekic_proj.png",
   "pattern": "melee_arc",
   "dmg": 22,
   "cd": 1.25,
   "projSpeed": 0,
   "pierce": 4,
   "knockback": 300,
   "vfx": "mjehurici",
   "color": "#e8a83c",
   "evoName": "Krigla posljednje runde",
   "evoPassive": "snaga",
   "group": "special",
   "range": 84,
   "count": 1,
   "projKind": "bubble",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "kobasica_lanac": {
   "name": "Kobasica lanac",
   "desc": "Vrti se oko tebe, miriše na roštilj.",
   "icon": "assets/weapons/kobasica_lanac.png",
   "proj": "assets/weapons/kobasica_lanac_proj.png",
   "pattern": "orbit",
   "dmg": 15,
   "cd": 0.5,
   "projSpeed": 0,
   "pierce": 99,
   "knockback": 190,
   "vfx": "logorska_vatra",
   "color": "#b34a3a",
   "evoName": "Kobasica s roštilja",
   "evoPassive": "oklop",
   "group": "special",
   "range": 98,
   "count": 2,
   "projKind": "ball",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "rakija_stap": {
   "name": "Rakija štap",
   "desc": "Jedna čašica i neprijatelji vide duplo.",
   "icon": "assets/weapons/rakija_stap.png",
   "proj": "assets/weapons/rakija_stap_proj.png",
   "pattern": "projectile",
   "dmg": 18,
   "cd": 1.05,
   "projSpeed": 430,
   "pierce": 0,
   "knockback": 140,
   "vfx": "dim",
   "color": "#cfe8d8",
   "evoName": "Štap domaće šljivovice",
   "evoPassive": "magija",
   "group": "special",
   "range": 450,
   "count": 1,
   "projKind": "drop",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "papuca": {
   "name": "Papuča",
   "desc": "Bacanje papuče: preciznost bakinog oka.",
   "icon": "assets/weapons/papuca.png",
   "proj": "assets/weapons/papuca_proj.png",
   "pattern": "boomerang",
   "dmg": 17,
   "cd": 0.95,
   "projSpeed": 480,
   "pierce": 2,
   "knockback": 220,
   "vfx": "rez",
   "color": "#a63a47",
   "evoName": "Papuča koja se uvijek vraća",
   "evoPassive": "brzina_napada",
   "group": "special",
   "range": 400,
   "count": 2,
   "projKind": "slash",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "sunkovski_mac": {
   "name": "Šunkovski mač",
   "desc": "Reže sir, kruh i neprijatelje.",
   "icon": "assets/weapons/sunkovski_mac.png",
   "proj": "assets/weapons/sunkovski_mac_proj.png",
   "pattern": "melee_arc",
   "dmg": 19,
   "cd": 0.95,
   "projSpeed": 0,
   "pierce": 3,
   "knockback": 150,
   "vfx": "plijen",
   "color": "#c96a7a",
   "evoName": "Šunka blagdanskog stola",
   "evoPassive": "snaga",
   "group": "special",
   "range": 88,
   "count": 1,
   "projKind": "slash",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "kroasan_kosa": {
   "name": "Kroasan kosa",
   "desc": "Hrskava, maslačna, smrtonosna.",
   "icon": "assets/weapons/kroasan_kosa.png",
   "proj": "assets/weapons/kroasan_kosa_proj.png",
   "pattern": "melee_arc",
   "dmg": 23,
   "cd": 1.4,
   "projSpeed": 0,
   "pierce": 7,
   "knockback": 180,
   "vfx": "lisce",
   "color": "#d99a4a",
   "evoName": "Kroasan pekarskog majstora",
   "evoPassive": "doseg",
   "group": "special",
   "range": 108,
   "count": 1,
   "projKind": "slash",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "lonac": {
   "name": "Lonac",
   "desc": "Juha kiša: vruće, slano, posvuda.",
   "icon": "assets/weapons/lonac.png",
   "proj": "assets/weapons/lonac_proj.png",
   "pattern": "lob",
   "dmg": 20,
   "cd": 1.7,
   "projSpeed": 280,
   "pierce": 0,
   "knockback": 160,
   "vfx": "dim",
   "color": "#5c6068",
   "evoName": "Lonac bakine juhe",
   "evoPassive": "podrucje",
   "group": "special",
   "range": 320,
   "count": 4,
   "projKind": "drop",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "metla": {
   "name": "Metla",
   "desc": "Mete neprijatelje kao prašinu s poda.",
   "icon": "assets/weapons/metla.png",
   "proj": "assets/weapons/metla_proj.png",
   "pattern": "melee_arc",
   "dmg": 14,
   "cd": 0.75,
   "projSpeed": 0,
   "pierce": 5,
   "knockback": 320,
   "vfx": "vjetar",
   "color": "#d9b45c",
   "evoName": "Metla čiste kuće",
   "evoPassive": "brzina_kretanja",
   "group": "special",
   "range": 94,
   "count": 1,
   "projKind": "wave",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "ruksak": {
   "name": "Ruksak",
   "desc": "Pun svega: knjige, užina i eksploziva.",
   "icon": "assets/weapons/ruksak.png",
   "proj": "assets/weapons/ruksak_proj.png",
   "pattern": "summon",
   "dmg": 16,
   "cd": 2.2,
   "projSpeed": 0,
   "pierce": 0,
   "knockback": 120,
   "vfx": "prizivanje",
   "color": "#3a7ab8",
   "evoName": "Ruksak bez dna",
   "evoPassive": "sreca",
   "group": "special",
   "range": 300,
   "count": 1,
   "projKind": "star",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "stolic": {
   "name": "Stolić",
   "desc": "Tri noge, nula milosti.",
   "icon": "assets/weapons/stolic.png",
   "proj": "assets/weapons/stolic_proj.png",
   "pattern": "melee_arc",
   "dmg": 26,
   "cd": 1.45,
   "projSpeed": 0,
   "pierce": 4,
   "knockback": 330,
   "vfx": "eksplozija",
   "color": "#8a5a33",
   "evoName": "Stolić kafanskog prvaka",
   "evoPassive": "snaga",
   "group": "special",
   "range": 80,
   "count": 1,
   "projKind": "fist",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "daljinski": {
   "name": "Daljinski",
   "desc": "Mijenja kanal neprijateljima, doslovno.",
   "icon": "assets/weapons/daljinski.png",
   "proj": "assets/weapons/daljinski_proj.png",
   "pattern": "beam",
   "dmg": 18,
   "cd": 1.3,
   "projSpeed": 0,
   "pierce": 99,
   "knockback": 60,
   "vfx": "ui_iskra",
   "color": "#3a3848",
   "evoName": "Daljinski od televizora koji radi",
   "evoPassive": "magija",
   "group": "special",
   "range": 460,
   "count": 1,
   "projKind": "wave",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "tjesteninska_katana": {
   "name": "Tjesteninska katana",
   "desc": "Al dente. Reže i omata.",
   "icon": "assets/weapons/tjesteninska_katana.png",
   "proj": "assets/weapons/tjesteninska_katana_proj.png",
   "pattern": "chain",
   "dmg": 17,
   "cd": 1.0,
   "projSpeed": 0,
   "pierce": 4,
   "knockback": 70,
   "vfx": "rez",
   "color": "#e8c87a",
   "evoName": "Katana od špageta",
   "evoPassive": "krit",
   "group": "special",
   "range": 350,
   "count": 1,
   "projKind": "slash",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "energetski_mac": {
   "name": "Lajtsejber",
   "desc": "Svijetli i zuji: bzzz. Nije običan mač, nego lajtsejber.",
   "icon": "assets/weapons/energetski_mac.png",
   "proj": "assets/weapons/energetski_mac_proj.png",
   "pattern": "melee_arc",
   "dmg": 22,
   "cd": 0.8,
   "projSpeed": 0,
   "pierce": 4,
   "knockback": 130,
   "vfx": "munja",
   "color": "#3ac8d8",
   "evoName": "Mač treće smjene",
   "evoPassive": "brzina_napada",
   "group": "special",
   "range": 90,
   "count": 1,
   "projKind": "bolt",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "cimerov_kljuc": {
   "name": "Ivekov ključ",
   "desc": "Otvara vrata i zatvara rasprave.",
   "icon": "assets/weapons/cimerov_kljuc.png",
   "proj": "assets/weapons/cimerov_kljuc_proj.png",
   "pattern": "boomerang",
   "dmg": 16,
   "cd": 1.0,
   "projSpeed": 470,
   "pierce": 3,
   "knockback": 110,
   "vfx": "ui_iskra",
   "color": "#d4af37",
   "evoName": "Ključ koji nitko ne gubi",
   "evoPassive": "sreca",
   "group": "special",
   "range": 390,
   "count": 2,
   "projKind": "star",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "jastuk": {
   "name": "Jastuk",
   "desc": "Udarac koji uspavljuje i odbija.",
   "icon": "assets/weapons/jastuk.png",
   "proj": "assets/weapons/jastuk_proj.png",
   "pattern": "aura",
   "dmg": 13,
   "cd": 0.9,
   "projSpeed": 0,
   "pierce": 99,
   "knockback": 260,
   "vfx": "magla",
   "color": "#e8e2f2",
   "evoName": "Jastuk dubokog sna",
   "evoPassive": "oklop",
   "group": "special",
   "range": 100,
   "count": 1,
   "projKind": "zzz",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "konopac_buzdovan": {
   "name": "Konopac buzdovan",
   "desc": "Čvor na kraju, problem na drugom.",
   "icon": "assets/weapons/konopac_buzdovan.png",
   "proj": "assets/weapons/konopac_buzdovan_proj.png",
   "pattern": "orbit",
   "dmg": 18,
   "cd": 0.5,
   "projSpeed": 0,
   "pierce": 99,
   "knockback": 240,
   "vfx": "aura_bordo",
   "color": "#b39b6b",
   "evoName": "Konopac mornarskog čvora",
   "evoPassive": "snaga",
   "group": "special",
   "range": 102,
   "count": 1,
   "projKind": "ball",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "kafeinski_nozevi": {
   "name": "Kafeinski noževi",
   "desc": "Brzi kao jutarnja kava na prazan želudac.",
   "icon": "assets/weapons/kafeinski_nozevi.png",
   "proj": "assets/weapons/kafeinski_nozevi_proj.png",
   "pattern": "projectile",
   "dmg": 12,
   "cd": 0.5,
   "projSpeed": 600,
   "pierce": 1,
   "knockback": 50,
   "vfx": "buff",
   "color": "#6b4226",
   "evoName": "Noževi dvostrukog espressa",
   "evoPassive": "brzina_napada",
   "group": "special",
   "range": 470,
   "count": 3,
   "projKind": "shard",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "sendvic_stit": {
   "name": "Sendvič štit",
   "desc": "Slojevi obrane: kruh, sir, hrabrost.",
   "icon": "assets/weapons/sendvic_stit.png",
   "proj": "assets/weapons/sendvic_stit_proj.png",
   "pattern": "shield",
   "dmg": 14,
   "cd": 1.05,
   "projSpeed": 0,
   "pierce": 5,
   "knockback": 360,
   "vfx": "stit_mjehur",
   "color": "#e8c87a",
   "evoName": "Sendvič od tri kata",
   "evoPassive": "oklop",
   "group": "special",
   "range": 76,
   "count": 1,
   "projKind": "ring",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "gemist_boca": {
   "name": "Gemišt boca",
   "desc": "Prska, pjeni se i svi postaju sporiji.",
   "icon": "assets/weapons/gemist_boca.png",
   "proj": "assets/weapons/gemist_boca_proj.png",
   "pattern": "projectile",
   "dmg": 17,
   "cd": 1.15,
   "projSpeed": 440,
   "pierce": 0,
   "knockback": 120,
   "vfx": "mjehurici",
   "color": "#9fc8a8",
   "evoName": "Boca hladnog gemišta",
   "evoPassive": "podrucje",
   "group": "special",
   "range": 440,
   "count": 2,
   "projKind": "bubble",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "smor_kamen": {
   "name": "SMOR KAMEN",
   "desc": "Težak, siv i dosadan. Neprijatelji odustaju.",
   "icon": "assets/weapons/smor_kamen.png",
   "proj": "assets/weapons/smor_kamen_proj.png",
   "pattern": "aura",
   "dmg": 15,
   "cd": 1.2,
   "projSpeed": 0,
   "pierce": 99,
   "knockback": 90,
   "vfx": "debuff",
   "color": "#6e7480",
   "evoName": "Kamen apsolutnog smora",
   "evoPassive": "magija",
   "group": "special",
   "range": 118,
   "count": 1,
   "projKind": "zzz",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "varazdinski_baroknjak": {
   "name": "Varaždinski baroknjak",
   "desc": "Ornamentiran udarac iz baroknog grada.",
   "icon": "assets/weapons/varazdinski_baroknjak.png",
   "proj": "assets/weapons/varazdinski_baroknjak_proj.png",
   "pattern": "melee_arc",
   "dmg": 24,
   "cd": 1.35,
   "projSpeed": 0,
   "pierce": 4,
   "knockback": 230,
   "vfx": "magijski_krug_zlatni",
   "color": "#e6dcc4",
   "evoName": "Baroknjak gradske vijećnice",
   "evoPassive": "snaga",
   "group": "special",
   "range": 86,
   "count": 1,
   "projKind": "star",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  },
  "kajkavski_zvon": {
   "name": "Kajkavski zvon",
   "desc": "Zvoni tak da se svi prime za glavu.",
   "icon": "assets/weapons/kajkavski_zvon.png",
   "proj": "assets/weapons/kajkavski_zvon_proj.png",
   "pattern": "aura",
   "dmg": 18,
   "cd": 1.5,
   "projSpeed": 0,
   "pierce": 99,
   "knockback": 200,
   "vfx": "buff",
   "color": "#d4af37",
   "evoName": "Zvon kajkavskog kraja",
   "evoPassive": "podrucje",
   "group": "special",
   "range": 124,
   "count": 1,
   "projKind": "wave",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "krompirov_top": {
   "name": "Krompirov top",
   "desc": "Krumpiri padaju kao tuča u srpnju.",
   "icon": "assets/weapons/krompirov_top.png",
   "proj": "assets/weapons/krompirov_top_proj.png",
   "pattern": "lob",
   "dmg": 21,
   "cd": 1.6,
   "projSpeed": 320,
   "pierce": 0,
   "knockback": 210,
   "vfx": "eksplozija",
   "color": "#5c6068",
   "evoName": "Top od pečenog krumpira",
   "evoPassive": "podrucje",
   "group": "special",
   "range": 330,
   "count": 4,
   "projKind": "ball",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "bob",
   "projFps": 10,
   "projSpinDeg": 16,
   "projBobPx": 3
  },
  "ivekova_kruna": {
   "name": "Ivekova kruna",
   "desc": "Kraljevska aura: svi kleče, nitko ne pita zašto.",
   "icon": "assets/weapons/ivekova_kruna.png",
   "proj": "assets/weapons/ivekova_kruna_proj.png",
   "pattern": "aura",
   "dmg": 20,
   "cd": 1.4,
   "projSpeed": 0,
   "pierce": 99,
   "knockback": 170,
   "vfx": "aura_zlatna",
   "color": "#d4af37",
   "evoName": "Kruna kralja kafane",
   "evoPassive": "sreca",
   "group": "special",
   "range": 130,
   "count": 1,
   "projKind": "star",
   "projFrames": 6,
   "projFrameW": 32,
   "projFrameH": 32,
   "projAnim": "spin",
   "projFps": 14,
   "projSpinDeg": 60,
   "projBobPx": 2
  }
 },
 "STANDS": {
  "zlatni_sat": {
   "name": "ZLATNI SAT",
   "ability": "Vrijeme staje",
   "abilityKind": "timestop",
   "desc": "Na kratko zaustavi vrijeme; samo ti i sat se mičete.",
   "cd": 18,
   "dmg": 0,
   "color": "#d4af37",
   "unlock": {
    "wins": 1
   },
   "sheet": "assets/stands/stand_zlatni_sat.png",
   "icon": "assets/stands/stand_zlatni_sat_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#7a1f2b",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "majstorov_duh": {
   "name": "MAJSTOROV DUH",
   "ability": "Popravak",
   "abilityKind": "repair",
   "desc": "Popravlja oklop, štitove i sve što je netko slomio.",
   "cd": 14,
   "dmg": 8,
   "color": "#3a7ab8",
   "unlock": {
    "coins": 500
   },
   "sheet": "assets/stands/stand_majstorov_duh.png",
   "icon": "assets/stands/stand_majstorov_duh_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#f2c63c",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "burek_bomba": {
   "name": "BUREK BOMBA",
   "ability": "Dodir i bum",
   "abilityKind": "explode",
   "desc": "Što dotakne, to eksplodira. I burek. Pogotovo burek.",
   "cd": 10,
   "dmg": 42,
   "color": "#e8a83c",
   "unlock": {
    "kills": 750
   },
   "sheet": "assets/stands/stand_burek_bomba.png",
   "icon": "assets/stands/stand_burek_bomba_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#c23a3a",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "baba_vrt": {
   "name": "BABA VRT",
   "ability": "Vrt života",
   "abilityKind": "life",
   "desc": "Stvara biljke koje liječe i hvataju neprijatelje.",
   "cd": 16,
   "dmg": 14,
   "color": "#4fae6a",
   "unlock": {
    "timeSec": 1800
   },
   "sheet": "assets/stands/stand_baba_vrt.png",
   "icon": "assets/stands/stand_baba_vrt_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#e88ac0",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "brisac": {
   "name": "BRISAČ",
   "ability": "Brisanje",
   "abilityKind": "shield",
   "desc": "Briše neprijateljske projektile iz postojanja.",
   "cd": 12,
   "dmg": 20,
   "color": "#e8e2f2",
   "unlock": {
    "kills": 1500
   },
   "sheet": "assets/stands/stand_brisac.png",
   "icon": "assets/stands/stand_brisac_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#7a4ab8",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "sapunica": {
   "name": "SAPUNICA",
   "ability": "Mjehurići",
   "abilityKind": "bubbles",
   "desc": "Mjehurići zarobe neprijatelje i nose ih u zrak.",
   "cd": 11,
   "dmg": 16,
   "color": "#7ac8e8",
   "unlock": {
    "coins": 900
   },
   "sheet": "assets/stands/stand_sapunica.png",
   "icon": "assets/stands/stand_sapunica_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#ffffff",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "rajsferslus": {
   "name": "RAJSFERŠLUS",
   "ability": "Rajsferšlusi",
   "abilityKind": "zipper",
   "desc": "Otvara prolaze kroz zidove i neprijatelje.",
   "cd": 13,
   "dmg": 24,
   "color": "#8a8f9a",
   "unlock": {
    "wins": 2
   },
   "sheet": "assets/stands/stand_rajsferslus.png",
   "icon": "assets/stands/stand_rajsferslus_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#d4af37",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "oluja_nad_savom": {
   "name": "OLUJA NAD SAVOM",
   "ability": "Vremenska prognoza",
   "abilityKind": "weather",
   "desc": "Poziva oluju: kiša, vjetar i pokoja munja gratis.",
   "cd": 20,
   "dmg": 30,
   "color": "#4a5a8a",
   "unlock": {
    "timeSec": 3600
   },
   "sheet": "assets/stands/stand_oluja_nad_savom.png",
   "icon": "assets/stands/stand_oluja_nad_savom_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#f2c63c",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "tramvaj_11": {
   "name": "TRAMVAJ 11",
   "ability": "Brzina tramvaja",
   "abilityKind": "speed",
   "desc": "Toliko brz da kasni samo u vlastitu korist.",
   "cd": 9,
   "dmg": 18,
   "color": "#3a7ab8",
   "unlock": {
    "kills": 1000
   },
   "sheet": "assets/stands/stand_tramvaj_11.png",
   "icon": "assets/stands/stand_tramvaj_11_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#e8e2f2",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "paralelni_cimer": {
   "name": "PARALELNI IVEK",
   "ability": "Paralelni svijet",
   "abilityKind": "parallel",
   "desc": "Drugi ti iz paralelnog svijeta pomaže u borbi.",
   "cd": 17,
   "dmg": 22,
   "color": "#7a4ab8",
   "unlock": {
    "wins": 3
   },
   "sheet": "assets/stands/stand_paralelni_cimer.png",
   "icon": "assets/stands/stand_paralelni_cimer_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#3ac8d8",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "vrtuljak": {
   "name": "VRTULJAK",
   "ability": "Rotacija",
   "abilityKind": "rotation",
   "desc": "Sve oko tebe počne se vrtjeti, htjelo ili ne.",
   "cd": 12,
   "dmg": 21,
   "color": "#c23a6a",
   "unlock": {
    "coins": 1400
   },
   "sheet": "assets/stands/stand_vrtuljak.png",
   "icon": "assets/stands/stand_vrtuljak_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#f2c63c",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "praznina_izmedu": {
   "name": "PRAZNINA IZMEĐU",
   "ability": "Brisanje prostora",
   "abilityKind": "erase",
   "desc": "Briše prostor između tebe i mete. Odjednom si tu.",
   "cd": 15,
   "dmg": 34,
   "color": "#3a3848",
   "unlock": {
    "kills": 2500
   },
   "sheet": "assets/stands/stand_praznina_izmedu.png",
   "icon": "assets/stands/stand_praznina_izmedu_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#b89ae8",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "knjiga_zalbi": {
   "name": "KNJIGA ŽALBI",
   "ability": "Knjiga žalbi",
   "abilityKind": "book",
   "desc": "Čita neprijateljima njihove najgore trenutke.",
   "cd": 14,
   "dmg": 19,
   "color": "#7a1f2b",
   "unlock": {
    "coins": 700
   },
   "sheet": "assets/stands/stand_knjiga_zalbi.png",
   "icon": "assets/stands/stand_knjiga_zalbi_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#e6dcc4",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "sladoled": {
   "name": "SLADOLED",
   "ability": "Ledena kugla",
   "abilityKind": "ice",
   "desc": "Smrzava pod i neprijatelje u slatke statue.",
   "cd": 13,
   "dmg": 23,
   "color": "#b8e2f2",
   "unlock": {
    "timeSec": 2400
   },
   "sheet": "assets/stands/stand_sladoled.png",
   "icon": "assets/stands/stand_sladoled_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#e88ac0",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "teska_kafana": {
   "name": "TEŠKA KAFANA",
   "ability": "Gravitacija",
   "abilityKind": "gravity",
   "desc": "Poveća gravitaciju: svi padaju, ti stojiš.",
   "cd": 16,
   "dmg": 26,
   "color": "#5c4a8a",
   "unlock": {
    "kills": 2000
   },
   "sheet": "assets/stands/stand_teska_kafana.png",
   "icon": "assets/stands/stand_teska_kafana_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#d4af37",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "crni_petak": {
   "name": "CRNI PETAK",
   "ability": "Nesreća",
   "abilityKind": "calamity",
   "desc": "Neprijateljima se događaju nezgode. Stalno.",
   "cd": 19,
   "dmg": 28,
   "color": "#2c2a33",
   "unlock": {
    "wins": 4
   },
   "sheet": "assets/stands/stand_crni_petak.png",
   "icon": "assets/stands/stand_crni_petak_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#c23a3a",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "kisa_nad_zagrebom": {
   "name": "KIŠA NAD ZAGREBOM",
   "ability": "Kiša",
   "abilityKind": "rain",
   "desc": "Kiša koja prati samo neprijatelje.",
   "cd": 12,
   "dmg": 17,
   "color": "#4a7ab8",
   "unlock": {
    "timeSec": 1200
   },
   "sheet": "assets/stands/stand_kisa_nad_zagrebom.png",
   "icon": "assets/stands/stand_kisa_nad_zagrebom_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#b8e2f2",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "zlatni_kotrljan": {
   "name": "ZLATNI KOTRLJAN",
   "ability": "Kotrljanje",
   "abilityKind": "spin",
   "desc": "Zlatne kugle s rotacijom koja prkosi fizici.",
   "cd": 10,
   "dmg": 25,
   "color": "#d4af37",
   "unlock": {
    "coins": 2000
   },
   "sheet": "assets/stands/stand_zlatni_kotrljan.png",
   "icon": "assets/stands/stand_zlatni_kotrljan_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#4fae6a",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "dinosaur_iz_muzeja": {
   "name": "DINOSAUR IZ MUZEJA",
   "ability": "Dinosaur",
   "abilityKind": "dino",
   "desc": "Pretvara neprijatelje u spore dinosaure.",
   "cd": 18,
   "dmg": 27,
   "color": "#6a8a4a",
   "unlock": {
    "kills": 3000
   },
   "sheet": "assets/stands/stand_dinosaur_iz_muzeja.png",
   "icon": "assets/stands/stand_dinosaur_iz_muzeja_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#e8c87a",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "ekran_kafane": {
   "name": "EKRAN KAFANE",
   "ability": "Ekrani",
   "abilityKind": "screens",
   "desc": "Uđe u ekrane i izađe iza neprijatelja.",
   "cd": 13,
   "dmg": 21,
   "color": "#3ac8d8",
   "unlock": {
    "coins": 1100
   },
   "sheet": "assets/stands/stand_ekran_kafane.png",
   "icon": "assets/stands/stand_ekran_kafane_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#3a3848",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "pun_stol": {
   "name": "PUN STOL",
   "ability": "Pun stol",
   "abilityKind": "food",
   "desc": "Stvara hranu koja liječi i baca se kao oružje.",
   "cd": 15,
   "dmg": 15,
   "color": "#e86a2c",
   "unlock": {
    "coins": 600
   },
   "sheet": "assets/stands/stand_pun_stol.png",
   "icon": "assets/stands/stand_pun_stol_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#7ab84a",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "smor": {
   "name": "SMOR",
   "ability": "Apsolutni smor",
   "abilityKind": "smor",
   "desc": "Svi oko tebe postaju spori, umorni i bezvoljni.",
   "cd": 11,
   "dmg": 12,
   "color": "#6e7480",
   "unlock": {
    "timeSec": 900
   },
   "sheet": "assets/stands/stand_smor.png",
   "icon": "assets/stands/stand_smor_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#3a3848",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "baba_s_cajem": {
   "name": "BABA S ČAJEM",
   "ability": "Topli čaj",
   "abilityKind": "heal",
   "desc": "Liječi te i cijeli odred; nitko ne odbija babin čaj.",
   "cd": 14,
   "dmg": 0,
   "color": "#e88ac0",
   "unlock": {
    "wins": 2,
    "coins": 800
   },
   "sheet": "assets/stands/stand_baba_s_cajem.png",
   "icon": "assets/stands/stand_baba_s_cajem_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#7ab84a",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  },
  "sjena_cimera": {
   "name": "SJENA IVEKA",
   "ability": "Lanac sjena",
   "abilityKind": "chain",
   "desc": "Sjena skače s neprijatelja na neprijatelja.",
   "cd": 9,
   "dmg": 20,
   "color": "#2c2a33",
   "unlock": {
    "kills": 1800
   },
   "sheet": "assets/stands/stand_sjena_cimera.png",
   "icon": "assets/stands/stand_sjena_cimera_portrait.png",
   "frames": 8,
   "frameW": 64,
   "frameH": 80,
   "cols": 8,
   "rows": 6,
   "rowNames": [
    "idle",
    "hover",
    "summon",
    "barrage",
    "ability",
    "heavy"
   ],
   "rowFrames": {
    "idle": 6,
    "hover": 6,
    "summon": 8,
    "barrage": 8,
    "ability": 6,
    "heavy": 8
   },
   "rowTimingMs": {
    "idle": [
     180,
     160,
     160,
     180,
     160,
     160
    ],
    "hover": [
     110,
     110,
     110,
     110,
     110,
     110
    ],
    "summon": [
     60,
     70,
     60,
     180,
     90,
     70,
     60,
     60
    ],
    "barrage": [
     60,
     55,
     60,
     55,
     60,
     55,
     70,
     190
    ],
    "ability": [
     160,
     120,
     70,
     150,
     130,
     140
    ],
    "heavy": [
     140,
     160,
     70,
     60,
     80,
     170,
     120,
     110
    ]
   },
   "accent": "#7a4ab8",
   "scaleVsPlayer": 1.6,
   "anchor": {
    "x": 0.5,
    "y": 0.95
   }
  }
 },
 "VFX3": {
  "svijece": [
   12,
   10,
   "assets/anim-surviving/vfx3_svijece.png"
  ],
  "fenjer": [
   12,
   10,
   "assets/anim-surviving/vfx3_fenjer.png"
  ],
  "krijesnice": [
   12,
   12,
   "assets/anim-surviving/vfx3_krijesnice.png"
  ],
  "magijski_krug_zlatni": [
   12,
   14,
   "assets/anim-surviving/vfx3_magijski_krug_zlatni.png"
  ],
  "magijski_krug_bordo": [
   12,
   14,
   "assets/anim-surviving/vfx3_magijski_krug_bordo.png"
  ],
  "aura_zlatna": [
   12,
   16,
   "assets/anim-surviving/vfx3_aura_zlatna.png"
  ],
  "aura_bordo": [
   12,
   16,
   "assets/anim-surviving/vfx3_aura_bordo.png"
  ],
  "aura_plava": [
   12,
   16,
   "assets/anim-surviving/vfx3_aura_plava.png"
  ],
  "kisa": [
   12,
   18,
   "assets/anim-surviving/vfx3_kisa.png"
  ],
  "snijeg": [
   12,
   12,
   "assets/anim-surviving/vfx3_snijeg.png"
  ],
  "vjetar": [
   12,
   16,
   "assets/anim-surviving/vfx3_vjetar.png"
  ],
  "slap": [
   12,
   16,
   "assets/anim-surviving/vfx3_slap.png"
  ],
  "magla": [
   12,
   8,
   "assets/anim-surviving/vfx3_magla.png"
  ],
  "portal": [
   12,
   16,
   "assets/anim-surviving/vfx3_portal.png"
  ],
  "prizivanje": [
   12,
   16,
   "assets/anim-surviving/vfx3_prizivanje.png"
  ],
  "plijen": [
   12,
   14,
   "assets/anim-surviving/vfx3_plijen.png"
  ],
  "level_up": [
   12,
   16,
   "assets/anim-surviving/vfx3_level_up.png"
  ],
  "logorska_vatra": [
   12,
   14,
   "assets/anim-surviving/vfx3_logorska_vatra.png"
  ],
  "duga": [
   12,
   10,
   "assets/anim-surviving/vfx3_duga.png"
  ],
  "zrake": [
   12,
   10,
   "assets/anim-surviving/vfx3_zrake.png"
  ],
  "ui_iskra": [
   12,
   18,
   "assets/anim-surviving/vfx3_ui_iskra.png"
  ],
  "buff": [
   12,
   14,
   "assets/anim-surviving/vfx3_buff.png"
  ],
  "debuff": [
   12,
   14,
   "assets/anim-surviving/vfx3_debuff.png"
  ],
  "lijecenje": [
   12,
   14,
   "assets/anim-surviving/vfx3_lijecenje.png"
  ],
  "stit_mjehur": [
   12,
   12,
   "assets/anim-surviving/vfx3_stit_mjehur.png"
  ],
  "eksplozija": [
   12,
   20,
   "assets/anim-surviving/vfx3_eksplozija.png"
  ],
  "munja": [
   12,
   20,
   "assets/anim-surviving/vfx3_munja.png"
  ],
  "rez": [
   12,
   20,
   "assets/anim-surviving/vfx3_rez.png"
  ],
  "otrov": [
   12,
   12,
   "assets/anim-surviving/vfx3_otrov.png"
  ],
  "led": [
   12,
   16,
   "assets/anim-surviving/vfx3_led.png"
  ],
  "vatreni_stup": [
   12,
   18,
   "assets/anim-surviving/vfx3_vatreni_stup.png"
  ],
  "sveti_snop": [
   12,
   16,
   "assets/anim-surviving/vfx3_sveti_snop.png"
  ],
  "sjene_ruke": [
   12,
   14,
   "assets/anim-surviving/vfx3_sjene_ruke.png"
  ],
  "novcici": [
   12,
   16,
   "assets/anim-surviving/vfx3_novcici.png"
  ],
  "xp_dragulji": [
   12,
   16,
   "assets/anim-surviving/vfx3_xp_dragulji.png"
  ],
  "dim": [
   12,
   10,
   "assets/anim-surviving/vfx3_dim.png"
  ],
  "lisce": [
   12,
   12,
   "assets/anim-surviving/vfx3_lisce.png"
  ],
  "mjehurici": [
   12,
   12,
   "assets/anim-surviving/vfx3_mjehurici.png"
  ],
  "zaustavljeno_vrijeme": [
   12,
   12,
   "assets/anim-surviving/vfx3_zaustavljeno_vrijeme.png"
  ],
  "gravitacija": [
   12,
   16,
   "assets/anim-surviving/vfx3_gravitacija.png"
  ]
 }
};
window.SMORING_WS_HELPERS = {
 "passives": {
  "snaga": {
   "name": "Snaga",
   "desc": "+10% štete"
  },
  "brzina_napada": {
   "name": "Brzina napada",
   "desc": "-8% cooldown"
  },
  "krit": {
   "name": "Krit",
   "desc": "+8% šanse za krit"
  },
  "magija": {
   "name": "Magija",
   "desc": "+12% štete čarolija"
  },
  "doseg": {
   "name": "Doseg",
   "desc": "+12% dosega"
  },
  "podrucje": {
   "name": "Područje",
   "desc": "+15% područja"
  },
  "oklop": {
   "name": "Oklop",
   "desc": "-2 primljene štete"
  },
  "brzina_kretanja": {
   "name": "Brzina kretanja",
   "desc": "+8% brzine"
  },
  "sreca": {
   "name": "Sreća",
   "desc": "+10% sreće za plijen"
  }
 },
 "patterns": [
  "aura",
  "beam",
  "boomerang",
  "chain",
  "homing",
  "lob",
  "melee_arc",
  "orbit",
  "projectile",
  "shield",
  "summon"
 ],
 "abilityKinds": [
  "book",
  "bubbles",
  "calamity",
  "chain",
  "dino",
  "erase",
  "explode",
  "food",
  "gravity",
  "heal",
  "ice",
  "life",
  "parallel",
  "rain",
  "repair",
  "rotation",
  "screens",
  "shield",
  "smor",
  "speed",
  "spin",
  "timestop",
  "weather",
  "zipper"
 ],
 "vfxMeta": {
  "svijece": {
   "name": "Svijeće",
   "category": "atmosfera",
   "color": "#f2c63c",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "fenjer": {
   "name": "Fenjer",
   "category": "atmosfera",
   "color": "#f2a83c",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "krijesnice": {
   "name": "Krijesnice",
   "category": "atmosfera",
   "color": "#d8e86a",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "magijski_krug_zlatni": {
   "name": "Magijski krug zlatni",
   "category": "magija",
   "color": "#d4af37",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "magijski_krug_bordo": {
   "name": "Magijski krug bordo",
   "category": "magija",
   "color": "#a63a47",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "aura_zlatna": {
   "name": "Aura zlatna",
   "category": "aura",
   "color": "#d4af37",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "aura_bordo": {
   "name": "Aura bordo",
   "category": "aura",
   "color": "#a63a47",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "aura_plava": {
   "name": "Aura plava",
   "category": "aura",
   "color": "#3a7ab8",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "kisa": {
   "name": "Kiša",
   "category": "vrijeme",
   "color": "#7ac8e8",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "snijeg": {
   "name": "Snijeg",
   "category": "vrijeme",
   "color": "#ffffff",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "vjetar": {
   "name": "Vjetar",
   "category": "vrijeme",
   "color": "#cfd4dc",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "slap": {
   "name": "Slap",
   "category": "vrijeme",
   "color": "#7ac8e8",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "magla": {
   "name": "Magla",
   "category": "vrijeme",
   "color": "#b8bcc4",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "portal": {
   "name": "Portal",
   "category": "magija",
   "color": "#7a4ab8",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "prizivanje": {
   "name": "Prizivanje",
   "category": "magija",
   "color": "#b89ae8",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "plijen": {
   "name": "Plijen",
   "category": "loot",
   "color": "#d4af37",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "level_up": {
   "name": "Level up",
   "category": "ui",
   "color": "#f2d67c",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "logorska_vatra": {
   "name": "Logorska vatra",
   "category": "atmosfera",
   "color": "#e86a2c",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "duga": {
   "name": "Duga",
   "category": "vrijeme",
   "color": "#e86a6a",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "zrake": {
   "name": "Zrake svjetla",
   "category": "atmosfera",
   "color": "#f7e8b0",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "ui_iskra": {
   "name": "UI iskra",
   "category": "ui",
   "color": "#ffffff",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "buff": {
   "name": "Buff",
   "category": "status",
   "color": "#7ab84a",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "debuff": {
   "name": "Debuff",
   "category": "status",
   "color": "#a63a47",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "lijecenje": {
   "name": "Liječenje",
   "category": "status",
   "color": "#7ae8a8",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "stit_mjehur": {
   "name": "Štit mjehur",
   "category": "status",
   "color": "#7ac8e8",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "eksplozija": {
   "name": "Eksplozija",
   "category": "borba",
   "color": "#e86a2c",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "munja": {
   "name": "Munja",
   "category": "borba",
   "color": "#f2c63c",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "rez": {
   "name": "Rez",
   "category": "borba",
   "color": "#e8ecf2",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "otrov": {
   "name": "Otrov",
   "category": "status",
   "color": "#7ab84a",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "led": {
   "name": "Ledene krhotine",
   "category": "borba",
   "color": "#b8e2f2",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "vatreni_stup": {
   "name": "Vatreni stup",
   "category": "borba",
   "color": "#e86a2c",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "sveti_snop": {
   "name": "Sveti snop",
   "category": "magija",
   "color": "#f7e8b0",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "sjene_ruke": {
   "name": "Sjene ruku",
   "category": "magija",
   "color": "#3a3848",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "novcici": {
   "name": "Novčići",
   "category": "loot",
   "color": "#d4af37",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "xp_dragulji": {
   "name": "XP dragulji",
   "category": "loot",
   "color": "#3ac8d8",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "dim": {
   "name": "Dim",
   "category": "atmosfera",
   "color": "#8a8f9a",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "lisce": {
   "name": "Lišće",
   "category": "vrijeme",
   "color": "#d99a4a",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "mjehurici": {
   "name": "Mjehurići",
   "category": "atmosfera",
   "color": "#b8e2f2",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "zaustavljeno_vrijeme": {
   "name": "Zaustavljeno vrijeme",
   "category": "magija",
   "color": "#d4af37",
   "loop": false,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  },
  "gravitacija": {
   "name": "Gravitacija",
   "category": "magija",
   "color": "#5c4a8a",
   "loop": true,
   "frameW": 128,
   "frameH": 128,
   "timingMs": [
    150,
    130,
    70,
    60,
    90,
    110,
    110,
    100,
    90,
    100,
    130,
    170
   ]
  }
 },
 "standRows": {
  "idle": 0,
  "hover": 1,
  "walk": 1,
  "summon": 2,
  "barrage": 3,
  "attack": 3,
  "ability": 4,
  "heavy": 5
 }
};

/* Ciste pomocne funkcije (bez DOM-a, bez spremanja). */
(function(){
  var WS = window.SMORING_WS, H = window.SMORING_WS_HELPERS;
  H.weaponIds = function(){ return Object.keys(WS.WEAPONS); };
  H.standIds = function(){ return Object.keys(WS.STANDS); };
  H.weaponsByPattern = function(p){
    return H.weaponIds().filter(function(id){ return WS.WEAPONS[id].pattern === p; }); };
  H.weaponsByGroup = function(g){
    return H.weaponIds().filter(function(id){ return WS.WEAPONS[id].group === g; }); };
  /* progress: {kills, wins, coins, timeSec} — sva polja u unlock moraju biti dosegnuta */
  H.standUnlocked = function(id, progress){
    var u = WS.STANDS[id] && WS.STANDS[id].unlock; if (!u) return false;
    progress = progress || {};
    return Object.keys(u).every(function(k){ return (progress[k] || 0) >= u[k]; });
  };
  H.unlockedStands = function(progress){
    return H.standIds().filter(function(id){ return H.standUnlocked(id, progress); }); };
  /* kopija oruzja skalirana na razinu (1..8): +18% dmg, -3% cd po razini */
  H.scaledWeapon = function(id, level){
    var w = WS.WEAPONS[id]; if (!w) return null;
    var lv = Math.max(1, Math.min(8, level || 1)), out = {};
    Object.keys(w).forEach(function(k){ out[k] = w[k]; });
    out.id = id; out.level = lv;
    out.dmg = Math.round(w.dmg * (1 + 0.18 * (lv - 1)));
    out.cd = Math.round(w.cd * Math.pow(0.97, lv - 1) * 100) / 100;
    out.count = w.count + (lv >= 4 ? 1 : 0) + (lv >= 8 ? 1 : 0);
    return out;
  };
  /* passives: popis id-jeva pasiva koje igrac ima */
  H.evoReady = function(id, level, passives){
    var w = WS.WEAPONS[id]; if (!w) return false;
    return (level || 1) >= 8 && (passives || []).indexOf(w.evoPassive) >= 0;
  };
  H.randomWeaponId = function(rng, group){
    var ids = group ? H.weaponsByGroup(group) : H.weaponIds();
    return ids[Math.floor((rng || Math.random)() * ids.length)];
  };
  /* izvorni pravokutnik slicice standa: row = idle|walk|attack|ability, frame 0..5 */
  H.standFrameRect = function(id, row, frame){
    var s = WS.STANDS[id]; if (!s) return null;
    var r = typeof row === 'string' ? H.standRows[row] : row;
    var f = Math.max(0, Math.min((s.rowFrames[s.rowNames[r||0]]||s.frames) - 1, frame || 0));
    return {x: f * s.frameW, y: (r || 0) * s.frameH, w: s.frameW, h: s.frameH,
            durationMs: s.rowTimingMs[s.rowNames[r || 0]][f]};
  };
})();
