"""v37 art: playing cards, pills, trinkets, machines and mini-bosses.
  python art37.py build <game folder>
  python art37.py contact <out.png>"""
import os, sys
from PIL import Image, ImageDraw
from art34 import *
import art34 as A

SUIT = {"heart": lambda x, y, k: heart_mask(x, y, .62*k), "diamond": lambda x, y, k: Pl((x,y-5*k),(x+3.6*k,y),(x,y+5*k),(x-3.6*k,y)),
        "spade": lambda x, y, k: Pl((x,y-5*k),(x+4*k,y+1*k),(x-4*k,y+1*k))|E(x-2*k,y+1.4*k,2.3*k,2.1*k)|E(x+2*k,y+1.4*k,2.3*k,2.1*k)|Pl((x,y+1*k),(x+2*k,y+5*k),(x-2*k,y+5*k)),
        "club": lambda x, y, k: E(x,y-2.4*k,2.3*k,2.3*k)|E(x-2.4*k,y+.8*k,2.3*k,2.3*k)|E(x+2.4*k,y+.8*k,2.3*k,2.3*k)|Pl((x,y),(x+2*k,y+5*k),(x-2*k,y+5*k))}
def face(i, back=CREAM): p(i, R(4,1,19,22), back, CREAM_S); return i
def poker(suit, two):
    def f(i):
        face(i); c = RED if suit in ("heart","diamond") else BLACK
        if two: put(i, SUIT[suit](12,7.5,.8), c); put(i, SUIT[suit](12,16.5,.8), c)
        else: put(i, SUIT[suit](12,12.5,1.35), c)
        put(i, R(6,3,7,4)|R(16,19,17,20), c)
    return f
def leaf(i, x, y): p(i, Pl((x,y-6),(x+5,y-1),(x+3,y+4),(x,y+3),(x-3,y+4),(x-5,y-1)), LEAF, LEAF_S, 1); L(i, [(x,y-3),(x,y+6)], LEAF_S)
def acorn(i, x, y): p(i, E(x,y+2,3.6,4.6), (196,132,60), (140,88,36), 1); p(i, E(x,y-2.5,4.6,2.6), (110,140,60), None, 1); L(i, [(x,y-5),(x+1,y-7)], WOOD_S)
def bell(i, x, y): p(i, E(x,y,5,5), (240,176,50), (190,118,30), 1); put(i, R(x-5,y,x+4,y), RED); put(i, E(x,y+2.5,1.2,1.4), BLACK)
def redh(i, x, y): put(i, SUIT["heart"](x,y,1.2), RED)
def corner(i, n, c=BLACK): put(i, set().union(*[R(6+2*k,3,6+2*k,5) for k in range(n)]), c)
def bDecko(i): face(i); p(i, E(12,9,3.4,3.4), SKIN, SKIN_S, 1); p(i, Pl((8,6),(12,3),(16,6),(16,8),(8,8)), RED, RED_S, 1); p(i, Pl((8,13),(16,13),(18,20),(6,20)), (60,110,170), (38,74,120), 1); put(i, SUIT["heart"](12,17,.7), RED); put(i, R(10,9,10,10)|R(14,9,14,10), BLACK)
def bDevet(i): face(i); leaf(i, 12, 12); [put(i, E(x,y,1.2,1.2), LEAF_S) for x in (6.5,17.5) for y in (5,9,15,19)]
def bBela(i):
    face(i)
    for x, c in ((8.5,(200,60,90)),(15.5,(70,110,180))): p(i, E(x,10,2.6,2.8), SKIN, SKIN_S, 1); p(i, Pl((x-3,8),(x-3,4),(x-1,6),(x,3),(x+1,6),(x+3,4),(x+3,8)), GOLD, GOLD_S, 1); p(i, R(int(x-2),14,int(x+2),19), c, None, 1)
def bTerca(i): face(i); [p(i, Pl((x,8),(x+5,6),(x+7,16),(x+2,18)), WHITE, CREAM_S, 1) for x in (5,8,11)]; redh(i, 14, 11); corner(i, 3, RED)
def bKvarta(i): face(i); [p(i, Pl((x,8),(x+5,6),(x+7,16),(x+2,18)), WHITE, CREAM_S, 1) for x in (4,6,9,11)]; bell(i, 14, 12); corner(i, 4, (190,118,30))
def bBelot(i): face(i, (250,226,140)); redh(i,8.5,8); bell(i,16,8) ; acorn(i,8,16); leaf(i,16,16)
def bStih(i): face(i); acorn(i, 12, 12); p(i, Pl((5,20),(9,15),(12,17),(15,15),(18,20)), SKIN, SKIN_S, 1)
def bAs(i): face(i); acorn(i, 8.5, 9); acorn(i, 15.5, 16)
def royal(i):
    [p(i, Pl((x,6+d),(x+7,4+d),(x+9,18+d),(x+2,20+d)), WHITE, CREAM_S, 1) for x, d in ((1,2),(4,1),(7,0),(10,1),(13,2))]; put(i, SUIT["spade"](17,13,1), BLACK); p(i, Pl((7,5),(7,0),(10,3),(12,0),(14,3),(17,0),(17,5)), GOLD, GOLD_S, 1)
def joker(i): face(i); p(i, Pl((6,9),(4,3),(10,6),(12,2),(14,6),(20,3),(18,9)), (150,60,170), (100,34,120), 1); [put(i, E(x,y,1.4,1.4), GOLD) for x, y in ((4,3),(12,2),(20,3))]; p(i, E(12,13,5,4.6), WHITE, CREAM_S, 1); put(i, E(10,12,1,1.2)|E(14,12,1,1.2), BLACK); put(i, R(9,15,15,15)|R(8,14,8,14)|R(16,14,16,14), RED); put(i, E(12,13.6,1,1), RED)
def kal(i): p(i, R(3,2,20,22), WHITE, CREAM_S); put(i, R(3,2,20,7), RED); put(i, R(6,1,7,4)|R(16,1,17,4), STEEL); [put(i, R(x,y,x+1,y+1), (150,140,150)) for x in (5,9,13,17) for y in (10,14,18)]; put(i, E(14,15,3,3)-E(14,15,1.9,1.9), RED)
CARDS = {**{"pk2"+s[0]: poker(s, True) for s in SUIT}, **{"pkA"+s[0]: poker(s, False) for s in SUIT}, "royal": royal, "joker": joker, "kal": kal,
         "bDecko": bDecko, "bDevet": bDevet, "bBela": bBela, "bTerca": bTerca, "bKvarta": bKvarta, "bBelot": bBelot, "bStih": bStih, "bAs": bAs}

PCOL = [((220,60,60),WHITE),((80,150,230),WHITE),((240,190,60),(200,80,40)),((110,190,90),WHITE),((180,90,200),(250,200,90)),((250,150,180),WHITE),((60,60,76),(230,230,236)),((90,200,190),(240,130,60)),((150,100,60),(240,220,180)),((120,120,230),(250,150,200))]
def pill(n):
    def f(i): a, b = PCOL[n]; cap = Pl((3,16),(16,3),(21,8),(8,21))|E(5.5,18.5,3.6,3.6)|E(18.5,5.5,3.6,3.6); p(i, cap, a); put(i, {(x,y) for x, y in cap if x-y > 0}, b); L(i, [(6,15),(9,12)], WHITE); L(i, [(14,7),(17,4)], WHITE)
    return f

def cep(i): m = E(12,12,9,9); p(i, m, STEEL, STEEL_S); [put(i, E(12+9*math.cos(a*.524),12+9*math.sin(a*.524),1.3,1.3), STEEL_S) for a in range(12)]; put(i, E(12,12,6,6), RED); put(i, Pl((12,7),(16,15),(8,15)), GOLD)
def karta(i): p(i, Pl((2,8),(20,4),(22,15),(4,19)), (250,214,120), (200,156,66)); L(i, [(6,10),(17,8)], RED, 2); L(i, [(6,14),(14,12)], BLACK); put(i, E(19,11,1.4,1.4), BLACK)
def zvaka(i): p(i, Pl((3,10),(17,4),(21,9),(7,17)), PINK, PINK_S); L(i, [(6,11),(17,6)], WHITE); p(i, E(17,17,4,4), (250,170,200), PINK_S, 1)
def krunica(i): [p(i, E(12+8*math.cos(a*.57),9+7*math.sin(a*.57),1.5,1.5), (120,70,50), None, 1) for a in range(11)]; p(i, R(11,15,12,23)|R(9,18,14,19), GOLD, GOLD_S, 1)
def magnetic(i): p(i, R(3,4,20,18), (70,160,220), (40,110,170)); put(i, Pl((3,18),(9,10),(13,14),(16,11),(20,18)), (240,210,140)); put(i, E(16,8,2,2), GOLD); p(i, R(8,18,15,21), DARK, None, 1)
def zub(i): p(i, Pl((5,4),(9,3),(12,5),(15,3),(19,4),(19,12),(17,21),(14,21),(12,14),(10,21),(7,21),(5,12)), GOLD, GOLD_S); put(i, R(8,6,9,9), (255,250,200))
def konac(i): p(i, E(12,12,9,7)-E(12,12,5.6,4), RED, RED_S); p(i, E(12,19,2.4,2.4), RED, None, 1); L(i, [(11,20),(8,23)], RED, 2); L(i, [(13,20),(16,23)], RED, 2)
def razgled(i): p(i, R(2,5,21,18), CREAM, CREAM_S); put(i, R(4,7,12,16), (110,190,230)); put(i, Pl((4,16),(8,10),(12,16)), (90,130,90)); p(i, R(16,7,19,10), RED, None, 1); L(i, [(14,13),(19,13)], BLACK); L(i, [(14,15),(18,15)], BLACK)
def svjecica(i): p(i, R(9,9,14,20), CREAM, CREAM_S); p(i, E(12,21,6,2), GOLD, GOLD_S, 1); p(i, Pl((12,1),(15,6),(12,9),(9,6)), (255,190,60), (240,110,30), 1)
def spil(i): [p(i, R(4+d,6-d,15+d,20-d), c, CREAM_S, 1) for d, c in ((4,WHITE),(2,WHITE),(0,(190,50,60)))]; [put(i, R(x,y,x,y), WHITE) for x in range(6,15,2) for y in range(8,19,2)]
def cavao(i): p(i, Pl((3,7),(7,3),(10,6),(21,20),(20,21),(6,10)), STEEL, STEEL_S); p(i, Pl((2,7),(7,2),(9,5),(5,9)), (150,120,110), (100,76,70), 1)
def djetelina(i): [p(i, E(x,y,4,4), LEAF, LEAF_S, 1) for x, y in ((8,7),(16,7),(8,14),(16,14))]; L(i, [(12,11),(14,22)], LEAF_S, 2); L(i, [(9,8),(15,13)], (170,210,120)); L(i, [(15,8),(9,13)], (170,210,120))
TRK = {f.__name__: f for f in (cep, karta, zvaka, krunica, magnetic, zub, konac, razgled, spil, cavao, djetelina)}

def m_slot(i):
    p(i, R(8,8,34,43), (196,44,52), (138,24,40), 4); p(i, E(21.5,8,13,6), GOLD, GOLD_S, 2); put(i, R(11,16,31,25), BLACK)
    for x, c in ((12,RED),(19,(120,190,70)),(26,GOLD)): put(i, R(x,17,x+4,24), WHITE); put(i, E(x+2.5,21,2,2.4), c)
    put(i, R(12,30,30,31), GOLD); p(i, R(14,35,28,40), DARK, None, 1); L(i, [(35,26),(38,14)], BLACK, 4); L(i, [(35,26),(38,14)], STEEL, 2); p(i, E(38.5,13,2.6,2.6), RED, RED_S, 1)
def m_klad(i):
    p(i, R(7,4,36,43), (40,120,70), (24,80,48), 4); put(i, R(10,8,33,26), (12,22,18))
    for y, c in ((10,GOLD),(14,WHITE),(18,WHITE),(22,(250,110,80))): put(i, R(12,y,22,y+1), c); put(i, R(26,y,31,y+1), (120,230,130))
    p(i, R(12,30,24,36), WHITE, CREAM_S, 1); L(i, [(14,32),(22,32)], BLACK); L(i, [(14,34),(20,34)], BLACK); p(i, E(30,34,3,3), GOLD, GOLD_S, 1)
def m_krv(i):
    p(i, R(8,5,35,43), WHITE, (196,200,210), 4); p(i, R(12,9,31,19), RED, RED_S, 1); put(i, R(20,10,23,18)|R(17,13,26,15), WHITE)
    p(i, E(22,30,5,6), (200,30,40), (130,14,28), 2); put(i, E(20,28,1.4,2), (250,150,150)); L(i, [(27,32),(36,36),(38,28)], BLACK, 3); L(i, [(27,32),(36,36),(38,28)], RED, 1)
MACH = {"m_slot": m_slot, "m_klad": m_klad, "m_krv": m_krv}

def inkasator(i, f):
    p(i, sym(R(14,38,18,43-f)), DARK, None, 2); p(i, poly0((10,27),(34,27),(36,41),(8,41)), (74,82,110), (48,54,78), 4); put(i, poly0((19,27),(25,27),(22,36)), WHITE); put(i, poly0((21,28),(23,28),(24,37),(20,37)), RED)
    p(i, E(22,16,13,12), SKIN, SKIN_S, 4); p(i, E(22,6,12,4)|R(11,5,33,8), DARK, DARK_S, 2); eyes(i, (16,28), 17, 3.4); [L(i, [(x,12),(x2,14)], BLACK, 2) for x, x2 in ((12,19),(32,25))]; put(i, R(17,23,27,24), BLACK); put(i, R(15,21,29,22), (110,70,50))
    p(i, R(33,28+f,42,36+f), (140,84,44), (96,56,30), 2); put(i, R(36,30+f,39,31+f), GOLD); p(i, poly0((1,25-f*2),(9,23-f*2),(11,35-f*2),(3,37-f*2)), WHITE, CREAM_S, 2); L(i, [(4,28-f*2),(8,27-f*2)], RED)
def susjed(i, f):
    s = f*2; p(i, sym(R(14,38,18,43-f)), (70,90,140), None, 2); p(i, poly0((10,26),(34,26),(36,41),(8,41)), WHITE, (200,200,204), 4); put(i, E(22,36,7,3), SKIN_S); [put(i, E(x,y,1.2,1.2), (190,150,90)) for x, y in ((14,31),(29,33),(20,30))]
    p(i, E(22,15,12,11.4), (236,180,150), (190,126,104), 4); p(i, sym(E(9,16,3,3.4)), (230,130,60), None, 1); eyes(i, (16,28), 15, 3.8, RED); L(i, [(12,9),(19,12)], BLACK, 2); L(i, [(32,9),(25,12)], BLACK, 2); put(i, R(16,21,28,23), BLACK); put(i, R(18,21,19,22)|R(24,21,25,22), WHITE); L(i, [(17,4),(19,6)], (90,60,40)); L(i, [(25,3),(24,6)], (90,60,40))
    p(i, R(28,28+s,38,33+s)|R(29,33+s,32,39+s), (240,150,40), (180,96,24), 2); L(i, [(38,30+s),(43,30+s)], BLACK, 3); L(i, [(38,30+s),(43,30+s)], STEEL, 1)
def teta(i, f):
    p(i, R(4,34,39,43), WOOD, WOOD_S, 4); p(i, poly0((12,24),(32,24),(35,35),(9,35)), (150,70,130), (106,44,94), 3)
    p(i, E(22,16,12,11), SKIN, SKIN_S, 4); p(i, (E(22,8,14,8)|sym(E(9,14,4,6)))-E(22,18,11,9), (176,60,50), (124,36,36), 2); [put(i, E(x,17,4,3.6), BLACK) or put(i, E(x,17,3,2.6), (210,236,250)) or put(i, R(x,17,x+1,18), BLACK) for x in (16,28)]; put(i, R(20,16,24,16), BLACK); put(i, R(18,23,26,23), RED)
    y = 24-f*7; p(i, R(34,y,41,y+3)|R(36,y-6,39,y), (90,50,40), (60,30,26), 2); L(i, [(31,30),(37,y+5)], BLACK, 4); L(i, [(31,30),(37,y+5)], SKIN, 2); p(i, R(8,31,19,35), WHITE, CREAM_S, 1); L(i, [(10,33),(16,33)], BLACK)
MINI = {"inkasator": inkasator, "susjed": susjed, "teta": teta}

def small(fn): canvas(24, 24); i = blank(); fn(i); return i
def big(fn, *a): canvas(44, 48); i = blank(); fn(i, *a); return i
def all_small(): return {**{"c_"+k: f for k, f in CARDS.items()}, **{"p_%d" % n: pill(n) for n in range(10)}, **{"t_"+k: f for k, f in TRK.items()}}
def build(game):
    out = os.path.join(game, "assets", "sprites", "v37"); os.makedirs(out, exist_ok=True)
    for k, f in all_small().items(): small(f).resize((48,48), Image.NEAREST).save(os.path.join(out, k+".png"))
    for k, f in MACH.items(): big(f).resize((88,96), Image.NEAREST).save(os.path.join(out, k+".png"))
    for k, fn in MINI.items():
        s = Image.new("RGBA", (88,48)); [s.paste(big(fn, f), (f*44,0)) for f in (0,1)]; s.save(os.path.join(game, "assets", "sprites", "v31", "e_"+k+".png"))
def contact(path):
    ims = [(k, small(f).resize((96,96), Image.NEAREST)) for k, f in all_small().items()] + [(k, big(f).resize((88,96), Image.NEAREST)) for k, f in MACH.items()] + [(k+str(f), big(fn, f).resize((88,96), Image.NEAREST)) for k, fn in MINI.items() for f in (0,1)]
    sh = Image.new("RGB", (13*100, (len(ims)//13+1)*112), (70,48,42)); d = ImageDraw.Draw(sh)
    for n, (k, im) in enumerate(ims): x, y = n%13*100, n//13*112; sh.paste(im, (x,y), im); d.text((x+2,y+98), k, fill=(255,240,200))
    sh.save(path)
if __name__ == "__main__": (build if sys.argv[1] == "build" else contact)(sys.argv[2])
