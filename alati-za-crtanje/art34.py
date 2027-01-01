"""v34 art: item costumes, item icons, hearts and pickups, path enemies, path rooms, chunky food icons.
  python art34.py build <game folder>
  python art34.py contact <out.png>"""
import json, math, os, random, sys
import isaac_style as S
import art31
from PIL import Image, ImageDraw
from isaac_style import BLACK, WHITE, put, part, grow

def canvas(w, h): S.W, S.H = w, h
def blank(): return Image.new("RGBA", (S.W, S.H))
def p(i, m, col, shade=None, r2=2): part(i, [(m, col, shade)], r2)

# colours used everywhere
RED, RED_S = (196,40,44), (138,24,34)
GOLD, GOLD_S = (240,190,56), (178,124,32)
STEEL, STEEL_S = (196,200,212), (134,138,154)
WOOD, WOOD_S = (150,98,52), (104,64,34)
LEAF, LEAF_S = (112,160,66), (72,112,44)
CREAM, CREAM_S = (244,238,218), (204,192,160)
DARK, DARK_S = (48,42,54), (30,26,36)
CRUST, CRUST_S = (222,160,66), (168,104,40)
MEAT, MEAT_S = (138,76,40), (94,48,28)
PINK, PINK_S = (240,140,176), (196,92,136)
SKIN, SKIN_S = (226,176,150), (184,124,106)

# =====================================================================
# COSTUMES. Drawn in front view on a 64x64 cell; (0,0) of the 44x48 player cell sits at (10,16).
# =====================================================================
OX, OY = 10, 16
def ell(cx, cy, rx, ry): return S.ell(cx+OX, cy+OY, rx, ry)
def poly(pts): return S.poly([(x+OX, y+OY) for x, y in pts])
def rect(x0, y0, x1, y1): return S.rect(int(x0+OX), int(y0+OY), int(x1+OX), int(y1+OY))
def line(i, pts, col, w=1): ImageDraw.Draw(i).line([(x+OX, y+OY) for x, y in pts], fill=col+(255,), width=w)
def both(m): return m | {(2*OX+43-x, y) for x, y in m}

COST = {}  # id -> (slot, draw)
def cost(slot):
    def deco(fn): COST[fn.__name__.strip("_")] = (slot, fn); return fn
    return deco

# ---- hats: brim at y=9, they stack upwards ----
@cost("hat")
def sarma(i): p(i, poly([(9,10),(12,3),(22,0),(32,3),(35,10),(22,7)]), LEAF, LEAF_S); line(i, [(22,1),(22,6)], (184,208,120)); line(i, [(14,5),(18,7)], (184,208,120)); line(i, [(30,5),(26,7)], (184,208,120))
@cost("hat")
def baklava(i):
    p(i, poly([(11,7),(22,1),(33,7),(22,11)]), (226,164,60), (170,108,34)); line(i, [(16,6),(26,8)], (250,214,120)); line(i, [(18,4),(28,6)], (250,214,120)); put(i, rect(21,4,23,5), LEAF)
@cost("hat")
def krompirusa(i):
    p(i, ell(22,4,10,5.5), (206,164,96), (156,114,60)); put(i, rect(17,3,18,3)|rect(25,5,26,5)|rect(22,1,22,1), (120,84,44))
@cost("hat")
def sirnica(i):
    p(i, ell(22,6,12,4.8), CRUST, CRUST_S)
    for t in range(150):
        a, r = t/11, t/150; i.putpixel((int(22+OX+math.cos(a)*r*11), int(6+OY+math.sin(a)*r*4)), (255,236,150,255))
@cost("hat")
def tufahija(i): p(i, ell(22,3,7,6), (224,84,80), (164,44,56)); p(i, ell(22,-3,4.5,2.4), WHITE, None, 1); line(i, [(22,-4),(24,-8)], (90,58,34), 2)
@cost("hat")
def pljeskavica(i): p(i, ell(22,3,11,4.5), (230,170,90), (180,116,52)); p(i, S.rect(10+OX,5+OY,34+OX,7+OY), MEAT, MEAT_S, 1); put(i, rect(18,1,18,1)|rect(24,0,24,0)|rect(28,2,28,2), WHITE)
@cost("hat")
def inaCap(i): p(i, poly([(11,9),(12,2),(22,-1),(32,2),(33,9)]), (34,66,130), (22,42,92)); p(i, poly([(20,9),(38,9),(37,12),(22,11)]), (220,50,46), None, 1); put(i, rect(18,3,26,6), GOLD); put(i, rect(20,4,24,5), RED)
@cost("hat")
def burekKingCrown(i): p(i, poly([(12,9),(10,-1),(16,3),(22,-4),(28,3),(34,-1),(32,9)]), (250,214,110), (206,150,52)); put(i, rect(14,6,30,7), RED); put(i, ell(22,2,1.6,1.6), CRUST_S)
@cost("hat")
def taxi(i): p(i, rect(13,1,31,8), (248,198,36), (198,150,20)); [put(i, rect(x,6,x+2,8), BLACK) for x in (13,19,25)]; line(i, [(18,3),(26,3)], BLACK, 2)
@cost("hat")
def svijeca(i): p(i, rect(19,-3,24,8), CREAM, CREAM_S); put(i, rect(19,1,24,2), RED); p(i, poly([(21,-10),(24,-6),(22,-3),(19,-6)]), (252,170,44), None, 1); put(i, rect(21,-6,22,-5), (255,240,160))
@cost("hat")
def pecenje(i):
    p(i, poly([(12,9),(11,3),(33,3),(32,9)]), (168,88,36), (118,56,24))
    for x in (13,18,23,28): p(i, rect(x+1,-4,x+2,3)|ell(x+2,-4,2,1.6), CREAM, None, 1)
@cost("hat")
def kafanaCrown(i): p(i, poly([(12,9),(11,0),(17,4),(22,-3),(27,4),(33,0),(32,9)]), GOLD, GOLD_S); put(i, ell(16,6,1.4,1.4), (80,200,230)); put(i, ell(22,6,1.6,1.6), RED); put(i, ell(28,6,1.4,1.4), (110,210,90))
@cost("hat")
def glavaKuce(i): p(i, S.rect(6+OX,7+OY,38+OX,9+OY), DARK, DARK_S); p(i, poly([(12,7),(13,-3),(20,-5),(31,-3),(32,7)]), DARK, DARK_S); put(i, rect(13,4,31,6), RED); line(i, [(30,3),(35,-6)], (230,230,220), 2)
@cost("hat")
def vrganj(i): p(i, poly([(7,8),(9,1),(16,-5),(28,-5),(35,1),(37,8)]), (168,92,48), (120,60,32)); put(i, rect(9,8,35,9), CREAM); put(i, ell(16,0,2.4,1.6)|ell(27,-1,3,1.8)|ell(22,4,1.8,1.2), (212,146,88))
# ---- floating above everything ----
@cost("halo")
def jesusHalo(i): m = ell(22,-3,12,3.6)-ell(22,-3,8.5,1.6); put(i, grow(m,1), (255,248,190,110)); put(i, m, (255,228,110))
@cost("halo")
def krofnaGlaze(i): m = ell(22,-3,11,4.6)-ell(22,-3,4,1.4); p(i, m, PINK, PINK_S); [put(i, rect(x,y,x+1,y), c) for x, y, c in ((14,-4,WHITE),(18,-6,(120,210,230)),(27,-6,GOLD),(30,-3,WHITE),(20,0,GOLD))]
# ---- hair ----
@cost("hair")
def energy(i):
    p(i, poly([(9,12),(4,1),(15,7)])|poly([(29,7),(40,1),(35,12)]), (54,180,170), (34,120,116)); put(i, both(rect(6,4,7,6)), (190,255,240))
@cost("hair")
def bijeliUmak(i): p(i, ell(22,8,13,3.4)|rect(10,9,12,15)|rect(17,9,18,12)|rect(26,9,27,13)|rect(32,9,33,17), (250,248,240), (206,204,198))
@cost("hair")
def nudli(i):
    for x in (8,10,34,36): line(i, [(x,16),(x-1,20),(x+1,24),(x,28)], (206,150,44), 2); line(i, [(x,16),(x-1,20),(x+1,24),(x,28)], (250,218,100))
@cost("cat")
def macka(i): m = poly([(9,9),(8,-1),(17,5)]); p(i, both(m), DARK, DARK_S); put(i, both(poly([(11,6),(10,2),(14,5)])), PINK)
@cost("horn")
def ajvarJar(i): m = poly([(8,12),(2,10),(0,3),(5,7),(10,8)]); p(i, both(m), (222,48,34), (150,24,26)); put(i, both(rect(8,8,10,11)), LEAF_S)
@cost("horn2")
def crniSomun(i): m = poly([(8,17),(1,17),(-3,11),(3,13),(8,13)]); p(i, both(m), DARK, DARK_S); put(i, both(rect(1,15,3,15)), (110,100,124))
@cost("leaf")
def zeljanica(i): m = poly([(7,21),(0,18),(-3,22),(2,24)]); p(i, both(m), (70,170,60), (40,112,40)); line(i, [(-1,21),(5,22)], (170,230,130)); line(i, [(44,21),(38,22)], (170,230,130))
# ---- ears ----
@cost("ear")
def detektor(i): p(i, both(ell(6.5,21,3.6,4.8)), (232,168,40), (170,116,24)); line(i, [(7,16),(10,7),(22,4),(33,7),(36,16)], BLACK, 3); line(i, [(7,16),(10,7),(22,4),(33,7),(36,16)], STEEL)
@cost("earR")
def listic(i): p(i, poly([(35,11),(40,9),(42,19),(37,20)]), CREAM, CREAM_S, 1); put(i, rect(37,12,39,12), (40,140,80)); put(i, rect(38,15,40,15)|rect(38,17,40,17), (120,116,110))
@cost("earR")
def matijaCard(i): p(i, poly([(35,11),(41,10),(42,20),(36,21)]), WHITE, (200,196,190), 1); put(i, ell(38.5,15.5,1.8,2.2), RED)
@cost("earL")
def gazdaRing(i): m = ell(6,28,3.4,3.6)-ell(6,28,1.6,1.8); p(i, m, GOLD, GOLD_S, 1); put(i, ell(6,32,1.2,1.2), (80,220,230))
@cost("earL")
def trava(i):
    for q in ([(6,16),(-2,10),(3,12)], [(6,16),(2,6),(6,10)], [(6,16),(-3,17),(2,15)]): p(i, poly(q), (96,190,70), (60,124,46), 1)
# ---- face ----
@cost("brow")
def matijaEye(i): p(i, ell(22,13,4.6,2.8), WHITE, None, 1); put(i, ell(22,13,1.8,2.2), (70,150,220)); put(i, ell(22,13,.8,1), BLACK)
@cost("browL")
def pecat(i): m = ell(14,14,3.4,2.6); put(i, m-ell(14,14,2.2,1.4), RED); put(i, rect(13,14,15,14), RED)
@cost("browR")
def poopFriend(i): put(i, ell(30,14,3.4,1.8), (110,74,40)); put(i, rect(29,15,30,18), (110,74,40)); put(i, rect(29,13,30,13), (170,124,76))
@cost("glasses")
def duplo(i): m = both(S.rect(10+OX,18+OY,19+OX,26+OY)-S.rect(12+OX,20+OY,17+OX,24+OY)); put(i, m|rect(20,20,23,21), (230,230,236)); put(i, both(rect(10,18,19,18)|rect(10,26,19,26)|rect(10,18,10,26)), BLACK)
@cost("face")
def mreza(i):
    for x, y in ((9,14),(12,11)): p(i, both(ell(x,y,1.9,1.9)), RED, None, 1); put(i, both(rect(x-1,y-1,x-1,y-1)), WHITE)
@cost("face")
def ajvar(i): put(i, both(ell(12,26.5,3.6,2.2)), (222,64,44)); [put(i, both(rect(10+k,16+k//3,10+k,17+k//3)), BLACK) for k in range(8)]
@cost("eyeR")
def laser(i): p(i, ell(29,22,4.4,3.8), DARK, None, 1); put(i, ell(29,22,2.6,2.4), (255,40,40)); put(i, rect(28,21,29,21), WHITE); put(i, rect(33,21,37,22), STEEL)
@cost("eyeL")
def kolut(i): m = ell(15,22,5.6,5.2)-ell(15,22,3.6,3.4); put(i, grow(m,1), (90,8,14)); put(i, m, (255,60,54)); line(i, [(9,22),(5,26)], (255,60,54))
@cost("eyeC")
def oko(i): p(i, ell(22,20.5,7,6), WHITE, (206,200,196), 2); put(i, ell(22,21,3.6,3.8), (130,60,150)); put(i, ell(22,21,2,2.4), BLACK); put(i, rect(20,19,21,20), WHITE)
@cost("tears")
def sumpor(i): put(i, both(rect(14,25,16,31)|rect(15,32,15,33)), (120,8,18)); put(i, both(rect(15,25,15,30)), (220,30,34))
@cost("tears2")
def luk(i): put(i, both(rect(9,24,11,28)|ell(10.5,29.5,2,2)), (96,180,240)); put(i, both(rect(10,25,10,27)), WHITE)
@cost("tears2")
def rakija2(i): put(i, both(ell(11.5,26.5,3.4,1.4)), (142,84,180)); put(i, both(ell(11.5,28.5,2.4,1)), (104,56,140))
@cost("cheek")
def burek3(i): [put(i, both(ell(x,y,r,r)), c) for x, y, r, c in ((10,24,2.2,(110,160,70)),(13,27,1.5,(84,130,58)),(9,28,1.2,(150,190,90)))]
@cost("nose")
def rakija(i): p(i, ell(22,25.5,3,2.6), (232,60,60), (176,34,48), 1); put(i, rect(20,24,21,24), (255,190,190))
@cost("mouth")
def kajmak(i): p(i, ell(17.5,28,4.6,1.9)|ell(26.5,28,4.6,1.9), (250,244,220), (206,194,158), 1)
@cost("mouth")
def somBrk(i): [line(i, q, (96,140,120), 2) for q in ([(18,28),(10,30),(3,27)], [(18,29),(10,33),(4,34)], [(26,28),(34,30),(41,27)], [(26,29),(34,33),(40,34)])]
@cost("mouthR")
def cigare(i): p(i, poly([(25,29),(33,31),(33,33),(25,31)]), WHITE, None, 1); put(i, rect(32,31,33,33), (255,120,40)); put(i, ell(35,27,1.6,1.4)|ell(37,23,1.9,1.7), (190,190,200))
@cost("mouthL")
def jogurt(i): put(i, ell(19,30,4,1.5)|rect(16,30,17,35)|rect(19,30,20,33), (250,248,240)); put(i, rect(16,35,17,35), (206,204,198))
@cost("mouthL")
def soja(i): line(i, [(20,29),(12,33),(11,37)], BLACK, 3); line(i, [(20,29),(12,33),(11,37)], (120,210,150), 1); line(i, [(18,30),(15,31)], WHITE)
# ---- neck ----
@cost("neck")
def matijaChain(i): [p(i, ell(x,y,1.7,1.5), GOLD, GOLD_S, 1) for x, y in ((14,31),(17,33),(20,34),(24,34),(27,33),(30,31))]
@cost("neck")
def mostAmulet(i): line(i, [(14,30),(22,34),(30,30)], (90,70,50)); p(i, poly([(19,34),(22,32),(25,34),(24,37),(20,37)]), (110,214,190), (60,140,130), 1)
@cost("neck")
def jesusCross(i): line(i, [(15,30),(22,33),(29,30)], GOLD_S); p(i, rect(21,32,22,39)|rect(19,34,24,35), GOLD, GOLD_S, 1)
@cost("neck")
def burek(i): line(i, [(14,30),(22,33),(30,30)], (110,74,40)); p(i, ell(22,35,3.8,3.4), CRUST, CRUST_S, 1); put(i, ell(22,35,1.6,1.4), (246,206,110))
@cost("neck")
def budilica(i): line(i, [(14,30),(22,32),(30,30)], STEEL); p(i, ell(22,36,4.4,4.2), RED, RED_S, 1); put(i, ell(22,36,2.8,2.6), WHITE); line(i, [(22,36),(22,34)], BLACK); line(i, [(22,36),(24,36)], BLACK)
@cost("neck")
def parfem(i): line(i, [(15,30),(22,33),(29,30)], (190,110,200)); p(i, ell(22,36,3,2.8), (200,120,214), (140,72,154), 1); put(i, rect(21,32,22,33), GOLD)
@cost("neck")
def kravata(i): p(i, poly([(20,30),(24,30),(23,32),(25,38),(22,41),(19,38),(21,32)]), DARK, DARK_S, 1); line(i, [(20,35),(24,33)], RED); line(i, [(20,38),(24,36)], RED)
# ---- body ----
@cost("body")
def plenkovicSuit(i): p(i, both(poly([(15,31),(20,31),(20,40),(14,40)])), (44,78,144), (28,50,100), 1); put(i, both(rect(16,33,16,33)|rect(18,36,18,36)), GOLD)
@cost("shoulder")
def milanovicCoat(i): p(i, both(poly([(10,31),(16,30),(15,38),(10,37)])), (136,32,50), (92,18,34), 1); put(i, both(rect(12,33,12,33)|rect(12,35,12,35)), GOLD)
@cost("shoulder")
def sarmaking(i): p(i, both(poly([(8,34),(10,30),(17,30),(16,33)])), LEAF, LEAF_S, 1); put(i, both(rect(11,32,14,32)), (190,212,120))
@cost("shoulder")
def jesusMantle(i): p(i, both(poly([(11,30),(18,30),(15,34),(9,36)])), (132,96,176), (90,62,128), 1); put(i, both(rect(11,35,14,35)), GOLD)
@cost("badge")
def licitar(i): p(i, ell(20,33.5,2.8,2.6)|ell(24,33.5,2.8,2.6)|poly([(17,34),(27,34),(22,40)]), (222,36,44), (150,20,32), 1); put(i, rect(20,34,20,34)|rect(24,34,24,34)|rect(22,36,22,36)|rect(21,32,21,32), WHITE)
@cost("badge")
def magnet(i): m = ell(22,35,3.8,3.8)-ell(22,36,1.6,2)-rect(20,37,23,40); p(i, m, RED, RED_S, 1); put(i, rect(18,37,19,38)|rect(24,37,25,38), WHITE)
@cost("badge")
def pobednikMedal(i): put(i, poly([(20,31),(24,31),(22,35)]), (50,90,190)); p(i, ell(22,37,3,2.8), GOLD, GOLD_S, 1); put(i, rect(22,36,22,38), GOLD_S)
@cost("badge")
def kartica(i): p(i, S.rect(18+OX,33+OY,26+OX,38+OY), (56,100,196), (34,64,136), 1); put(i, rect(18,34,26,34), BLACK); put(i, rect(19,36,21,37), GOLD)
@cost("badge")
def travarica(i): p(i, rect(20,33,24,39)|rect(21,31,23,33), (80,150,94), (44,92,60), 1); put(i, rect(21,35,23,37), CREAM)
@cost("badge")
def pita(i): p(i, poly([(17,32),(27,32),(26,38),(22,40),(18,38)]), WHITE, (210,206,196), 1); put(i, rect(20,34,24,36), CRUST); put(i, rect(21,35,22,35), CREAM)
# ---- waist ----
@cost("waist")
def grah(i): put(i, rect(14,38,29,38), (90,58,34)); [p(i, ell(x,39,1.7,1.4), (190,100,56), (134,62,38), 1) for x in (15,19,24,28)]
@cost("waist")
def petarda(i): put(i, rect(14,39,29,39), DARK); [(p(i, rect(x,36,x+1,41), (224,50,44), (150,26,32), 1), put(i, rect(x,34,x,35), GOLD)) for x in (15,19,23,27)]
@cost("waist")
def tromiSat(i): line(i, [(15,37),(19,40),(24,39)], GOLD); p(i, ell(26,39,3.4,3.2), GOLD, GOLD_S, 1); put(i, ell(26,39,2,1.9), WHITE); put(i, rect(26,38,26,39), BLACK)
@cost("waist")
def vegeta(i): p(i, S.rect(15+OX,36+OY,20+OX,41+OY), (44,92,186), (26,58,122), 1); put(i, rect(16,38,19,39), GOLD)
@cost("waist")
def jesusBible(i): p(i, S.rect(23+OX,36+OY,29+OX,41+OY), (130,80,38), (86,50,24), 1); put(i, rect(26,37,26,40)|rect(25,38,27,38), GOLD)
@cost("waist")
def carski(i): put(i, rect(17,38,26,38), (170,30,44)); [put(i, rect(x,37,x,39), BLACK) for x in (18,20,22,24,26)]; p(i, ell(22,41,2.6,2), MEAT, MEAT_S, 1)
@cost("foot")
def papuca(i): p(i, both(ell(16.5,43,3.4,2)), PINK, PINK_S, 1); put(i, both(rect(15,42,17,42)), (120,80,180))
@cost("foot")
def matijaFootball(i): p(i, ell(33,42,3.6,3.6), WHITE, (190,188,190), 1); put(i, ell(33,42,1.4,1.4)|rect(30,40,30,41)|rect(35,44,35,44)|rect(35,39,35,40), BLACK)
# ---- back: drawn behind the body, in front when he walks away ----
@cost("back")
def deka(i): p(i, poly([(12,30),(32,30),(38,43),(6,43)]), (186,60,60), (130,38,44)); [line(i, [(x,31),(x2,42)], GOLD) for x, x2 in ((15,11),(22,22),(29,33))]; line(i, [(9,37),(35,37)], (90,130,190))
@cost("back")
def wolt(i): p(i, S.rect(5+OX,26+OY,39+OX,40+OY), (0,170,226), (0,116,166)); put(i, rect(5,29,39,30), (0,116,166)); put(i, both(rect(6,33,9,33)|rect(6,33,6,37)|rect(6,37,9,37)|rect(9,36,9,37)), WHITE)
@cost("backT")
def gigacevap(i): p(i, poly([(0,40),(-3,36),(38,-2),(43,2),(4,42)]), MEAT, MEAT_S); [line(i, [(x,40-x),(x+3,43-x)], (70,36,22)) for x in (3,33,37)]
@cost("backT")
def kosa(i): line(i, [(4,44),(38,-2)], BLACK, 4); line(i, [(4,44),(38,-2)], WOOD, 2); p(i, poly([(39,-4),(24,-10),(10,-5),(4,3),(14,-2),(26,-4),(37,0)]), STEEL, STEEL_S)
@cost("backT")
def kisobran(i): line(i, [(40,44),(40,8)], BLACK, 4); line(i, [(40,44),(40,8)], WOOD, 2); p(i, poly([(35,22),(38,-1),(40,-6),(43,-1),(46,22)]), (64,120,196), (40,78,140)); line(i, [(40,-3),(40,21)], (120,170,230))
@cost("backT")
def kupus(i):
    for x, y, r in ((4,14,6),(40,14,6),(3,25,5.5),(41,25,5.5),(9,33,5),(35,33,5)): p(i, ell(x,y,r,r), (140,192,86), (92,140,56)); put(i, ell(x,y,1,r*.6), (206,232,150))
@cost("backT")
def stolnjak(i): p(i, poly([(3,40),(4,14),(12,2),(32,2),(40,14),(41,40),(35,36),(9,36)]), WHITE, (204,206,222)); [put(i, both(rect(x,y,x+1,y+1)), (220,60,60)) for x, y in ((5,24),(5,31),(7,16))]
# ---- held in the hands ----
@cost("hand")
def cevapi(i): line(i, [(22,38),(22,30)], BLACK, 3); line(i, [(22,38),(22,30)], STEEL); p(i, ell(22,29,4.4,2), MEAT, MEAT_S, 1); put(i, rect(20,28,21,28), (190,116,64))
@cost("hand")
def gemist(i): p(i, poly([(19,28),(26,28),(25,37),(20,37)]), (222,226,110), (170,180,70), 1); put(i, rect(19,28,26,29), (230,244,244)); put(i, rect(22,31,22,31)|rect(24,33,24,33), WHITE)
@cost("hand")
def pivo(i): p(i, rect(19,29,25,37)|rect(26,31,27,35), (236,170,44), (184,118,24), 1); put(i, rect(18,27,26,29), WHITE)
@cost("hand")
def hotdog(i): p(i, ell(22,34,5.4,3), (226,170,90), (176,120,52), 1); put(i, ell(22,32.6,5.6,1.5), (190,60,40)); put(i, rect(19,32,20,32)|rect(23,32,24,32), (255,220,60))
@cost("hand")
def krastavci(i): p(i, ell(22,33,2.6,5), (110,152,48), (78,112,34), 1); put(i, rect(21,30,21,30)|rect(23,33,23,33)|rect(21,35,21,35), (196,224,120))
@cost("hand")
def pasuljLadle(i): line(i, [(22,38),(22,29)], BLACK, 3); line(i, [(22,38),(22,29)], WOOD); p(i, ell(22,27,4,3), STEEL, STEEL_S, 1); put(i, ell(22,26.5,2.4,1.4), (190,90,40))
@cost("hand")
def noz(i): p(i, poly([(20,34),(20,24),(23,20),(25,34)]), (226,230,240), STEEL_S, 1); p(i, S.rect(20+OX,35+OY,24+OX,39+OY), (110,50,34), None, 1); put(i, rect(21,33,24,33), RED)
@cost("orbit")
def muha(i): p(i, ell(22,20,2.8,2.4), DARK, None, 1); put(i, both(ell(18.5,17,2.2,1.4)), (200,224,240)); put(i, both(rect(20,19,20,19)), RED)
@cost("orbit")
def necak(i): p(i, ell(22,20,4.4,4.2), (150,60,70), (100,34,48), 1); put(i, both(rect(18,14,19,16)), BLACK); put(i, both(rect(19,19,20,21)), BLACK); put(i, rect(21,23,22,23), WHITE)

# ---- v35 items ----
YARN, YARN_S = (206,72,110), (148,42,78)
@cost("hat")
def cvarci(i):
    [p(i, ell(x,y,2.6,2.2), CRUST, CRUST_S, 1) for x, y in ((17,0),(22,-2),(27,0),(20,-4),(25,-4))]
    p(i, poly([(13,9),(11,1),(33,1),(31,9)]), CREAM, CREAM_S); [line(i, [(x,3),(x+1,7)], RED) for x in (15,20,25,29)]
@cost("hat")
def turska(i):
    line(i, [(31,3),(41,-1)], BLACK, 4); line(i, [(31,3),(41,-1)], WOOD, 2)
    p(i, poly([(13,9),(17,2),(15,-2),(30,-2),(28,2),(32,9)]), (206,122,60), (142,76,36)); put(i, rect(16,-2,29,-1), (74,42,26)); put(i, rect(17,6,28,6), (246,186,120))
@cost("hat")
def potkova(i): m = ell(22,1,8,8)-ell(22,2,4,5)-rect(19,5,25,10); p(i, m, STEEL, STEEL_S); put(i, both(rect(15,1,15,2)|rect(16,5,16,6)|rect(18,-4,18,-4)), BLACK)
@cost("ear")
def nazar(i): put(i, both(rect(6,25,6,26)), GOLD); p(i, both(ell(6.5,29.5,2.8,2.8)), (40,84,200), (24,50,140), 1); put(i, both(ell(6.5,29.5,1.6,1.6)), WHITE); put(i, both(rect(6,29,7,30)), (20,24,60))
@cost("mouth")
def pekmez(i): put(i, ell(22,29.5,6,2)|ell(16,28.5,2.2,1.6)|ell(28,28,2,1.4)|rect(25,30,26,33), (96,30,84)); put(i, rect(18,29,20,29)|rect(16,28,16,28), (170,80,150))
@cost("neck")
def kobasica(i): [p(i, ell(x,y,3,1.9), (176,56,40), (120,32,28), 1) for x, y in ((13,31),(17.5,34),(26.5,34),(31,31),(22,35.5))]; put(i, rect(12,30,13,30)|rect(16,33,17,33)|rect(21,35,22,35)|rect(26,33,27,33), (236,130,96))
@cost("neck")
def cesnjak(i): line(i, [(14,30),(22,33),(30,30)], (160,150,110)); [p(i, ell(x,y,2.4,2.2)|rect(x,y-3,x,y-2), (246,240,230), (200,180,196), 1) for x, y in ((16,33),(22,35),(28,33))]
@cost("badge")
def medica(i): p(i, S.rect(18+OX,33+OY,25+OX,40+OY), (244,176,40), (190,116,20), 1); put(i, rect(18,31,25,32), CREAM); put(i, rect(20,35,23,37), DARK); put(i, rect(21,35,21,37), GOLD)
@cost("waist")
def pelinkovac(i): p(i, rect(24,35,28,41)|rect(25,33,27,35), (48,84,48), (26,50,32), 1); put(i, rect(24,37,28,39), (214,196,120)); put(i, rect(25,33,27,33), RED)
@cost("waist")
def zimnica(i): p(i, S.rect(14+OX,34+OY,20+OX,41+OY), (184,214,170), (128,166,120), 1); put(i, rect(14,34,20,35), RED); put(i, ell(16,38,1.2,1.4), (220,60,40)); put(i, ell(19,39,1.2,1.4), (110,152,48))
@cost("foot")
def carape(i): p(i, both(rect(14,38,18,43)), CREAM, CREAM_S, 1); put(i, both(rect(14,39,18,39)), RED); put(i, both(rect(14,41,18,41)), (60,120,180))
@cost("back")
def mangal(i):
    p(i, S.rect(-2+OX,27+OY,45+OX,38+OY), DARK, DARK_S); put(i, rect(-1,29,44,30), (236,90,36))
    for x in (0,5,36,41): p(i, poly([(x-1,28),(x+1,20),(x+4,28)]), (252,150,40), None, 1); put(i, rect(x+1,25,x+1,27), (255,236,140))
@cost("backT")
def glog(i): p(i, poly([(-6,-6),(2,-3),(38,36),(34,41),(-3,2)]), WOOD, WOOD_S); line(i, [(2,3),(30,33)], (196,144,86)); p(i, poly([(-6,-6),(2,-3),(-3,2)]), CREAM, CREAM_S, 1)
@cost("back")
def vila(i):
    up, lo = poly([(14,28),(2,6),(-8,4),(-9,16),(2,28)]), poly([(14,30),(-2,29),(-7,38),(4,42)])
    p(i, both(lo), (150,214,206), (104,170,176)); p(i, both(up), (196,240,232), (140,200,210)); [line(i, q, WHITE) for q in ([(10,25),(-4,9)], [(33,25),(47,9)], [(8,32),(-3,36)], [(35,32),(46,36)])]
@cost("hand")
def raznjici(i): line(i, [(22,40),(22,20)], BLACK, 3); line(i, [(22,40),(22,20)], STEEL); [p(i, S.rect(19+OX,y+OY,24+OX,y+3+OY), c, s, 1) for y, c, s in ((22,MEAT,MEAT_S),(26,RED,RED_S),(30,MEAT,MEAT_S),(34,LEAF,LEAF_S))]
@cost("hand")
def kokta(i): p(i, rect(19,30,25,39)|rect(21,25,23,30), (70,34,28), (42,20,20), 1); put(i, rect(19,33,25,36), RED); put(i, rect(21,34,23,35), WHITE); put(i, rect(21,25,23,25), GOLD)
@cost("hand")
def kuhaca(i): line(i, [(22,40),(22,26)], BLACK, 4); line(i, [(22,40),(22,26)], WOOD, 2); p(i, ell(22,23,3.8,4.8), (190,134,76), (138,90,48), 1); put(i, ell(22,23,1.8,2.8), (150,98,52))
@cost("hand")
def perun(i): line(i, [(22,41),(22,22)], BLACK, 4); line(i, [(22,41),(22,22)], WOOD, 2); p(i, poly([(22,21),(29,18),(33,24),(29,30),(22,27)])|rect(19,22,22,26), STEEL, STEEL_S, 1); line(i, [(27,20),(25,24),(28,24),(26,28)], (255,230,90))
@cost("orbit")
def klupko(i): p(i, ell(22,20,5,4.8), YARN, YARN_S, 1); [line(i, q, (246,150,176)) for q in ([(18,18),(25,23)], [(19,22),(25,17)], [(21,16),(23,24)])]

# ---- transformations: drawn once per direction (0 down, 1 right, 2 up) ----
VIEW = {}
def tf(slot):
    def deco(fn): COST[fn.__name__] = (slot, fn); VIEW[fn.__name__] = fn; return fn
    return deco
@tf("tfb")
def tf_rostilj(i, v=0):
    for c, k in (((214,58,24),1), ((250,140,36),.78), ((255,226,120),.5)):
        m = set()
        for x, h in ((0,20),(6,34),(13,42),(22,48),(31,42),(38,34),(44,20)): m |= poly([(x-5*k,41),(x+(2 if x<22 else -2),41-h*k),(x+5*k,41)])
        m |= ell(22,34,24*k,8*k)
        p(i, m, c, None, 2) if k == 1 else put(i, m, c)
@tf("tfb")
def tf_zduhac(i, v=0):
    m = set()
    for x, y, r in ((-2,22,8),(6,14,9),(16,8,9),(28,8,9),(38,14,9),(46,22,8),(2,32,8),(42,32,8)): m |= ell(x, y+2, r, r*.85)
    p(i, m, (92,100,140), (56,60,96), 3)
    for q in ([(-6,20),(-2,26),(-5,27),(0,36)], [(50,20),(46,26),(49,27),(44,36)], [(10,3),(14,-3)], [(34,3),(30,-3)]): line(i, q, BLACK, 3); line(i, q, (255,232,96), 1)
@tf("tfh")
def tf_baka(i, v=0):
    m = ell(21.5,17,18.5,16.5) - (set() if v == 2 else ell(21.5+(8 if v == 1 else 0),21.5,13,10.5))
    p(i, m, (200,44,58), (142,24,44)); dots = [(8,8),(14,3),(22,1),(30,3),(36,8),(5,16),(38,16),(6,25),(37,25)] + ([(14,12),(22,9),(30,12),(18,19),(27,19),(22,27)] if v == 2 else [(8,17),(11,25)] if v == 1 else [])
    put(i, set().union(*(rect(x,y,x+1,y+1) for x, y in dots)) & m, WHITE)
    if v != 2: x = 26 if v else 21; p(i, poly([(x-6,31),(x,33),(x+7,31),(x+5,37),(x,34),(x-4,37)]), (200,44,58), (142,24,44), 1)
@tf("tfh")
def tf_birtija(i, v=0):
    s = 1 if v == 1 else 0
    p(i, poly([(5,11),(7,3),(18,-1),(32,0),(38,6),(39,11)]), (110,104,92), (72,68,62)); [line(i, [(x,2),(x+1,10)], (140,132,116)) for x in (12,19,26,33)]
    if v == 2: return
    p(i, poly([(3,10),(22,9),(41,10),(38,13),(22,12),(6,13)]) if not s else poly([(18,9),(45,10),(42,13),(20,12)]), (72,68,62), None, 1)
    c = 32 if s else 21.5
    m = poly([(c,26),(c+8,27),(c+13,22),(c+14,27),(c+8,32),(c,30)]); m |= poly([(c,26),(c-8,27),(c-13,22),(c-14,27),(c-8,32),(c,30)]) if not s else set()
    p(i, m, (226,222,210), (170,164,156), 1); p(i, ell(c,25,3,2.4), (226,74,64), (170,40,48), 1)

FACE_SLOTS = {"brow","browL","browR","glasses","face","eyeL","eyeR","eyeC","tears","tears2","cheek","nose","mouth","mouthL","mouthR"}
BACK_SLOTS = {"back","backT","tfb"}
FRONT_BODY = {"neck","body","badge","waist"}

def costume_views(key):
    """down, right, up for one item; left is the mirrored right"""
    slot, fn = COST[key]
    if key in VIEW:
        ims = [blank() for _ in range(3)]; [fn(im, v) for v, im in enumerate(ims)]; return ims
    im = blank(); fn(im)
    w, h = im.size
    side, up = im.copy(), im.copy()
    if slot in FACE_SLOTS or slot in FRONT_BODY:
        up = blank()
        right = im.crop((OX+22, 0, w, h))
        if not right.getbbox() or slot in ("browL","eyeL","mouthL"):
            right = im.transpose(Image.FLIP_LEFT_RIGHT).crop((w-(OX+22), 0, w, h))
        side = blank()
        side.paste(right, (OX+(27 if slot in FACE_SLOTS else 21), 0))
        limit = OX+37 if slot in FACE_SLOTS else OX+31
        if slot not in ("mouthR", "mouth"): side.paste((0,0,0,0), (limit, 0, w, h))
        if slot in FRONT_BODY:  # things on a belt or a chain still show from behind
            back = im.crop((0, 0, w, h)); up = Image.composite(back, blank(), back.getchannel("A").point(lambda a: a//2))
    elif slot in BACK_SLOTS:
        side = blank(); side.paste(im.resize((w*3//4, h), Image.NEAREST), (0, 0))
    elif slot in ("ear","leaf","horn","horn2","earL","earR","hair","tears2","shoulder"):
        side = blank(); half = im.crop((0, 0, OX+22, h)) if slot != "earR" else im.transpose(Image.FLIP_LEFT_RIGHT).crop((w-2*OX-44+0, 0, OX+22, h))
        side.paste(half, (12 if slot in ("ear","earL","earR","leaf","shoulder","horn2") else 5, 0))
    return im, side, up

def costume_sheet():
    canvas(64, 64)
    out, meta = Image.new("RGBA", (64*3, 64*len(COST))), {}
    for r, key in enumerate(COST):
        for c, im in enumerate(costume_views(key)): out.paste(im, (c*64, r*64))
        x0, y0, x1, y1 = out.crop((0, r*64, 64, r*64+64)).getbbox()
        assert y0 > 0 and x0 >= 0, key
        meta[key] = [r, COST[key][0], max(4, min(8, OY+7-y0))]
    return out, meta

# =====================================================================
# ICONS 24x24
# =====================================================================
ICON = {}
def icon(fn): ICON[fn.__name__.strip("_")] = fn; return fn
def E(cx, cy, rx, ry): return S.ell(cx, cy, rx, ry)
def Pl(*pts): return S.poly(list(pts))
def R(x0, y0, x1, y1): return S.rect(x0, y0, x1, y1)
def L(i, pts, col, w=1): ImageDraw.Draw(i).line(pts, fill=col+(255,), width=w)
def bottle(i, col, shade, label): p(i, R(7,9,16,21)|R(10,3,13,9), col, shade); p(i, R(10,1,13,3), WOOD, None, 1); put(i, R(8,12,15,17), label)
def spiral(i, cx, cy, rx, ry, col, turns=2.4):
    for t in range(220):
        a, r = t/220*turns*6.283, t/220; i.putpixel((int(cx+math.cos(a)*r*rx), int(cy+math.sin(a)*r*ry)), col+(255,))
def heart_mask(cx, cy, s): return E(cx-3.4*s,cy-2*s,3.9*s,3.7*s)|E(cx+3.4*s,cy-2*s,3.9*s,3.7*s)|S.poly([(round(cx-7*s),round(cy-.6*s)),(round(cx+7*s),round(cy-.6*s)),(round(cx),round(cy+7*s))])

@icon
def rakija(i): bottle(i, (206,190,120), (156,138,76), CREAM); put(i, E(11.5,14.5,2.4,2), (150,70,170))
@icon
def rakija2(i): bottle(i, (120,60,150), (80,34,108), CREAM); put(i, E(11.5,14.5,2.6,2.4), (90,50,140)); put(i, R(12,11,13,12), LEAF)
@icon
def krompirusa(i): p(i, E(12,13,10,7), CRUST, CRUST_S); spiral(i, 12, 13, 9, 6, (150,86,34)); put(i, R(8,8,10,9)|R(15,15,17,16), (250,232,170))
@icon
def sirnica(i): p(i, E(12,13,10,8), (236,184,84), (184,124,46)); spiral(i, 12, 13, 9, 7, WHITE); put(i, R(11,12,13,14), WHITE)
@icon
def zeljanica(i): p(i, E(12,13,10,8), CRUST, CRUST_S); spiral(i, 12, 13, 9, 7, LEAF_S); p(i, Pl((12,12),(7,5),(13,3),(16,8)), LEAF, LEAF_S, 1)
@icon
def tufahija(i): p(i, E(12,14,8,7.4), (226,92,82), (166,48,58)); p(i, E(12,7,6,3), WHITE, (210,206,200), 1); L(i, [(12,6),(14,1)], WOOD_S, 2); put(i, R(7,11,8,14), (255,176,160))
@icon
def luk(i): p(i, E(12,14,8.6,7.6)|Pl((9,8),(12,1),(15,8)), (214,190,232), (158,124,184)); [L(i, q, (158,124,184)) for q in ([(12,7),(12,20)], [(8,9),(7,17)], [(16,9),(17,17)])]
@icon
def gigacevap(i): p(i, Pl((1,16),(16,3),(22,8),(7,22)), MEAT, MEAT_S); [L(i, [(x,19-x),(x+5,24-x)], (64,32,20)) for x in (5,9,13)]
@icon
def sarmaking(i): p(i, E(12,14,9.6,7), LEAF, LEAF_S); L(i, [(4,14),(19,11)], (190,212,120)); L(i, [(9,10),(12,18)], (190,212,120)); p(i, Pl((7,8),(6,1),(10,4),(12,0),(14,4),(18,1),(17,8)), GOLD, GOLD_S, 1)
@icon
def krofnaGlaze(i): p(i, E(12,13,10,8)-E(12,13,3,2.2), PINK, PINK_S); [put(i, R(x,y,x+1,y), c) for x, y, c in ((6,9,WHITE),(11,7,GOLD),(16,9,(120,210,230)),(6,15,GOLD),(16,17,WHITE))]
@icon
def ajvarJar(i): p(i, R(5,7,18,21), (214,54,36), (148,28,28)); p(i, R(5,3,18,6), WHITE, None, 1); [put(i, R(x,3,x+2,4), RED) for x in (5,11,17)]; put(i, E(9,13,1.6,1.8)|E(15,13,1.6,1.8), BLACK); L(i, [(8,17),(15,17)], BLACK, 2)
@icon
def inaCap(i): p(i, Pl((3,14),(4,7),(11,3),(18,7),(19,14)), (34,66,130), (22,42,92)); p(i, Pl((10,14),(23,14),(22,18),(12,17)), RED, RED_S, 1); put(i, R(8,8,14,11), GOLD)
@icon
def burekKingCrown(i): p(i, Pl((3,19),(2,5),(7,11),(12,2),(17,11),(22,5),(21,19)), (250,214,110), (206,150,52)); put(i, R(5,16,19,17), RED)
@icon
def energy(i): p(i, R(6,3,17,21), (40,60,90), (24,38,62)); put(i, R(7,3,16,4), STEEL); put(i, Pl((13,6),(8,13),(11,13),(9,19),(16,11),(12,11)), (90,240,230))
@icon
def poopFriend(i): p(i, E(12,18,9,4)|E(12,13,6.6,3.6)|E(12,8,3.6,3)|R(12,4,13,6), (120,84,52), (82,54,34)); put(i, R(8,12,9,14)|R(14,12,15,14), WHITE); put(i, R(9,13,9,14)|R(14,13,14,14), BLACK)
@icon
def plenkovicSuit(i): p(i, Pl((4,4),(9,2),(15,2),(20,4),(21,21),(3,21)), (44,78,144), (28,50,100)); put(i, Pl((9,2),(15,2),(12,13)), WHITE); put(i, R(11,4,12,11), RED); [put(i, R(x,y,x,y), GOLD) for x, y in ((6,9),(7,8),(8,9),(7,10))]
@icon
def milanovicCoat(i): p(i, Pl((4,4),(9,2),(15,2),(20,4),(21,21),(3,21)), (136,32,50), (92,18,34)); put(i, Pl((9,2),(15,2),(12,9)), WHITE); L(i, [(12,9),(12,20)], (70,12,26)); put(i, R(14,12,14,13)|R(14,16,14,17), GOLD)
@icon
def pasuljLadle(i): L(i, [(20,2),(11,13)], BLACK, 5); L(i, [(20,2),(11,13)], STEEL, 3); p(i, E(8,16,6.6,5), STEEL, STEEL_S); put(i, E(8,14.6,5,2.4), (176,80,36)); put(i, R(6,14,7,14)|R(10,14,11,15), CREAM)
@icon
def somBrk(i): p(i, E(12,9,6,4.6), (92,128,112), (60,90,80)); [L(i, q, (150,190,168), 2) for q in ([(9,11),(3,15),(2,21)], [(11,12),(8,17),(9,22)], [(13,12),(16,17),(15,22)], [(15,11),(21,15),(22,21)])]
@icon
def pecat(i): p(i, E(12,5,4,4), WOOD, WOOD_S); p(i, Pl((10,8),(14,8),(16,16),(8,16)), WOOD, WOOD_S, 1); p(i, R(4,16,19,19), RED, RED_S); put(i, R(6,21,17,21), RED)
@icon
def kafanaCrown(i): p(i, Pl((3,19),(2,6),(7,11),(12,3),(17,11),(22,6),(21,19)), GOLD, GOLD_S); put(i, E(7,16,1.6,1.6), (80,200,230)); put(i, E(12,15,2,2), RED); put(i, E(17,16,1.6,1.6), (110,210,90))
@icon
def mostAmulet(i): L(i, [(4,2),(12,9),(20,2)], (120,90,60), 2); p(i, Pl((4,16),(8,9),(16,9),(20,16),(16,21),(8,21)), (110,196,180), (60,130,122)); put(i, E(12,18,4,4)&R(0,0,23,18), BLACK)
@icon
def pobednikMedal(i): p(i, Pl((5,1),(10,1),(13,9),(9,11)), (50,90,190), None, 1); p(i, Pl((19,1),(14,1),(11,9),(15,11)), RED, None, 1); p(i, E(12,15,7,6.6), GOLD, GOLD_S); put(i, R(11,12,12,18), GOLD_S)
@icon
def gazdaRing(i): p(i, E(12,15,8,7)-E(12,15,4.6,3.8), GOLD, GOLD_S); p(i, Pl((8,7),(10,2),(14,2),(16,7),(12,10)), (90,220,236), (40,150,180), 1)
@icon
def matijaFootball(i): p(i, E(12,12,9.6,9.6), WHITE, (196,192,194)); put(i, E(12,12,3,3)|E(4.5,9,1.8,2.4)|E(19.5,9,1.8,2.4)|E(8,19,2.4,1.8)|E(16,19,2.4,1.8)|E(12,3.5,2.4,1.4), BLACK)
@icon
def matijaEye(i): p(i, E(12,12,10,7), WHITE, (208,190,190)); put(i, E(12,12,4.8,5), (70,150,220)); put(i, E(12,12,2.4,2.8), BLACK); put(i, R(10,9,11,10), WHITE); [L(i, q, RED) for q in ([(3,11),(6,12)], [(20,14),(17,13)])]
@icon
def matijaCard(i): p(i, Pl((6,2),(18,2),(18,21),(6,21)), WHITE, (200,196,190)); put(i, Pl((12,6),(16,12),(12,18),(8,12)), RED); put(i, R(7,3,8,5)|R(16,18,17,20), RED)
@icon
def matijaChain(i): [p(i, E(x,y,2.8,2.4)-E(x,y,.9,.8), GOLD, GOLD_S, 1) for x, y in ((4,4),(5,9),(8,14),(12,16),(16,14),(19,9),(20,4))]; p(i, E(12,20,2.6,2.6), RED, RED_S, 1)
@icon
def jesusCross(i): p(i, R(10,2,13,21)|R(5,6,18,9), GOLD, GOLD_S); put(i, R(10,2,10,20)|R(5,6,17,6), (255,238,150))
@icon
def jesusBible(i): p(i, R(5,3,18,21), (130,80,38), (86,50,24)); put(i, R(18,5,19,20), CREAM); put(i, R(11,6,12,16)|R(8,9,15,10), GOLD)
@icon
def jesusMantle(i): p(i, Pl((8,2),(15,2),(21,21),(12,18),(2,21)), (132,96,176), (90,62,128)); L(i, [(11,3),(7,18)], (172,138,214)); L(i, [(13,3),(16,18)], (172,138,214)); put(i, R(9,2,14,3), GOLD)
@icon
def jesusHalo(i): m = E(12,12,10,5)-E(12,12,6.4,2.4); put(i, grow(m,2), (255,244,170,120)); p(i, m, (255,228,110), GOLD, 1)
# ---- new, very strong items ----
@icon
def sumpor(i): bottle(i, (150,16,28), (96,6,18), (30,12,16)); [L(i, q, (236,60,40)) for q in ([(9,16),(11,12)], [(11,12),(14,16)], [(9,14),(14,13)], [(14,13),(9,16)])]; put(i, E(6,4,2,2)|E(18,6,1.6,1.6), (230,60,30))
@icon
def licitar(i):
    m = heart_mask(12, 12, 1.42); p(i, m, (218,34,42), (150,18,30)); put(i, (m-(m & {(x+1,y) for x,y in m} & {(x-1,y) for x,y in m} & {(x,y+1) for x,y in m} & {(x,y-1) for x,y in m})), WHITE)
    put(i, E(12,11,3,2.6), WHITE); put(i, E(12,11,1.8,1.5), (150,210,230)); put(i, R(8,8,8,8)|R(16,8,16,8)|R(12,17,12,17), GOLD)
@icon
def glavaKuce(i): p(i, R(1,15,22,17), DARK, DARK_S); p(i, Pl((5,15),(6,4),(11,2),(17,4),(18,15)), DARK, DARK_S); put(i, R(6,11,17,13), RED); put(i, E(12,8,3,2), (255,240,170)); L(i, [(17,10),(21,1)], CREAM, 2)
@icon
def carski(i): p(i, E(12,13,9.6,8), SKIN, SKIN_S); L(i, [(5,13),(18,13)], (170,30,44), 3); [L(i, [(x,10),(x,16)], BLACK) for x in (7,10,13,16)]; p(i, E(12,20,3.6,2), MEAT, MEAT_S, 1)
@icon
def noz(i): p(i, Pl((3,17),(17,1),(21,3),(20,8),(8,20)), (226,230,240), STEEL_S); p(i, Pl((2,18),(6,16),(9,20),(4,23)), (120,54,36), (80,32,24), 1); put(i, E(16,8,2,1.6)|R(11,13,12,16), RED)
@icon
def petarda(i): [(p(i, R(x,7,x+3,21), (224,50,44), (150,26,32), 1), put(i, R(x,11,x+3,12), GOLD)) for x in (4,10,16)]; L(i, [(6,6),(12,2),(18,6)], (90,70,50), 2); put(i, E(12,2,2,1.8), (255,220,90))
@icon
def kolut(i): m = E(12,12,10,10)-E(12,12,7,7); put(i, grow(m,2), (110,8,16)); put(i, m, (255,64,56)); put(i, E(12,12,8.8,8.8)-E(12,12,8,8), (255,200,190)); p(i, E(12,12,3,3), DARK, None, 1); put(i, R(11,11,12,12), (255,80,70))
@icon
def oko(i): p(i, E(12,12,10,10), WHITE, (206,196,196)); put(i, E(12,13,6,6), (130,60,150)); put(i, E(12,13,3.4,3.8), BLACK); put(i, R(8,9,10,11), WHITE); [L(i, q, RED) for q in ([(3,8),(7,10)], [(20,16),(17,15)], [(6,20),(8,17)])]
@icon
def duplo(i): p(i, E(6,12,5,5)|E(17,12,5,5)|R(10,11,13,12), (200,204,216), None); put(i, E(6,12,3.4,3.4)|E(17,12,3.4,3.4), (90,170,220)); put(i, R(4,10,5,11)|R(15,10,16,11), WHITE)
@icon
def mreza(i): p(i, E(12,14,6.5,6), DARK, DARK_S); [L(i, [(12,13),(x,y)], BLACK, 2) for x, y in ((1,6),(0,14),(2,21),(23,6),(23,14),(21,21))]; [put(i, R(x,y,x+1,y+1), RED) for x, y in ((8,11),(14,11),(10,14),(12,14))]
@icon
def kupus(i): p(i, E(12,12,10,9.6), (146,196,90), (96,142,58)); [L(i, q, (214,236,160)) for q in ([(12,3),(12,20)], [(12,9),(5,5)], [(12,9),(19,5)], [(12,15),(4,14)], [(12,15),(20,14)])]
@icon
def vrganj(i): p(i, R(8,12,15,21), CREAM, CREAM_S); p(i, Pl((1,13),(3,6),(9,1),(15,1),(21,6),(22,13)), (168,92,48), (120,60,32)); put(i, E(8,6,2.4,1.6)|E(15,5,2.6,1.8)|E(12,10,2,1.4), (214,150,92))
@icon
def muha(i): p(i, E(6,8,5,3.4)|E(17,8,5,3.4), (196,220,236), (140,166,190), 1); p(i, E(12,13,6,6), DARK, DARK_S); put(i, E(9,12,2,2)|E(15,12,2,2), RED); L(i, [(9,17),(14,17)], WHITE)
@icon
def stolnjak(i): p(i, Pl((2,5),(21,3),(22,18),(18,21),(14,18),(10,21),(6,18),(3,20)), WHITE, (206,208,222)); [put(i, R(x,y,x+2,y+2), (222,60,60)) for x, y in ((5,8),(11,7),(17,6),(8,13),(14,12))]
@icon
def necak(i): p(i, E(12,13,8,8), (156,62,72), (104,36,50)); p(i, Pl((5,8),(3,1),(9,5))|Pl((18,8),(20,1),(14,5)), DARK, None, 1); put(i, E(9,12,1.8,2.4)|E(15,12,1.8,2.4), BLACK); put(i, R(9,17,14,17)|R(9,18,9,18)|R(14,18,14,18), WHITE)
@icon
def crniSomun(i): p(i, E(12,13,10.4,7.4), DARK, DARK_S); [L(i, q, (112,100,126)) for q in ([(6,9),(9,15)], [(11,8),(13,15)], [(16,9),(18,14)])]; put(i, heart_mask(12, 12, .5), (90,20,40))
@icon
def kosa(i): L(i, [(6,23),(16,3)], BLACK, 4); L(i, [(6,23),(16,3)], WOOD, 2); p(i, Pl((18,3),(11,0),(4,3),(1,10),(7,6),(16,7)), STEEL, STEEL_S)
@icon
def burek3(i): p(i, E(12,13,10,8), (170,166,84), (116,116,56)); spiral(i, 12, 13, 9, 7, (92,96,44)); [put(i, E(x,y,1.8,1.4), (90,150,70)) for x, y in ((7,9),(16,11),(11,17))]; [L(i, [(x,4),(x+1,1)], (130,190,80)) for x in (7,12,17)]
@icon
def tromiSat(i): p(i, R(10,1,13,4), GOLD, None, 1); p(i, E(12,13,9.4,9), GOLD, GOLD_S); put(i, E(12,13,6.6,6.4), CREAM); L(i, [(12,13),(12,8)], BLACK); L(i, [(12,13),(9,15)], BLACK); put(i, R(6,20,17,20), (150,200,240))
@icon
def macka(i): p(i, E(12,14,8.4,7.4)|Pl((4,11),(3,2),(10,7))|Pl((19,11),(20,2),(13,7)), DARK, DARK_S); L(i, [(7,12),(10,15)], RED, 2); L(i, [(10,12),(7,15)], RED, 2); L(i, [(14,12),(17,15)], RED, 2); L(i, [(17,12),(14,15)], RED, 2); put(i, R(11,17,12,17), PINK)
@icon
def soja(i): p(i, R(5,7,18,21)|Pl((5,7),(9,2),(15,2),(18,7)), (226,238,214), (172,190,156)); put(i, R(5,13,18,18), LEAF); put(i, E(9,15.5,1.8,1.6)|E(14,15.5,1.8,1.6), (232,214,140))
# ---- v35 items ----
@icon
def raznjici(i): L(i, [(2,21),(21,2)], BLACK, 4); L(i, [(2,21),(21,2)], STEEL, 2); [p(i, Pl((x-3,y),(x,y-3),(x+3,y),(x,y+3)), c, s, 1) for x, y, c, s in ((6,17,MEAT,MEAT_S),(10,13,RED,RED_S),(14,9,MEAT,MEAT_S),(18,5,LEAF,LEAF_S))]
@icon
def cvarci(i): [p(i, E(x,y,3,2.4), CRUST, CRUST_S, 1) for x, y in ((7,8),(12,5),(17,8),(10,9),(15,10))]; p(i, Pl((4,10),(19,10),(16,22),(7,22)), CREAM, CREAM_S); [L(i, [(x,12),(x+d,20)], RED, 2) for x, d in ((8,1),(12,0),(16,-1))]
@icon
def kobasica(i): L(i, [(5,6),(4,13),(12,19),(20,13),(19,6)], WOOD, 2); [p(i, E(x,y,rx,ry), (180,56,40), (122,32,28)) for x, y, rx, ry in ((5,8,3,5),(19,8,3,5),(8,17,5,3.2),(16,17,5,3.2))]; put(i, R(4,5,4,8)|R(18,5,18,8)|R(5,16,8,16)|R(13,16,16,16), (240,140,104))
@icon
def mangal(i): [L(i, [(x,16),(x2,22)], BLACK, 3) for x, x2 in ((6,4),(17,19))]; p(i, Pl((2,9),(21,9),(18,17),(5,17)), DARK, DARK_S); put(i, R(4,10,19,11), (240,96,36)); [p(i, Pl((x-2,8),(x,2),(x+2,8)), (252,160,44), None, 1) for x in (6,12,17)]
@icon
def turska(i): L(i, [(15,9),(23,5)], BLACK, 5); L(i, [(15,9),(23,5)], WOOD, 3); p(i, Pl((3,21),(6,11),(4,6),(16,6),(14,11),(17,21)), (206,122,60), (142,76,36)); put(i, R(5,6,15,7), (74,42,26)); put(i, R(5,17,15,17), (250,190,124)); L(i, [(9,4),(11,1)], (220,220,226))
@icon
def kokta(i): p(i, R(7,10,16,22)|R(10,3,13,10), (74,36,30), (44,20,20)); put(i, R(7,13,16,18), RED); put(i, E(11.5,15.5,2.8,1.6), WHITE); p(i, R(10,1,13,3), GOLD, None, 1)
@icon
def medica(i): p(i, R(4,7,19,21), (244,178,42), (190,116,20)); p(i, R(4,3,19,6), CREAM, CREAM_S, 1); p(i, E(12,14,4.6,3.4), GOLD, None, 1); put(i, R(10,11,11,17)|R(14,12,14,16), BLACK); put(i, E(10,10,2,1.4)|E(14,10,2,1.4), WHITE)
@icon
def pelinkovac(i): bottle(i, (48,88,50), (26,52,34), (218,200,124)); put(i, E(11.5,14.5,1.6,2.2), LEAF_S); put(i, R(10,1,13,3), RED)
@icon
def carape(i): [(p(i, R(x,2,x+6,15)|E(x+5,17,5,3.6), CREAM, CREAM_S), put(i, R(x,5,x+6,6), RED), put(i, R(x,9,x+6,10), (60,120,180))) for x in (3,12)]
@icon
def klupko(i): p(i, E(11,12,9,9), YARN, YARN_S); [L(i, q, (246,150,176)) for q in ([(4,9),(16,18)], [(5,15),(17,7)], [(9,4),(13,20)], [(3,12),(19,12)])]; L(i, [(17,19),(21,21),(23,19)], YARN, 2)
@icon
def kuhaca(i): L(i, [(3,21),(14,10)], BLACK, 6); L(i, [(3,21),(14,10)], WOOD, 3); p(i, E(17,7,5.4,5.4), (190,134,76), (138,90,48)); put(i, E(17,7,2.8,2.8), (146,96,50))
@icon
def pekmez(i): p(i, R(5,8,18,21), (100,32,88), (64,18,60)); p(i, R(4,3,19,7), WHITE, None, 1); put(i, R(6,3,7,6)|R(11,3,12,6)|R(16,3,17,6), RED); put(i, R(7,12,16,17), CREAM); put(i, E(11.5,14.5,2.4,2.2), (110,40,120))
@icon
def zimnica(i): p(i, R(4,7,19,21), (190,220,176), (132,170,124)); p(i, R(5,3,18,6), RED, RED_S, 1); [p(i, E(x,y,2.4,3), c, None, 1) for x, y, c in ((8,12,(222,64,42)),(14,11,(110,152,48)),(11,17,(240,176,50)),(16,17,(222,64,42)))]
@icon
def glog(i): p(i, Pl((1,1),(8,3),(21,18),(18,22),(3,8)), WOOD, WOOD_S); p(i, Pl((1,1),(8,3),(3,8)), CREAM, CREAM_S, 1); L(i, [(8,8),(17,18)], (198,146,88)); put(i, E(19,5,2,2)|E(16,3,1.6,1.6), RED)
@icon
def cesnjak(i): p(i, E(12,14,9,7.4)|Pl((9,8),(12,1),(14,8)), (248,242,232), (204,184,200)); [L(i, q, (190,160,186)) for q in ([(11,7),(7,19)], [(13,7),(16,19)])]; put(i, R(10,20,14,21), (150,130,90))
@icon
def nazar(i): p(i, E(12,12,10,10), (40,84,204), (24,50,140)); put(i, E(12,12,6.4,6.4), WHITE); put(i, E(12,12,4.2,4.2), (110,190,240)); put(i, E(12,12,2.2,2.2), (18,20,50)); put(i, R(6,6,7,7), (170,200,255))
@icon
def perun(i): L(i, [(5,22),(14,4)], BLACK, 5); L(i, [(5,22),(14,4)], WOOD, 3); p(i, Pl((11,4),(20,1),(23,9),(18,15),(10,10)), STEEL, STEEL_S); L(i, [(18,3),(15,7),(19,7),(16,12)], BLACK, 3); L(i, [(18,3),(15,7),(19,7),(16,12)], (255,232,96))
@icon
def vila(i): p(i, Pl((11,13),(8,3),(1,1),(1,10),(6,14))|Pl((12,13),(15,3),(22,1),(22,10),(17,14)), (196,240,232), (140,200,210)); p(i, Pl((11,14),(3,16),(4,22),(9,21))|Pl((12,14),(20,16),(19,22),(14,21)), (150,214,206), (104,170,176)); p(i, R(11,8,12,20), GOLD, None, 1)
@icon
def potkova(i): m = E(12,11,10,10)-E(12,12,5,6.4)-R(8,15,16,23); p(i, m, STEEL, STEEL_S); put(i, R(4,8,4,9)|R(19,8,19,9)|R(5,14,5,15)|R(18,14,18,15)|R(8,3,8,3)|R(15,3,15,3), BLACK)
@icon
def gusle(i): L(i, [(12,12),(12,2)], BLACK, 5); L(i, [(12,12),(12,2)], WOOD, 3); p(i, E(12,16,7,6.4), (190,120,60), (134,78,36)); put(i, E(12,16,4,3.8), CREAM); L(i, [(12,3),(12,20)], BLACK); p(i, E(12,2.5,2.4,2), WOOD, None, 1); L(i, [(2,19),(22,10)], BLACK, 3); L(i, [(2,19),(22,10)], CREAM)
@icon
def krvavica(i): L(i, [(4,5),(3,14),(12,20),(21,14),(20,5)], BLACK, 8); L(i, [(4,5),(3,14),(12,20),(21,14),(20,5)], (104,24,38), 6); L(i, [(5,7),(5,13),(12,18),(18,14)], (168,62,72)); [L(i, q, CREAM, 2) for q in ([(4,4),(2,1)], [(20,4),(22,1)])]
@icon
def dalekozor(i): p(i, Pl((4,5),(9,5),(11,19),(1,19))|Pl((14,5),(19,5),(22,19),(12,19)), DARK, DARK_S); p(i, R(9,8,14,12), STEEL, STEEL_S, 1); put(i, E(6,18,3.6,2.4)|E(17,18,3.6,2.4), (110,190,240)); put(i, R(4,17,5,17)|R(15,17,16,17), WHITE); put(i, R(4,5,9,6)|R(14,5,19,6), GOLD)
@icon
def baklja(i): L(i, [(5,22),(13,11)], BLACK, 7); L(i, [(5,22),(13,11)], RED, 5); L(i, [(7,17),(10,19)], WHITE, 2); p(i, Pl((11,11),(10,5),(14,7),(16,0),(18,6),(23,5),(19,13),(14,14)), (250,110,50), None, 1); put(i, E(16,9,2.6,3), (255,236,150))
@icon
def tamjan(i): [L(i, [(x,10),(12,0)], GOLD_S) for x in (5,12,19)]; p(i, E(12,14,8,6), GOLD, GOLD_S); p(i, R(8,20,16,22), GOLD, GOLD_S, 1); put(i, R(5,13,19,14), BLACK); put(i, R(7,13,8,13)|R(11,13,12,13)|R(15,13,16,13), (255,120,50)); L(i, [(17,8),(20,5),(18,2)], WHITE, 2)
@icon
def svetaVodica(i): p(i, R(6,8,17,21)|R(9,4,14,8), (120,190,236), (70,130,190)); p(i, R(9,1,14,4), GOLD, None, 1); put(i, R(11,10,12,19)|R(8,13,15,14), WHITE)
@icon
def crkvenoZvono(i): p(i, E(12,20,3,2.4), DARK, None, 1); p(i, Pl((9,4),(14,4),(18,9),(19,16),(22,19),(1,19),(4,16),(5,9)), GOLD, GOLD_S); p(i, R(10,1,13,4), WOOD, None, 1); put(i, R(5,15,18,16), GOLD_S); put(i, R(8,7,9,12), WHITE)

# ---- active items ----
def die(i, col, shade, pip): p(i, Pl((12,1),(21,6),(12,11),(3,6)), tuple(min(255,c+30) for c in col), None); p(i, Pl((3,7),(12,12),(12,22),(3,17)), col, None); p(i, Pl((21,7),(12,12),(12,22),(21,17)), shade, None); put(i, E(12,6,1.8,1)|R(6,11,7,12)|R(9,16,10,17)|R(15,16,16,17)|R(18,11,19,12)|R(17,13,17,14), pip)
@icon
def kocka6(i): die(i, (212,44,44), (150,24,34), WHITE)
@icon
def kockaInf(i): die(i, (74,58,150), (48,36,104), (140,240,255)); m = E(8,14,3.4,3)-E(8,14,1.4,1.2)|E(16,14,3.4,3)-E(16,14,1.4,1.2); put(i, grow(m,1), BLACK); put(i, m, (160,246,255))
@icon
def crniBlok(i): p(i, R(4,3,19,21), DARK, DARK_S); put(i, R(4,3,6,21), (90,20,34)); [L(i, q, RED) for q in ([(12,7),(9,16)], [(12,7),(16,16)], [(8,11),(17,11)], [(8,11),(16,16)], [(17,11),(9,16)])]
@icon
def racun(i): p(i, Pl((5,1),(18,1),(18,20),(16,22),(14,20),(12,22),(9,20),(7,22),(5,20)), WHITE, (204,200,196)); [L(i, [(7,y),(13,y)], (120,116,120)) for y in (5,8,11)]; put(i, R(15,5,16,11), (120,116,120)); L(i, [(8,15),(15,15)], RED, 3)
@icon
def hitniBurek(i): p(i, E(12,13,10,8), CRUST, CRUST_S); spiral(i, 12, 13, 9, 7, (150,86,34)); p(i, R(10,8,13,17)|R(7,11,16,14), WHITE, None, 1); put(i, R(11,9,12,16)|R(8,12,15,13), RED)

# ---- hearts, pickups, room objects (each function owns its canvas size) ----
def heart(col, shade, hi, extra=None):
    canvas(28, 26); i = blank(); m = heart_mask(14, 12, 1.5); p(i, m, col, shade, 4); put(i, E(9,8,2.4,1.8), hi)
    if extra: extra(i, m)
    return i
def bone_extra(i, m): put(i, m & (R(0,11,27,12)|R(13,0,14,25)), (170,158,136)); put(i, E(10,12,2,2.4)|E(18,12,2,2.4), BLACK)
def gold_extra(i, m): put(i, m & (R(17,12,19,17)), (255,244,170))
def eternal_extra(i, m): p(i, Pl((3,10),(0,4),(5,6))|Pl((25,10),(27,4),(23,6)), WHITE, None, 1)
HEARTS = {"red": lambda: heart((214,34,40), (146,16,30), (255,190,180)),
          "soul": lambda: heart((96,150,214), (58,92,160), (220,240,255)),
          "black": lambda: heart((58,50,64), (32,26,38), (150,140,164)),
          "eternal": lambda: heart((248,248,252), (196,200,220), (255,255,255), eternal_extra),
          "gold": lambda: heart(GOLD, GOLD_S, (255,250,200), gold_extra),
          "bone": lambda: heart((226,216,194), (172,158,132), (255,252,240), bone_extra)}
def coin(five):
    canvas(28, 26); i = blank(); c, s = (GOLD, GOLD_S) if not five else ((206,212,226), (140,146,168))
    if five: p(i, E(17,14,8,8), c, s)
    p(i, E(12,13,8.4,8.4), c, s); put(i, E(12,13,6.4,6.4)-E(12,13,5.2,5.2), s); put(i, R(10,10,10,16)|R(13,10,13,11)|R(12,12,12,14)|R(13,15,14,16), s); put(i, R(7,8,8,10), WHITE); return i
def key():
    canvas(28, 26); i = blank(); m = (E(8,8,6,5.6)-E(8,8,2.6,2.2))|R(7,13,9,23)|R(10,18,13,19)|R(10,22,14,23); p(i, m, STEEL, STEEL_S); put(i, R(4,5,5,8)|R(7,14,7,20), WHITE); return i.crop((0,0,18,26))
def bomb():
    canvas(28, 30); i = blank(); p(i, E(13,18,10,9.6), (58,54,72), (34,30,44)); p(i, R(11,7,15,10), (90,86,104), None, 1); L(i, [(13,7),(16,3),(20,4)], (190,150,100), 2); put(i, E(21,4,2.4,2.4), (255,150,40)); put(i, R(21,3,22,4), (255,244,170)); put(i, E(9,14,2.6,2), (170,170,196)); return i
def chest(kind, opened):
    canvas(40, 32); i = blank(); c, s = {"brown": ((150,96,50),(104,62,32)), "gold": (GOLD,GOLD_S), "rare": ((112,74,160),(74,46,112))}[kind]; band = STEEL if kind != "gold" else (150,60,40)
    if opened: p(i, Pl((5,13),(7,3),(32,3),(34,13)), s, None); p(i, R(5,13,34,28), c, s); put(i, R(7,13,32,18), BLACK)
    else: p(i, Pl((5,14),(6,8),(10,5),(29,5),(33,8),(34,14))|R(5,14,34,28), c, s); put(i, R(5,14,34,15), BLACK); p(i, R(17,12,22,19), band, None, 1); put(i, R(19,15,20,17), BLACK)
    put(i, (R(9,6,11,28)|R(28,6,30,28)) - (R(0,0,39,18) if opened else set()), band); return i
def pedestal(glow):
    canvas(40, 28); i = blank(); c, s = ((150,142,146),(102,94,104)) if not glow else ((196,164,92),(140,106,52))
    p(i, Pl((9,10),(30,10),(28,20),(11,20)), s, None); p(i, R(5,19,34,25), c, s); p(i, R(5,3,34,10), c, s); put(i, R(6,4,32,4), tuple(min(255,v+46) for v in c)); L(i, [(14,12),(16,16)], BLACK); L(i, [(25,6),(27,9)], s); return i
def trapdoor(kind):
    canvas(44, 44); i = blank(); rim, rs, hole = {"main": ((120,96,84),(82,62,56),(12,5,6)), "sewer": ((92,120,92),(58,80,60),(8,26,16)), "box": ((190,146,92),(138,100,58),(40,24,12)), "house": ((150,60,70),(104,36,48),(46,18,14)),
      "space": ((70,64,120),(44,40,84),(8,6,30)), "cath": ((236,226,196),(190,174,132),(255,246,200)), "hell": ((110,26,28),(70,12,18),(150,24,14))}[kind]
    p(i, Pl((4,8),(39,8),(41,38),(2,38)), rim, rs, 4); put(i, Pl((8,12),(35,12),(37,34),(6,34)), hole)
    for y in (17,22,27): put(i, R(15,y,28,y+1), rs if kind != "cath" else (220,190,110))
    put(i, R(14,12,15,34)|R(28,12,29,34), rs if kind != "cath" else (220,190,110))
    r = random.Random(kind)
    if kind == "space": [put(i, {(r.randint(8,35), r.randint(13,33))}, WHITE) for _ in range(14)]
    if kind == "sewer": put(i, R(9,30,34,33), (96,150,70))
    if kind == "hell": [put(i, Pl((x,34),(x+3,24+r.randint(0,4)),(x+6,34)), (255,140,40)) for x in (8,14,21,28)]
    return i
def tear(col, shade): canvas(20, 20); i = blank(); p(i, E(10,10,7.6,7.6), col, shade, 2); put(i, E(7,7,2.4,2), WHITE); return i
PICKUPS = {**{"heart_"+k: f for k, f in HEARTS.items()}, "coin": lambda: coin(False), "coin5": lambda: coin(True), "key": key, "bomb": bomb,
           **{"chest_"+k: (lambda k=k: chest(k, False)) for k in ("brown","gold","rare")}, **{"chest_"+k+"_open": (lambda k=k: chest(k, True)) for k in ("brown","gold","rare")},
           "pedestal": lambda: pedestal(False), "pedestal_glow": lambda: pedestal(True), **{"trap_"+k: (lambda k=k: trapdoor(k)) for k in ("main","sewer","box","house","space","cath","hell")},
           "tear": lambda: tear((132,190,232),(78,132,190)), "blood": lambda: tear((206,36,40),(130,12,24))}

# =====================================================================
# PATH ENEMIES 44x48, two frames (feet at y=44)
# =====================================================================
EN = {}
def enemy(fn): EN[fn.__name__] = fn; return fn
def sym(m): return m | {(43-x, y) for x, y in m}
def eyes(i, xs, y, r=3.2, iris=None):
    for x in xs: put(i, E(x,y,r,r*1.05), BLACK); put(i, R(int(x-1),int(y-1),int(x),int(y-1)), iris or WHITE)
@enemy
def zohar(i, f):
    for k, y in enumerate((30,34,38)): L(i, [(10,y),(4-(k+f)%2*2,y+4)], BLACK, 2); L(i, [(33,y),(39+(k+f)%2*2,y+4)], BLACK, 2)
    L(i, [(18,20),(12,9-f)], BLACK, 2); L(i, [(25,20),(31,9-f)], BLACK, 2)
    p(i, E(22,34,11,9), (140,78,40), (94,50,28), 4); L(i, [(22,28),(22,42)], (94,50,28), 2); p(i, E(22,23,8,6.4), (164,96,50), (112,62,34), 4); eyes(i, (18,26), 23, 2.8)
@enemy
def mutljag(i, f):
    s = f*2; p(i, sym(poly0((22,12+s),(12,20+s),(7,34),(4,43),(22,44)))|E(22,41,18,4), (106,132,68), (70,92,48), 4)
    put(i, E(12,30,3,2)|E(33,34,3.4,2.4)|E(25,16+s,2,1.6), (150,176,92)); eyes(i, (16,28), 25+s, 4); put(i, E(22,35+s,6,3.6), (40,30,24)); put(i, R(18,32+s,19,34+s)|R(25,32+s,26,34+s), WHITE); put(i, R(33,40,36,41), (180,160,120))
def poly0(*a): return S.poly(list(a))
@enemy
def krokodil(i, f):
    p(i, sym(R(10,39,15,43-f)), (70,112,60), None, 2); p(i, E(22,33,12,9), (92,140,74), (60,98,52), 4); put(i, E(22,36,7,5), (188,190,130))
    p(i, E(22,17,11,8)|sym(E(14,10,4.4,4.6)), (92,140,74), (60,98,52), 4); p(i, E(22,24+f,13,5.4), (104,154,82), (64,104,54), 4)
    put(i, R(11,25+f,32,26+f), BLACK); [put(i, R(x,26+f,x+1,28+f), WHITE) for x in (12,16,20,24,28,31)]; [put(i, E(x,10,2.6,2.8), (240,210,70)) or put(i, R(x-1,8,x,12), BLACK) for x in (14,30)]; put(i, R(18,20,19,20)|R(25,20,26,20), BLACK)
@enemy
def stiropor(i, f):
    s = 2 if f else 0; p(i, poly0((10,42),(8,28+s),(14,18+s),(30,16+s),(37,26+s),(34,42)), (238,238,232), (194,196,200), 4)
    put(i, E(15,26+s,2,1.4)|E(30,37,2.4,1.6)|E(26,21+s,1.6,1.2)|E(14,38,1.6,1.2), (206,208,212)); eyes(i, (17,28), 29+s, 3.6); L(i, [(18,37),(27,36)], BLACK, 2)
@enemy
def lutak(i, f):
    p(i, poly0((13,44),(12,28),(30,28),(32,44)), (196,60,60), (138,36,44), 4); [put(i, R(13,y,31,y+1), (236,220,190)) for y in (32,38)]
    p(i, E(22,18,13,11-f), (214,190,150), (166,140,104), 4); put(i, R(10,19+f,33,20+f), (150,50,60)); p(i, E(15,13,4,4), WHITE, None, 2); p(i, E(29,13,3,3), WHITE, None, 2); put(i, R(15,13,16,14)|R(28,13,29,14), BLACK)
    [L(i, [(x,7),(x+d,1+f)], (110,70,40), 2) for x, d in ((17,-3),(22,0),(27,3))]
@enemy
def skare(i, f):
    a = 5 if f else 1; [p(i, m, STEEL, STEEL_S, 2) for m in (poly0((19,28),(23,26),(22-a*2,3),(17-a,8)), poly0((25,28),(21,26),(22+a*2,3),(27+a,8)))]
    p(i, sym(E(14-a/2,37,6.4,6.4)-E(14-a/2,37,3,3)), RED, RED_S, 2); p(i, E(22,27,4,4), GOLD, GOLD_S, 2); eyes(i, (17,27), 20, 2.8)
@enemy
def prasina(i, f):
    r = random.Random(f+3); m = E(22,28,12,12)
    for k in range(16): a = k/16*6.283; m |= poly0((int(22+math.cos(a+.2)*10),int(28+math.sin(a+.2)*10)),(int(22+math.cos(a)*(15+r.randint(0,3))),int(28+math.sin(a)*(14+r.randint(0,2)))),(int(22+math.cos(a-.2)*10),int(28+math.sin(a-.2)*10)))
    p(i, m, (150,144,150), (108,102,112), 4); eyes(i, (17,27), 27, 4, (255,250,200)); L(i, [(19,35),(25,35)], BLACK, 2); put(i, R(10,30,13,30)|R(29,38,33,38), (204,90,90))
@enemy
def papucica(i, f):
    d = 3 if f else 0; p(i, poly0((8,42-d),(6,28),(14,16+d),(30,14+d),(38,26),(36,42)), PINK, PINK_S, 4); p(i, poly0((8,30),(14,16+d),(30,14+d),(37,28),(28,33),(15,33)), (120,80,180), (84,52,134), 2); eyes(i, (17,28), 24+d//2, 3.6); put(i, R(15,38,30,39), BLACK); [put(i, R(x,36,x+1,38), WHITE) for x in (16,21,27)]
@enemy
def usisavac(i, f):
    p(i, sym(E(12,41,4,3.4)), DARK, None, 2); p(i, E(22,30,14,11), (196,60,50), (134,34,38), 4); put(i, R(10,28,33,30), (60,54,64)); L(i, [(30,20),(37,12),(33,4)], BLACK, 5); L(i, [(30,20),(37,12),(33,4)], (120,116,130), 3)
    eyes(i, (16,27), 23, 3.6); put(i, E(22,36,7+f,4+f*.6), BLACK); put(i, E(22,36,4+f,2.4), (70,14,24)); put(i, R(16,33,17,35)|R(27,33,28,35), WHITE)
@enemy
def marsovac(i, f):
    p(i, sym(R(15,38,19,43-f)), (80,160,90), None, 2); p(i, poly0((15,30),(28,30),(30,40),(13,40)), (150,150,176), (104,104,132), 4); p(i, E(22,19,14,12), (120,206,110), (78,150,76), 4)
    L(i, [(14,8),(10,2+f)], BLACK, 2); L(i, [(29,8),(33,2+f)], BLACK, 2); put(i, E(10,2+f,1.8,1.8)|E(33,2+f,1.8,1.8), (255,110,150)); eyes(i, (15,29), 19, 5.4); eyes(i, (22,), 12, 3); put(i, R(19,27,24,28), BLACK)
@enemy
def meteor(i, f):
    p(i, poly0((8,30),(10,16),(20,9),(33,13),(38,26),(33,39),(18,42)), (134,104,92), (90,66,64), 4); put(i, E(14,33,3,2.4)|E(31,18,3.4,2.6)|E(27,36,2.4,1.8), (84,60,58)); eyes(i, (17,28), 25, 3.8, (255,190,80)); L(i, [(17,33),(27,33)], BLACK, 2)
    [put(i, E(x,y,2.4,2.4), (255,150,50)) for x, y in (((6,12),(12,7)) if f else ((8,9),(4,18)))]
@enemy
def satelit(i, f):
    p(i, sym(R(1,20,11,32)), (62,90,170), (40,58,120), 2); [put(i, sym(R(x,20,x,32)), (130,160,220)) for x in (4,8)]; p(i, E(22,27,10,12), STEEL, STEEL_S, 4); L(i, [(22,14),(22,5)], BLACK, 2); put(i, E(22,5,2.4,2.4), RED if f else (90,20,24)); eyes(i, (18,26), 25, 3.2, (120,240,255)); put(i, R(18,33,25,34), BLACK)
@enemy
def golub(i, f):
    w = -8 if f else 5; p(i, sym(poly0((12,27),(1,20+w),(4,32+w//2),(14,33))), (226,226,234), (176,178,196), 4); p(i, sym(R(17,40,18,44)), (230,140,90), None, 1); p(i, E(22,31,9.4,9.4), (238,238,244), (190,192,208), 4); p(i, E(22,17,8,7.6), (238,238,244), (190,192,208), 4)
    eyes(i, (18,26), 16, 2.8); p(i, poly0((19,20),(25,20),(22,26)), (240,160,60), None, 1); m = E(22,5,8,2.6)-E(22,5,5.4,1.2); put(i, m, (255,228,110))
@enemy
def svijecnjak(i, f):
    p(i, R(14,20,29,43), CREAM, CREAM_S, 4); put(i, R(14,20,16,28)|R(26,20,28,25), WHITE); p(i, E(22,43,12,3), GOLD, GOLD_S, 2); m = poly0((22,1+f),(29,12),(26,19),(18,19),(15,12)); p(i, m, (252,160,40), None, 2); put(i, poly0((22,8+f),(25,14),(22,19),(19,14)), (255,240,160)); eyes(i, (18,26), 28, 3.2); put(i, E(22,36,3.4,2.4+f*.6), BLACK)
@enemy
def kip(i, f):
    c, s = (188,186,190), (132,130,140); p(i, sym(poly0((14,30),(1,8+f*2),(3,28),(13,38))), c, s, 4); p(i, poly0((14,26),(29,26),(34,44),(9,44)), c, s, 4); p(i, E(22,17,10,10), c, s, 4); put(i, E(17,17,3,2.6)|E(27,17,3,2.6), (70,66,78)); put(i, R(16,20,16,25)|R(27,20,27,25), (96,92,104))
    if f: put(i, E(22,25,3.6,2.4), BLACK)
    else: L(i, [(19,25),(25,25)], (70,66,78), 1)
@enemy
def vrazic(i, f):
    p(i, sym(R(16,38,19,43-f)), (150,30,34), None, 2); p(i, sym(poly0((13,32),(2,24+f*3),(6,36))), (92,18,30), None, 2); p(i, E(22,34,7.4,6.6), (196,44,42), (134,22,32), 4); p(i, E(22,20,11,9.6), (208,50,44), (142,24,34), 4); p(i, sym(poly0((13,14),(8,3),(17,11))), CREAM, CREAM_S, 2); eyes(i, (17,27), 20, 3.4, (255,230,90)); put(i, R(17,26,26,27), BLACK); put(i, R(18,26,18,27)|R(25,26,25,27), WHITE)
@enemy
def kost(i, f):
    p(i, sym(R(16,37,18,43-f)), CREAM, None, 2); p(i, R(20,27,23,38)|R(14,29,29,30)|R(15,33,28,34)|sym(R(10,30,12,37-f*2)), CREAM, CREAM_S, 2); p(i, E(22,16,11,10)|R(16,24,27,28), CREAM, CREAM_S, 4); put(i, E(17,16,3.8,4)|E(27,16,3.8,4), BLACK); put(i, R(16,16,17,17)|R(26,16,27,17), RED); put(i, R(21,20,22,22), BLACK); [put(i, R(x,25,x,28), BLACK) for x in (18,21,24)]
@enemy
def plamenko(i, f):
    t = 3 if f else 0; m = poly0((8,42),(6,28),(11,30),(12-t//2,14),(18,22),(22+t//2,3),(27,20),(33+t//2,12),(33,29),(38,26),(36,42)); p(i, m, (232,88,30), (176,44,24), 4); put(i, poly0((13,42),(13,32),(18,28),(22,16),(26,28),(31,32),(31,42)), (252,176,50)); eyes(i, (17,27), 32, 3.6, (255,250,200)); put(i, E(22,39,4.6,2.6), BLACK)
def enemy_frame(name, f):
    canvas(44, 48); i = blank(); EN[name](i, f); return i

# =====================================================================
# PATH ROOMS, reusing the v31 room painter
# =====================================================================
PATHS = {"sewer": ((58,96,74), 42), "box": ((150,112,70), 54), "house": ((128,78,74), 50), "space": ((58,50,112), 34), "cath": ((178,170,150), 72), "hell": ((132,30,26), 34)}
def room(name):
    art31.THEMES[name], art31.FLOOR_LUM[name] = PATHS[name]
    img = art31.background(name); d = ImageDraw.Draw(img); r = random.Random(name); W, H, w = art31.RW, art31.RH, art31.WL
    spot = lambda: (r.randint(w+6, W-w-16), r.randint(w+6, H-w-14))
    if name == "sewer":
        for _ in range(9): x, y = spot(); d.ellipse((x,y,x+r.randint(14,34),y+r.randint(5,10)), fill=(46,84,52)); d.line((x+4,y+2,x+10,y+2), fill=(96,140,84))
        for x in (60, W//3*2+30): d.ellipse((x,2,x+22,w-3), fill=(20,14,14), outline=(96,104,100), width=2)
    if name == "box":
        for y in range(w+10, H-w, 14): d.line((w+2,y,W-w-3,y), fill=(118,84,48))
        d.rectangle((W//2-9,w,W//2+9,H-w-1), fill=(190,160,112)); d.line((W//2,w,W//2,H-w), fill=(150,118,74))
        for _ in range(5): x, y = spot(); d.rectangle((x,y,x+5,y+3), fill=(226,224,214))
    if name == "house":
        for y in range(w+4, H-w, 13): d.line((w+2,y,W-w-3,y), fill=(84,46,40)); [d.line((x,y,x,y+13), fill=(84,46,40)) for x in range(w+r.randint(8,40), W-w, 58)]
        d.ellipse((W//2-62,H//2-34,W//2+62,H//2+34), fill=(150,46,56), outline=(214,170,90), width=3); d.ellipse((W//2-40,H//2-21,W//2+40,H//2+21), outline=(214,170,90), width=2)
    if name == "space":
        for _ in range(170): x, y = r.randint(3,W-4), r.randint(3,H-4); d.point((x,y), fill=r.choice(((255,255,255),(170,190,255),(255,210,170))))
        for c in ((96,54,140),(50,80,150)): x, y = spot(); [d.ellipse((x+r.randint(-30,30),y+r.randint(-16,16),x+r.randint(31,60),y+r.randint(17,30)), outline=c) for _ in range(4)]
    if name == "cath":
        for x in range(w, W-w, 24):
            for y in range(w, H-w, 24):
                if (x//24+y//24) % 2: d.rectangle((x,y,min(x+23,W-w-1),min(y+23,H-w-1)), fill=(160,152,136))
        d.rectangle((W//2-16,w,W//2+16,H-w-1), fill=(140,40,48)); d.line((W//2-14,w,W//2-14,H-w), fill=(222,182,84)); d.line((W//2+14,w,W//2+14,H-w), fill=(222,182,84))
        for k, x in enumerate((50, 88, W-110, W-72)): d.polygon([(x,w-4),(x,10),(x+10,3),(x+20,10),(x+20,w-4)], fill=((70,130,210),(210,80,80),(230,190,70),(90,170,110))[k], outline=(30,20,20))
    if name == "hell":
        for _ in range(9):
            x, y = spot(); pts = [(x,y)]
            for _ in range(4): x += r.randint(4,12); y += r.randint(-6,6); pts.append((x,y))
            d.line(pts, fill=(80,10,8), width=4); d.line(pts, fill=(255,130,40), width=1)
        for _ in range(5): x, y = spot(); d.ellipse((x,y,x+7,y+6), fill=(214,204,184)); d.point([(x+2,y+3),(x+5,y+3)], fill=(10,5,5))
    return img

# =====================================================================
def chunky_food(path):
    """Old food art is painterly; redraw it on a ~26 px grid with few flat colours and a thick dark outline."""
    im = Image.open(path).convert("RGBA"); im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 90 else 0).getbbox())
    k = 26/max(im.size); im = im.resize((max(1,round(im.width*k)), max(1,round(im.height*k))), Image.BOX)
    a = im.getchannel("A").point(lambda v: 255 if v > 120 else 0)
    rgb = im.convert("RGB").point(lambda v: max(0, min(255, int((v-128)*1.18+140)))).quantize(9, method=Image.MEDIANCUT, dither=Image.NONE).convert("RGB")
    out = Image.new("RGBA", (32, 32)); ox, oy = (32-im.width)//2, (32-im.height)//2
    mask = {(x+ox, y+oy) for x in range(im.width) for y in range(im.height) if a.getpixel((x,y))}
    canvas(32, 32); put(out, grow(mask, 2)-mask, (22,10,10))
    for x, y in mask: out.putpixel((x,y), rgb.getpixel((x-ox,y-oy))+(255,))
    return out.resize((128,128), Image.NEAREST)

def icon_img(k): canvas(24, 24); i = blank(); ICON[k](i); return i

def build(game):
    a = lambda *q: os.path.join(game, "assets", *q)
    for d in (a("sprites","v34"), a("foods34"), a("items")): os.makedirs(d, exist_ok=True)
    sheet, meta = costume_sheet(); sheet.save(a("sprites","v34","costumes34.png"))
    with open(a("data","costumes34.js"), "w", encoding="utf8") as f: f.write("/* made by alati-za-crtanje/art34.py: item -> [row, slot, hat height] */\nvar COST34="+json.dumps(meta)+";\n")
    for k in ICON: icon_img(k).resize((48,48), Image.NEAREST).save(a("items", k+".png"))
    for k, fn in PICKUPS.items(): im = fn(); im.resize((im.width*2, im.height*2), Image.NEAREST).save(a("sprites","v34",k+".png"))
    for k in EN:
        s = Image.new("RGBA", (88,48)); [s.paste(enemy_frame(k, f), (f*44,0)) for f in (0,1)]; s.save(a("sprites","v31","e_"+k+".png"))
    for k in PATHS: room(k).save(a("rooms","bg34_"+k+".png"))
    beads = {}
    for f in sorted(os.listdir(a("foods"))):
        if not f.endswith(".png"): continue
        im = chunky_food(a("foods", f)); im.save(a("foods34", f))
        px = [p for p in im.getdata() if p[3] > 200 and sum(p[:3]) > 120] # skip the outline
        beads[f[:-4]] = "#%02x%02x%02x" % tuple(sum(p[i] for p in px)//len(px) for i in range(3))
    with open(a("data","costumes34.js"), "a", encoding="utf8") as f: f.write("var FOODCOL34="+json.dumps(beads)+";\n")

def contact(path):
    ims = []
    canvas(64, 64)
    body = art31
    for k in COST:
        canvas(44, 48); base = body.pframe(body.CH["ivek"], "down"); canvas(64, 64); v = costume_views(k)[0]
        c = Image.new("RGBA", (64,64)); (c.alpha_composite(v) if COST[k][0] in BACK_SLOTS else None); c.alpha_composite(base, (OX,OY)); (None if COST[k][0] in BACK_SLOTS else c.alpha_composite(v)); ims.append((k, c))
    ims += [(k, icon_img(k)) for k in ICON] + [(k, fn()) for k, fn in PICKUPS.items()] + [(k+str(f), enemy_frame(k, f)) for k in EN for f in (0,1)]
    C, cw, ch = 17, 98, 110
    sh = Image.new("RGB", (C*cw, (len(ims)//C+1)*ch), (70,48,42)); d = ImageDraw.Draw(sh)
    for n, (k, im) in enumerate(ims):
        z = min(3 if im.width <= 30 else 2, 96/im.width); big = im.resize((int(im.width*z), int(im.height*z)), Image.NEAREST) if im.width <= 48 else im.resize((96,96), Image.NEAREST)
        x, y = n % C*cw, n//C*ch; sh.paste(big, (x,y), big); d.text((x+2,y+97), k[:15], fill=(255,240,200))
    sh.save(path)

if __name__ == "__main__":
    (build if sys.argv[1] == "build" else contact)(sys.argv[2])
    print("ok", len(COST), "costumes", len(ICON), "icons", len(PICKUPS), "pickups", len(EN), "enemies")
