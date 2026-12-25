"""v38 art: Matija's Formal (the devil room), its gate, and closed trapdoors.
  python art38.py build <game folder>
  python art38.py contact <out.png>"""
import os, sys
from PIL import Image, ImageDraw
from art34 import *
import art34 as A, art31

RED1, RED2, STONE, STONE_S = (168,30,38), (104,16,26), (156,146,142), (104,94,96)
def star(cx, cy, rx, ry, up=1): return [(cx+rx*math.sin(k*4*math.pi/5), cy-up*ry*math.cos(k*4*math.pi/5)) for k in range(6)]

def room():
    art31.THEMES["formal"], art31.FLOOR_LUM["formal"] = (112,26,34), 36
    img = art31.background("formal"); d = ImageDraw.Draw(img); W, H, w = art31.RW, art31.RH, art31.WL
    # checkered dance floor, the same dark outline and flat colours as the other rooms
    for x in range(w+3, W-w-3, 26):
        for y in range(w+3, H-w-3, 26):
            if (x//26+y//26) % 2: d.rectangle((x,y,min(x+25,W-w-4),min(y+25,H-w-4)), fill=(58,16,22))
    # carpet from the statue to the door
    d.rectangle((W//2-31,w+3,W//2+31,H-w-1), fill=(14,6,8)); d.rectangle((W//2-29,w+3,W//2+29,H-w-1), fill=(128,24,34))
    for s in (-1, 1): d.line((W//2+s*25,w+3,W//2+s*25,H-w-1), fill=(214,158,60), width=2)
    # painted pentagram under the offers
    cx, cy = W//2, H//2+36; d.ellipse((cx-74,cy-34,cx+74,cy+34), outline=(14,6,8), width=5); d.ellipse((cx-72,cy-32,cx+72,cy+32), outline=(214,50,44), width=2)
    pts = star(cx, cy, 70, 31, -1); d.line(pts, fill=(14,6,8), width=5); d.line(pts, fill=(214,50,44), width=2)
    # drapes on the back wall
    for x in [W//2+s*k-17 for s in (-1, 1) for k in (56, 90, 124)]:
        d.pieslice((x,-8,x+34,28), 0, 180, fill=(14,6,8)); d.pieslice((x+2,-8,x+32,25), 0, 180, fill=(150,28,38)); d.arc((x+7,-8,x+27,18), 0, 180, fill=(96,14,24), width=2); d.rectangle((x+15,4,x+18,20), fill=(214,158,60))
    d.rectangle((w,2,W-w,6), fill=(14,6,8)); d.rectangle((w,3,W-w,5), fill=(214,158,60))
    for x, y in ((40,206),(306,60),(300,222),(52,92)): # skulls
        d.ellipse((x-1,y-1,x+13,y+11), fill=(14,6,8)); d.ellipse((x,y,x+12,y+9), fill=(222,212,194)); d.rectangle((x+3,y+8,x+9,y+11), fill=(222,212,194)); d.rectangle((x+2,y+3,x+4,y+6), fill=(14,6,8)); d.rectangle((x+8,y+3,x+10,y+6), fill=(14,6,8))
    return img

def statue():
    """a stone waiter with horns, holding the roast pig, on a skull plinth"""
    canvas(72, 84); i = blank()
    p(i, R(10,66,61,79), STONE, STONE_S, 4); p(i, R(16,56,55,66), STONE, STONE_S, 4)
    p(i, E(36,67,8,7)|R(31,71,40,76), CREAM, CREAM_S, 3); put(i, E(33,67,2.2,2.6)|E(39,67,2.2,2.6), BLACK); put(i, R(33,74,33,76)|R(36,74,36,76)|R(39,74,39,76), BLACK)
    p(i, Pl((23,36),(49,36),(52,57),(20,57)), STONE, STONE_S, 4); [L(i, [(x,46),(x-1,56)], STONE_S, 1) for x in (27,33,40,46)]
    p(i, Pl((25,14),(20,8),(20,1),(26,5),(30,11))|Pl((47,14),(52,8),(52,1),(46,5),(42,11)), RED1, RED2, 3)
    p(i, E(36,20,15,13), STONE, STONE_S, 4)
    p(i, (E(26,11,5,4)|E(33,8,6,4)|E(41,9,6,4)|E(47,13,4,4)), (122,112,112), (90,80,84), 1)
    put(i, E(30,21,3.6,4)|E(42,21,3.6,4), BLACK); put(i, E(30,22,1.5,1.7)|E(42,22,1.5,1.7), (255,70,50)); put(i, R(31,28,41,29), BLACK); put(i, R(33,29,33,30)|R(39,29,39,30), WHITE)
    p(i, E(37,42,20,7)|E(16,40,7,6)|E(11,42,3.4,3), (196,96,40), (138,58,26), 4); p(i, Pl((16,35),(20,31),(22,37)), (196,96,40), (138,58,26), 1)
    put(i, R(14,38,15,39), BLACK); put(i, R(9,41,9,42)|R(12,41,12,42), (90,34,18)); [L(i, [(x,38),(x+4,45)], (112,44,20), 1) for x in (28,35,42,49)]; put(i, R(27,36,45,37), (236,150,84)); L(i, [(57,40),(61,37),(60,42),(63,41)], (138,58,26), 2)
    p(i, E(24,47,4.4,3.6)|E(49,47,4.4,3.6), STONE, STONE_S, 3); return i

def gate():
    """the way in from the boss room: a horned hatch with a fiery star"""
    canvas(52, 44); i = blank()
    p(i, Pl((8,14),(1,8),(2,0),(8,5),(15,11))|Pl((43,14),(50,8),(49,0),(43,5),(36,11)), CREAM, CREAM_S, 3)
    p(i, E(26,25,23,16), RED1, RED2, 4); put(i, E(26,25,19,12.4), BLACK); put(i, E(26,26,16,9.6), (92,12,18))
    pts = star(26, 25, 16, 10.4, -1); L(i, pts, (255,96,40), 2); put(i, E(26,25,2.6,2), (255,220,110)); return i

LID = {"main": (WOOD, WOOD_S), "sewer": (STEEL, STEEL_S), "box": ((206,162,104),(150,112,66)), "house": ((166,72,80),(116,44,54)), "space": ((104,98,164),(66,60,116)), "cath": ((240,228,190),(196,176,130)), "hell": ((140,34,34),(88,16,22))}
def shut(kind):
    """the same hatch as trap_<kind>.png, with its doors closed"""
    i = A.trapdoor(kind); canvas(44, 44); c, s = LID[kind]
    put(i, Pl((8,12),(35,12),(37,34),(6,34)), BLACK); put(i, R(9,13,34,33), c)
    for y in (18,23,28,33): put(i, R(9,y,34,y), s)
    put(i, R(12,13,14,33)|R(29,13,31,33), DARK); put(i, {(x,y) for x in (13,30) for y in (15,21,26,31)}, STEEL); p(i, E(21.5,23,4,4)-E(21.5,23,2,2), GOLD, None, 1); return i

def files(): return {"room": room(), "statue": statue(), "gate": gate(), **{"shut_"+k: shut(k) for k in LID}}
def build(game):
    out = os.path.join(game, "assets", "sprites", "v38"); os.makedirs(out, exist_ok=True)
    for k, im in files().items(): im.save(os.path.join(out, k+".png"))
def contact(path):
    f = files(); sh = Image.new("RGB", (1500, 560), (70,48,42)); sh.paste(f.pop("room").resize((720,540), 0), (0,0)); x, y = 740, 10
    for k, im in f.items():
        b = im.resize((im.width*3, im.height*3), 0)
        if x+b.width > 1500: x, y = 740, y+(262 if y < 100 else 136)
        sh.paste(b, (x,y), b); x += b.width+8
    sh.save(path)
if __name__ == "__main__": (build if sys.argv[1] == "build" else contact)(sys.argv[2])
