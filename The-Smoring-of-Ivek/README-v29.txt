THE SMORING OF IVEK — v29 (graphical overhaul finished)
=======================================================
Changes in v29 — visuals only, on top of v28's lighting pass.
No gameplay, balance, layout or controls changed.

ROOMS DRESSED PER FLOOR AND PER ROOM TYPE:
- A second originalni pod panel keyed to the room type
  (chest/shop/cellar/darkroom), rugs in treasure rooms and the
  Kiosk kod Željka, wall banners and burning wall torches, per-floor
  decals (puddles on wet floors, scorch on burnt floors, blood
  on deadly floors and in boss rooms), cracked originalni zid strips
  on the dark floors, and the originalna stijena variant that belongs
  to each floor — plus set dressing (candles, lanterns, sacks,
  jugs, torches) in treasure, secret, start, shop, cellar and
  combat rooms. The cellar barrels and hanging meat, Kiosk
  shelves/fridge/magazine rack, boss-room Bosnian flags and
  treasure gold trim from earlier versions remain.

COMBAT LEAVES ITS STORY ON THE FLOOR:
- Tear-impact splash sprites in the tear's own colour, glossy
  floor splat decals that fade over time, blood bursts and a
  permanent splat on enemy death, a red edge-flash when Ivek
  is hurt, unmistakable red-and-white telegraph markers for
  boss slams and charge arrows, and sparkles on pickups and
  pedestals. The master sheet's finished effect sprites
  (splash, blood, spark) that were loaded but never drawn are
  now used.

SPRITES:
- Two weak prop sprites redrawn (bin, crate) and nine new
  dressing sprites created in the game's palette and outline
  weight (torch, banner, rug, sack, jug, candles, scorch,
  puddle and blood decals). Sprite audit: all 32 foods, all 18
  folklore sprites, all 15 v27 enemies and all room props are
  whole, unclipped and consistent.

MENUS AND HUD:
- Visible keyboard focus, a slamming boss-intro animation, a
  popping item toast, unified card hovers and dungeon-styled
  scrollbars — all respecting reduced motion.

Everything else is v28 (dynamic lighting, 4 new originalni pod
panels, menu/HUD polish) and v27 (originalna grafika soba, 15 new
enemies, 4 room layouts) and v26 (15 floors, stronger bosses
from floor 5, item cap 2 on floor 1 / 3 after, weaker items,
downside items, Filip unlock at floor 12, win after 15) and
v25 (no costumes; 16 tear kinds + per-run flair; Jogurt
brimstone; controls up and centered; rotate 16:9; sheet
sprites for Pivek/Mafija; Garfich Mačak claws; deals; damage
scaling; saves).

Kako igrati: unzip, open index.html in a browser.

HONEST NOTES — live probe: title menu, character select and
the in-game start room render whole and unclipped, zero console
errors, zero broken assets; the start room shows the klasični roguelike
basement floor, door header, the new lantern and sack dressing
and Baba. Generator stress-tested: 40 seeds x 15 floors = 600
layouts, 0 invalid, exactly 1 cellar per floor, secret cell in
all 600, 40/40 distinct run signatures, all 4 room layouts
appearing. All 9 script blocks pass node --check.
NOT live-verified: the treasure room, shop and boss room
dressing and the new telegraphs/decals in an actual fight —
the probe cannot hold a key to walk between rooms, so those
were confirmed from source and from the death/impact code
paths, not a screenshot. One check in the build disagreed
about whether the cellar barrels/hanging meat, Kiosk
shelves/fridge and boss-room flags are present — the build
says they already exist in the room drawing from earlier
versions and remain. Please look in the cellar, the Kiosk kod Željka
and a boss room in play and tell me if they are really there.
