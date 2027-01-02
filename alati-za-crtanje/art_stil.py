"""Rekviziti soba, kiosk, likovi u sobama, bijeli pesek i ikone izbornika u istom stilu.
Sobe su crtane u mreži od 2 px, pa se i rekviziti crtaju u pola veličine i povećaju dvaput.
Pokretanje: python -P alati-za-crtanje/art_stil.py The-Smoring-of-Ivek pregled.png"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
import isaac_style as S
from isaac_style import OUT, ell, poly, rect, put, part, stamp
import art31, art_surviving

INK = OUT[:3]
WOOD, WOOD_S, WOOD_H = (146,92,48), (98,58,32), (186,128,72)
IRON, IRON_S, IRON_H = (116,120,136), (72,74,92), (172,178,194)
GOLD, GOLD_S, GOLD_H = (240,186,56), (176,116,28), (255,232,140)
RED, RED_S, RED_H = (186,42,44), (122,24,34), (226,84,70)
CREAM, CREAM_S = (244,232,204), (196,176,144)
BONE, BONE_S = (226,216,198), (164,150,136)
CLAY, CLAY_S, CLAY_H = (190,104,54), (130,64,36), (226,150,90)
BLUE, GREEN, PURPLE = (74,136,206), (84,156,72), (128,76,160)

SLIKE, IKONE = {}, {}
def nova(w, h): S.W, S.H = w, h; return Image.new("RGBA", (w, h))
def slika(ime, w, h, faktor=2):
    def reg(f):
        def crtaj():
            i = nova(w, h); f(i); return i.resize((w*faktor, h*faktor), Image.NEAREST)
        SLIKE[ime] = crtaj; return f
    return reg
def o(i, m, c, s=None, h=None):
    """oblik s tamnim obrubom, sjenom dolje desno i svjetlom gore lijevo"""
    part(i, [(m, c, s)], 1)
    if h: put(i, {(x, y) for x, y in m if (x-1, y-1) not in m and (x+1, y+2) in m}, h)
def crta(i, pts, c, w=1): ImageDraw.Draw(i).line(pts, fill=c+(255,), width=w)

# ---------- tuđi i stari crteži svedeni na istu mrežu; već sređena slika ostaje ista ----------
def na_mrezi(im): return im.resize((im.width//2, im.height//2), Image.NEAREST).resize(im.size, Image.NEAREST).tobytes() == im.tobytes()
def efekt(im, boja=10):
    """mekani efekt -> mreža od 2 px, najviše `boja` boja, dvije razine prozirnosti i tamni obrub"""
    if na_mrezi(im): return im
    m = im.convert("RGBa").resize((im.width//2, im.height//2), Image.BOX).convert("RGBA")
    a = m.getchannel("A").point(lambda v: 255 if v > 130 else 130 if v > 56 else 0)
    vid = [p[:3] for p, q in zip(m.getdata(), a.getdata()) if q]; uz = Image.new("RGB", (len(vid), 1)); uz.putdata(vid)
    r = m.convert("RGB").quantize(palette=uz.quantize(boja), dither=Image.Dither.NONE).convert("RGB"); r.putalpha(a)
    px, al = r.load(), a.load(); w, h = r.size
    for y in range(h):
        for x in range(w):
            if not al[x, y] and any(0 <= x+d < w and 0 <= y+e < h and (x+d)//64 == x//64 and al[x+d, y+e] == 255 for d, e in ((1,0),(-1,0),(0,1),(0,-1))): px[x, y] = INK+(255,)
    return r.resize(im.size, Image.NEAREST)
def soba(im): return im.resize((360, 270), Image.NEAREST)
STARO = {"christmas/rooms/bg_%s.png" % k: soba for k in ("combat","shop","boss","challenge","treasure","secret")}
STARO.update({"surviving/vfx_%s.png" % k: efekt for k in ("void_scythe","void_singularity","sonic_slash","thunder","thunder_static","fire_cast","fire_impact","arcane_cast","acid","ice","lightning")})
STARO.update({"anim-surviving/vfx2_%s.png" % k: efekt for k in ("fusion_oluja","fusion_inferno","fusion_thunder","pet_evo","dash","boss_phase","frost")})

@slika("master/fx_spark", 22, 18)
def _(i): put(i, poly([(11,0),(13,7),(21,9),(13,11),(11,17),(9,11),(1,9),(9,7)]), GOLD_H); put(i, ell(11,9,2,2), (255,255,244)); put(i, {(3,3),(18,3),(4,15),(18,14)}, GOLD)
@slika("master/fx_burst", 22, 17)
def _(i): o(i, poly([(11,1),(14,4),(19,3),(18,8),(21,11),(16,12),(14,15),(10,13),(5,15),(5,11),(1,8),(6,6),(6,2)]), (222,124,48), (170,74,34)); put(i, ell(11,8,3.5,3), GOLD_H)
@slika("master/fx_blood", 30, 16)
def _(i): o(i, ell(15,8,6.4,5.6)|ell(21,11,2.6,2), RED, RED_S, RED_H); [o(i, ell(x,y,1.2,1.2), RED, None) for x, y in ((3,5),(6,12),(26,4))]

# ---------- rekviziti: ime -> pola veličine u kojoj ih igra crta ----------
R = "design/rooms/"
@slika(R+"v27_lantern", 24, 24)
def _(i): crta(i, [(12,1),(12,4)], IRON_S); o(i, poly([(8,7),(12,4),(16,7)]), IRON, IRON_S); o(i, rect(8,9,16,18), GOLD, GOLD_S); put(i, rect(11,11,13,16), GOLD_H); put(i, rect(12,12,12,15), (255,255,240)); o(i, rect(7,20,17,21), IRON, IRON_S)
@slika(R+"prop_sack", 20, 22)
def _(i): o(i, ell(10,14,8,7), (184,146,92), (132,98,58), (216,182,124)); o(i, poly([(7,6),(6,2),(10,3),(14,2),(13,6)]), (184,146,92), (132,98,58)); put(i, rect(7,7,13,7), RED); crta(i, [(6,13),(9,15),(14,12)], (132,98,58))
@slika(R+"prop_jug", 15, 19)
def _(i): put(i, ell(11.5,8,3.4,4)-ell(11.5,8,1.6,2), INK); o(i, ell(7,12,5,5.6), CLAY, CLAY_S, CLAY_H); o(i, rect(5,2,9,6), CLAY, CLAY_S); put(i, rect(3,12,11,12), CREAM); put(i, rect(4,2,10,2), CLAY_H)
@slika(R+"prop_barrel", 22, 24)
def _(i):
    m = ell(11,12,9,15) & rect(0,2,21,21); o(i, m, WOOD, WOOD_S, WOOD_H)
    for x in (6,11,16): put(i, rect(x,3,x,20), WOOD_S)
    for y in (6,16): put(i, m & rect(0,y,21,y+1), IRON); put(i, m & rect(0,y+2,21,y+2), IRON_S)
@slika(R+"prop_crate", 20, 20)
def _(i):
    o(i, rect(2,2,17,17), WOOD, WOOD_S); put(i, rect(4,4,15,15), WOOD_S); crta(i, [(4,15),(15,4)], WOOD_H, 3); put(i, rect(2,2,17,2)|rect(2,2,2,17), WOOD_H)
    for x in (3,16):
        for y in (3,16): put(i, {(x,y)}, INK)
@slika(R+"prop_bin", 18, 22)
def _(i):
    o(i, poly([(3,7),(14,7),(13,20),(4,20)]), IRON, IRON_S, IRON_H); [put(i, rect(x,9,x,18), IRON_S) for x in (6,9,12)]
    o(i, rect(2,4,15,6), IRON_H, IRON); o(i, rect(7,2,10,2), IRON, None)
@slika(R+"prop_torch", 12, 24)
def _(i): o(i, rect(5,12,6,21), WOOD, WOOD_S); o(i, rect(3,10,8,12), IRON, IRON_S); o(i, poly([(3,9),(2,6),(5,1),(6,3),(9,6),(8,9)]), (232,92,30), RED); put(i, ell(6,7,2,2.4), GOLD); put(i, rect(5,7,6,8), GOLD_H)
def svijeca(i, x, y0, y1): o(i, rect(x-1,y0,x+1,y1), CREAM, CREAM_S); put(i, {(x,y0-1)}, INK); put(i, {(x,y0-2),(x,y0-3)}, GOLD_H); put(i, {(x,y0-4)}, (240,130,40))
@slika(R+"prop_candles", 18, 18)
def _(i): svijeca(i,4,9,14); svijeca(i,9,6,14); svijeca(i,14,10,14); o(i, rect(2,15,16,16), IRON, IRON_S)
@slika(R+"prop_lamp", 10, 20)
def _(i): put(i, rect(4,0,5,7), IRON_S); o(i, poly([(1,11),(4,7),(6,7),(8,11)]), IRON, IRON_S); o(i, ell(5,14,2.4,2.6), GOLD, None); put(i, rect(4,13,5,14), GOLD_H)
@slika(R+"prop_hanging_meat", 14, 28)
def _(i): put(i, rect(6,0,7,5), IRON_H); m = ell(7,15,4.6,8.5); o(i, m, (164,66,46), (110,36,34), (206,112,78)); put(i, rect(4,11,10,11)|rect(4,17,10,17), CREAM); o(i, rect(6,24,7,26), BONE, BONE_S)
@slika(R+"prop_cobweb", 28, 28)
def _(i):
    d = ImageDraw.Draw(i); c = (206,198,204,150)
    for a in (4,26,45,64,86): d.line([(0,0),(27*math.cos(math.radians(a)),27*math.sin(math.radians(a)))], fill=c)
    for r in (8,15,22):
        p = [(r*math.cos(math.radians(a))*k, r*math.sin(math.radians(a))*k) for a, k in ((4,1),(15,.86),(26,1),(36,.86),(45,1),(55,.86),(64,1),(75,.86),(86,1))]; d.line(p, fill=c)
@slika(R+"prop_bottle_shelf", 60, 32)
def _(i):
    o(i, rect(1,1,58,29), WOOD_S, None); put(i, rect(3,3,56,27), (48,26,22))
    for k, y in enumerate((4,17)):
        for n in range(9):
            x = 5+n*6; c = ((52,112,60),(138,34,46),(196,134,44))[(n*2+k)%3]; put(i, rect(x,y+4,x+2,y+9)|rect(x+1,y,x+1,y+3), c); put(i, {(x,y+5)}, tuple(min(255,v+70) for v in c)); put(i, rect(x,y+6,x+2,y+7), CREAM)
        put(i, rect(2,y+10,57,y+11), WOOD); put(i, rect(2,y+12,57,y+12), INK)
@slika(R+"prop_banner", 20, 36)
def _(i): o(i, rect(1,2,18,3), WOOD, WOOD_S); m = poly([(3,5),(16,5),(16,31),(10,26),(3,31)]); o(i, m, RED, RED_S, RED_H); put(i, rect(4,6,4,27)|rect(15,6,15,27), GOLD_S); put(i, poly([(10,10),(13,15),(10,20),(7,15)]), GOLD); put(i, poly([(10,13),(11,15),(10,17),(9,15)]), RED_S)
@slika(R+"prop_rug", 84, 56)
def _(i):
    for x in range(3,82,4): put(i, rect(x,0,x,55), CREAM_S)
    o(i, rect(1,2,82,53), RED_S, None); put(i, rect(4,5,79,50), GOLD_S); put(i, rect(6,7,77,48), RED); put(i, rect(9,10,74,45), RED_S); put(i, rect(10,11,73,44), RED)
    for cx in (20,42,64):
        for cy in (19,37):
            for r, c in ((8,GOLD_S),(6,RED_S),(4,GOLD),(2,BLUE)): put(i, {(x,y) for x in range(84) for y in range(56) if abs(x-cx)+abs(y-cy) <= r}, c)
@slika(R+"crest_gold", 42, 20)
def _(i): m = poly([(2,5),(10,2),(14,5),(21,1),(28,5),(32,2),(40,5),(38,17),(4,17)]); o(i, m, GOLD, GOLD_S, GOLD_H); put(i, ell(21,9,3.4,3.4)|rect(20,10,22,15), INK); [o(i, ell(x,11,1.6,1.6), RED, None) for x in (9,33)]
@slika(R+"flag_bosnia", 42, 31)
def _(i):
    o(i, rect(1,1,40,2), WOOD, WOOD_S); o(i, rect(3,4,38,27), (22,52,148), (14,34,104)); put(i, poly([(12,4),(36,4),(36,27)]), (252,206,52))
    for k in range(6): x, y = 9+k*4, 6+k*4; put(i, {(x,y),(x-1,y),(x+1,y),(x,y-1),(x,y+1)} & rect(3,4,38,27), (250,250,250))
    put(i, rect(3,28,38,28), INK)
@slika(R+"emblem_fleur", 120, 120)
def _(i):
    for r in (56,48): put(i, ell(60,60,r,r)-ell(60,60,r-1.5,r-1.5), GOLD_S)
    l = poly([(60,24),(67,40),(64,62),(56,62),(53,40)]) | rect(48,64,72,68) | poly([(56,68),(64,68),(66,86),(60,92),(54,86)])
    k = (ell(44,52,12,14)-ell(49,58,8,11)) | poly([(50,58),(56,64),(54,66),(46,64)]); m = l | k | {(119-x, y) for x, y in k}; o(i, m, GOLD, GOLD_S, GOLD_H)
def plamen(k):
    def f(i): d = (0,2,-1)[k]; m = poly([(2,16),(1,11),(4,8),(4+d,4),(7+d//2,1+k%2),(9,6),(12,9),(12,16)]); put(i, m, (232,92,30)); put(i, poly([(4,16),(4,12),(7,7+k%2),(10,12),(10,16)]), GOLD); put(i, poly([(6,16),(6,13),(7,11),(8,13),(8,16)]), (255,248,204))
    return f
for k in range(3): slika(R+"flame_%d" % k, 14, 18)(plamen(k))
for k, n in enumerate((9,12,9)): slika(R+"sparkle_%d" % k, n, n)(lambda i, n=n, k=k: (put(i, rect(n//2,1+k%2,n//2,n-2)|rect(1+k%2,n//2,n-2,n//2), (255,238,164)), put(i, rect(n//2-1,n//2-1,n//2+1,n//2+1) if k else {(n//2,n//2)}, (255,255,240))))
@slika(R+"prop_fridge", 27, 38)
def _(i):
    o(i, rect(2,2,24,35), (204,210,222), (144,150,172), (238,242,250)); put(i, rect(4,5,22,32), (26,44,74))
    for y in range(4):
        for x in range(4): c = (RED,GREEN,GOLD,BLUE)[(x+y*3)%4]; X, Y = 5+x*4+(x>1), 7+y*7; put(i, rect(X+1,Y-1,X+1,Y-1)|rect(X,Y,X+2,Y+3), c); put(i, {(X,Y)}, CREAM)
        put(i, rect(4,11+y*7,22,11+y*7), IRON)
@slika(R+"prop_magazine_rack", 24, 33)
def _(i):
    o(i, rect(2,8,21,30), IRON_S, None); o(i, rect(2,2,21,8), RED, RED_S, RED_H); stamp(i, ["###",".#.",".#.",".#."], 11, 3, {"#": CREAM})
    for y in range(2):
        for x in range(3): c = (CREAM,GOLD,BLUE,PURPLE,RED_H,GREEN)[(x+y*3)]; X, Y = 4+x*6, 11+y*10; put(i, rect(X,Y,X+4,Y+6), c); put(i, rect(X+1,Y+1,X+3,Y+1)|rect(X+1,Y+4,X+2,Y+4), INK)
        put(i, rect(3,18+y*10,20,18+y*10), IRON_H)
# kutija ispod ruba, poklopac, brava
@slika(R+"prop_hatch", 32, 32)
def _(i):
    o(i, rect(1,1,30,30), IRON, IRON_S, IRON_H); put(i, rect(4,4,27,27), INK); o(i, rect(6,6,25,25), WOOD_S, None); [put(i, rect(x,6,x+3,25), WOOD) or put(i, rect(x,6,x,25), WOOD_H) for x in (6,11,16,21)]
    put(i, rect(6,9,25,10)|rect(6,21,25,22), IRON); put(i, ell(16,16,3.6,3.6)-ell(16,16,1.8,1.8), GOLD)
@slika(R+"prop_island", 38, 19)
def _(i): o(i, ell(19,11,17,6), (92,106,84), (58,70,58), (128,146,108)); [put(i, rect(x,y,x+4,y), (128,146,108)) for x, y in ((9,10),(19,8),(24,12))]
@slika(R+"prop_table", 34, 30)
def _(i):
    [o(i, rect(x,18,x+2,27), WOOD, WOOD_S) for x in (7,24)]; o(i, ell(17,14,15,9), RED_S, None); o(i, ell(17,12,15,9), RED, RED_S)
    put(i, {(x,y) for x, y in ell(17,12,13,7) if (x//3+y//3) % 2}, CREAM); o(i, ell(12,11,3.4,2.2), CREAM, CREAM_S); put(i, rect(11,10,13,11), CLAY); o(i, rect(21,7,23,12), (214,158,60), GOLD_S); put(i, rect(21,7,23,7), (255,255,255))
@slika(R+"prop_brazier", 22, 20)
def _(i): o(i, poly([(9,8),(12,8),(16,18),(5,18)]), IRON_S, None); m = poly([(2,4),(19,4),(16,10),(5,10)]); o(i, m, IRON, IRON_S, IRON_H); put(i, rect(4,4,17,4), (232,92,30)); put(i, {(6,4),(10,4),(15,4)}, GOLD_H)
SLOVA = {"T":["###",".#.",".#.",".#.",".#."],"I":["#"]*5,"S":["###","#..","###","..#","###"],"O":["###","#.#","#.#","#.#","###"],"K":["#.#","#.#","##.","#.#","#.#"]}
def natpis(i, txt, x, y, c, k=2):
    for ch in txt:
        g = SLOVA[ch]
        for r, row in enumerate(g):
            for q, v in enumerate(row):
                if v == "#": put(i, rect(x+q*k, y+r*k, x+q*k+k-1, y+r*k+k-1), c)
        x += len(g[0])*k+2
@slika(R+"tisak_kiosk", 190, 41)
def _(i):
    o(i, rect(1,1,188,13), RED, RED_S, RED_H); natpis(i, "KIOSK", 44, 3, RED_S); natpis(i, "KIOSK", 43, 2, CREAM)
    for x in (14,168): o(i, rect(x,4,x+9,10), CREAM, CREAM_S); put(i, rect(x+1,5,x+8,5)|rect(x+1,7,x+3,7)|rect(x+1,9,x+3,9), INK); put(i, rect(x+5,7,x+8,9), BLUE)
    put(i, rect(4,15,185,24), (44,24,24))
    for n in range(28):
        x = 7+n*6
        if 105 < x < 148: continue
        c = (GOLD,RED_H,BLUE,GREEN,CREAM,PURPLE,CLAY_H)[n*3%7]; put(i, rect(x,18,x+3,22), c); put(i, rect(x,18,x+3,18), tuple(min(255,v+40) for v in c))
    for n in range(19):
        m = ell(5+n*10,14,5,4) & rect(0,14,189,18); o(i, m, CREAM if n % 2 else RED, CREAM_S if n % 2 else RED_S)
    o(i, rect(4,24,185,39), WOOD, WOOD_S); put(i, rect(4,23,185,25), WOOD_H); put(i, rect(4,26,185,26), WOOD_S)
    for n in range(14):
        x = 9+n*13
        if n in (6,7): continue
        c = (BLUE,RED_H,GOLD,CREAM,GREEN,PURPLE)[n % 6]; o(i, rect(x,29,x+7,37), c, None); put(i, rect(x+1,30,x+6,31), CREAM if c != CREAM else RED); put(i, rect(x+2,33,x+5,36), tuple(v//2 for v in c))
    for x in (20,160): o(i, rect(x,20,x+10,23), CREAM, CREAM_S); put(i, rect(x+1,21,x+9,21), IRON)
# sitni ukrasi katova
@slika(R+"v27_bones", 24, 24)
def _(i):
    o(i, ell(12,7,4.6,4)|rect(10,9,14,12), BONE, BONE_S); put(i, rect(9,6,10,7)|rect(13,6,14,7)|{(12,9)}, INK)
    for y, s in ((16,1),(19,-1)): o(i, {p for t in range(13) for p in ell(6+t,y+s*t*.25,1.3,1.3)}|ell(5,y,2,2)|ell(19,y+s*3,2,2), BONE, BONE_S)
@slika(R+"v27_mushroom", 24, 24)
def _(i): o(i, rect(10,13,13,20), CREAM, CREAM_S); o(i, ell(12,11,8,7)&rect(0,0,23,12), RED, RED_S, RED_H); [put(i, ell(x,y,1.6,1.4), CREAM) for x, y in ((8,9),(13,7),(17,10))]
@slika(R+"v27_bottle", 24, 24)
def _(i): o(i, rect(8,9,15,20)|rect(10,3,13,9), (48,110,62), (28,70,46), (110,170,104)); put(i, rect(8,12,15,16), CREAM); put(i, rect(10,3,13,4), WOOD_H)
@slika(R+"v27_book", 24, 24)
def _(i): o(i, rect(4,6,19,18), RED, RED_S, RED_H); put(i, rect(11,6,12,18), RED_S); put(i, rect(6,9,9,9)|rect(6,12,9,12)|rect(14,9,17,9)|rect(14,12,17,12), GOLD); put(i, rect(4,18,19,18), CREAM)
@slika(R+"v27_candle", 24, 24)
def _(i): svijeca(i,12,9,19); o(i, rect(8,20,16,21), IRON, IRON_S)
@slika(R+"v27_wheat", 24, 24)
def _(i):
    for x in (7,12,17): crta(i, [(12,21),(x,6)], GOLD_S); [put(i, ell(x+(12-x)*k*.1+d,5+k*2.4,1.5,1.3), GOLD if d < 0 else GOLD_H) for k in range(4) for d in (-1,1)]
    put(i, rect(10,16,14,17), RED)
@slika(R+"v27_anchor", 24, 24)
def _(i): m = (ell(12,4,2.6,2.6)-ell(12,4,1,1))|rect(11,6,12,20)|rect(7,8,16,9)|((ell(12,14,8,7)-ell(12,12,6,6))&rect(0,13,23,23)); o(i, m, IRON, IRON_S, IRON_H)
@slika(R+"v27_clock", 24, 24)
def _(i): o(i, ell(12,12,9,9), WOOD, WOOD_S, WOOD_H); put(i, ell(12,12,7,7), CREAM); put(i, rect(11,7,12,12)|rect(12,12,15,13), INK); put(i, {(12,6),(6,12),(17,12),(12,17)}, RED)
@slika(R+"v27_chalice", 24, 24)
def _(i): o(i, poly([(6,4),(17,4),(15,11),(8,11)]), GOLD, GOLD_S, GOLD_H); put(i, rect(7,4,16,5), RED_S); o(i, rect(11,12,12,17), GOLD, GOLD_S); o(i, rect(8,18,15,19), GOLD, GOLD_S)
# kamenje i prepreke
def kamen(c):
    s, h = tuple(int(v*.66) for v in c), tuple(min(255,int(v*1.28)) for v in c)
    def f(i):
        k = S.W/34; P = lambda *p: poly([(x*k, y*S.H/36) for x, y in p])
        m = P((9,3),(22,2),(30,10),(32,24),(27,32),(8,33),(2,25),(3,12)); o(i, m, c, s); put(i, P((9,3),(22,2),(18,11),(6,13)) & m, h); put(i, P((22,15),(31,13),(31,25),(26,31),(21,24)) & m, s)
        crta(i, [(13*k,18*k),(16*k,22*k),(14*k,26*k)], s)
    return f
for n, w, h, c in (("rock_big",34,36,(122,110,112)),("rock_big_caves",34,36,(98,114,132)),("rock_big_cellar",34,36,(136,104,84)),("rock_mid",18,20,(122,110,112))): slika("rooms/"+n, w, h)(kamen(c))
@slika("rooms/pot_urn", 18, 20)
def _(i): o(i, poly([(5,7),(12,7),(15,11),(11,18),(6,18),(2,11)]), CLAY, CLAY_S, CLAY_H); o(i, rect(4,2,13,4), CLAY, CLAY_S); put(i, rect(6,5,11,6), CLAY_S); put(i, rect(3,11,14,11), CREAM)
@slika("rooms/tnt", 20, 19)
def _(i): o(i, rect(3,5,16,16)|rect(2,8,17,13), RED, RED_S, RED_H); put(i, rect(3,7,16,7)|rect(3,15,16,15), IRON_S); put(i, rect(3,9,16,13), CREAM); stamp(i, ["###.#..#.###",".#..##.#..#.",".#..#.##..#."], 4, 10, {"#": INK}); crta(i, [(10,4),(12,2),(14,2)], WOOD_H); put(i, {(15,1),(16,2),(15,3)}, GOLD_H)
@slika("rooms/spikes", 24, 24)
def _(i): o(i, ell(12,18,10,4), (52,44,58), None); [o(i, poly([(x-2,18+d),(x,y),(x+2,18+d)]), (196,202,216), (128,132,152), (240,244,250)) for x, y, d in ((8,8,-1),(16,8,-1),(12,4,0),(5,11,1),(19,11,1),(12,11,2))]
@slika("rooms/block_metal", 20, 20)
def _(i): o(i, rect(1,1,18,18), IRON, IRON_S, IRON_H); put(i, rect(4,4,15,15), IRON_S); put(i, rect(5,5,15,15), (134,140,158)); [put(i, {(x,y)}, INK) for x in (3,16) for y in (3,16)]; crta(i, [(8,11),(12,7)], IRON_H)
def ognjiste(k):
    def f(i): plamen(k*2)(i); j = i.copy(); i.paste((0,0,0,0), (0,0,18,18)); i.alpha_composite(j.crop((0,0,16,18)), (2,0)); o(i, rect(2,14,15,16), WOOD, WOOD_S, WOOD_H)
    return f
slika("rooms/fireplace", 18, 18)(ognjiste(0)); slika("rooms/fireplace2", 18, 18)(ognjiste(1))
# stare slike s tisućama nijansi
@slika("sprites/props/skull", 44, 28)
def _(i):
    for s in (0,1): r = poly([(12,12),(5,10),(2,2),(7,6),(14,7)]); o(i, r if not s else {(43-x,y) for x, y in r}, IRON, IRON_S)
    o(i, ell(21.5,12,11,9.5)|rect(15,18,28,24), BONE, BONE_S, (250,244,230)); put(i, ell(17,13,3.2,3)|ell(27,13,3.2,3), INK); put(i, {(17,13),(18,13),(26,13),(27,13)}, RED_H); put(i, poly([(22,16),(20,19),(23,19)]), INK); [put(i, rect(x,21,x,24), INK) for x in (18,21,24)]
@slika("sprites/mafija/ball", 36, 19)
def _(i): o(i, ell(10,9.5,8,8), (240,240,236), (176,176,186)); put(i, poly([(10,6),(13,8),(12,12),(8,12),(7,8)])|rect(9,2,11,2)|rect(3,8,3,11)|rect(16,8,16,11)|rect(5,15,7,15)|rect(13,15,15,15), INK); [put(i, rect(a,y,b,y), (196,190,190,170)) for a, b, y in ((21,32,4),(21,28,9),(21,34,14))]
@slika("sprites/mafija/star", 20, 23)
def _(i): m = poly([(10,1),(12,7),(18,5),(15,11),(19,15),(13,16),(11,22),(8,16),(1,17),(5,12),(1,6),(7,7)]); o(i, m, GOLD, (232,120,36)); put(i, ell(10,11.5,3.4,3.8), GOLD_H)
@slika("master/fx_splash", 30, 16)
def _(i): m = poly([(4,8),(8,5),(7,1),(13,4),(17,1),(19,5),(26,3),(23,8),(27,12),(19,11),(16,15),(12,11),(5,13)]); put(i, m, (206,104,40)); put(i, ell(15,8,5,3), GOLD); [put(i, rect(x,y,x+1,y+1), (206,104,40)) for x, y in ((1,4),(28,7),(9,14))]

# ---------- likovi u sobama: mirno, udah, pogled, treptaj ----------
def baba():
    i = art31.npc("baba"); stamp(i, ["#####.#####","#...###...#","#...#.#...#","#####.#####"], 17-1, 18, {"#": (206,160,70)})
    put(i, rect(15,11,28,12) | rect(14,13,16,14) | rect(27,13,29,14), (196,192,196)); put(i, {(12,9),(18,6),(25,6),(31,9),(9,15),(34,15)}, CREAM); put(i, {(13,9),(19,6),(26,6),(32,9),(10,15),(35,15)}, GOLD)
    put(i, rect(18,34,25,40), CREAM); put(i, rect(18,40,25,40)|rect(18,34,18,40), CREAM_S); put(i, rect(21,36,22,37), RED); return i
def npc_list(k):
    S.W, S.H = 44, 48; b = baba() if k == "baba" else art31.npc(k); out = Image.new("RGBA", (176, 48)); skin = b.getpixel((22, 25))[:3]
    def glava(d): j = Image.new("RGBA", (44,48)); j.paste(b.crop((0,30,44,48)), (0,30)); j.alpha_composite(b.crop((0,0,44,31)), (0,d)); return j
    tr = b.copy()
    for x in (14,25): put(tr, rect(x,18,x+4,21), skin); put(tr, rect(x,20,x+4,20), S.BLACK)
    pog = b.copy()
    for x in (14,25): put(pog, rect(x,18,x+4,21), S.BLACK); put(pog, rect(x+3,19,x+3,19), S.WHITE)
    for n, j in enumerate((b, glava(1), pog, tr)): out.paste(j, (44*n, 0))
    return b, out
def pesek():
    """Bijeli pesek sa smeđim šeširom: isti kostur kao pas iz Surviving Iveka."""
    Q = art_surviving.QUAD; Q["pesek"] = dict(Q["pas"], c=("f4efe4","c2b6a8","ffffff"), belly="ffffff", muz="ffffff", dark="d8c8b0", tail="bush")
    out = Image.new("RGBA", (56*12, 40)); raw = [art_surviving.quad("pesek", p, k) for p, k in art_surviving.POSE]
    for n, im in enumerate(raw):
        im = im.convert("RGBA"); px = im.load(); hx = 34
        hy = next(y for y in range(40) if px[hx,y][3]); S.W, S.H = 56, 40
        o(im, rect(hx-7,hy,hx+7,hy+1), WOOD, WOOD_S); o(im, rect(hx-4,max(1,hy-5),hx+4,hy-1), WOOD, WOOD_S, WOOD_H); put(im, rect(hx-4,hy-1,hx+4,hy-1), RED); out.paste(im, (56*n, 0))
    return out

# ---------- ikone izbornika 16x16 ----------
def ikona(ime):
    def reg(f): IKONE[ime] = f; return f
    return reg
@ikona("jelka")
def _(i): o(i, rect(7,12,8,14), WOOD, None); o(i, poly([(7.5,1),(12,6),(10,6),(14,11),(1,11),(5,6),(3,6)]), GREEN, (48,104,56)); put(i, {(7,2),(8,2)}, GOLD_H); put(i, {(6,6),(10,9)}, RED_H); put(i, {(4,9),(8,8)}, GOLD)
@ikona("borba")
def _(i):
    for s in (0,1):
        f = lambda m: {(15-x,y) for x, y in m} if s else m
        put(i, S.grow(f({(k,k) for k in range(2,12)}),1), INK); put(i, f({(k,k) for k in range(2,11)}|{(k+1,k) for k in range(2,10)}), (206,212,226)); put(i, f({(9,12),(10,11),(11,10),(12,9)}), GOLD); put(i, f({(12,12),(13,13)}), WOOD_H)
@ikona("trk")
def _(i): o(i, ell(10,3.5,2,2), (226,178,150), None); o(i, poly([(6,6),(10,6),(10,10),(6,10)]), RED_H, RED); [crta(i, p, c, 2) for p, c in (([(6,7),(3,9)],RED_H),([(10,7),(13,9)],RED_H),([(7,11),(4,14)],BLUE),([(9,11),(12,14)],BLUE))]; put(i, rect(0,4,2,4)|rect(0,12,1,12), CREAM)
@ikona("sunce")
def _(i): o(i, ell(8,8,4,4), GOLD, GOLD_S, GOLD_H); put(i, rect(7,0,8,1)|rect(7,14,8,15)|rect(0,7,1,8)|rect(14,7,15,8)|{(2,2),(3,3),(13,2),(12,3),(2,13),(3,12),(13,13),(12,12)}, GOLD_H)
@ikona("likovi")
def _(i): [(o(i, ell(x,y+5.5,3.6,3), c, None), o(i, ell(x,y,2.6,2.6), (226,178,150), (186,128,106))) for x, y, c in ((11,5,PURPLE),(5.5,7,RED_H))]
@ikona("knjiga")
def _(i): o(i, poly([(1,3),(7,4),(7,14),(1,12)]), CREAM, CREAM_S); o(i, poly([(8,4),(14,3),(14,12),(8,14)]), CREAM, CREAM_S); put(i, rect(3,6,5,6)|rect(3,8,5,8)|rect(10,6,12,6)|rect(10,8,12,8), RED_S); put(i, rect(7,4,8,14), RED)
@ikona("zvijezda")
def _(i): m = poly([(7.5,1),(9.6,5.5),(14.4,6),(11,9.4),(12,14),(7.5,11.6),(3,14),(4,9.4),(.8,6),(5.4,5.5)]); o(i, m, GOLD, GOLD_S, GOLD_H)
@ikona("graf")
def _(i): o(i, rect(1,1,14,14), CREAM, None); [put(i, rect(x,y,x+2,12), c) for x, y, c in ((3,8,GREEN),(7,4,RED_H),(11,6,BLUE))]
@ikona("zupcanik")
def _(i): o(i, ell(8,8,5,5)|rect(7,1,8,14)|rect(1,7,14,8)|rect(3,3,4,4)|rect(11,3,12,4)|rect(3,11,4,12)|rect(11,11,12,12), IRON, IRON_S, IRON_H); put(i, ell(8,8,2,2), INK)
@ikona("kist")
def _(i): o(i, ell(7.5,8,6.5,5.6), WOOD_H, WOOD); [put(i, rect(x,y,x+1,y+1), c) for x, y, c in ((4,5,RED),(8,4,GOLD),(11,7,BLUE),(4,9,GREEN))]; put(i, ell(9,11,1.4,1.2), INK)
@ikona("pehar")
def _(i): put(i, (ell(7.5,5,7,3.4)-ell(7.5,5,5.4,2)), GOLD_S); o(i, poly([(4,1),(11,1),(10,8),(5,8)]), GOLD, GOLD_S, GOLD_H); put(i, rect(7,9,8,11), GOLD_S); o(i, rect(4,12,11,13), WOOD, None)
@ikona("svitak")
def _(i): o(i, rect(3,2,12,13), CREAM, CREAM_S); o(i, rect(1,1,13,3), CREAM_S, None); put(i, rect(5,6,10,6)|rect(5,8,10,8)|rect(5,10,8,10), WOOD_S)
@ikona("srce")
def _(i): o(i, ell(5,5.5,3.6,3.6)|ell(10.5,5.5,3.6,3.6)|poly([(2,7),(13,7),(7.5,13.5)]), GOLD, GOLD_S, GOLD_H)
@ikona("knjige")
def _(i): [o(i, rect(a,y,b,y+3), c, None) or put(i, rect(b-1,y+1,b,y+2), CREAM) for a, b, y, c in ((2,13,11,RED),(1,12,7,BLUE),(3,14,3,GREEN))]
@ikona("kalendar")
def _(i): o(i, rect(1,3,14,14), CREAM, None); put(i, rect(1,3,14,6), RED); put(i, rect(4,1,4,4)|rect(11,1,11,4), INK); [put(i, {(x,y)}, WOOD_S) for x in (4,7,10) for y in (9,12)]; put(i, rect(10,11,12,13), RED_H)
@ikona("disketa")
def _(i): o(i, rect(1,1,14,14), BLUE, (44,86,150)); put(i, rect(4,1,11,5), IRON_H); put(i, rect(8,2,9,4), INK); put(i, rect(3,8,12,14), CREAM); put(i, rect(5,10,10,10)|rect(5,12,9,12), IRON)
@ikona("upitnik")
def _(i): o(i, ell(7.5,7.5,6.6,6.6), BLUE, (44,86,150)); stamp(i, [".###.","##.##","...##","..##.",".....","..##."], 5, 4, {"#": CREAM})
@ikona("zvuk")
def _(i): o(i, poly([(1,6),(4,6),(8,2),(8,13),(4,9),(1,9)]), CREAM, CREAM_S); put(i, rect(10,6,10,9)|{(12,4),(13,5),(13,6),(13,7),(13,8),(13,9),(13,10),(12,11)}, GOLD_H)
@ikona("iskre")
def _(i): [put(i, {(x+a,y) for a in range(-r,r+1)}|{(x,y+a) for a in range(-r,r+1)}|ell(x+.5,y+.5,r*.6,r*.6), c) for x, y, r, c in ((6,8,5,GOLD_H),(12,3,2,(255,255,240)),(12,12,2,GOLD))]
@ikona("mobitel")
def _(i): o(i, rect(4,1,11,14), IRON_S, None); put(i, rect(5,3,10,11), BLUE); put(i, rect(5,3,6,5), (150,200,240)); put(i, rect(7,13,8,13), CREAM)
@ikona("racunalo")
def _(i): o(i, rect(1,2,14,10), IRON_S, None); put(i, rect(2,3,13,9), BLUE); put(i, rect(3,4,6,5), (150,200,240)); o(i, rect(6,11,9,12), IRON, None); o(i, rect(3,13,12,13), IRON_H, None)
@ikona("klica")
def _(i): put(i, rect(7,7,8,13), (48,104,56)); o(i, ell(4.5,5,3.6,2.4), GREEN, (48,104,56)); o(i, ell(11,4,3.6,2.4), GREEN, (48,104,56)); o(i, rect(4,13,11,14), WOOD, None)
@ikona("vaga")
def _(i): o(i, rect(7,1,8,13)|rect(4,14,11,14), GOLD, GOLD_S); put(i, rect(2,3,13,3), GOLD_H); [o(i, ell(x,9,2.8,2)&rect(0,9,15,12), GOLD, GOLD_S) or crta(i, [(x-2,8),(x,4),(x+2,8)], CREAM_S) for x in (3,12)]
@ikona("okreni")
def _(i): m = ell(7.5,7.5,6,6)-ell(7.5,7.5,3.6,3.6)-rect(7,0,15,7); o(i, m, BLUE, None); o(i, poly([(7,0),(12,3.5),(7,7)]), BLUE, None)
@ikona("mac")
def _(i): put(i, S.grow({(k,15-k) for k in range(4,14)},1), INK); put(i, {(k,15-k) for k in range(5,14)}|{(k,14-k) for k in range(5,13)}, (206,212,226)); put(i, {(3,9),(4,10),(5,11),(6,12)}, GOLD); put(i, {(2,13),(3,12)}, WOOD_H)
@ikona("cizma")
def _(i): o(i, rect(4,1,9,9)|rect(4,9,13,12), WOOD, WOOD_S, WOOD_H); put(i, rect(4,13,13,13), INK); put(i, rect(4,2,9,3), CREAM)
@ikona("strijela")
def _(i): o(i, {(k,15-k) for k in range(2,12)}|{(k,14-k) for k in range(2,12)}, WOOD_H, None); o(i, poly([(9,1),(14,1),(14,6),(12,4),(11,4),(11,3)]), IRON_H, None); put(i, {(1,11),(2,11),(3,13),(4,13),(1,14)}, RED_H)
@ikona("suza")
def _(i): o(i, ell(7.5,9.5,4.6,4.6)|poly([(7.5,1),(11,7),(4,7)]), (98,182,240), (50,118,190)); put(i, rect(5,9,5,11)|{(6,7)}, (230,248,255))
@ikona("domet")
def _(i): put(i, rect(3,7,12,8), CREAM); [o(i, m, GOLD, None) for m in (poly([(5,3.5),(5,11.5),(.5,7.5)]), poly([(10,3.5),(10,11.5),(14.5,7.5)]))]
@ikona("djetelina")
def _(i): crta(i, [(8,8),(10,14)], (48,104,56), 2); [o(i, ell(x,y,2.6,2.6), GREEN, (48,104,56)) for x, y in ((5,4),(10.5,4),(5,9),(10.5,9))]; put(i, rect(7,6,8,7), (150,206,110))
@ikona("vrag")
def _(i): o(i, poly([(3,6),(1,1),(6,4)])|poly([(12,6),(14,1),(9,4)]), CREAM, CREAM_S); o(i, ell(7.5,8.5,5.6,5.4), RED, RED_S, RED_H); put(i, rect(4,7,5,8)|rect(10,7,11,8), GOLD_H); put(i, rect(5,11,10,11), INK)
@ikona("kriz")
def _(i): o(i, rect(6,1,8,14)|rect(3,4,11,6), GOLD, GOLD_S, GOLD_H)

# ---------- listovi pokreta za neprijatelje koji imaju samo dvije sličice ----------
POKRET = "zohar mutljag krokodil stiropor lutak skare prasina papucica usisavac marsovac meteor satelit golub svijecnjak kip vrazic kost plamenko inkasator susjed teta".split()
# (sličica, kut, visina, pomak gore) za redove: mirovanje, hod, napad, udarac, pad
POZE = [[(0,0,1,0),(0,0,.96,0),(1,0,1,0),(1,0,.96,0)], [(0,3,1,0),(1,0,1,2),(0,-3,1,0),(1,0,1,2)], [(0,9,.9,0),(1,-13,1,0),(1,-6,1,0),(0,0,1,0)],
        [(1,10,.84,0),(1,-7,.94,0),(0,3,1,0),(0,0,1,0)], [(1,8,.85,0),(1,0,.6,0),(1,0,.36,0),(1,0,.18,0)]]
def pokreti(im):
    l = Image.new("RGBA", (176, 240))
    for r, red in enumerate(POZE):
        for s, (k, kut, v, gore) in enumerate(red):
            c = Image.new("RGBA", (44, 48)); d = im.crop((k*44, 0, k*44+44, 48)).resize((44, round(48*v)), Image.NEAREST); c.paste(d, (0, 48-d.height-gore))
            l.paste(c.rotate(kut, Image.NEAREST, center=(22, 44)), (s*44, r*48))
    return l

def sve():
    out = {k+".png": f() for k, f in SLIKE.items()}
    for k, f in IKONE.items(): i = nova(16,16); f(i); out["ui/"+k+".png"] = i
    for k in ("baba","ina","baker","tisak"):
        b, l = npc_list(k); out["anim-campaign/npc_"+k+".png"] = l
        if k == "baba": out["sprites/v31/npc_baba.png"] = b
    out["anim-campaign/pesek.png"] = pesek(); return out

if __name__ == "__main__":
    igra, pregled = sys.argv[1:3]; slike = sve()
    for k, f in STARO.items(): slike[k] = f(Image.open(os.path.join(igra, "assets", k)).convert("RGBA"))
    for k in POKRET: slike["anim-campaign/e_"+k+".png"] = pokreti(Image.open(os.path.join(igra, "assets/sprites/v31/e_"+k+".png")).convert("RGBA"))
    if "--pregled" not in sys.argv:
        for k, i in slike.items(): p = os.path.join(igra, "assets", k); os.makedirs(os.path.dirname(p), exist_ok=True); i.save(p, optimize=True)
    K, C = 12, 130; sh = Image.new("RGB", (K*C, C*(len(slike)//K+6)), (74,60,58)); x = y = 0
    for k, i in slike.items():
        f = 3 if i.width > 300 else max(1, min(6, 116//max(i.size))); f = 1 if i.width > 390 else f if i.width < 300 else 2; w = -(-(i.width*f+8)//C)
        if x+w > K: x, y = 0, y+1
        j = i.resize((i.width*f, i.height*f), Image.NEAREST); sh.paste(j, (x*C+4, y*C+4), j); x += w
        if i.height*f > C: x = K
    sh.save(pregled)
