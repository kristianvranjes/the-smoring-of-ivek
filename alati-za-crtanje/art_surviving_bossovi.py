"""Animirani finalni bossovi ostalih pet mapa moda SURVIVING IVEK (Zmaj je u art_surviving.py).
python -P alati-za-crtanje/art_surviving_bossovi.py The-Smoring-of-Ivek-v29 pregled.png
11 sličica 128x108 u 2 reda (obični, 3. faza): hod 0-3, zamah 4-5, napad 6-7, pad 8-10."""
import sys, os
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_surviving_mape import *
G = 104
ZLATO = ('f0c040', 'a87820', 'fff0a0'); LED = ('8ccbe8', '4c86ac', 'e4f8ff'); CRN = ('2a2630', '141018', '4c4656'); BIJ = ('f4f1ea', 'b8b4b8', 'ffffff'); PLAM = ('ff9a30', 'e04a18', 'ffe070')
def tam(c): return (c[1], tuple_dark(c[1]), c[0])
def oko(L, x, y, c, mrt, w=4, h=5):
    if mrt: [L.dot(x+k, y+k, K) or L.dot(x+4-k, y+k, K) for k in range(5)]
    else: L.part(Re(x, y, w, h), (c, tuple_dark(c), 'ffffff')); L.rect(x+w-2, y+1, 2, h-2, K)
def plamen(L, x, y, h, w=4, c=PLAM): L.part(P((x-w, y), (x-w*.6, y-h*.5), (x+1, y-h), (x+w*.7, y-h*.45), (x+w, y)), c)
def satara(L, x, y, a, k=1):
    c, s = cos(a), sin(a); q = lambda u, v: (x+(u*c-v*s)*k, y+(u*s+v*c)*k)
    L.part(C((*q(0, 0), 2.6*k), (*q(12, 0), 2.6*k)), WD); L.part(P(q(12, -5), q(36, -5), q(36, 13), q(14, 13)), ('c4d0e0', '7484a0', 'ffffff'), sh=2); L.part(P(q(15, 9), q(35, 9), q(35, 13), q(15, 13)), ('ffffff', 'b4c8e0', 'ffffff'), line=False); L.dot(*q(32, -1), K)
def trozub(L, x, y, a):
    c, s = cos(a), sin(a); q = lambda u, v: (x+u*c-v*s, y+u*s+v*c)
    L.part(C((*q(-26, 0), 1.7), (*q(28, 0), 1.7)), ZLATO); L.part(C((*q(28, -9), 1.6), (*q(28, 9), 1.6)), ZLATO)
    for v in (-9, 0, 9): L.part(P(q(28, v-2.4), q(44 if v else 48, v), q(28, v+2.4)), ('d8dce8', '848ca4', 'ffffff'))

# ---------- ljudski kostur: Deda, Mesar, Djavo ----------
def covjek(tko, f, f3):
    if f == 10:                                   # lezi: uspravan lik polozen za 90 stupnjeva
        a = covjek(tko, 11, f3).rotate(90, expand=True); a = a.crop(a.getbbox()); o = Image.new('RGBA', (BW, BH)); o.paste(a.crop((0, 0, min(BW, a.width), a.height)), (max(0, (BW-a.width)//2), G+3-a.height)); return o
    L = Lik(BW, BH); mrt = f > 7; ph = f/4*2*pi; hod = f < 4
    dy = [0, -2, 0, -2, 0, 2, 3, 4, 2, 17, 0, 6][f]; lean = [0, 1, 0, 1, -5, -7, 9, 8, -7, 5, 0, 0][f]
    hx, hy, cx, cy = 56, 74+min(dy, 12), 56+lean*.5, 53+dy; gx, gy = 61+lean, 29+dy
    ax, ay, bx, by = cx-15, cy-6, cx+16, cy-5     # blize i dalje rame
    ruka = (ax-14, ay-23) if f in (4, 5) else (cx+36, cy-6) if f == 6 else (cx+33, cy+9) if f == 7 else (ax-5, ay+22+(f % 2)*2)
    lakat = (ax-13, ay-7) if f in (4, 5) else (ax+14, ay+9) if f in (6, 7) else (ax-8, ay+11)
    if tko == 'davo' and f in (4, 5): ruka, lakat = (ax-15, ay+3), (ax-12, ay+13)
    druga = (bx+13, by+15-(f % 2)*2) if f not in (6, 7) else (bx+3, by+20)
    if tko == 'deda': kaput = ('b0242c', '6a1220', 'e0524c') if not f3 else ('2c6ca4', '173c68', '64b0e0'); koza = ('d8a088', '9a6050', 'f4ccb4') if not f3 else ('9ac4e0', '5a84a8', 'd8f0ff')
    if tko == 'mesar': kaput = ('4a5870', '2a3446', '74849c') if not f3 else ('5a2430', '321018', '8c3c44'); koza = ('9cc8e0', '5c88ac', 'd4f0ff') if not f3 else ('e0543c', '94281e', 'ff9468')
    if tko == 'davo': kaput = CRN; koza = ('c8322c', '7c1822', 'f06a50') if not f3 else ('3a2028', '1c0e14', '6c3c44')
    # iza tijela
    if tko == 'deda':
        L.part(C((cx-24, cy+12, 17), (cx-20, cy-4, 11), (cx-15, cy-12, 5)), ('8a5a34', '54321c', 'b8844c'), sh=3); L.part(Re(cx-34, cy+7, 10, 9), ('c08a50', '7c5430', 'e8b880')); L.part(Re(cx-31, cy-21, 11, 10), ('3a5cb0', '203670', '7a9ce8')); L.rect(cx-27, cy-21, 3, 10, 'f0d060')
    if tko == 'davo':
        for s in (1, -1):
            wx, wy, u = cx+s*8, cy-8, [0, 5, 9, 4, -6, -9, 8, 6, 10, 18, 0, 10][f]; m = L.part(P((wx, wy), (wx+s*20, wy-24+u), (wx+s*42, wy-26+u), (wx+s*36, wy-8+u*.7), (wx+s*37, wy+8+u*.5), (wx+s*24, wy+3), (wx+s*16, wy+14)), ('6c2440', '3c1026', '98405c') if s < 0 else tam(('6c2440', '3c1026', '98405c')), sh=2)
            [L.part(C((wx+s*20, wy-24+u, 1.5), (*q, .7)), koza, line=False) for q in ((wx+s*42, wy-26+u), (wx+s*37, wy+8+u*.5), (wx+s*24, wy+3))]
        t = sin(ph)*3 if hod else 0; L.part(C((hx-8, hy+4, 3.4), (hx-26, hy+14, 2.6), (hx-38, hy+4+t, 1.8)), koza); L.part(P((hx-44, hy+4+t), (hx-39, hy-8+t), (hx-33, hy+5+t)), koza)
    # dalja ruka
    L.part(C((bx, by, 6), (bx+9, by+9, 5), (*druga, 4.4)), tam(kaput) if tko != 'davo' else tam(koza), sh=2); L.part(El(druga[0], druga[1]+1, 4.4, 4.4), tam(koza))
    if tko == 'mesar': L.part(C((druga[0], druga[1]+4, 1.4), (druga[0]+1, druga[1]+13, 1.4), (druga[0]+7, druga[1]+17, 1.3), (druga[0]+11, druga[1]+11, .9)), MET)
    if tko == 'davo' and not mrt: boca(L, int(druga[0])-1, int(druga[1])+4, ZEL, 11)
    # noge
    for off, near, x in ((pi, 0, hx+10), (0, 1, hx-10)):
        q = ph+off; fx = x+(cos(q)*6 if hod else (4 if near else 2)); fy = G-4-(max(0, sin(q))*5 if hod else 0); c = {'deda': CRN, 'mesar': ('343c4c', '1c222e', '566278'), 'davo': ('4a2c28', '281614', '74483e')}[tko]; c = c if near else tam(c)
        if f == 9: fx = x+(12 if near else -6)
        if tko == 'davo': L.part(C((x, hy+4, 8), (x-4, (hy+fy)/2+4, 5.5), (fx, fy-4, 4)), c, sh=2); L.part(P((fx-5, fy+3), (fx-3, fy-3), (fx+5, fy-3), (fx+8, fy+3)), CRN)
        else: L.part(C((x, hy+6, 8), (fx, fy-4, 6.5)), c, sh=2); L.part(C((fx-3, fy, 4.4), (fx+7, fy+.4, 3.8)), CRN)
    # trup
    if tko == 'deda':
        m = L.part(P((cx-18, cy-11), (cx+17, cy-11), (hx+21, hy+4), (hx+25, hy+18), (hx-25, hy+18), (hx-22, hy+4)), kaput, sh=3); L.part(C((hx-23, hy+17, 4), (hx, hy+19, 4), (hx+23, hy+17, 4)), BIJ, sh=2); L.part(P((cx+4, cy-8), (cx+11, cy-8), (hx+12, hy+15), (hx+4, hy+15)), BIJ, line=False, sh=1)
        L.part(P((cx-21, hy-5), (cx+21, hy-5), (hx+22, hy+2), (hx-23, hy+2)), CRN); L.part(Re(hx+2, hy-7, 12, 11), ZLATO); L.rect(hx+6, hy-3, 4, 3, '2a1a10')
    if tko == 'mesar':
        L.part(C((hx, hy, 21), (cx, cy, 18)), kaput, sh=3); m = L.part(P((cx-8, cy-12), (cx+17, cy-12), (hx+22, hy+2), (hx+20, hy+20), (hx-13, hy+20), (hx-15, hy)), ('ece4d4', 'b0a490', 'ffffff'), sh=2)
        [L.paint(m, El(cx+u, cy+v, r, r*.7), 'b84038' if not f3 else 'ff8a30') for u, v, r in ((-1, 0, 4), (12, 9, 5), (2, 24, 5), (14, 30, 3))]; L.rect(hx-14, hy+1, 35, 2, '8a7a64'); L.part(Re(hx-1, hy+5, 14, 9), ('d8ccb4', 'a08e74', 'f4ecd8'))
    if tko == 'davo':
        L.part(C((hx, hy, 16), (cx, cy, 16)), koza, sh=3); L.part(P((cx-18, cy-12), (cx-4, cy-12), (hx-1, hy+9), (hx-18, hy+9)), kaput, sh=2); L.part(P((cx+19, cy-11), (cx+12, cy-11), (hx+9, hy+9), (hx+18, hy+8)), kaput, sh=2); [L.rect(cx+3, hy-12+q*5, 7, 1, koza[1]) for q in range(3)]
        for q in range(9): t = q/8; L.rect(cx-6+t*20, cy-10+sin(t*pi)*8, 2, 2, 'ffd23e' if q % 2 else 'c88a1c')
        L.part(El(cx+4, cy, 3, 3), ZLATO); L.part(Re(hx-17, hy+7, 35, 5), WD); L.part(Re(hx+1, hy+6, 7, 7), ZLATO)
    if f3 and tko != 'deda': [L.paint(L.mask(C((hx, hy, 17), (cx, cy, 15))), Ln(*q), 'ffb040') for q in ((hx-14, hy-12, hx-8, hy-4, hx-12, hy+3, hx-6, hy+9), (cx+6, cy-9, cx+11, cy-1, cx+7, cy+5))]
    # glava
    if tko == 'davo':
        for s in (1, -1): L.part(C((gx+s*8, gy-8, 4), (gx+s*18, gy-14, 3), (gx+s*20, gy-27, 1)), (('e2d2ac', '9a8460', 'fff4d4') if not f3 else PLAM))
        L.part(P((gx-11, gy-1), (gx-24, gy-8), (gx-12, gy+6)), koza)
    L.part(C((gx-2, gy-1, 13), (gx+3, gy+2, 13)), koza, sh=2); mr = mrt and f != 8
    if tko == 'davo':
        L.part(P((gx-13, gy-6), (gx-6, gy-16), (gx+3, gy-13), (gx+12, gy-15), (gx+14, gy-6), (gx+3, gy-9)), CRN); L.part(P((gx-1, gy+11), (gx+10, gy+11), (gx+7, gy+22)), CRN)
    if tko == 'mesar': L.part(C((gx-9, gy+8, 5), (gx+3, gy+13, 6), (gx+13, gy+8, 4.5)), ('5c6478', '363c4c', '8c96ac') if not f3 else ('3a2428', '1e1014', '6c444a'), sh=2)
    if tko == 'deda': L.part(P((gx-13, gy+3), (gx+15, gy+3), (gx+16, gy+14), (gx+10, gy+26), (gx+4, gy+33), (gx-4, gy+25), (gx-12, gy+15)), ('d4d8e4', '8c94ac', 'ffffff') if not f3 else LED, sh=2); [L.part(C((gx+4+s*2, gy+7, 3), (gx+4+s*9, gy+9, 1.6)), BIJ) for s in (1, -1)]
    oc = {'deda': 'ff5a48' if not f3 else '8cf4ff', 'mesar': 'fff0c0' if not f3 else 'ffe040', 'davo': 'ffd84c' if not f3 else 'ff7a28'}[tko]
    for x in (gx-3, gx+7): oko(L, int(x), int(gy-3), oc, mr)
    if not mr: L.part(P((gx-5, gy-7), (gx+3, gy-3), (gx+3, gy-1), (gx-5, gy-4)), CRN if tko != 'deda' else BIJ, line=False); L.part(P((gx+15, gy-7), (gx+7, gy-3), (gx+7, gy-1), (gx+15, gy-4)), CRN if tko != 'deda' else BIJ, line=False)
    L.part(El(gx+6, gy+4, 3, 2.4), (koza[2], koza[0], 'ffffff'))
    if tko != 'deda' or f in (4, 5, 6, 7): w = 5 if f in (6, 7) else 3; L.part(Re(gx, gy+8, 13, w), ('4a0e18', '2a0810', '7c1c28')); [L.rect(gx+1+q*3, gy+8, 2, 2, 'fff6e4') for q in range(4)]
    if tko == 'deda':
        L.part(P((gx-13, gy-6), (gx-9, gy-19), (gx+4, gy-24), (gx-14, gy-22), (gx-25, gy-10+(f % 2)*2), (gx-20, gy-8), (gx-14, gy-13), (gx+15, gy-6)), kaput, sh=2); L.part(P((gx-13, gy-6), (gx-10, gy-19), (gx+3, gy-24), (gx+12, gy-17), (gx+15, gy-6)), kaput, sh=2); L.part(C((gx-12, gy-7, 3.6), (gx+15, gy-7, 3.6)), BIJ, sh=2); L.part(El(gx-23, gy-7+(f % 2)*2, 5, 5), BIJ, sh=2)
        if f3: [L.part(P((x-4, y), (x+u, y-h), (x+4, y+1)), LED) for x, y, h, u in ((cx-17, cy-9, 17, -5), (cx-10, cy-11, 12, -2), (cx+18, cy-9, 15, 5), (gx+2, gy-22, 9, 1))]
    if tko == 'mesar':
        c = LED if not f3 else PLAM; [L.part(P((gx-13+q*7, gy-9), (gx-10+q*7, gy-(20, 25, 29, 24)[q]), (gx-6+q*7, gy-9)), c, sh=2) for q in range(4)]; L.part(Re(gx-13, gy-12, 29, 5), c); [L.part(P((x-4, y), (x+u, y-h), (x+4, y+1)), c) for x, y, h, u in ((cx-17, cy-10, 15, -4), (cx+18, cy-9, 13, 4))]
    # bliza ruka i ono sto drzi
    rx, ry = ruka; drzi = not mrt and f != 7
    if tko == 'davo' and not mrt: trozub(L, rx, ry, {4: -1.7, 5: -1.8, 6: .1, 7: .75}.get(f, -1.8))
    if tko == 'mesar' and drzi: satara(L, rx, ry, {4: -2.2, 5: -2.5, 6: -.3}.get(f, -2.3))
    if tko == 'deda' and f in (4, 5, 6): L.part(Re(rx-8, ry-19, 17, 16), ('2a7a4c', '164a2c', '5cb87c') if f3 else ('c1272e', '7c1420', 'f06a60')); L.rect(rx-1, ry-19, 3, 16, 'f0d060'); L.rect(rx-8, ry-12, 17, 3, 'f0d060')
    L.part(C((ax, ay, 7.4), (*lakat, 6), (rx, ry, 5)), kaput if tko != 'davo' else koza, sh=2)
    if tko == 'deda': L.part(El((rx*3+lakat[0])/4, (ry*3+lakat[1])/4, 5.6, 5.6), BIJ, sh=2)
    L.part(El(rx, ry, 5, 5), koza if tko != 'deda' else CRN, sh=1)
    if tko == 'davo': L.part(C((ax-1, ay-2, 6), (ax+1, ay+2, 6)), kaput, sh=2)
    if f3 and tko != 'deda' and not mrt: [plamen(L, x, y, 9+(f*3+q*5) % 6) for q, (x, y) in enumerate(((cx-17, cy-13), (cx+19, cy-12), (hx-20, hy+12)))]
    return L.done()

def som(f, f3):
    if f == 10: a = som(11, f3).transpose(Image.Transpose.FLIP_TOP_BOTTOM); a = a.crop(a.getbbox()); o = Image.new('RGBA', (BW, BH)); o.paste(a, ((BW-a.width)//2, G+3-a.height)); return o
    L = Lik(BW, BH); ph = f/4*2*pi; hod = f < 4; mrt = f > 7; puni, val = f in (4, 5), f in (6, 7)
    c = ('2f6c74', '183c48', '5ca49c') if not f3 else ('4a3478', '281a48', '8460bc'); tr = ('c8d0a0', '88946c', 'eef4d0') if not f3 else ('d8a8e0', '8c5c9c', 'ffdcff'); alg = ('3f9a50', '215c34', '80d080'); sv = ('ffd860', 'e09020', 'ffffd0') if not f3 else ('8cf4ff', '3a9ad0', 'ffffff')
    dy = [0, -3, 0, -3, 0, -2, 3, 2, 3, 14, 0, 0][f]; x0, y0 = 58+[0, 0, 0, 0, -4, -6, 6, 5, -4, 0, 0, 0][f], 58+dy; b = 3 if puni else 0
    w = sin(ph)*5 if hod else (4 if val else 0)
    L.part(P((x0-30, y0+4), (x0-54, y0-22+w), (x0-46, y0+2), (x0-55, y0+24+w), (x0-28, y0+14)), c, sh=2); [L.part(Ln(x0-34, y0+7, x0-50, y0+q+w), c[1], line=False) if 0 else L.rect(x0-46, y0+q, 9, 1, c[1]) for q in (-6, 3, 12)]
    L.part(P((x0-20, y0-24), (x0-26, y0-44+w*.5), (x0-10, y0-37), (x0-4, y0-46+w*.5), (x0+6, y0-26)), tam(c), sh=2)
    for off, near, x in ((pi, 0, x0+14), (0, 1, x0-12)):
        q = ph+off; fx = x+(cos(q)*7 if hod else 3); fy = G-4-(max(0, sin(q))*6 if hod else 0); k = c if near else tam(c)
        L.part(C((x, y0+22, 7), (fx, fy-4, 5)), k, sh=2); L.part(P((fx-7, fy+4), (fx-2, fy-4), (fx+5, fy-3), (fx+14, fy+1), (fx+11, fy+4)), k)
    L.part(C((x0-20, y0+4, 23+b*.6), (x0, y0, 30+b), (x0+16, y0+2, 26+b)), c, sh=4); m = L.part(C((x0-14, y0+20, 11), (x0+4, y0+21, 14), (x0+20, y0+18, 13)), tr, line=False, sh=2)
    [L.part(El(x0+u, y0+v, r, r*.7), c[1:2]*2+(c[0],), line=False) for u, v, r in ((-26, -8, 4), (-14, -17, 5), (-34, 4, 3), (0, -22, 4), (-20, 2, 3))]
    if f3: [L.paint(L.mask(C((x0-20, y0+4, 22), (x0+10, y0, 27))), Ln(*[v for u in q for v in (x0+u[0], y0+u[1])]), '8cf4ff') for q in (((-32, -6), (-24, 0), (-28, 6), (-18, 12)), ((-10, -24), (-6, -16), (-12, -10), (-4, -4)))]
    # usta
    o = {4: 3, 5: 2, 6: 20, 7: 23, 8: 12, 9: 8, 11: 10}.get(f, 8 if f % 2 else 6); my = y0+4; L.part(P((x0+2, my), (x0+43+b, my-2), (x0+42+b, my+o*.8), (x0+32, my+o+3), (x0+10, my+o+1)), ('7a1c30', '440c1c', 'a83c50') if not val else ('4cb8d8', '1c7098', 'c4f4ff'), sh=2)
    if not puni: [L.part(P((x0+6+q*6, my-1), (x0+11+q*6, my-1), (x0+8.5+q*6, my+6)), KOST, line=False) for q in range(6)]; o > 9 and [L.part(P((x0+13+q*6, my+o+1), (x0+18+q*6, my+o+1), (x0+15.5+q*6, my+o-5)), KOST, line=False) for q in range(4)]
    # brkovi, oko, peraja
    s = w*.8; [L.part(C((x0+38, my-4+q*3, 2), (x0+52, my-10+q*14+s, 1.5), (x0+61, my+2+q*20+s, .9)), c) for q in (0, 1)]; L.part(C((x0+8, my+14, 2), (x0+2, my+28+s, 1)), c)
    ex, ey = int(x0+20), int(y0-17); L.part(El(ex, ey, 8, 7.4), ('f4e8a0', 'b89c40', 'ffffff') if not f3 else ('ffe040', 'ff8020', 'ffffd0'), sh=2)
    if mrt and f != 8: [L.dot(ex-3+k, ey-3+k, K) or L.dot(ex+3-k, ey-3+k, K) or L.dot(ex-2+k, ey-3+k, K) for k in range(7)]
    else: L.part(El(ex+3, ey, 2.4, 4), (K and '160a0a', '160a0a', '160a0a'), line=False); L.part(P((ex-10, ey-10), (ex+10, ey-5), (ex+10, ey-2), (ex-9, ey-5)), tam(c))
    fy = y0+12; L.part(P((x0-12, fy), (x0-30, fy+4-w), (x0-26, fy+12-w), (x0-31, fy+20-w), (x0-6, fy+12)), c, sh=2); [L.part(C((x0+u, y0-24+v, 2.2), (x0+u-4, y0-10+v, 1.8), (x0+u, y0+v, 1)), alg) for u, v in ((-24, 6), (-6, 0))]
    # svjetiljka
    lx, ly = x0+38+s*.3, y0-38-(4 if puni else 0)+(12 if mrt else 0); L.part(C((x0+6, y0-26, 3), (x0+16, y0-43, 2), (lx-3, ly-3, 1.4)), c); L.part(El(lx, ly+2, 6 if not puni else 8, 6 if not puni else 8), sv if not mrt else KAM, sh=2)
    if val: [L.part(El(x0+50+(q*7+f*3) % 14, my+q*5-4, 3-q % 2, 3-q % 2), ('8ce0f4', '3a98c0', 'ffffff')) for q in range(6)]
    return L.done()

def nepoznati(f, f3):
    L = Lik(BW, BH); ph = f/4*2*pi; mrt = f > 7; zam, nap = f in (4, 5), f in (6, 7)
    c = ('3a2c68', '1c1440', '6450a0') if not f3 else ('d8d0f0', '9484c0', 'ffffff'); un = ('120c24', '08040f', '2c2048'); zv = 'd8c8ff' if not f3 else 'e040a0'; jez = ('a45cf0', '5c2c98', 'e8c8ff') if not f3 else ('ff5aa8', 'a01c60', 'ffd0e8'); ru = ('5c48a0', '342468', '8c78d0') if not f3 else ('b8a8e0', '7464a8', 'f0e8ff')
    if f == 10:                                   # ostane samo prazan plast
        L.part(P((22, G+2), (30, G-12), (46, G-20), (60, G-15), (76, G-24), (92, G-10), (106, G+2)), c, sh=4); L.part(El(76, G-10, 11, 8), un); [L.part(P((x, G+2), (x+5, G-3), (x+10, G+2)), tam(c), line=False) for x in (34, 58, 88)]; [L.part(El(x, y, 2, 2), jez) for x, y in ((40, 76), (62, 66), (84, 72), (96, 58))]; return L.done()
    dy = (sin(ph)*3 if f < 4 else [-4, -7, 0, 2, 3, 20][f-4]); cx, cy = 60+[0, 0, 0, 0, -3, -4, 5, 4, -5, -2][f], 52+dy; gx, gy = cx+4, cy-24
    # planeti u orbiti
    for q in range(3):
        a = f*.5+q*2.1; x, y = cx+cos(a)*52, cy-12+sin(a)*17
        if not mrt: L.part(El(x, y, 5-q, 5-q), (('e8a04c', '9a5a28', 'ffd49a'), ('4cb8e0', '1c6490', 'c4f4ff'), ('7cd8b8', '3c8a78', 'd8fff0'))[q])
    # straznje ruke
    def ruke(near):
        for s in (1, -1):
            for v in ((0,) if near else (1,)):
                sx, sy = cx+s*15, cy-6+v*10
                if zam: e, h = (sx+s*17, sy-6-v*4), (sx+s*21, sy-26+v*16)
                elif nap: e, h = (sx+s*14, sy+4), (sx+s*(12+v*14), sy+15+v*2)
                elif mrt: e, h = (sx+s*12, sy+14), (sx+s*17, sy+28)
                else: e, h = (sx+s*17, sy+5+v*4), (sx+s*(15+v*8), sy+21+v*4+sin(ph+v)*3)
                L.part(C((sx, sy, 6), (*e, 4.6), (*h, 3.6)), ru if near else tam(ru), sh=2); [L.part(P((h[0]+s*u-2, h[1]+1), (h[0]+s*(u+2), h[1]+9), (h[0]+s*u+2, h[1]+1)), ru if near else tam(ru)) for u in (-3, 1, 5)]
    ruke(0)
    r = 7 if f < 4 else 4; dn = min(G+1, cy+50); L.part(P((cx-17, cy-14), (cx+17, cy-14), (cx+25, cy+22), (cx+30, dn-6), (cx+21, dn-12+r), (cx+14, dn), (cx+5, dn-10), (cx-3, dn+2), (cx-11, dn-11), (cx-19, dn), (cx-24, dn-12+r), (cx-31, dn-5), (cx-25, cy+20)), c, sh=4)
    L.part(P((cx-4, cy-10), (cx+12, cy-10), (cx+14, cy+20), (cx+5, dn-14), (cx-6, cy+22)), un, line=False)
    for u, v in ((-17, 4), (-14, 26), (20, 14), (17, 34), (-22, 38), (4, 30)): L.rect(cx+u-1, cy+v, 3, 1, zv); L.rect(cx+u, cy+v-1, 1, 3, zv)
    k = 9 if zam else 7; L.part(El(cx+4, cy+7, k, k), jez, sh=2); L.part(El(cx+4, cy+7, k-3, k-3), un, line=False); f3 and L.part(El(cx+4, cy+7, 2, 2), ('ffffff', 'ffd0e8', 'ffffff'), line=False)
    L.part(P((gx-17, gy+13), (gx-19, gy-3), (gx-11, gy-17), (gx+3, gy-24), (gx+14, gy-15), (gx+19, gy), (gx+16, gy+14), (gx, gy+19)), c, sh=3); L.part(El(gx+3, gy+1, 12.5, 13), un)
    for x in (gx-3, gx+9):
        y = gy
        if mrt and f == 9: L.rect(x-3, y, 6, 1, zv)
        else: L.part(P((x, y-7), (x+1.6, y-1.6), (x+6, y), (x+1.6, y+1.6), (x, y+7), (x-1.6, y+1.6), (x-6, y), (x-1.6, y-1.6)), (zv, jez[0], 'ffffff'), line=False)
    nap and L.part(El(gx+3, gy+9, 4, 2.4), jez)
    ruke(1)
    if nap: q = 11+f % 2*2; L.part(El(cx+4, cy+17, q, q*.9), jez, sh=2); L.part(El(cx+4, cy+17, q-4, q*.9-4), ('0a0614', '04020a', '1c1030'), line=False)
    return L.done()

# ---------- ono sto lete ----------
def fx_satara(): L = Lik(48, 48); satara(L, 6, 20, 0, .95); return L.im
def fx_val():
    fr = []
    for q in range(2):
        L = Lik(32, 36); v = ('3a9cc4', '1c5c80', '9ce4f8'); L.part(P((1, 34), (3, 18-q), (9, 7), (19, 3+q), (28, 8), (30, 16), (24, 13), (20, 17), (23, 25), (31, 34)), v, sh=3); L.part(C((9, 8, 2), (18, 4+q, 2.4), (27, 9, 2)), ('f0fcff', '9cd4e8', 'ffffff'), line=False); L.part(C((8, 28, 1), (14, 20+q, 1)), ('9ce4f8', '5cb8d8', 'ffffff'), line=False); fr.append(L.im)
    return strip2(fr)
def fx_rupa():
    fr = []
    for q in range(4):
        L = Lik(80, 80); D0 = L.im.load()
        for y in range(80):
            for x in range(80):
                d = math.hypot(x-39.5, y-39.5); a = math.atan2(y-39.5, x-39.5); s = sin(a*3+d*.28+q*pi/2)
                if d < 13: D0[x, y] = rgb('05020c')
                elif d < 15.5: D0[x, y] = rgb('ffe8ff')
                elif d < 38 and s > -.1+(d-15)/26: D0[x, y] = rgb('a45cf0' if d < 24 else '6a38b0' if d < 31 else '3c2070')
        fr.append(L.im)
    return strip2(fr)
def strip2(fr): o = Image.new('RGBA', (sum(a.width for a in fr), fr[0].height)); [o.paste(a, (i*fr[0].width, 0)) for i, a in enumerate(fr)]; return o
BOSS = ['deda', 'mesar', 'som', 'davo', 'nepoznati']
def slicica(n, f, r): return som(f, r) if n == 'som' else nepoznati(f, r) if n == 'nepoznati' else covjek(n, f, r)
if __name__ == '__main__':
    with Pool(min(4, os.cpu_count() or 1)) as pool: S = pool.starmap(slicica, [(n, f, r) for n in BOSS for r in (0, 1) for f in range(11)])
    pre = Image.new('RGB', (11*BW, 5*2*BH), (70, 62, 80))
    for i, n in enumerate(BOSS):
        o = Image.new('RGBA', (BW*11, BH*2)); [o.paste(S[i*22+q], (q % 11*BW, q//11*BH)) for q in range(22)]; save(o, 'boss_'+n+'_list'); pre.paste(o, (0, i*2*BH), o)
    for n, im in (('fx_satara', fx_satara()), ('fx_val', fx_val()), ('fx_rupa', fx_rupa())): save(im, n)
    if len(sys.argv) > 2: pre.save(sys.argv[2])
