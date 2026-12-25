"""Boss sprites in the v31 style. Each sheet is 4 frames of 88x76: idle, idle, wind-up, attack.
  python art_bosses.py build <game folder>
  python art_bosses.py contact <out.png>"""
import math, os, sys
import isaac_style
from art31 import CH, phead
FILIP = [phead(CH["filip"], "down", s) for s in (False, True)]  # drawn on the 44x48 canvas
W, H, M = 88, 76, 4  # art is laid out on 80x72, M is the margin around it
isaac_style.W, isaac_style.H = W, H
from PIL import Image, ImageDraw
from isaac_style import BLACK, WHITE, grow, put, part, mirror

def _ell(cx, cy, rx, ry):  # isaac_style.ell scans the whole canvas, this only the ellipse's box
    cx, cy = cx+M, cy+M
    return {(x, y) for x in range(max(0, int(cx-rx)-1), min(W, int(cx+rx)+2)) for y in range(max(0, int(cy-ry)-1), min(H, int(cy+ry)+2))
            if ((x+.5-cx)/rx)**2 + ((y+.5-cy)/ry)**2 <= 1}
def _poly(pts): return isaac_style.poly([(x+M, y+M) for x, y in pts])
BASE = 66
SQUASH = [(1, 1), (1.02, .96), (1.07, .89), (.98, 1.04)]
S = [1, 1]
def X(x): return 40 + (x-40)*S[0]
def Y(y): return BASE + (y-BASE)*S[1]
def ell(cx, cy, rx, ry): return _ell(X(cx), Y(cy), rx*S[0], ry*S[1])
def poly(pts): return _poly([(round(X(x)), round(Y(y))) for x, y in pts])
def rect(x0, y0, x1, y1): return poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)])
def both(m): return m | mirror(m)
def line(i, pts, col, w=1):
    ImageDraw.Draw(i).line([(round(X(x))+M, round(Y(y))+M) for x, y in pts], fill=col+(255,), width=w)
def p(i, m, col, shade=None, r2=4): part(i, [(m, col, shade)], r2)
def on(i, m, body, col): put(i, m & body, col)

GOLD, GOLD_S = (240,190,56), (178,124,32)
BLOOD, BLOOD_D, TONGUE = (112,18,26), (64,8,16), (206,84,96)
SKIN, SKIN_S = (226,176,150), (184,124,106)

def eyes(i, f, xs, y, r=5, lid=None, iris=None, brow=True):
    """Big dead eyes; squeezed shut on wind-up, wide open on attack."""
    for k, x in enumerate(xs):
        d = 1 if k == 0 else -1
        if f == 2:
            line(i, [(x-r*d, y-3), (x+r*d, y+1)], BLACK, 3); line(i, [(x-r*d, y+4), (x+r*d, y+1)], BLACK, 2)
            continue
        rr = r+1 if f == 3 else r
        put(i, ell(x, y, rr, rr*1.05), BLACK)
        if iris: put(i, ell(x, y, rr*.62, rr*.62), iris); put(i, ell(x, y, rr*.28, rr*.36), BLACK)
        if lid:
            m = poly([(x-(r+2)*d, y-r-3), (x+(r+2)*d, y-r-3), (x+(r+2)*d, y-r*.1), (x-(r+2)*d, y-r*.85)])
            put(i, m & ell(x, y, rr+1, rr+1), lid)
        if not iris: put(i, ell(x-r*.2, y+r*.25, 1.6, 1.6), WHITE)
        if brow: line(i, [(x-(r+2)*d, y-r-1), (x+(r+1)*d, y-r*.1)], BLACK, 2)

def maw(i, f, cx, cy, w, drool=None):
    """Mouth: fanged line, clenched teeth, then a wide-open throat."""
    if f == 3:
        m = ell(cx, cy+2, w*.9, 8.5)
        put(i, grow(m, 2), BLACK); put(i, m, BLOOD)
        on(i, ell(cx, cy-1, w*.6, 4), m, BLOOD_D); on(i, ell(cx, cy+9, w*.5, 4), m, TONGUE)
        for t in (-.55, -.18, .18, .55):
            x = cx+t*w
            on(i, poly([(x-2, cy-8), (x+2, cy-8), (x, cy-1)]), m, WHITE)
        for t in (-.4, .4):
            x = cx+t*w
            on(i, poly([(x-2, cy+11), (x+2, cy+11), (x, cy+5)]), m, WHITE)
    elif f == 2:
        m = ell(cx, cy, w*.85, 4)
        put(i, grow(m, 2), BLACK); put(i, m, WHITE)
        line(i, [(cx-w*.8, cy), (cx+w*.8, cy)], BLACK)
        for t in (-.5, -.17, .17, .5): line(i, [(cx+t*w, cy-3), (cx+t*w, cy+3)], BLACK)
    else:
        line(i, [(cx-w*.8, cy+2), (cx-w*.45, cy), (cx+w*.45, cy), (cx+w*.8, cy+2)], BLACK, 2)
        for t in (-.5, .5):
            x = cx+t*w
            put(i, poly([(x-1, cy+1), (x+1, cy+1), (x, cy+5)]), WHITE)
        if drool: put(i, rect(cx+w*.7, cy+3, cx+w*.7+1, cy+(9 if f else 7)), drool)

def mouth(i, f, cx, cy, w):
    """Human mouth: frown, clenched teeth, shout."""
    if f == 3:
        m = ell(cx, cy+2, w*.7, 5.5)
        put(i, grow(m, 1), BLACK); put(i, m, BLOOD); on(i, ell(cx, cy+7, w*.5, 3), m, TONGUE); on(i, rect(cx-w, cy-4, cx+w, cy-2), m, WHITE)
    elif f == 2: maw(i, f, cx, cy, w*.9)
    else: line(i, [(cx-w*.7, cy+2), (cx-w*.4, cy), (cx+w*.4, cy), (cx+w*.7, cy+2)], BLACK, 2)

def feet(i, f, col, shade=None, xs=(29,51), r=5):
    a, b = [(0,2), (2,0), (0,0), (0,0)][f]
    spread = 3 if f >= 2 else 0
    for x, up in ((xs[0]-spread, a), (xs[1]+spread, b)):
        p(i, _ell(x, 65-up, r, 3.6), col, shade)
def crown(i, x, y, w=9, h=8, gem=(196,40,52)):
    m = poly([(x-w,y),(x-w-1,y-h),(x-w*.45,y-h*.45),(x,y-h-2),(x+w*.45,y-h*.45),(x+w+1,y-h),(x+w,y)])
    p(i, m, GOLD, GOLD_S, 2); put(i, ell(x, y-3, 1.8, 1.8), gem); put(i, ell(x-w*.6, y-2.5, 1, 1), WHITE)

# ================= food bosses =================
def burek(f):
    i = Image.new("RGBA", (W, H))
    feet(i, f, (150,92,34), (108,62,26))
    crust, cs = (222,160,66), (168,104,40)
    body = ell(40,38,30,26)
    p(i, body, crust, cs)
    coil = [(40+math.cos(t/8)*(4+t*.155), 37+math.sin(t/8)*(4+t*.155)*.86) for t in range(150)]
    on(i, ell(40,37,27,23), body, (232,176,82))
    line(i, coil, (164,98,38), 3); line(i, [(x-1,y-2) for x, y in coil], (246,204,116))
    line(i, [(64,28),(69,33)], (120,70,26), 2); line(i, [(12,44),(18,46)], (120,70,26), 2)
    for x, y in ((22,20),(33,14),(50,15),(61,24),(14,34),(65,45),(24,56),(54,57)):
        on(i, ell(x,y,2.4,1.4), body, (250,214,132))
    for x, y in ((17,27),(57,18),(67,38),(19,50)): on(i, ell(x,y,1.8,1.8), body, (122,70,28))
    eyes(i, f, (28,52), 31, 6, crust)
    maw(i, f, 40, 47, 13, (214,190,90))
    return i

def jogurt(f):
    i = Image.new("RGBA", (W, H))
    milk, ms = (240,236,222), (194,190,190)
    cup = poly([(17,38),(63,38),(57,67),(23,67)])
    p(i, cup, (222,224,232), (164,168,188))
    on(i, rect(10,46,70,58), cup, (56,82,164)); on(i, rect(10,46,70,47), cup, (96,126,204))
    on(i, ell(40,52,8,4.6), cup, (236,236,240)); on(i, ell(40,52,4.6,2.4), cup, (200,48,52))
    line(i, [(26,40),(29,45),(26,50),(30,55)], (60,56,80)); line(i, [(29,45),(33,47)], (60,56,80))
    drip = ell(20,42,4,6) | ell(29,41,4,3.6) | ell(52,42,4,8 if f % 2 else 6) | ell(61,41,3.6,4.6)
    blob = ell(40,28,25,17) | ell(26,18,9,8) | ell(50,14,10,8) | ell(38,11,7,6) | drip | ell(40,38,24,5)
    p(i, blob, milk, ms)
    for x, y, rx in ((30,14,4),(47,10,4),(20,26,2.4)): on(i, ell(x,y,rx,1.8), blob, (255,255,250))
    on(i, ell(59,27,2.6,2.6), blob, (178,206,120)); on(i, ell(18,34,1.8,1.8), blob, (178,206,120))
    eyes(i, f, (30,50), 22, 5.4, ms)
    maw(i, f, 40, 33 if f != 3 else 32, 12, (255,255,250))
    lid = poly([(58,38),(76,30),(78,35),(63,42)])
    p(i, lid, (174,178,192), (120,124,142), 2)
    return i

def pecenje(f):
    i = Image.new("RGBA", (W, H))
    hide, hs, hl = (182,92,40), (128,56,30), (222,136,64)
    feet(i, f, (92,44,30), None, (20,60), 6)
    body = ell(40,36,32,26)
    p(i, body, hide, hs)
    for x, y, rx, ry in ((17,28,5,3),(63,24,5,3.4),(65,42,3,4),(14,42,3,4),(48,14,6,2.4)): on(i, ell(x,y,rx,ry), body, (92,42,28))
    on(i, ell(30,15,9,2), body, hl)
    ear = poly([(20,28),(10,10),(29,17)])
    head = ell(40,40,22,19)
    part(i, [(head, hide, hs), (both(ear), hide, hs)])
    put(i, both(poly([(20,23),(15,14),(25,18)])), (214,120,96))
    on(i, ell(33,24,8,2), head, hl)
    eyes(i, f, (28,52), 34, 4.6, hide, (246,196,56))
    if f == 3: maw(i, f, 40, 54, 14)
    else:
        put(i, rect(27,55,53,56), BLACK)
        if f == 2:
            put(i, rect(30,57,50,59), WHITE)
            for x in (34,38,42,46): line(i, [(x,57),(x,59)], BLACK)
        else: p(i, ell(40,58,6,5), (196,38,40), (140,22,34), 2); put(i, ell(38,56,1.4,1.4), WHITE)
    for x, d in ((25,-1),(55,1)):
        p(i, poly([(x-3,56),(x+3,56),(x+4*d,45)]), (236,222,190), (186,164,130), 2)
    p(i, ell(40,45,9,6), (218,126,84), (168,80,58), 2)
    put(i, ell(36.5,45,2,2.8) | ell(43.5,45,2,2.8), (62,20,20))
    return i

def cevap(f):
    i = Image.new("RGBA", (W, H))
    meat, ms, char = (134,74,46), (92,46,34), (54,26,24)
    for n, x in enumerate((15,29,43,57)):
        p(i, _ell(x+(2 if f == 3 else 0), 65-(2 if (n+f) % 2 and f < 2 else 0), 4.4, 3.4), ms)
    body = ell(20,42,15,17) | ell(58,40,19,21) | rect(20,25,58,59)
    p(i, body, meat, ms)
    for x in (12,24,36): on(i, poly([(x,20),(x+5,20),(x-1,64),(x-6,64)]), body, char)
    on(i, ell(28,28,16,1.6), body, (180,112,74)); on(i, ell(58,23,9,1.8), body, (180,112,74))
    for x, y in ((18,24),(26,22),(33,25),(41,22)):
        p(i, ell(x,y,3,2), (238,234,220), (188,180,190), 1)
    eyes(i, f, (51,67), 34, 5, meat)
    maw(i, f, 59, 48, 11, (206,150,70))
    return i

def sarma(f):
    i = Image.new("RGBA", (W, H))
    leaf, ls, vein = (134,150,66), (92,108,50), (184,192,108)
    feet(i, f, (92,108,50), (66,80,40))
    body = ell(40,40,30,25)
    p(i, body, leaf, ls)
    flap = poly([(12,30),(26,14),(52,13),(70,32),(50,27),(30,28)])
    part(i, [(flap & grow(body,2), (156,170,80), ls)], 1)
    line(i, [(40,15),(38,27)], vein, 2)
    for a, b in (((39,20),(28,23)), ((39,20),(54,22)), ((14,40),(24,50)), ((66,40),(57,52)), ((18,52),(28,58)), ((62,54),(52,59))): line(i, [a, b], vein)
    curl = poly([(66,36),(77,30),(75,44),(68,50)])
    p(i, curl if f % 2 else curl | poly([(66,36),(78,38),(72,46)]), leaf, ls, 2)
    eyes(i, f, (28,52), 36, 5.4, ls)
    maw(i, f, 40, 50, 14, (216,120,50))
    if f == 3:
        for x, y in ((32,56),(38,58),(45,57),(49,54)): put(i, ell(x,y,1.6,1.1), (240,232,206))
    crown(i, 40, 15, 11, 8)
    return i

def krofna(f):
    i = Image.new("RGBA", (W, H))
    dough, ds, pink, ps = (214,150,80), (160,98,52), (236,132,172), (184,82,130)
    feet(i, f, dough, ds)
    body = ell(40,39,31,26)
    p(i, body, dough, ds)
    ice = ell(40,33,29,20) | ell(16,46,5,6) | ell(27,50,5,8 if f % 2 else 6) | ell(53,51,5,6) | ell(64,46,4.6,7)
    part(i, [(ice & body, pink, ps)], 1)
    on(i, ell(26,18,8,2.2), ice, (255,196,216))
    for n, (x, y) in enumerate(((17,30),(23,42),(36,17),(48,16),(58,22),(65,34),(60,44),(20,23),(31,54))):
        c = ((250,226,96),(110,196,220),(248,248,240),(140,206,96))[n % 4]
        line(i, [(x-1,y+1),(x+2,y-1)], c, 2)
    # the hole is her mouth
    r, h = (9,9,7,13)[f], (8,8,4,12)[f]
    hole = ell(40,45,r,h)
    put(i, grow(hole, 4), BLACK); put(i, hole, BLOOD_D); on(i, ell(40,52,6,5), hole, TONGUE if f == 3 else BLOOD)
    for t in (-.6,-.2,.2,.6):
        x, dy = 40+t*r, abs(t)*3
        on(i, poly([(x-2,45-h+dy-1),(x+2,45-h+dy-1),(x,45-h+dy+5)]), hole, WHITE)
        on(i, poly([(x-2,45+h-dy+1),(x+2,45+h-dy+1),(x,45+h-dy-4)]), hole, WHITE)
    eyes(i, f, (25,55), 31, 5.6, ps)
    for x, d in ((25,-1),(55,1)): line(i, [(x+5*d,27),(x+9*d,24)], BLACK, 2)
    crown(i, 40, 15, 9, 8, (110,196,220))
    return i

def ajvar(f):
    i = Image.new("RGBA", (W, H))
    red, rs, glass = (196,54,34), (142,30,30), (176,190,186)
    feet(i, f, red, rs, (28,52), 6)
    ay = (44,46,28,34)[f]
    arm = ell(11,ay,7,8) | poly([(20,34),(24,46),(12,ay+5),(9,ay-4)])
    p(i, both(arm), red, rs)
    for x in (8,12): put(i, both(ell(x,ay-3,1.3,1.3)), (244,118,72))
    jar = poly([(20,24),(24,19),(56,19),(60,24),(62,60),(57,66),(23,66),(18,60)])
    p(i, jar, glass, (128,142,146))
    paste = poly([(23,28),(32,26),(40,29),(50,26),(57,28),(59,59),(55,63),(25,63),(21,59)])
    put(i, paste, red); put(i, {q for q in paste if (q[0]+3,q[1]+3) not in paste}, rs)
    for x, y in ((27,33),(52,58),(30,59),(55,36),(41,33),(24,52)): on(i, ell(x,y,1.8,1.2), paste, (240,140,54))
    line(i, [(23,30),(22,55)], (232,240,236), 2); line(i, [(26,25),(34,24)], (232,240,236), 1)
    eyes(i, f, (31,49), 41, 5.4, rs, (252,196,60))
    maw(i, f, 40, 53, 12, red)
    lid = poly([(20,10),(60,10),(63,21),(17,21)])
    p(i, lid, (222,216,204), (164,152,150))
    for y in (11,16):
        for x in range(19,61,10): on(i, rect(x+(5 if y == 16 else 0),y,x+4+(5 if y == 16 else 0),y+4), lid, (184,44,44))
    p(i, ell(26,23,3,4) | ell(55,24,3,6), red, rs, 1)
    return i

# ================= people =================
def suit(i, f, col, shade, tie, wide=0, shirt=(232,228,216)):
    feet(i, f, (34,26,32), None, (32,48), 5)
    b = poly([(26-wide,44),(54+wide,44),(59+wide,62),(21-wide,62)])
    p(i, b, col, shade)
    on(i, poly([(33,43),(47,43),(40,57)]), b, shirt)
    put(i, poly([(39,46),(41,46),(43,54),(40,57),(37,54)]), tie)
    line(i, [(32,44),(39,58)], shade, 2); line(i, [(48,44),(41,58)], shade, 2)
def arm(i, x0, y0, x1, y1, col, shade, hand=SKIN):
    dx, dy = (3, 0) if abs(y1-y0) > abs(x1-x0) else (0, 3)
    p(i, poly([(x0-dx,y0-dy),(x0+dx,y0+dy),(x1+dx,y1+dy),(x1-dx,y1-dy)]), col, shade, 2)
    p(i, ell(x1,y1,3.8,3.8), hand, None, 2)
def head(i, cy=26, rx=21, ry=18, skin=SKIN, ss=SKIN_S):
    p(i, both(ell(40-rx,cy+3,3.4,4.4)), skin, ss)
    p(i, ell(40,cy,rx,ry), skin, ss)
def nose(i, y, w=3, col=(196,122,108)): put(i, ell(40,y,w,2.4), col)
def paper(i, x, y, tilt=0):
    p(i, poly([(x-5,y-6+tilt),(x+4,y-6-tilt),(x+5,y+6-tilt),(x-4,y+6+tilt)]), (236,230,212), (186,176,160), 1)
    for k in (-3,0,3): line(i, [(x-2,y+k),(x+2,y+k)], (120,112,116))

def plenkovic(f):
    i = Image.new("RGBA", (W, H))
    navy, ns = (46,54,86), (30,34,58)
    for x in (10,70):
        for n in range(4): p(i, rect(x-8+(n%2),60-n*5,x+7+(n%2),63-n*5), (232,224,200), (178,166,146), 1)
    suit(i, f, navy, ns, (54,92,180), 1)
    if f == 3:
        arm(i, 24,49, 9,33, navy, ns); arm(i, 56,49, 71,33, navy, ns); paper(i, 8,25,1); paper(i, 72,25,-1)
    elif f == 2: arm(i, 24,49, 13,42, navy, ns); arm(i, 56,49, 67,42, navy, ns)
    else: arm(i, 24,50, 35,58, navy, ns); arm(i, 56,50, 45,58, navy, ns)
    head(i)
    hair = (ell(40,20,22,15) - ell(40,27,18,14)) | ell(28,9,8,5) | ell(44,7,11,5)
    p(i, hair, (164,162,166), (118,114,124), 2); put(i, ell(42,6,8,1.6), (206,204,206))
    eyes(i, f, (30,50), 27, 4.4, SKIN_S, None, False)
    for x in (30,50): put(i, ell(x,27,7.4,6.4)-ell(x,27,6,5), (30,26,36))
    line(i, [(37,26),(43,26)], (30,26,36), 2)
    line(i, [(23,18),(35,20)], (104,100,110), 2); line(i, [(57,18),(45,20)], (104,100,110), 2)
    nose(i, 33); mouth(i, f, 40, 38, 9)
    return i

def milanovic(f):
    i = Image.new("RGBA", (W, H))
    char, cs = (52,46,56), (34,28,38)
    chair = poly([(12,64),(12,20),(18,10),(30,5),(50,5),(62,10),(68,20),(68,64)])
    p(i, chair, GOLD, GOLD_S)
    put(i, poly([(17,62),(17,22),(22,14),(32,9),(48,9),(58,14),(63,22),(63,62)]), (122,30,40))
    for x, y in ((21,24),(59,24),(20,40),(60,40)): put(i, ell(x,y,1.4,1.4), GOLD)
    suit(i, f, char, cs, (150,30,40), 2)
    if f == 3: arm(i, 22,50, 8,40, char, cs); arm(i, 58,50, 72,36, char, cs)
    elif f == 2: arm(i, 22,50, 12,56, char, cs); arm(i, 58,50, 68,24, char, cs)
    else: arm(i, 22,50, 14,58, char, cs); arm(i, 58,50, 67,50, char, cs)
    gx, gy = ((67,46),(67,46),(68,20),(73,31))[f]
    p(i, rect(gx,gy-3,gx+1,gy+2), (206,214,226), None, 1)
    p(i, ell(gx,gy-8,5.4,6), (206,214,226), None, 1); put(i, ell(gx,gy-6,4.4,4), (156,24,44))
    if f == 3:
        for x, y in ((76,15),(70,11),(63,16)): p(i, ell(x,y,2,2.4), (156,24,44), None, 1)
    head(i, 27, 21, 18)
    hair = (ell(40,20,22,15) - ell(41,29,18,15)) | poly([(18,22),(20,8),(36,3),(56,5),(62,20),(54,13),(38,12),(26,15)])
    p(i, hair, (92,84,88), (60,52,60), 2); put(i, ell(42,7,9,1.6), (134,126,128))
    eyes(i, f, (31,49), 28, 4.6, SKIN_S)
    line(i, [(22,20),(37,25)], (50,40,46), 3); line(i, [(58,20),(43,25)], (50,40,46), 3)
    nose(i, 33, 3.6)
    put(i, both(ell(27,36,3,1.4)), SKIN_S)
    mouth(i, f, 40, 39, 9)
    return i

def ladle(i, x0, y0, x1, y1):
    line(i, [(x0,y0),(x1,y1)], BLACK, 5); line(i, [(x0,y0),(x1,y1)], (150,104,60), 2)
    p(i, ell(x1,y1,6,5), (178,182,196), (122,126,144), 2)
    put(i, ell(x1,y1-1,4,2.4), (200,104,40))

def filip1(f):
    i = Image.new("RGBA", (W, H))
    shirt, sh = (94,62,108), (68,42,80)
    a, b = [(0,2),(2,0),(0,0),(0,0)][f]
    p(i, _poly([(32,54),(38,54),(37,66-a),(31,66-a)]) | _poly([(42,54),(48,54),(49,66-b),(43,66-b)]), (66,82,116), (44,56,84))
    p(i, poly([(29,42),(51,42),(53,58),(27,58)]), shirt, sh)
    put(i, rect(34,48,46,53), (232,228,216))
    for x in (36,39,42,45): put(i, rect(x,50,x+1,52), sh)
    if f == 3: arm(i, 29,47, 20,54, shirt, sh); ladle(i, 60,48, 74,58); arm(i, 51,47, 62,49, shirt, sh)
    elif f == 2: arm(i, 29,47, 21,42, shirt, sh); ladle(i, 63,40, 70,10); arm(i, 51,47, 63,38, shirt, sh)
    else: arm(i, 29,47, 23,56, shirt, sh); ladle(i, 60,60, 66,34); arm(i, 51,47, 60,56, shirt, sh)
    i.alpha_composite(FILIP[1 if f == 3 else 0], (18+M, (6,7,10,5)[f]+M))
    return i

def filip2(f):
    i = Image.new("RGBA", (W, H))
    iron, irs, soup = (78,74,90), (48,44,58), (190,98,40)
    for x in (22,40,58):
        p(i, _poly([(x-7,71),(x-4,63),(x-1,67),(x+1,60),(x+4,67),(x+7,71)]), (240,132,40), None, 1)
        put(i, _poly([(x-3,71),(x,65),(x+3,71)]), (252,214,90))
    p(i, both(ell(7,45,5,6) - ell(7,45,2.4,3.4)), iron, irs, 2)
    p(i, ell(40,46,33,20) | rect(9,38,71,46), iron, irs)
    p(i, ell(40,37,34,8), (112,108,126), iron)
    s = ell(40,36,30,5.6); put(i, s, soup)
    i.alpha_composite(FILIP[1 if f == 3 else 0].crop((0, (1 if f == 0 else 2 if f == 3 else 0), 44, 40)), (18+M, (0,0,4,0)[f]+M))
    put(i, {(x,y) for x, y in s if y >= int(Y(36))+M}, soup)
    for x, y in ((18,38),(27,40),(37,40),(48,40),(57,39),(63,37)): p(i, ell(x,y+(f%2),2.6,1.7), (132,54,40), (96,34,34), 0)
    for x, y in ((14,35),(33,38),(53,37)): put(i, ell(x,y-(f%2),1.8,1.8), (240,170,84))
    p(i, ell(17,47,3,7 if f % 2 else 5) | ell(61,48,3,6), soup, (140,64,34), 1)
    # the pot has a face of its own
    for x, d in ((28,1),(52,-1)):
        put(i, ell(x,50,4.6,3.8 if f != 2 else 1.6), BLACK); put(i, ell(x,50,2,2 if f != 2 else 1), (252,176,60))
        line(i, [(x-6*d,44),(x+5*d,48)], BLACK, 2)
    maw(i, f, 40, 57, 14)
    lx = ((70,40,68,12),(70,40,69,14),(68,34,56,4),(66,38,76,54))[f]
    ladle(i, *lx); p(i, ell(lx[0],lx[1],4,4), SKIN, SKIN_S, 2)
    return i

def som(f):
    i = Image.new("RGBA", (W, H))
    sk, ss, belly = (88,112,98), (56,78,74), (196,196,164)
    p(i, poly([(40,20),(26,2),(40,8),(54,2)]), ss, (40,58,58))
    p(i, both(poly([(14,40),(3,30 if f != 3 else 24),(4,48),(12,56)])), (68,92,86), (46,66,66))
    body = ell(40,42,33,24) | ell(40,28,20,18)
    p(i, body, sk, ss)
    on(i, ell(40,60,24,12), body, belly)
    for x, y, r in ((30,18,3),(46,14,2.4),(52,24,3),(38,26,2),(15,44,2.6),(65,46,2.6),(26,26,1.8)): on(i, ell(x,y,r,r*.8), body, ss)
    eyes(i, f, (21,59), 34, 4.8, ss, (222,206,96))
    if f == 3:
        m = ell(40,51,24,12); put(i, grow(m,4), BLACK); put(i, m, BLOOD); on(i, ell(40,48,17,7), m, BLOOD_D); on(i, ell(40,62,13,5), m, TONGUE)
        for x in range(20,61,5): on(i, poly([(x-2,36+abs(x-40)*.24),(x+2,36+abs(x-40)*.24),(x,46+abs(x-40)*.1)]), m, WHITE)
    else:
        line(i, [(13,51),(22,47),(40,46),(58,47),(67,51)], BLACK, 3)
        for x in (22,30,50,58): put(i, poly([(x-1,48),(x+2,48),(x,53 if f != 2 else 55)]), WHITE)
    put(i, ell(36,42,1.4,1) | ell(44,42,1.4,1), BLACK)
    sway = (0,3,-5,6)[f]
    for d in (1,-1):
        for pts in ([(24,45),(12,50),(6,60+sway*.6)], [(30,47),(24,58),(18,67)]):
            q = [(40+(x-40)*d, y) for x, y in pts]
            line(i, q, BLACK, 4); line(i, q, (206,196,150), 2)
    return i

def warden(f):
    i = Image.new("RGBA", (W, H))
    c, cs = (118,42,58), (80,26,44)
    skin, ss, wood, ws = (222,184,160), (174,130,118), (176,120,70), (124,78,48)
    suit(i, f, c, cs, (60,44,40), 3, (214,196,158))
    for y in (48,55): put(i, ell(54,y,1.2,1.2), GOLD)
    sx, sy = ((66,52),(66,53),(62,14),(68,60))[f]
    arm(i, 24,50, 15,57 if f != 3 else 42, c, cs, skin)
    if f != 3: paper(i, 12, 51)
    head(i, 29, 20, 17, skin, ss)
    put(i, both(ell(28,39,4,1.6)), ss)
    eyes(i, f, (31,49), 30, 4, ss, None, False)
    for x in (31,49): put(i, rect(x-7,26,x+7,34)-rect(x-5,27,x+5,33), (206,170,70))
    line(i, [(38,29),(42,29)], (206,170,70), 2)
    nose(i, 36); mouth(i, f, 40, 41, 8)
    p(i, ell(40,12,22,8) | rect(20,13,60,20), c, cs)
    p(i, poly([(17,20),(63,20),(58,25),(22,25)]), (36,26,34), None, 2)
    p(i, ell(40,14,4,4), GOLD, GOLD_S, 1)
    arm(i, 57,50, sx,sy, c, cs, skin)
    p(i, rect(sx-2,sy-9,sx+2,sy+3) | ell(sx,sy-9,4,3.4), wood, ws, 2)
    p(i, rect(sx-9,sy+3,sx+9,min(sy+8,67)), wood, ws, 2)
    put(i, rect(sx-9,min(sy+7,66),sx+9,min(sy+8,67)), (196,36,48))
    p(i, ell(sx,sy,3.6,3.4), skin, None, 2)
    return i

def kafana(f):
    i = Image.new("RGBA", (W, H))
    c, cs, dark = (120,42,66), (82,26,50), (46,30,30)
    suit(i, f, c, cs, (40,30,40), 1)
    arm(i, 24,50, 14,55 if f != 3 else 36, c, cs)
    head(i, 28, 20, 17)
    hair = (ell(40,17,21,9) | both(ell(20,24,4,7))) - ell(40,31,17,12)
    p(i, hair, dark, (30,18,22), 2)
    eyes(i, f, (31,49), 27, 4.4, SKIN_S)
    mouth(i, f, 40, 41, 11)
    nose(i, 32, 4)
    p(i, both(poly([(40,34),(48,33),(56,37),(54,40),(46,38),(40,38)])), dark, None, 1)
    crown(i, 40, 11, 12, 8)
    ny = (42,43,34,46)[f]
    line(i, [(54,56),(76,ny)], BLACK, 6); line(i, [(54,56),(76,ny)], (96,56,36), 3)
    p(i, ell(50,58,10,8) | ell(37,59,7.4,6.4), (190,112,50), (136,72,36), 2)
    put(i, ell(48,58,3.4,3.4), (50,26,24)); line(i, [(36,60),(74,ny+1)], (236,226,196))
    p(i, ell(39 if f % 2 else 43,56,3.6,3.4), SKIN, SKIN_S, 2)
    if f == 3:
        for x, y in ((8,14),(70,12)): p(i, ell(x,y+6,3.4,2.6) | rect(x+2,y-4,x+3,y+5) | rect(x+3,y-4,x+6,y-2), GOLD, None, 1)
    return i

# ================= statues =================
def guardian(f):
    i = Image.new("RGBA", (W, H))
    st, ss, hi = (140,136,132), (92,88,94), (176,172,162)
    feet(i, f, (112,108,108), ss, (28,52), 7)
    arch = {q for q in ell(40,36,38,32) - ell(40,42,29,28) if q[1] < Y(40)+M}
    p(i, arch, (168,154,128), (118,104,92))
    for x0, y0, x1, y1 in ((40,4,40,14),(24,9,28,17),(56,9,52,17),(11,19,17,24),(69,19,63,24),(4,30,11,32),(76,30,69,32)):
        line(i, [(x0,y0),(x1,y1)], (100,88,80))
    p(i, poly([(24,40),(56,40),(61,62),(19,62)]), st, ss)
    fy = (54,56,38,60)[f]
    p(i, both(ell(11,fy,9,8.4)), st, ss); put(i, both(ell(9,fy-4,4,1.4)), hi)
    hd = poly([(22,40),(20,24),(26,16),(38,14),(54,16),(60,25),(58,41),(50,46),(30,46)])
    p(i, hd, st, ss); on(i, poly([(26,16),(38,14),(48,16),(38,19),(30,22),(24,23)]), hd, (98,130,74))
    on(i, ell(52,20,4,1.4), hd, hi)
    line(i, [(55,24),(52,30),(56,34)], (66,62,70)); line(i, [(26,40),(29,43)], (66,62,70))
    for x, d in ((31,1),(49,-1)):
        put(i, rect(x-5,26 if f != 2 else 29,x+5,33), BLACK); put(i, ell(x,30 if f != 2 else 31,3,2.6 if f != 2 else 1.3), (92,232,204))
        put(i, ell(x-.6,29.5,1,1), WHITE); line(i, [(x-7*d,23),(x+6*d,27)], BLACK, 3)
    if f == 3: maw(i, f, 40, 41, 10)
    else: line(i, [(30,40),(34,38),(38,41),(42,38),(46,41),(50,38)], BLACK, 2)
    p(i, ell(40,54,5.6,5.6), GOLD, GOLD_S, 2); put(i, rect(39,51,41,57), GOLD_S)
    return i

def pobednik(f):
    i = Image.new("RGBA", (W, H))
    br, bs, hi, pat = (166,122,64), (112,76,46), (218,176,102), (96,146,122)
    p(i, _poly([(20,60),(60,60),(63,70),(17,70)]), (188,178,158), (134,122,112)); put(i, _poly([(20,60),(60,60),(60,61),(20,61)]), (222,214,194))
    p(i, poly([(27,42),(53,42),(50,60),(30,60)]), br, bs)
    line(i, [(40,44),(40,54)], bs); line(i, [(31,47),(38,49)], bs); line(i, [(49,47),(42,49)], bs)
    p(i, poly([(28,54),(52,54),(54,62),(26,62)]), (150,50,48), (106,30,38), 2)
    hx, hy, tx, ty = ((63,44,70,12),(63,45,71,13),(54,14,30,2),(68,48,78,66))[f]
    arm(i, 28,46, 17,52 if f != 3 else 40, br, bs, br)
    # the falcon on his fist
    by = 44 if f != 3 else 31
    p(i, ell(13,by,5,6) | poly([(8,by),(3,by+8 if f != 3 else by-9),(11,by+5)]), (118,82,52), (80,52,40), 2)
    put(i, ell(12,by-3,1.2,1.2), WHITE); put(i, poly([(17,by-3),(20,by-1),(17,by)]), GOLD)
    head(i, 27, 18, 16, br, bs)
    put(i, ell(31,16,6,1.8), hi); put(i, ell(54,33,2.4,3), pat); put(i, ell(26,37,2,1.4), pat)
    eyes(i, f, (32,48), 27, 4.6, bs, (246,232,180))
    put(i, poly([(39,27),(41,27),(43,34),(37,34)]), bs)
    maw(i, f, 40, 38, 8 if f != 3 else 10)
    for x, y in ((22,20),(25,15),(30,11),(36,9)): p(i, both(ell(x,y,3.6,2.4)), (104,148,66), (70,106,52), 1)
    line(i, [(hx,hy),(tx,ty)], BLACK, 7); line(i, [(hx,hy),(tx,ty)], (206,212,222), 4); line(i, [(hx,hy),(tx,ty)], (246,248,250), 1)
    arm(i, 52,46, hx,hy, br, bs, br)
    p(i, ell(hx,hy,5,2.4) if f != 2 else ell(hx,hy,2.4,5), GOLD, GOLD_S, 1)
    return i

def gazda(f):
    i = Image.new("RGBA", (W, H))
    c, cs, dark, steel = (62,44,78), (40,26,54), (36,26,40), (206,210,222)
    feet(i, f, (30,22,30), None, (28,52), 6)
    b = {q for q in ell(40,54,31,14) if q[1] < 65+M}
    p(i, b, c, cs)
    on(i, poly([(30,40),(50,40),(46,62),(34,62)]), b, (232,226,210))
    p(i, poly([(28,44),(52,44),(46,58),(40,62),(34,58)]), (238,234,224), (190,182,182), 1)
    for x, y in ((37,52),(43,49),(40,56)): put(i, ell(x,y,1.6,1.2), (190,58,40))
    lx, ly = ((10,58),(10,57),(9,30),(10,46))[f]; rx, ry = ((70,56),(70,55),(71,30),(71,44))[f]
    arm(i, 16,50, lx,ly, c, cs); arm(i, 64,50, rx,ry, c, cs)
    p(i, ell(rx,ry,5,4.6), SKIN, SKIN_S, 2); p(i, rect(rx-3,ry-2,rx+3,ry), GOLD, None, 1)
    p(i, ell(rx,ry-4,2.6,2.6), (110,206,236), None, 1); put(i, ell(rx-.6,ry-5,.8,.8), WHITE)
    line(i, [(lx,ly),(lx,ly-15)], BLACK, 4); line(i, [(lx,ly),(lx,ly-15)], steel, 2)
    for d in (-3,0,3): line(i, [(lx+d,ly-13),(lx+d,ly-20)], steel)
    p(i, ell(lx,ly,4.4,4), SKIN, SKIN_S, 2)
    head(i, 27, 23, 18); p(i, both(ell(25,38,8,6)) | ell(40,42,14,5), SKIN, SKIN_S, 0)
    hair = (ell(40,19,24,14) - ell(40,29,20,15)) | poly([(20,16),(30,6),(50,6),(60,16),(48,13),(32,13)])
    p(i, hair, dark, (22,14,26), 2); line(i, [(30,9),(46,7)], (96,82,108), 2)
    eyes(i, f, (30,50), 27, 4.8, SKIN_S)
    mouth(i, f, 40, 41, 12)
    nose(i, 33, 4.4)
    p(i, both(poly([(40,34),(50,34),(58,40),(48,40),(40,38)])), dark, None, 1)
    return i

BOSSES = dict(burek=burek, jogurt=jogurt, pecenje=pecenje, cevap=cevap, sarmaBoss=sarma, krofna=krofna, ajvar=ajvar,
              plenkovic=plenkovic, milanovic=milanovic, pasuljFilip=filip1, pasuljFilip2=filip2, savaSom=som,
              queueWarden=warden, kafanaKing=kafana, mostGuardian=guardian, pobednik=pobednik, velikiGazda=gazda)

def sheet(fn):
    out = Image.new("RGBA", (W*4, H))
    for f in range(4):
        S[:] = SQUASH[f]
        im = fn(f)
        x0, y0, x1, y1 = im.getbbox()
        assert x0 > 0 and y0 > 0 and x1 < W, (fn.__name__, f, x0, y0, x1)  # nothing may be cut off
        out.paste(im, (f*W, 0))
    return out

if __name__ == "__main__":
    mode, target = sys.argv[1:3]
    if mode == "build":
        d = os.path.join(target, "assets", "sprites", "bosses")
        for k, fn in BOSSES.items(): sheet(fn).save(os.path.join(d, "boss_%s.png" % k))
    else:
        k = 2
        out = Image.new("RGB", (W*4*k*2+20, (len(BOSSES)+1)//2*H*k), (70,48,42))
        for n, fn in enumerate(BOSSES.values()):
            s = sheet(fn).resize((W*4*k, H*k), Image.NEAREST)
            out.paste(s, ((n % 2)*(W*4*k+20), n//2*H*k), s)
        out.save(target)
    print("ok", len(BOSSES))
