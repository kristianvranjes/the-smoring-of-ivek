"""v34 bosses, same sheets as art_bosses.py (4 frames of 88x76: idle, idle, wind-up, attack).
  python art_bosses34.py build <game folder>  |  contact <out.png>"""
import math, os, sys
import art_bosses as A
from art_bosses import *
from art_bosses import _ell

NEW = {}
def boss(fn): NEW[fn.__name__] = fn; return fn
def new(): return Image.new("RGBA", (W, H))
STEEL, STEEL_S = (190,194,208), (128,132,150)
WOOD, WOOD_S = (150,98,52), (100,62,34)
DARK, DARK_S = (50,44,58), (30,26,38)
WHT, WHT_S = (240,238,234), (188,186,198)
RED, RED_S = (200,42,42), (136,24,34)

# ---- extra bosses for the main road ----
@boss
def inspektor(f):  # Sanitary inspector: hazmat suit, clipboard and a spray gun
    i = new(); suit(i, f, (232,206,70), (178,146,40), (60,60,70), 3)
    arm(i, 24, 47, 13, (55,57,40,50)[f], (232,206,70), (178,146,40), (70,130,90)); arm(i, 56, 47, (68,67,66,71)[f], (55,56,50,42)[f], (232,206,70), (178,146,40), (70,130,90))
    x = (68,67,66,71)[f]; y = (55,56,50,42)[f]; p(i, rect(x-3,y-8,x+4,y+1), (90,170,210), (54,110,150), 2)
    p(i, poly([(7,38),(19,36),(20,51),(8,53)]), WOOD, WOOD_S, 2) if f != 2 else None
    if f != 2: put(i, poly([(9,41),(17,40),(18,49),(10,50)]), WHT)
    p(i, ell(40,25,23,20), (232,206,70), (178,146,40)); p(i, ell(40,27,17,13), (150,206,214), (104,160,176), 2)
    eyes(i, f, (32,48), 24, 4.6); p(i, ell(40,37,8,5.5), DARK, DARK_S, 2); put(i, both(ell(35,37,2.2,2.2)), STEEL); line(i, [(27,18),(33,15)], WHITE, 2)
    return i
@boss
def tramvaj(f):  # the night tram
    i = new(); blue, bs = (50,96,180), (32,62,128)
    put(i, both(ell(24,64,5,3)), BLACK); body = poly([(14,12),(66,12),(71,24),(71,62),(9,62),(9,24)]); p(i, body, blue, bs)
    on(i, rect(9,40,71,46), body, WHT); line(i, [(40,12),(32,4),(48,4)], BLACK, 3); line(i, [(40,12),(32,4),(48,4)], STEEL)
    p(i, poly([(16,17),(64,17),(66,38),(14,38)]), (186,222,232), (134,176,196), 1); eyes(i, f, (29,51), 28, 6, None, (240,190,60))
    p(i, both(ell(17,50,4,3.4)), (255,226,120), (200,150,60), 2); maw(i, f, 40, 52, 15); put(i, rect(33,13,47,16), BLACK); [put(i, rect(x,14,x+2,15), (255,180,50)) for x in (35,39,43)]
    return i
@boss
def zmajLj(f):  # the bridge dragon
    i = new(); g, gs, b = (70,150,104), (42,100,76), (190,204,132); feet(i, f, g, gs, (27,53), 7)
    w = (0,-3,8,-7)[f]; p(i, both(poly([(24,42),(6,14+w),(3,30+w//2),(8,44),(20,54)])), (46,108,92), (30,76,70), 3)
    p(i, ell(40,50,19,14), g, gs); on(i, ell(40,54,11,10), ell(40,50,19,14), b); [line(i, [(33,y),(47,y)], (146,160,92)) for y in (50,54,58)]
    p(i, both(poly([(30,14),(23,2),(36,9)])), GOLD, GOLD_S, 2); p(i, ell(40,25,18,15), g, gs); p(i, ell(40,34,15,8), (92,172,120), gs, 2); put(i, both(ell(36,31,1.4,1.8)), BLACK)
    eyes(i, f, (31,49), 21, 5, g, (250,210,70)); maw(i, f, 40, 38, 12)
    return i
# ---- KANALIZACIJA ----
@boss
def stakor(f):  # rat king: three rats, one crown
    i = new(); fur, fs, pk = (122,104,98), (84,70,70), (222,150,150)
    line(i, [(12,60),(5,52),(9,46)], pk, 3); line(i, [(68,60),(75,52),(71,46)], pk, 3); feet(i, f, pk, None, (28,52), 6)
    for x in (17,63): p(i, ell(x,46,11,10), (104,88,84), fs); p(i, ell(x-7,38,4,4)|ell(x+7,38,4,4), (104,88,84), fs, 2); put(i, ell(x-4,45,2,2.2)|ell(x+4,45,2,2.2), BLACK if f != 3 else RED); put(i, ell(x,50,2,1.4), pk); put(i, rect(x-1,52,x+1,55), WHITE)
    p(i, both(ell(21,16,9,9)), fur, fs); put(i, both(ell(21,16,5,5)), pk); p(i, ell(40,36,22,23), fur, fs); on(i, ell(40,52,13,11), ell(40,36,22,23), (164,144,134))
    eyes(i, f, (31,49), 29, 5.2, fs, (230,50,50)); put(i, ell(40,37,3.6,2.6), pk); maw(i, f, 40, 45, 11); crown(i, 40, 14, 10, 8); return i
@boss
def masnoca(f):  # the fatberg
    i = new(); c, s = (214,206,160), (160,150,110); body = poly([(6,63),(10,40),(18,30),(24,16),(38,10),(54,14),(62,28),(71,40),(74,63)]); p(i, body, c, s)
    for x, y, r in ((18,48,5),(60,40,5),(48,18,4),(28,26,3),(64,56,4)): on(i, ell(x,y,r,r*.8), body, (234,228,190)); on(i, ell(x+1,y+2,r*.5,r*.3), body, s)
    p(i, rect(60,18,64,30), (90,160,200), (60,110,150), 1); line(i, [(12,56),(22,60),(30,57)], (110,150,90), 2); p(i, ell(24,14,4,3), (196,90,80), None, 1)
    eyes(i, f, (30,52), 33, 6.4, s); maw(i, f, 41, 50, 17, (150,170,90)); return i
# ---- KUTIJA ----
@boss
def kutijas(f):  # the box itself
    i = new(); c, s = (194,148,94), (142,102,60); feet(i, f, s, WOOD_S, (26,54), 6); o = (0,1,-3,6)[f]
    p(i, poly([(10,24),(5,14-o),(18,8-o),(28,20)])|poly([(70,24),(75,14-o),(62,8-o),(52,20)]), (214,172,116), s); body = rect(10,22,70,62); p(i, body, c, s); put(i, rect(12,20,68,24), (60,34,20))
    on(i, rect(36,24,44,34), body, (226,206,160)); eyes(i, f, (26,54), 36, 6); maw(i, f, 40, 51, 16); line(i, [(14,56),(20,56)], WOOD_S, 2); [line(i, [(x,55),(x,50),(x-2,52)], WOOD_S) for x in (63,67)]; return i
@boss
def lutka(f):  # jack in the box
    i = new(); p(i, rect(20,46,60,65), (60,110,190), (38,72,140)); put(i, poly([(40,48),(48,55),(40,63),(32,55)]), GOLD); line(i, [(62,56),(70,56),(70,50)], BLACK, 3); y = (0,2,9,0)[f]
    for k in range(4): line(i, [(32,46-k*2+y//3),(48,44-k*2+y//3)], STEEL, 2)
    p(i, both(poly([(38,17+y),(18,3+y),(12,12+y),(24,28+y)])), RED, RED_S, 2); p(i, both(ell(13,13+y,3.6,3.6)), GOLD, GOLD_S, 1)
    p(i, ell(40,26+y,17,15), WHT, WHT_S); put(i, both(ell(28,31+y,3.6,2.6)), (240,130,130)); eyes(i, f, (33,47), 23+y, 4.4); p(i, ell(40,28+y,3,3), RED, None, 1); maw(i, f, 40, 34+y, 11); p(i, both(ell(18,41+y//2,4,4)), WHT, WHT_S, 2); return i
# ---- BAKINA KUCA ----
@boss
def bakaBoss(f):  # granny with the rolling pin
    i = new(); dr, ds = (120,64,130), (82,40,94); feet(i, f, (70,44,40), None, (31,49), 5); b = poly([(26,42),(54,42),(63,62),(17,62)]); p(i, b, dr, ds); on(i, poly([(32,43),(48,43),(52,62),(28,62)]), b, WHT)
    up = f == 2; hx, hy = ((66,54),(66,55),(64,24),(74,50))[f]; arm(i, 54, 46, hx, hy, dr, ds); arm(i, 26, 46, 14, (55,56,48,42)[f], dr, ds)
    a = (hx-9,hy-7,hx+4,hy-16) if f != 3 else (hx-2,hy+10,hx,hy-16); line(i, [a[:2],a[2:]], BLACK, 9); line(i, [a[:2],a[2:]], (206,154,92), 7); p(i, ell(40,9,8,6), (206,204,212), (158,154,168))
    head(i, 25, 20, 17); p(i, (ell(40,20,22,15)-ell(40,30,19,14)), (206,204,212), (158,154,168), 2); eyes(i, f, (32,48), 26, 4.4, SKIN_S)
    m = (ell(32,26,7,6.4)-ell(32,26,5.4,5))|(ell(48,26,7,6.4)-ell(48,26,5.4,5)); put(i, m, GOLD); nose(i, 32, 4); mouth(i, f, 40, 37, 9); line(i, [(27,36),(30,38)], SKIN_S); line(i, [(53,36),(50,38)], SKIN_S); return i
@boss
def televizor(f):  # the old TV set
    i = new(); feet(i, f, WOOD_S, None, (22,58), 4); line(i, [(38,13),(24,2)], BLACK, 3); line(i, [(42,13),(58,3)], BLACK, 3); line(i, [(38,13),(24,2)], STEEL); line(i, [(42,13),(58,3)], STEEL)
    p(i, poly([(8,14),(72,14),(74,60),(6,60)]), WOOD, WOOD_S); scr = poly([(13,19),(55,19),(57,55),(12,55)]); p(i, scr, ((86,132,140),(92,140,146),(196,204,204),(170,40,44))[f], (54,88,100), 2)
    if f != 2: [on(i, rect(12,y,57,y), scr, (70,110,120) if f < 2 else (130,24,34)) for y in range(20+f,56,4)]
    eyes(i, f, (25,45), 32, 6, None, (240,240,200)); maw(i, f, 35, 46, 14); p(i, both(set())|ell(65,25,4,4)|ell(65,37,4,4), GOLD, GOLD_S, 1); [put(i, rect(61,y,69,y), BLACK) for y in (46,49,52,55)]
    put(i, poly([(28,14),(52,14),(48,18),(40,16),(32,18)]), WHT); return i
# ---- SVEMIR ----
@boss
def mjesec(f):  # croissant moon
    i = new(); c, s = (240,196,96), (182,130,52); y = (0,-2,2,0)[f]; m = ell(42,34+y,31,29)-ell(60,26+y,24,21); p(i, m, c, s)
    [on(i, poly([(a,b+y),(a+4,b-3+y),(a+16,b+15+y),(a+12,b+18+y)]), m, (252,222,140)) for a, b in ((14,20),(20,40),(34,52))]; on(i, ell(24,50+y,4,3), m, s); on(i, ell(48,58+y,3,2), m, s)
    eyes(i, f, (22,38), 32+y, 5.4, s); maw(i, f, 30, 46+y, 11); [put(i, ell(a,b,1.6,1.6), WHITE) for a, b in ((62,20),(70,32),(56,34),(66,44))]
    p(i, poly([(12,14+y),(28,4+y),(38,10+y),(56,2+y),(24,18+y)]), (110,80,170), (72,50,120), 2); return i
@boss
def letecaPeka(f):  # flying "peka" lid
    i = new(); y = (0,-2,3,-3)[f]
    if f == 3: put(i, poly([(28,52),(52,52),(66,71),(14,71)]), (255,150,60,120))
    p(i, ell(40,48+y,34,9), STEEL, STEEL_S); [put(i, ell(x,50+y,2.6,2), ((255,220,90),(110,230,120),(255,220,90),(255,80,60))[(k+f)%4]) for k, x in enumerate((14,27,40,53,66))]
    p(i, ell(40,32+y,24,18)&rect(10,0,70,46+y), (92,88,102), (60,56,72)); p(i, ell(40,12+y,6,3.6), DARK, None, 2); [put(i, ell(x,z+y,3.6,2.4), (196,92,40)) for x, z in ((24,24),(58,28),(46,18))]
    eyes(i, f, (31,49), 32+y, 5.4, None, (120,250,140)); maw(i, f, 40, 41+y, 11); return i
# ---- KATEDRALA ----
@boss
def andeo(f):  # stone angel
    i = new(); c, s, h = (198,196,200), (142,140,152), (226,224,226); w = (0,2,9,-7)[f]
    p(i, both(poly([(30,40),(12,10+w),(2,14+w),(4,34+w//2),(12,50),(28,54)])), h, s); [line(i, q, s) for q in ([(8,18+w),(18,40)], [(6,28+w//2),(20,46)], [(72,18+w),(62,40)], [(74,28+w//2),(60,46)])]
    p(i, poly([(28,36),(52,36),(60,64),(20,64)]), c, s); [line(i, [(x,46),(x2,62)], s) for x, x2 in ((34,30),(40,40),(46,50))]; p(i, both(ell(29,48,4,4)) if f != 3 else both(ell(18,44,4.6,4.6)), c, s, 2)
    p(i, ell(40,24,15,15), c, s); on(i, ell(40,14,16,7), ell(40,24,15,15), h); eyes(i, f, (33,47), 24, 4.2, None, (150,220,255)); mouth(i, f, 40, 33, 8); m = ell(40,5,13,3.4)-ell(40,5,9.4,1.4); put(i, m, (255,228,110)); return i
@boss
def zvono(f):  # the bell
    i = new(); t = (0,2,-6,7)[f]; p(i, ell(40+t//2,8,6,5)-ell(40+t//2,8,2.4,2), GOLD_S, None); p(i, ell(40+t,61,6.4,5), DARK, DARK_S, 3)
    body = poly([(30,13),(50,13),(57,24),(60,42),(70,55),(10,55),(20,42),(23,24)]); p(i, body, (214,158,60), (150,100,38)); on(i, rect(9,48,71,51), body, (246,206,106)); on(i, rect(22,20,58,22), body, (150,100,38)); on(i, poly([(29,16),(33,16),(28,42),(24,42)]), body, (250,218,130))
    eyes(i, f, (31,50), 31, 5.6, (150,100,38)); maw(i, f, 40, 43, 13); return i
@boss
def arkandeo(f):  # final boss of the cathedral
    i = new(); w = (0,2,9,-1)[f]
    p(i, both(poly([(30,40),(18,5+w),(9,7+w),(5,24+w//2),(6,44),(16,58),(28,56)])), WHT, (206,196,170)); p(i, both(poly([(28,42),(16,20+w//2),(8,26+w//2),(12,46),(26,52)])), (252,222,140), GOLD_S, 2)
    p(i, poly([(28,38),(52,38),(61,64),(19,64)]), WHT, WHT_S); p(i, poly([(30,40),(50,40),(48,52),(32,52)]), GOLD, GOLD_S, 2); put(i, rect(39,42,41,50)|rect(36,44,44,46), RED)
    hx, hy = ((66,50),(66,51),(62,24),(72,42))[f]; line(i, [(hx,hy+4),(hx+2,hy-20)], BLACK, 5); line(i, [(hx,hy+2),(hx+2,hy-20)], (255,240,170), 3); line(i, [(hx-5,hy-1),(hx+5,hy-2)], GOLD, 3); arm(i, 53, 44, hx, hy, WHT, WHT_S); arm(i, 27, 44, 15, (54,55,44,38)[f], WHT, WHT_S)
    head(i, 25, 17, 15); hair = (ell(40,18,20,14)-ell(40,29,15,13))|both(ell(23,28,4,7)); p(i, hair, (232,184,84), (176,124,46), 2); eyes(i, f, (33,47), 25, 4.4, None, (90,190,250)); mouth(i, f, 40, 34, 8); m = ell(40,6,15,3.4)-ell(40,6,11,1.2); put(i, grow(m,1), (255,248,190,120)); put(i, m, (255,228,110)); return i
# ---- PAKAO ----
@boss
def kotao(f):  # boiling cauldron
    i = new(); [put(i, poly([(x,66),(x+4,56-(f+k)%2*4),(x+9,66)]), (255,140,40)) for k, x in enumerate((14,24,34,44,54))]
    body = ell(40,42,31,22); p(i, body, DARK, DARK_S); on(i, ell(24,34,6,4), body, (104,96,116)); p(i, both(ell(10,34,4,5)-ell(10,34,1.6,2.4)), STEEL_S, None, 2); p(i, ell(40,22,29,7), (30,24,34), None, 3); put(i, ell(40,22,26,5), (200,50,30))
    for x, y, r in ((26,18,4),(40,15-(f%2)*3,5),(53,18,4),(47,10-(f%2)*2,2.4)): p(i, ell(x,y,r,r), (240,110,50), (180,50,30), 1)
    eyes(i, f, (28,52), 38, 6, None, (255,190,60)); maw(i, f, 40, 52, 15); return i
@boss
def kerber(f):  # three-headed "tornjak"
    i = new(); c, s, b = (226,214,196), (168,150,132), (84,62,54); feet(i, f, c, s, (26,54), 7); p(i, ell(40,50,26,14), c, s); on(i, ell(58,46,10,9), ell(40,50,26,14), b)
    def hd(x, y, r, dark):
        k, ks = (b, (54,38,36)) if dark else (c, s); p(i, ell(x-r*.95,y+1,r*.36,r*.7)|ell(x+r*.95,y+1,r*.36,r*.7), b, None, 2); p(i, ell(x,y,r,r*.92), k, ks); p(i, ell(x,y+r*.42,r*.56,r*.42), WHT, WHT_S, 0); put(i, ell(x,y+r*.18,r*.2,r*.15), BLACK)
        for q in (-1,1): put(i, ell(x+q*r*.42,y-r*.22,r*.2,r*.24), BLACK if f == 2 else (255,70,40))
        m = ell(x,y+r*.66,r*.36,(r*.08,r*.1,r*.16,r*.34)[f]); put(i, grow(m,1), BLACK); put(i, m, BLOOD if f != 2 else WHITE)
    hd(17, 30, 12, True); hd(63, 30, 12, False); hd(40, 24, 17, False); line(i, [(27,41),(40,45),(53,41)], RED, 3); put(i, ell(40,45,2.4,2.4), GOLD); return i
@boss
def vrag(f):  # final boss of hell
    i = new(); c, s = (190,38,40), (124,18,30); w = (0,3,10,-6)[f]
    p(i, both(poly([(28,42),(12,8+w),(8,22+w),(5,18+w),(6,36+w//2),(4,48),(12,48),(16,58),(28,54)])), (86,16,28), (54,8,20)); feet(i, f, (60,34,34), None, (31,49), 6)
    p(i, poly([(24,42),(56,42),(52,60),(28,60)]), c, s); [line(i, q, s) for q in ([(40,46),(40,56)], [(33,50),(47,50)], [(34,54),(46,54)])]; hx, hy = ((67,50),(67,51),(64,26),(73,44))[f]; line(i, [(hx,64 if f < 2 else hy+14),(hx,hy-14)], BLACK, 4); line(i, [(hx,64 if f < 2 else hy+14),(hx,hy-14)], GOLD_S, 2)
    line(i, [(hx-5,hy-20),(hx-5,hy-14),(hx+4,hy-14),(hx+4,hy-20)], STEEL, 2); line(i, [(hx,hy-14),(hx,hy-21)], STEEL, 2); arm(i, 55, 45, hx, hy, c, s, c); arm(i, 25, 45, 13, (55,56,46,38)[f], c, s, c)
    p(i, both(poly([(29,16),(17,12),(15,1),(23,7),(33,9)])), (228,214,186), (160,140,116), 2); head(i, 26, 18, 16, c, s); eyes(i, f, (32,48), 24, 5, s, (255,214,70)); maw(i, f, 40, 35, 12); p(i, poly([(36,41),(44,41),(40,50)]), DARK, None, 1); return i

A.BOSSES = NEW  # the shared sheet() asserts still apply
if __name__ == "__main__":
    mode, target = sys.argv[1:3]
    if mode == "build":
        for k, fn in NEW.items(): sheet(fn).save(os.path.join(target, "assets", "sprites", "bosses", "boss_%s.png" % k))
    else:
        out = Image.new("RGB", (W*4*2*2+20, (len(NEW)+1)//2*H*2), (70,48,42))
        for n, fn in enumerate(NEW.values()):
            s = sheet(fn).resize((W*8, H*2), Image.NEAREST); out.paste(s, ((n % 2)*(W*8+20), n//2*H*2), s)
        out.save(target)
    print("ok", len(NEW))
