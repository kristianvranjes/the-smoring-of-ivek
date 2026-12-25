import os, sys, math, random
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from isaac_style import W, H, OUT, BLACK, WHITE, ell, poly, rect, mirror, grow, put, part, stamp
import isaac_style

def blank():
    return Image.new("RGBA", (W, H))
EYE = {"#": BLACK, "o": WHITE}
def line(img, pts, col):
    ImageDraw.Draw(img).line(pts, fill=col + (255,), width=1)

# ================= playable characters =================
CH = {
 "ivek": dict(skin=(226,178,160), ss=(190,130,118), hair=(82,48,34), hs=(58,32,24), hl=(120,76,50), style="messy",
              shirt=(170,116,40), sh=(128,82,28), pants=(52,52,66), eyes="tired", mouth="flat", buttons=True),
 "pivek": dict(skin=(230,180,156), ss=(192,130,114), hair=(66,40,30), hs=(44,26,20), hl=(104,68,48), style="crop",
               shirt=(226,190,40), sh=(178,142,26), pants=(122,126,138), eyes="open", mouth="smile", shorts=True),
 "mafija": dict(skin=(222,168,142), ss=(182,122,104), hair=(128,82,46), hs=(92,56,32), hl=(168,116,68), style="mop",
                shirt=(40,38,48), sh=(24,22,30), pants=(40,38,48), eyes="shades", mouth="frown", stripes=True),
 "filip": dict(skin=(226,176,150), ss=(186,128,108), hair=(126,84,48), hs=(90,58,34), hl=(170,120,72), style="long",
               shirt=(94,62,108), sh=(68,42,80), pants=(66,82,116), eyes="tired", mouth="flat", print=True),
 "garfield": dict(skin=(224,128,36), ss=(176,92,24), hair=(120,58,18), hs=(120,58,18), hl=(240,164,70), style="cat",
                  shirt=(224,128,36), sh=(176,92,24), pants=(224,128,36), eyes="lazy", mouth="cat", cat=True),
}

def pbody(c, frame, view):
    img = blank()
    bob = -1 if frame % 4 == 2 else 0
    skin = c["skin"]
    if view in ("down", "up"):
        lift = [0,1,2,1,0,0,0,0]
        l, r = lift[frame], lift[(frame+4) % 8]
        if c.get("cat"):
            tx = [0,1,2,1,0,-1,-2,-1][frame]
            part(img, [(poly([(28,38),(35,37),(38+tx,28),(34+tx,27),(33,34),(28,34)]), c["shirt"], c["sh"])], 2)
        legs = rect(16,39,19,43-l) | rect(24,39,27,43-r)
        if c.get("shorts"):
            part(img, [(legs, skin, c["ss"])])
            put(img, rect(16,39,19,40) | rect(24,39,27,40), c["pants"])
        else:
            part(img, [(legs, c["pants"], None)])
        torso = poly([(17,30+bob),(26,30+bob),(29,39+bob),(28,40+bob),(15,40+bob),(14,39+bob)])
        part(img, [(torso, c["shirt"], c["sh"])])
        al, ar = (l+1)//2 - (r+1)//2, (r+1)//2 - (l+1)//2
        part(img, [(ell(13.5,35+bob+al,3,3.4) | ell(30.5,35+bob+ar,3,3.4), c["shirt"], c["sh"])], 2)
        put(img, ell(13,38+bob+al,2,1.8) | ell(31,38+bob+ar,2,1.8), skin)
        if c.get("stripes"):
            put(img, rect(11,33+bob+al,11,36+bob+al) | rect(32,33+bob+ar,32,36+bob+ar), WHITE)
        if view == "down":
            if c.get("buttons"):
                put(img, {(19,32+bob),(20,33+bob),(21,34+bob),(22,34+bob),(23,33+bob),(24,32+bob)}, c["sh"])
                put(img, rect(21,36+bob,22,36+bob) | rect(21,38+bob,22,38+bob), (236,210,140))
            if c.get("stripes"):
                put(img, rect(21,32+bob,22,39+bob), (190,190,198))
            if c.get("print"):
                put(img, rect(18,34+bob,25,34+bob) | rect(19,36+bob,24,37+bob), (226,222,232))
            if c.get("cat"):
                put(img, ell(22,36+bob,4.5,3.8), (244,208,150))
        elif c.get("cat"):
            for y in (33,36):
                put(img, rect(19,y+bob,24,y+bob), c["hair"])
    else:
        dx = [0,2,3,2,0,-2,-3,-2][frame]
        if c.get("cat"):
            tx = [0,1,2,1,0,-1,-2,-1][frame]
            part(img, [(poly([(18,38),(12,36),(8+tx,27),(12+tx,26),(14,33),(19,34)]), c["shirt"], c["sh"])], 2)
        back = poly([(20,38),(23,38),(23-dx,43),(19-dx,43)])
        front = poly([(20,38),(23,38),(24+dx,43),(20+dx,43)])
        bare = c["ss"] if c.get("shorts") else tuple(max(0, v-16) for v in c["pants"])
        part(img, [(back, bare, None)])
        part(img, [(front, skin if c.get("shorts") else c["pants"], None),
                   (poly([(18,30+bob),(26,30+bob),(27,40+bob),(17,40+bob)]), c["shirt"], c["sh"])])
        if c.get("shorts"):
            put(img, rect(19,40,25,40), c["pants"])
        part(img, [(ell(22-dx*.6,35+bob,2.8,3.6), c["shirt"], c["sh"])], 2)
        put(img, ell(22-dx*.8,38+bob,2,1.8), skin)
        if c.get("stripes"):
            put(img, rect(int(22-dx*.6),33+bob,int(22-dx*.6),36+bob), WHITE)
    return img

PROFILE = {
 "down": [18,17,15,14,13,12,12,14,12,11,11,13,11,10,11,12,10,11,13,11,11,12,11,13,12,12,14,16,18],
 "up":   [22,25,27,28,28,29,28,29,29,29,28,29,29,29,29,28,29,29,29,28,29,29,29,28,28,28,27,25,22],
 "right":[24,25,26,26,25,24,22,20,18,16,15,14,12,13,11,11,12,10,11,12,11,12,13,12,13,14,15,16,17],
}

def phead(c, face, shoot):
    if face == "left":
        return phead(c, "right", shoot).transpose(Image.FLIP_LEFT_RIGHT)
    img = blank()
    skin, ss, style = c["skin"], c["ss"], c["style"]
    if style == "long":
        lock = poly([(5,20),(5,37),(10,34),(13,39),(15,26)])
        back = ell(22,19,17,15.5) | lock | mirror(lock)
        if face == "right":
            back = ell(18,19,15,15.5) | poly([(4,20),(4,38),(9,34),(14,39),(20,28)])
        part(img, [(back, c["hair"], c["hs"])])
    if face == "up" and style not in ("long", "cat"):
        part(img, [(ell(8,22,2.6,3) | ell(36,22,2.6,3), skin, ss)])
    head = ell(22,19,14.5,13)
    ears = set()
    if c.get("cat"):
        e = poly([(9,14),(9,2),(18,8)])
        ears = e | mirror(e)
    part(img, [(head | ears, skin, ss)])
    if c.get("cat"):
        inner = poly([(11,10),(11,5),(15,8)])
        if face != "up":
            put(img, inner | mirror(inner), (232,150,150))
        stripes = [(20,6,20,10),(23,7,23,11),(26,6,26,10)] if face != "up" else [(15,9,15,15),(21,7,21,16),(28,9,28,15)]
        for x0,y0,x1,y1 in stripes:
            put(img, rect(x0-1,y0,x1,y1), c["hair"])
        for y in (17,21):
            put(img, rect(8,y,11,y) | (rect(33,y,36,y) if face != "right" else set()), c["hair"])
    elif style == "long":
        if face == "up":
            part(img, [(ell(22,18,15,14), c["hair"], c["hs"])], 2)
        else:
            low = [24,23,19,16,14,12,11,10,10,9,9,8,7,6,7,8,9,9,10,10,11,12,13,15,18,23,24]
            if face == "right":
                low = [26,27,28,27,26,23,19,15,13,11,10,9,9,8,8,8,9,9,10,11,11,12,12,13,14,15,17]
            cap = {(x,y) for x,y in ell(22,18,15,13.5) if 9 <= x <= 35 and y <= low[x-9]}
            part(img, [(cap, c["hair"], c["hs"])], 1)
        put(img, ell(15,10,4,2), c["hl"])
    else:
        low = list(PROFILE[face])
        if style == "crop" and face != "up":
            low = [v-1 for v in low]
        cap = {(x,y) for x,y in ell(22,18.5,15,13.5) if 8 <= x <= 36 and y <= low[x-8]}
        extra = set()
        if style == "messy":
            extra = ell(15,8.5,5,3.5) | ell(23,7,6,3.5) | ell(31,10,4,3.5) | poly([(22,6),(30,2),(29,8)])
        if style == "mop":
            for cx,cy,r in ((11,11,4.5),(17,7,4.5),(24,6,5),(31,8,4.5),(35,14,4),(9,17,3.5)):
                extra |= ell(cx,cy,r,r)
            if face == "up":
                extra |= ell(10,25,4,4) | ell(34,25,4,4)
        part(img, [(cap | extra, c["hair"], c["hs"])], 2)
        put(img, {p for p in ell(19,9,6,2) if p in cap}, c["hl"])

    kind = c["eyes"]
    if face == "down":
        if c.get("cat"):
            put(img, ell(22,26,8,4.6), (244,208,150))
        if kind == "shades":
            part(img, [(rect(11,18,19,23) | rect(24,18,32,23), (24,22,34), None)], 1)
            put(img, rect(20,19,23,19), BLACK)
            put(img, rect(12,19,14,19) | rect(25,19,27,19) | {(12,20),(25,20)}, (150,160,190))
        elif kind == "lazy":
            for x0 in (13,24):
                put(img, rect(x0,18,x0+6,23), WHITE)
                put(img, rect(x0,18,x0+6,20), skin)
                put(img, rect(x0-1,20,x0+7,20), BLACK)
                if not shoot:
                    put(img, rect(x0+2,21,x0+4,22), BLACK)
        else:
            for x0 in (12,25):
                if shoot:
                    put(img, rect(x0,21,x0+6,22), BLACK)
                elif kind == "open":
                    stamp(img, [".####.","#oo###","#oo###","######","######",".####."], x0 if x0 == 12 else x0+1, 18, EYE)
                else:
                    stamp(img, ["#######","#oo####","#oo####","#######",".#####."], x0, 20, EYE)
                    put(img, rect(x0,18,x0+6,19), ss)
                    put(img, rect(x0-1,19,x0+7,19), BLACK)
        if c.get("cat"):
            put(img, rect(20,23,23,24) | rect(21,25,22,25), (214,110,120))
            for y in (25,28):
                line(img, [(8,y-1),(15,y)], (110,60,30)); line(img, [(36,y-1),(29,y)], (110,60,30))
        else:
            put(img, rect(21,25,22,26), (196,112,108))
        if shoot:
            put(img, ell(22,29,2.4,1.8), BLACK)
        elif c["mouth"] == "smile":
            put(img, rect(18,28,25,28) | rect(19,29,24,29) | rect(21,30,22,30), BLACK)
            put(img, rect(20,29,23,29), (160,60,64))
        elif c["mouth"] == "frown":
            put(img, rect(20,28,23,28) | {(19,29),(24,29)}, BLACK)
        elif c["mouth"] == "cat":
            put(img, {(18,27),(19,28),(20,28),(21,27),(22,27),(23,28),(24,28),(25,27)}, BLACK)
        else:
            put(img, rect(19,29,24,29), BLACK)
    elif face == "right":
        # side view: exactly ONE eye
        if c.get("cat"):
            put(img, ell(31,26,6,4.4), (244,208,150))
        if kind == "shades":
            part(img, [(rect(26,18,35,23), (24,22,34), None)], 1)
            put(img, rect(14,19,25,19), BLACK)
            put(img, rect(27,19,29,19) | {(27,20)}, (150,160,190))
        elif kind == "lazy":
            put(img, rect(26,18,32,23), WHITE); put(img, rect(26,18,32,20), skin); put(img, rect(25,20,33,20), BLACK)
            if not shoot:
                put(img, rect(29,21,31,22), BLACK)
        elif shoot:
            put(img, rect(27,21,32,22), BLACK)
        elif kind == "open":
            stamp(img, [".####.","#oo###","#oo###","######","######",".####."], 27, 18, EYE)
        else:
            stamp(img, ["######","#oo###","#oo###","######",".####."], 27, 20, EYE)
            put(img, rect(27,18,32,19), ss)
            put(img, rect(26,19,33,19), BLACK)
        if c.get("cat"):
            put(img, rect(34,23,36,24), (214,110,120))
            line(img, [(37,27),(30,26)], (110,60,30))
        else:
            put(img, rect(34,24,35,26), (196,112,108))
        if shoot:
            put(img, ell(33,29,2,1.8), BLACK)
        else:
            put(img, rect(29,29,33,29), BLACK)
        if style not in ("long", "cat"):
            part(img, [(ell(14,23,2.4,3), skin, ss)], 1)
    return img

def pframe(c, face, frame=0, shoot=False):
    side = face in ("left", "right")
    img = pbody(c, frame, "side" if side else face)
    if face == "left":
        img = img.transpose(Image.FLIP_LEFT_RIGHT)
    img.alpha_composite(phead(c, face, shoot))
    return img

FACES = ["down", "right", "up", "left"]

def player_sheet(c):
    # row 0 heads, row 1 heads shooting, rows 2-4 body walk: down, side (facing right), up
    sheet = Image.new("RGBA", (W*8, H*5))
    for i, face in enumerate(FACES):
        sheet.alpha_composite(phead(c, face, False), (i*W, 0))
        sheet.alpha_composite(phead(c, face, True), (i*W, H))
    for f in range(8):
        for row, view in ((2, "down"), (3, "side"), (4, "up")):
            sheet.alpha_composite(pbody(c, f, view), (f*W, row*H))
    return sheet

# ---- food costumes: transparent overlays, cols down/right/up/left ----
COSTUMES = ["ajvar", "kajmak", "energyIdle", "energyShoot", "sirnica"]

def costume(kind, face):
    if face == "left":
        return costume(kind, "right").transpose(Image.FLIP_LEFT_RIGHT)
    img = blank()
    if kind == "ajvar":
        if face != "up":
            cheeks = (ell(12,25.5,3.4,2.4) | ell(32,25.5,3.4,2.4)) if face == "down" else ell(25,26,3.6,2.4)
            put(img, cheeks, (212,70,52,170))
            if face == "down":
                for x0, s in ((11,1),(32,-1)):
                    for i in range(7):
                        put(img, {(x0+s*i, 16+i//3), (x0+s*i, 17+i//3)}, BLACK)
        for cx, cy in ((4,12),(40,12),(3,5),(41,5)):
            part(img, [(ell(cx,cy,2.2,2), (212,208,204), None)], 1)
    elif kind == "kajmak" and face != "up":
        shape = (ell(17.5,27.5,4.2,2) | ell(26.5,27.5,4.2,2) | rect(20,26,23,27)) if face == "down" else ell(31,27.5,5,2)
        part(img, [(shape, (244,238,214), (206,194,158))], 1)
    elif kind in ("energyIdle", "energyShoot"):
        spikes = poly([(10,12),(6,1),(16,7)]) | poly([(16,7),(20,0),(25,7)]) | poly([(27,7),(37,1),(34,13)])
        part(img, [(spikes, (54,150,140), (34,100,96))], 2)
        put(img, {(8,3),(9,4),(20,2),(20,3),(35,3),(34,4)}, (150,240,214))
        if kind == "energyIdle" and face != "up":
            for x0 in ((12,25) if face == "down" else (26,)):
                stamp(img, [".#####.","#ooooo#","#oo##o#","#oo##o#","#ooooo#",".#####."], x0, 18, EYE)
    elif kind == "sirnica":
        pie = ell(22,7,12,5.5)
        part(img, [(pie, (214,158,70), (166,108,44))], 2)
        for t in range(190):
            a, r = t/14.0, t/190.0
            p = (int(22+math.cos(a)*r*11), int(7+math.sin(a)*r*4.6))
            if p in pie:
                img.putpixel(p, (132,78,34,255))
    return img

def costume_sheet():
    sheet = Image.new("RGBA", (W*4, H*len(COSTUMES)))
    for r, k in enumerate(COSTUMES):
        for i, face in enumerate(FACES):
            sheet.alpha_composite(costume(k, face), (i*W, r*H))
    return sheet

# ================= enemies (2 frames each) =================
def feet(img, col, f, y=39, xs=(16,24), h=5):
    a, b = (0, 2) if f == 0 else (2, 0)
    part(img, [(rect(xs[0], y, xs[0]+3, y+h-1-a) | rect(xs[1], y, xs[1]+3, y+h-1-b), col, None)])

def drekavac(f):
    img = blank()
    feet(img, (168,170,166), f)
    part(img, [(poly([(16,30),(27,30),(30,40),(26,38),(22,41),(18,38),(14,40)]), (74,70,78), (52,48,56))])
    head = ell(22,19,13.5,13) | poly([(14,9),(12,2),(19,7)]) | poly([(21,7),(23,1),(26,7)]) | poly([(29,9),(33,4),(32,13)])
    part(img, [(head, (184,188,180), (136,140,138))])
    for x in (13,25):
        put(img, ell(x+3,17,3.4,3.8), BLACK); put(img, rect(x+2,17,x+3,18), (226,60,50))
    mouth = ell(22,26.5,5.5,4.6 if f else 4)
    put(img, mouth, (88,16,22)); put(img, grow(mouth,1)-mouth, BLACK)
    put(img, rect(19,23,20,24) | rect(24,23,25,24), WHITE)
    return img

def rat(f):
    img = blank()
    t = 2 if f else -2
    part(img, [(poly([(28,38),(36,38),(40+t,30),(38+t,29),(34,35),(28,35)]), (212,150,146), None)], 2)
    feet(img, (212,150,146), f, 40, (15,25), 4)
    part(img, [(ell(22,36,9,6), (122,108,100), (90,78,74))])
    part(img, [(ell(11,13,6.5,6.5) | ell(33,13,6.5,6.5), (122,108,100), (90,78,74))])
    put(img, ell(11,13,3.5,3.5) | ell(33,13,3.5,3.5), (212,150,146))
    part(img, [(ell(22,23,11.5,10.5), (134,118,108), (96,82,76))])
    for x in (14,26):
        stamp(img, [".##.","#o##","####",".##."], x, 18, EYE)
    put(img, ell(22,26.5,2.6,1.8), (212,110,120))
    put(img, rect(20,30,23,34), WHITE); put(img, rect(22,31,22,34) | rect(19,29,24,29), BLACK)
    for y in (26,29):
        line(img, [(7,y-1),(17,y)], (60,48,46)); line(img, [(37,y-1),(27,y)], (60,48,46))
    return img

def zaba(f):
    img = blank()
    s = 2 if f else 0
    part(img, [(ell(10,40-s//2,6,3.4) | ell(34,40-s//2,6,3.4), (86,138,66), (60,100,48))])
    part(img, [(ell(22,30+s,14,10-s/2) | ell(13,19+s,6,6) | ell(31,19+s,6,6), (104,160,76), (74,118,56))])
    for x in (13,31):
        put(img, ell(x,19+s,3.6,3.8), WHITE); put(img, rect(x-1,19+s,x,21+s), BLACK)
    put(img, ell(22,36+s,8,3.4), (182,196,128))
    line(img, [(11,30+s),(16,32+s),(28,32+s),(33,30+s)], BLACK)
    for p in ((17,25),(27,26),(22,23)):
        put(img, ell(p[0],p[1]+s,1.6,1.4), (74,118,56))
    return img

def domovoj(f):
    img = blank()
    feet(img, (92,62,46), f, 40, (15,25), 4)
    part(img, [(poly([(15,28),(28,28),(31,41),(13,41)]), (118,84,52), (86,60,38))])
    part(img, [(ell(22,21,11,10), (226,176,150), (186,128,108))])
    cap = poly([(10,18),(12,9),(22,5),(33,2 if f else 4),(31,11),(34,18)])
    part(img, [(cap, (170,52,44), (126,34,32))])
    for x in (15,25):
        stamp(img, ["####","#o##","####"], x, 19, EYE)
        put(img, rect(x-1,17,x+4,17), (214,214,206))
    beard = poly([(10,25),(18,27),(22,25),(26,27),(34,25),(30,36),(26,34),(22,40),(18,34),(14,36)])
    part(img, [(beard, (222,220,212), (168,166,164))])
    put(img, ell(22,25,2.8,2.4), (214,112,106))
    put(img, rect(20,29,23,29), BLACK)
    return img

def vukodlak(f):
    img = blank()
    fur, fs = (112,90,74), (80,62,52)
    a, b = (0,2) if f == 0 else (2,0)
    legs = rect(15,40,19,44-a) | rect(24,40,28,44-b)
    arms = ell(12,37-a//2,3.6,4.4) | ell(32,37-b//2,3.6,4.4)
    torso = poly([(16,30),(27,30),(30,40),(13,40)])
    part(img, [(legs,fur,fs),(torso,fur,fs),(rect(15,37,28,40),(86,52,42),(62,36,30)),(arms,fur,fs)])
    for x in (9,11,13):
        put(img, {(x,40-a//2),(x,41-a//2),(x+20,40-b//2),(x+20,41-b//2)}, WHITE)
    ear = poly([(8,16),(7,1),(18,8)])
    side = poly([(10,17),(4,23),(10,23),(6,28),(14,28)])
    part(img, [(ell(22,19,14,12.5)|ear|mirror(ear)|side|mirror(side), fur, fs)])
    inner = poly([(10,11),(10,5),(15,9)])
    put(img, inner|mirror(inner), (150,78,76))
    put(img, ell(22,26,9,6), (176,154,134))
    left = ["###.....","######..","#yyy####","#yoy###.",".#####.."]
    pal = {"#": BLACK, "y": (232,182,46), "o": WHITE}
    stamp(img, left, 11, 15, pal); stamp(img, left, 25, 15, pal, flip=True)
    put(img, ell(22,22.5,3.4,2.4), BLACK)
    mouth = poly([(14,26),(29,26),(26,30),(17,30)])
    put(img, mouth, (96,18,22))
    for x0 in (16,25):
        stamp(img, ["###",".#."], x0, 26, {"#": WHITE})
    put(img, {(20,29),(20,30),(23,29),(23,30)}, WHITE)
    put(img, grow(mouth,1)-mouth, BLACK)
    return img

def rusalka(f):
    base = isaac_style.rusalka()
    if not f:
        return base
    out = blank()
    out.alpha_composite(base, (0, 1))
    return out

def vjestica(f):
    img = blank()
    feet(img, (44,34,52), f, 41, (16,24), 4)
    part(img, [(poly([(17,30),(26,30),(33,42),(11,42)]), (62,44,78), (42,28,56))])
    part(img, [(ell(22,23,11.5,10.5), (156,176,118), (114,134,86))])
    hair = poly([(10,18),(4,34),(11,30),(13,36),(14,24)])
    part(img, [(hair|mirror(hair), (176,176,182), (130,130,140))], 2)
    hat = poly([(6,17),(12,14),(18,3),(27+(1 if f else 0),1),(25,6),(32,14),(38,17)])
    part(img, [(hat, (46,36,58), (28,20,38))])
    put(img, rect(13,12,30,13), (148,60,150))
    put(img, ell(17,22,3.4,3.6), (240,214,80)); put(img, rect(17,22,18,23), BLACK)
    put(img, rect(25,22,31,23), BLACK)
    part(img, [(poly([(21,22),(24,28),(28,29),(21,30)]), (156,176,118), (114,134,86))], 1)
    line(img, [(14,30),(18,32),(26,31)], BLACK); put(img, rect(18,31,19,31), WHITE)
    return img

def lubenica(f):
    img = blank()
    feet(img, (58,100,44), f, 40, (14,26), 5)
    s = 1 if f else 0
    body = ell(22,25+s,17,16-s)
    part(img, [(body, (74,140,58), (48,100,42))])
    for x in (10,17,27,34):
        for dx in (0,1):
            put(img, {(x+dx+(1 if (y//3)%2 else 0), y) for y in range(11,40)} & body, (44,90,38))
    for x0, d in ((13,1),(31,-1)):
        put(img, ell(x0,22+s,3.2,3.2), BLACK); put(img, rect(x0-1,21+s,x0,22+s), WHITE)
        line(img, [(x0-4*d,17+s),(x0+3*d,19+s)], BLACK)
    mouth = poly([(13,29+s),(31,29+s),(26,36+s),(18,36+s)])
    put(img, mouth, (200,52,56)); put(img, grow(mouth,1)-mouth, BLACK)
    put(img, {(17,31+s),(22,33+s),(27,31+s)}, BLACK)
    return img

def kriska(f):
    img = blank()
    feet(img, (60,40,36), f, 39, (16,24), 5)
    s = 2 if f else 0
    flesh = poly([(22,12+s),(36,36),(8,36)])
    part(img, [(poly([(8,35),(36,35),(32,40),(12,40)]), (74,140,58), (48,100,42)), (flesh, (206,60,62), (160,38,48))])
    for x in (16,25):
        stamp(img, ["###","#o#","###"], x, 25, EYE)
    put(img, rect(19,31,24,32), BLACK); put(img, rect(20,31,21,31), WHITE)
    put(img, {(22,18+s),(18,28),(28,29),(14,33),(30,33)}, BLACK)
    return img

def boca(f):
    img = blank()
    feet(img, (66,48,38), f, 41, (15,25), 4)
    body = ell(22,32,12,10) | rect(10,28,33,36) | rect(18,12,25,26)
    part(img, [(body, (92,132,92), (62,96,66))])
    put(img, rect(12,24,13,36) & body, (160,200,150))
    part(img, [(rect(19,7,24,11), (168,122,74), (126,88,52))])
    line(img, [(22,7),(26,3),(30,4)], (60,48,40))
    r = 2.6 if f else 1.8
    part(img, [(ell(31,4,r,r), (255,196,60), None)], 1)
    put(img, ell(31,4,1,1), WHITE)
    for x0, d in ((15,1),(29,-1)):
        stamp(img, ["oooo","o##o","o##o","oooo"], x0-2, 28, EYE)
        line(img, [(x0-3*d,25),(x0+3*d,27)], BLACK)
    put(img, rect(18,35,25,36), BLACK); put(img, {(19,35),(21,35),(23,35)}, WHITE)
    return img

def kotlic(f):
    img = blank()
    leg = poly([(11,40),(15,40),(13,45),(9,45)])
    part(img, [(leg | mirror(leg), (56,52,62), None)])
    part(img, [(ell(22,29,17,14), (70,66,80), (46,42,54))])
    part(img, [(ell(22,17,15,5), (96,92,108), (66,62,76))])
    put(img, ell(22,17,12,3), (126,190,60))
    for cx, cy, r in (((14,12,2.6),(26,9,3.2),(33,13,2)) if f else ((18,10,3),(29,12,2.4),(11,14,1.8))):
        part(img, [(ell(cx,cy,r,r), (156,220,80), None)], 1)
    for x in (13,27):
        stamp(img, [".##.","#yy#","#y##",".##."], x, 25, {"#": BLACK, "y": (240,200,60)})
    line(img, [(15,35),(18,37),(26,37),(29,35)], BLACK)
    put(img, rect(8,26,9,32), (120,116,136))
    return img

def ovan(f):
    img = blank()
    feet(img, (66,50,44), f, 39, (13,27), 6)
    wool, ws = (220,214,200), (168,160,150)
    body = ell(22,34,13,8)
    for cx, cy in ((11,34),(33,34),(15,40),(29,40),(22,41)):
        body |= ell(cx,cy,4,3.4)
    part(img, [(body, wool, ws)])
    fluff = ell(22,14,10,6)
    for cx, cy in ((13,15),(31,15),(16,10),(22,8),(28,10)):
        fluff |= ell(cx,cy,4,4)
    horn = ell(9,19,8,8) - ell(10.5,21,3.4,3.4)
    part(img, [(horn | mirror(horn), (164,128,82), (118,88,56))])
    part(img, [(ell(22,25,9.5,11), (96,76,70), (70,54,52))])
    part(img, [(fluff, wool, ws)], 2)
    for x0, d in ((17,1),(27,-1)):
        put(img, ell(x0,24,2.6,2.8), (240,196,60)); put(img, rect(x0-1,23,x0,25), BLACK)
        line(img, [(x0-3*d,20),(x0+3*d,22)], BLACK)
    put(img, {(19,31),(20,32),(25,31),(24,32)}, BLACK); put(img, rect(19,34,25,34), BLACK)
    return img

def kamenjak(f):
    img = blank()
    st, ss = (128,122,118), (86,80,82)
    a, b = (0,2) if f == 0 else (2,0)
    feet(img, (96,90,90), f, 40, (14,26), 5)
    part(img, [(poly([(13,30),(31,30),(34,41),(10,41)]), st, ss)])
    part(img, [(ell(7,34-a,6,6) | ell(37,34-b,6,6), st, ss)])
    head = poly([(8,26),(10,12),(17,5),(29,6),(36,14),(35,28),(28,33),(14,32)])
    part(img, [(head, (142,136,130), ss)])
    put(img, poly([(14,6),(29,7),(25,11),(19,9),(14,12),(11,12)]) & head, (96,140,66))
    for x in (13,26):
        put(img, rect(x,18,x+5,21), BLACK); put(img, rect(x+2,19,x+3,20), (255,190,60))
    put(img, rect(11,16,20,16) | rect(24,16,33,16), BLACK)
    line(img, [(16,27),(19,25),(22,27),(25,25),(28,27)], BLACK)
    line(img, [(31,10),(28,14),(30,17)], (70,64,66))
    return img

def krampus(f):
    img = blank()
    fur, fs = (132,58,48), (92,36,34)
    feet(img, (50,36,34), f, 39, (15,25), 6)
    a, b = (0,2) if f == 0 else (2,0)
    part(img, [(poly([(15,30),(29,30),(32,41),(12,41)]), fur, fs)])
    part(img, [(ell(11,36-a,3.4,4.4) | ell(33,36-b,3.4,4.4), fur, fs)])
    line(img, [(14,34),(22,38),(30,34)], (160,162,170))
    horn = poly([(12,14),(4,12),(3,2),(8,7),(15,9)])
    part(img, [(horn | mirror(horn), (206,194,170), (150,136,118))])
    ear = poly([(10,20),(5,19),(11,26)])
    part(img, [(ell(22,20,13,12) | ear | mirror(ear), fur, fs)])
    for x0, d in ((16,1),(28,-1)):
        put(img, ell(x0,18,3,2.6), (255,206,60)); put(img, rect(x0-1,17,x0,19), BLACK)
        line(img, [(x0-4*d,13),(x0+3*d,16)], BLACK)
    mouth = poly([(14,24),(30,24),(26,30),(18,30)])
    put(img, mouth, (60,10,16)); put(img, grow(mouth,1)-mouth, BLACK)
    put(img, {(16,24),(16,25),(27,24),(27,25),(19,29),(24,29)}, WHITE)
    tip = 35 if f else 33
    part(img, [(rect(20,28,24,tip) | rect(21,tip+1,23,tip+1), (222,96,110), (178,60,80))], 1)
    return img

def kuga(f):
    img = blank()
    robe, rs = (58,66,50), (38,44,34)
    s = 1 if f else 0
    part(img, [(poly([(16,28),(28,28),(35,44),(30,42),(26,45),(22,42),(18,45),(14,42),(9,44)]), robe, rs)])
    part(img, [(ell(22,19+s,15,14.5) | poly([(18,6+s),(22,1+s),(27,6+s)]), robe, rs)])
    part(img, [(ell(22,22+s,10,10), (164,182,112), (120,138,82))])
    for x in (15,25):
        put(img, ell(x+2,20+s,2.8,3.2), BLACK); put(img, rect(x+1,19+s,x+2,20+s), (200,244,90))
    line(img, [(17,28+s),(19,26+s),(21,28+s),(23,26+s),(25,28+s),(27,26+s)], BLACK)
    for cx, cy in ((16,25),(28,17),(27,27)):
        put(img, ell(cx,cy+s,1.4,1.4), (104,120,62))
    put(img, rect(19,31+s,19,33+s*3), (160,210,80))
    return img

ENEMIES = dict(drekavac=drekavac, v27_rat=rat, zaba=zaba, domovoj=domovoj, vukodlak=vukodlak, rusalka=rusalka,
               vjestica=vjestica, lubenica=lubenica, kriska=kriska, boca=boca, kotlic=kotlic, ovan=ovan,
               kamenjak=kamenjak, krampus=krampus, kuga=kuga)

# ================= friends and NPCs =================
def square(img):
    out = Image.new("RGBA", (48, 48))
    out.alpha_composite(img, (2, 0))
    return out

def prosjak():
    img = blank()
    feet(img, (70,56,48), 0, 40, (15,25), 4)
    part(img, [(poly([(15,29),(29,29),(32,41),(12,41)]), (112,92,66), (80,64,48))])
    put(img, rect(16,34,19,37), (140,120,74))
    part(img, [(ell(22,20,11.5,11), (216,166,140), (176,122,104))])
    part(img, [(ell(22,11,10,6) | rect(8,13,36,15), (74,74,92), (52,52,68))])
    for x in (15,26):
        stamp(img, ["####","#o##",".##."], x, 18, EYE)
    part(img, [(poly([(12,24),(32,24),(28,33),(22,31),(16,33)]), (188,186,184), (140,138,140))], 2)
    put(img, ell(22,23,2.4,2), (204,106,100))
    part(img, [(poly([(29,35),(38,35),(36,41),(31,41)]), (170,172,184), (122,124,138))])
    put(img, rect(32,36,33,37), (244,200,60))
    return img

def sarko():
    img = blank()
    feet(img, (232,224,206), 0, 39, (15,25), 6)
    part(img, [(ell(22,36,10,7) | poly([(30,36),(37,26),(39,28),(33,39)]), (232,224,206), (186,174,156))])
    part(img, [(ell(22,22,12,11), (240,234,218), (190,180,164))])
    part(img, [(ell(10,22,5,9) | ell(34,22,5,9), (146,96,56), (108,68,40))])
    put(img, ell(28,19,5,4.6), (146,96,56))
    for x in (15,26):
        stamp(img, [".##.","#o##","####",".##."], x, 18, EYE)
    put(img, ell(22,26,3,2.2), BLACK)
    line(img, [(18,29),(22,30),(26,29)], BLACK)
    part(img, [(rect(21,30,23,33), (226,100,116), None)], 1)
    return img

def koka():
    img = blank()
    part(img, [(rect(17,38,18,44) | rect(26,38,27,44) | rect(15,44,19,44) | rect(25,44,29,44), (232,160,40), None)], 2)
    part(img, [(ell(22,31,12,9) | poly([(31,28),(40,20),(37,34)]), (240,236,224), (192,184,172))])
    part(img, [(ell(20,20,9,9), (244,240,230), (196,188,178))])
    part(img, [(ell(17,10,3,3) | ell(21,9,3,3.4) | ell(25,11,2.6,2.6), (204,50,44), None)], 1)
    for x in (14,22):
        stamp(img, ["###","#o#","###"], x, 17, EYE)
    part(img, [(poly([(16,22),(24,22),(20,28)]), (240,170,40), (196,128,28))], 1)
    put(img, rect(22,26,23,29), (204,50,44))
    line(img, [(25,31),(29,34),(32,31)], (170,160,150))
    return img

def cat(body, dark, muzzle, stripes):
    img = blank()
    part(img, [(poly([(29,40),(36,38),(39,28),(35,27),(33,34),(29,35)]), body, dark)], 2)
    feet(img, muzzle, 0, 40, (16,24), 4)
    part(img, [(ell(22,36,9,7), body, dark)])
    put(img, ell(22,38,5,4), muzzle)
    ear = poly([(10,20),(10,8),(19,14)])
    part(img, [(ell(22,23,12,10.5)|ear|mirror(ear), body, dark)])
    put(img, ell(22,28,6,4), muzzle)
    if stripes:
        put(img, rect(18,13,18,16)|rect(22,13,22,17)|rect(26,13,26,16), dark)
    for x in (14,26):
        stamp(img, [".##.","yo#y","y##y",".yy."], x, 21, {"#": BLACK, "y": (228,184,44), "o": WHITE})
    put(img, rect(21,26,22,27), (214,110,120))
    line(img, [(19,30),(21,29),(22,29),(24,30)], BLACK)
    return img

GINGER = ((224,128,36),(176,92,24),(250,226,190), True)
TUX = ((58,56,70),(36,34,46),(236,234,228), False)

def npc(kind):
    shirt, sh = {"baba": ((110,70,126),(80,48,94)), "ina": ((30,58,104),(18,38,72)),
                 "baker": ((228,222,210),(180,174,166)), "tisak": ((188,44,40),(136,28,30))}[kind]
    img = blank()
    feet(img, (52,46,56), 0, 40, (16,24), 4)
    part(img, [(poly([(15,29),(29,29),(31,41),(13,41)]), shirt, sh)])
    part(img, [(ell(22,19,13,12), (222,170,146), (182,124,108))])
    for x in (14,25):
        stamp(img, [".###.","#o###","#####",".###."], x, 18, EYE)
    put(img, rect(21,23,22,24), (196,112,108))
    if kind == "baba":
        scarf = (ell(22,16,15,12) - ell(22,22,11,10)) | poly([(18,29),(22,34),(26,29)])
        part(img, [(scarf, (176,60,70), (130,38,52))], 2)
        line(img, [(18,28),(22,27),(26,28)], BLACK)
    elif kind == "ina":
        part(img, [(ell(22,10,13,6) | rect(9,12,36,13), (30,58,104), (18,38,72))])
        put(img, rect(18,8,25,9), (244,200,60)); put(img, rect(19,28,24,28), BLACK)
    elif kind == "baker":
        part(img, [(ell(16,8,6,5)|ell(23,6,7,6)|ell(30,9,5,4.6)|rect(13,9,31,13), (240,236,228), (196,192,188))])
        put(img, rect(19,28,24,28), BLACK)
    else:
        part(img, [(ell(9,17,3,5)|ell(35,17,3,5), (52,34,30), None)], 1)
        part(img, [(poly([(13,26),(18,24),(22,26),(26,24),(31,26),(27,29),(22,28),(17,29)]), (52,34,30), None)], 1)
        line(img, [(13,15),(19,17)], BLACK); line(img, [(31,15),(25,17)], BLACK)
    return img

# ================= rooms =================
RW, RH, WL = 360, 270, 18
def to_lum(c, target):
    l = .299*c[0] + .587*c[1] + .114*c[2]
    return tuple(min(255, int(v*target/l)) for v in c)

THEMES = {
 "f0": (116,72,56), "f1": (128,100,50), "f2": (80,86,100), "f3": (132,96,64), "f4": (96,90,54), "f5": (110,56,50),
 "f6": (62,92,58), "f7": (112,50,60), "f8": (124,78,44), "f9": (46,92,96), "f10": (86,70,108), "f11": (128,84,36),
 "f12": (74,90,112), "f13": (96,92,88), "f14": (104,48,70),
 "treasure": (140,108,46), "shop": (124,80,52), "cellar": (92,62,50), "boss": (112,40,40), "secret": (82,56,112),
}
FLOOR_LUM = {"treasure": 56, "shop": 54, "cellar": 38, "boss": 37, "secret": 36}

def background(name):
    rnd = random.Random("bg-" + name)
    hue = THEMES[name]
    L = FLOOR_LUM.get(name, 45)
    img = Image.new("RGB", (RW, RH), to_lum(hue, L))
    d = ImageDraw.Draw(img)
    for _ in range(60):
        x, y = rnd.randint(WL, RW-WL-18), rnd.randint(WL, RH-WL-8)
        d.ellipse((x, y, x+rnd.randint(4,18), y+rnd.randint(2,7)), fill=to_lum(hue, L*rnd.choice([.9,.93,1.08])))
    for _ in range(300):
        d.point((rnd.randint(WL, RW-WL-1), rnd.randint(WL, RH-WL-1)), fill=to_lum(hue, L*rnd.choice([.75,1.25])))
    for _ in range(5):
        x, y = rnd.randint(40, RW-70), rnd.randint(36, RH-60)
        pts = [(x, y)]
        for _ in range(3):
            x += rnd.randint(3,9); y += rnd.randint(-4,6); pts.append((x, y))
        d.line(pts, fill=to_lum(hue, L*.68))
    d.rectangle((WL, WL, RW-WL-1, RH-WL-1), outline=to_lum(hue, L*.62), width=3)
    top, side, bot = to_lum(hue, L*1.65), to_lum(hue, L*1.42), to_lum(hue, L*1.18)
    d.polygon([(0,0),(RW,0),(RW-WL,WL),(WL,WL)], fill=top)
    d.polygon([(0,RH),(RW,RH),(RW-WL,RH-WL),(WL,RH-WL)], fill=bot)
    d.polygon([(0,0),(WL,WL),(WL,RH-WL),(0,RH)], fill=side)
    d.polygon([(RW,0),(RW-WL,WL),(RW-WL,RH-WL),(RW,RH)], fill=side)
    seam = to_lum(hue, L*.7)
    for x in range(WL, RW-WL, 26):
        o = rnd.randint(-3,3)
        d.line((x+o,6,x+o,WL-1), fill=seam); d.line((x+13+o,RH-WL,x+13+o,RH-7), fill=seam)
    for y in range(WL, RH-WL, 22):
        o = rnd.randint(-3,3)
        d.line((6,y+o,WL-1,y+o), fill=seam); d.line((RW-WL,y+11+o,RW-7,y+11+o), fill=seam)
    d.line((WL,6,RW-WL,6), fill=to_lum(hue, L*2.0))
    d.rectangle((WL-1,WL-1,RW-WL,RH-WL), outline=to_lum(hue, L*.4), width=2)
    for a, b in (((0,0),(WL,WL)),((RW,0),(RW-WL,WL)),((0,RH),(WL,RH-WL)),((RW,RH),(RW-WL,RH-WL))):
        d.line((a,b), fill=seam, width=2)
    d.rectangle((0,0,RW-1,RH-1), outline=(14,7,7), width=5)
    mask = Image.new("L", (90,68))
    for x in range(90):
        for y in range(68):
            dist = math.hypot((x-45)/45, (y-34)/34)
            mask.putpixel((x,y), int(max(0, min(1, (dist-.45)/.95))*130))
    img.paste((8,3,3), (0,0), mask.resize(img.size, Image.BILINEAR))
    return img

def door(kind, shut):
    img = Image.new("RGBA", (50, 20))
    d = ImageDraw.Draw(img)
    frame, lite = {"normal": ((164,116,76),(214,168,118)), "treasure": ((216,170,48),(255,222,104)),
                   "boss": ((156,68,62),(212,118,104))}[kind]
    d.polygon([(1,19),(5,3),(12,0),(37,0),(44,3),(48,19)], fill=frame, outline=OUT)
    d.line((8,3,41,3), fill=lite, width=2)
    d.polygon([(8,19),(10,8),(16,5),(33,5),(39,8),(41,19)], fill=(10,5,5), outline=OUT)
    if shut:
        d.polygon([(10,19),(12,9),(17,7),(32,7),(37,9),(39,19)], fill=(92,60,38), outline=OUT)
        for x in (17,24,32):
            d.line((x,8,x,19), fill=(54,34,22))
        d.rectangle((10,12,39,14), fill=(120,122,132), outline=OUT)
        d.ellipse((21,9,28,16), fill=(240,196,60), outline=OUT)
        d.rectangle((24,12,25,14), fill=OUT)
    if kind == "treasure":
        d.polygon([(19,5),(19,0),(22,2),(24,0),(27,2),(30,0),(30,5)], fill=lite, outline=OUT)
        d.rectangle((24,2,25,4), fill=(200,44,56))
    if kind == "boss":
        d.ellipse((19,0,30,8), fill=(232,222,204), outline=OUT)
        d.rectangle((21,3,22,4), fill=OUT); d.rectangle((26,3,27,4), fill=OUT)
        d.line((23,7,26,7), fill=OUT)
    return img

def rock(seed, tone=(116,100,94)):
    rnd = random.Random(seed)
    j = lambda v: v + rnd.randint(-2,2)
    img = blank()
    sh = tuple(int(v*.66) for v in tone); hi = tuple(min(255, int(v*1.28)) for v in tone); mid = tuple(int(v*.82) for v in tone)
    shape = poly([(j(8),36),(j(9),j(22)),(j(16),j(13)),(j(28),j(14)),(j(35),j(24)),(j(36),37),(j(29),43),(j(14),42)])
    part(img, [(shape, tone, sh)])
    put(img, poly([(12,23),(18,15),(27,17),(23,25),(16,27)]) & shape, hi)
    put(img, poly([(25,27),(33,27),(32,39),(27,41)]) & shape, mid)
    for i in range(8):
        put(img, {(23-i//2, 28+i)} & shape, tuple(int(v*.45) for v in tone))
    return img

def rock_png(seed, size, tone):
    r = rock(seed, tone)
    return r.crop(r.getbbox()).resize(size, Image.NEAREST)

def build(game):
    spr = os.path.join(game, "assets", "sprites", "v31")
    rooms = os.path.join(game, "assets", "rooms")
    os.makedirs(spr, exist_ok=True)
    def save(im, name, folder=spr):
        im.save(os.path.join(folder, name + ".png"))
    for key, c in CH.items():
        save(player_sheet(c), "p_" + key)
        save(pframe(c, "down").resize((W*4, H*4), Image.NEAREST), "portrait_" + key)
        dead = pframe(c, "down", shoot=True).rotate(90, expand=True)
        save(dead.resize((dead.width*4, dead.height*4), Image.NEAREST), "dead_" + key)
    save(costume_sheet(), "costumes")
    for key, fn in ENEMIES.items():
        sheet = Image.new("RGBA", (W*2, H))
        sheet.alpha_composite(fn(0), (0,0)); sheet.alpha_composite(fn(1), (W,0))
        save(sheet, "e_" + key)
    save(square(prosjak()), "prosjak"); save(square(sarko()), "sarko"); save(square(koka()), "koka")
    save(cat(*GINGER), "cat_ginger")
    save(cat(*TUX), "cat_tux")
    for k in ("baba","ina","baker","tisak"):
        save(npc(k), "npc_" + k)
    for name in THEMES:
        save(background(name), "bg31_" + name, rooms)
    for kind in ("normal","treasure","boss"):
        save(door(kind, False), "door31_%s_open" % kind, rooms)
        save(door(kind, True), "door31_%s_shut" % kind, rooms)
    save(rock_png(1, (68,71), (126,112,104)), "rock_big", rooms)
    save(rock_png(2, (68,71), (130,106,88)), "rock_big_cellar", rooms)
    save(rock_png(3, (68,71), (108,114,122)), "rock_big_caves", rooms)
    save(rock_png(4, (35,39), (118,104,98)), "rock_mid", rooms)

def contact(path):
    bg = (70,48,42)
    rows = [[(k, pframe(CH[k], "down")) for k in CH],
            [(k + " side", pframe(CH[k], "right", 2)) for k in CH]]
    en = list(ENEMIES.items())
    rows += [[(k, fn(0)) for k, fn in en[i:i+5]] for i in range(0, len(en), 5)]
    rows += [[("prosjak", prosjak()), ("sarko", sarko()), ("koka", koka()), ("cat1", cat(*GINGER)), ("cat2", cat(*TUX))],
             [(k, npc(k)) for k in ("baba","ina","baker","tisak")] + [("rock", rock(1))]]
    sheet = Image.new("RGB", (5*W*3, len(rows)*(H*3+16)), bg)
    d = ImageDraw.Draw(sheet)
    for r, row in enumerate(rows):
        for i, (name, im) in enumerate(row):
            big = im.resize((W*3, H*3), Image.NEAREST)
            sheet.paste(big, (i*W*3, r*(H*3+16)), big)
            d.text((i*W*3+6, r*(H*3+16)+H*3+2), name, fill=(240,230,214))
    sheet.save(path)

if __name__ == "__main__":
    if sys.argv[1] == "contact":
        contact(sys.argv[2])
    else:
        build(sys.argv[2])
    print("ok")
