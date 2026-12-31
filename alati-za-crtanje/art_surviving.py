"""Slike za SURVIVING IVEK: petovi, Zmaj i Zadnja kafana.
python -P alati-za-crtanje/art_surviving.py The-Smoring-of-Ivek-v29 pregled.png
Petovi: 12 sličica 56x40 (stoji 2, hod 6, sjedi 2, napad 2). Zmaj: 11 sličica 128x108 u 2 reda (obični, 3. faza)."""
import sys, os, math, random
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageChops
OUT = os.path.join(sys.argv[1], 'assets', 'surviving')
rgb = lambda h, a=255: tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (a,)
K = rgb('160a0a')
sin, cos, pi = math.sin, math.cos, math.pi

# ---------- osnovni alat: dio tijela sa sjenom, pa obrub oko svega ----------
class Lik:
    def __init__(s, w, h): s.w, s.h = w, h; s.im = Image.new('RGBA', (w, h)); s.p = s.im.load()
    def mask(s, f): m = Image.new('1', (s.w, s.h)); f(ImageDraw.Draw(m)); return m
    def part(s, f, c, line=True, sh=1):
        """c = (osnovna, tamna, svijetla); f crta oblik u masku"""
        m = s.mask(f); q = m.load(); b, d, l = (rgb(x) for x in c); W, H = s.w, s.h
        on = lambda x, y: 0 <= x < W and 0 <= y < H and q[x, y]
        x0, y0, x1, y1 = m.getbbox() or (0, 0, 0, 0); xs = range(max(0, x0-1), min(W, x1+1)); ys = range(max(0, y0-1), min(H, y1+1))
        if line:
            for y in ys:
                for x in xs:
                    if not q[x, y] and s.p[x, y][3] and (on(x-1, y) or on(x+1, y) or on(x, y-1) or on(x, y+1)): s.p[x, y] = tuple(int(v*.55) for v in d[:3]) + (255,)
        for y in ys:
            for x in xs:
                if q[x, y]:
                    s.p[x, y] = d if any(not on(x, y+i) or not on(x+i, y+i//2) for i in range(1, sh+1)) else l if not on(x, y-1) or not on(x-1, y-1) else b
        return m
    def paint(s, m, f, c):
        q = m.load(); k = s.mask(f); r = k.load(); c = rgb(c); x0, y0, x1, y1 = k.getbbox() or (0, 0, 0, 0)
        for y in range(y0, y1):
            for x in range(x0, x1):
                if q[x, y] and r[x, y]: s.p[x, y] = c
    def dot(s, x, y, c):
        x, y = round(x), round(y)
        if 0 <= x < s.w and 0 <= y < s.h: s.p[x, y] = rgb(c) if isinstance(c, str) else c
    def rect(s, x, y, w, h, c):
        for j in range(round(h)):
            for i in range(round(w)): s.dot(round(x)+i, round(y)+j, c)
    def done(s):
        o = s.im.copy(); q = o.load()
        for y in range(s.h):
            for x in range(s.w):
                if not s.p[x, y][3] and any(0 <= x+i < s.w and 0 <= y+j < s.h and s.p[x+i, y+j][3] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))): q[x, y] = K
        return o
def circ(d, x, y, r): d.ellipse((x-r, y-r, x+r, y+r), fill=1)
def caps(d, *pts):
    for (x0, y0, r0), (x1, y1, r1) in zip(pts, pts[1:]):
        n = int(max(abs(x1-x0), abs(y1-y0)))*2+1
        for i in range(n+1): t = i/n; circ(d, x0+(x1-x0)*t, y0+(y1-y0)*t, r0+(r1-r0)*t)
C = lambda *p: (lambda d: caps(d, *p))
P = lambda *p: (lambda d: d.polygon(p, fill=1))

# ---------- petovi ----------
PW, PH, GY = 56, 40, 37
POSE = [('idle', 0), ('idle', 1)] + [('walk', i) for i in range(6)] + [('sit', 0), ('sit', 1), ('att', 0), ('att', 1)]
QUAD = {
 'macka': dict(c=('ec8a2c', 'b45a18', 'ffb45c'), leg=6, r=(5.6, 5.4), head=7, ear='tri', tail='cat', belly='ffd9a4', muz='ffe9cc', eye='4fae4a', mark='stripe', dark='b8581a'),
 'tux':   dict(c=('3a3848', '22202c', '5c5a72'), leg=6, r=(5.6, 5.4), head=7, ear='tri', tail='cat', belly='f4f1ea', muz='f4f1ea', eye='f2c63c', sock='f4f1ea', dark='22202c'),
 'pas':   dict(c=('b0713a', '7a4720', 'd6985a'), leg=7, r=(6, 6.6), head=7, ear='flop', tail='up', belly='e8bd84', muz='e8bd84', eye='2a1a14', collar='d8322c', snout=5, dark='7a4720'),
 'vuk':   dict(c=('8a92a4', '586074', 'b8c0d0'), leg=8, r=(6, 7), head=7, ear='tall', tail='bush', belly='dfe4ec', muz='dfe4ec', eye='f2c63c', snout=6, dark='586074', mark='mane'),
 'koza':  dict(c=('efe8da', 'b9ab98', 'ffffff'), leg=9, r=(6.4, 6.4), head=6, ear='side', tail='stub', belly='efe8da', muz='d9c4ae', eye='c88a1c', snout=5, hoof='4a3a34', horn=1, collar='c8963c', dark='b9ab98'),
 'svinja':dict(c=('f2a0ae', 'c46c80', 'ffc8d0'), leg=4, r=(8.4, 8), head=7, ear='fold', tail='curl', belly='f2a0ae', muz='ffb9c4', eye='2a1a14', snout=4, disc=1, hoof='7c4450', dark='c46c80'),
}
def quad(n, pose, i):
    o = QUAD[n]; L = Lik(PW, PH); c = o['c']; far = (c[1], tuple_dark(c[1]), c[1]); leg = o['leg']; ph = i/6*2*pi
    r0, r1 = o['r']; top = GY-leg-r0*.7; bob = 0; hx, hy = 34, top-7; rear, fr = (14, top), (27, top); tw = 0; mouth = 0; look = 0
    if pose == 'idle': bob = i*.8; tw = i*2
    if pose == 'walk': bob = -abs(sin(ph))*1.6; tw = sin(ph)*2.5
    if pose == 'sit': rear = (17, GY-r0-.5); fr = (26, top+1); hx -= 2; hy += 1; tw = i*3; look = i
    if pose == 'att': k = 1 if i else -1; rear = (14-k, top+(0 if i else 2.5)); fr = (27+k*2, top+(-2.5 if i else 2.5)); hx += k*3; hy += -1 if i else 5; mouth = i; tw = 3
    rear = (rear[0], rear[1]+bob*.6); fr = (fr[0], fr[1]+bob); hy += bob*1.2
    bx, by = rear
    # rep
    t = o['tail']; tc = c
    if t == 'cat': pts = [(bx-4, by-1, 1.6), (bx-9, by-3+tw*.3, 1.6), (bx-11-tw*.3, by-9, 1.6), (bx-8+tw*.6, by-14, 1.4)] if pose != 'sit' else [(bx-4, GY-2, 1.6), (bx-10, GY-2, 1.6), (bx-12, GY-5-tw, 1.4)]
    elif t == 'up': pts = [(bx-5, by-2, 1.8), (bx-9+tw*.4, by-7, 1.6), (bx-8+tw, by-12, 1.2)]
    elif t == 'bush': pts = [(bx-5, by, 2), (bx-10, by+3+tw*.4, 3), (bx-13, by+8+tw*.4, 1.4)]
    elif t == 'stub': pts = [(bx-5, by-3, 1.6), (bx-9, by-6-tw*.4, 1.4)]
    else: pts = [(bx-7, by-2, 1), (bx-10, by-4, 1), (bx-9, by-7+tw*.2, 1), (bx-11, by-6, 1)]
    if n == 'svinja': L.part(lambda d: d.arc((bx-13, by-8+tw*.3, bx-6, by-1+tw*.3), 60, 380, fill=1, width=2), c)
    else: L.part(C(*pts), tc)
    if n == 'vuk': circ_m = L.mask(lambda d: circ(d, pts[-1][0], pts[-1][1], 2.6)); L.paint(L.mask(C(*pts)), lambda d: circ(d, pts[-1][0], pts[-1][1], 3), 'dfe4ec')
    # noge
    hoof = o.get('hoof'); sock = o.get('sock')
    def noga(x, y, off, near, front):
        w = 2 if n != 'svinja' else 2.4; col = c if near else far; fx, fy, kx = x, GY-1.4, x
        if pose == 'walk': a = ph+off; fx = x+cos(a)*4.2; fy -= max(0, sin(a))*3.6; kx = x+cos(a)*1.4+(-1 if front else 1)
        if pose == 'att' and i: fx = x+(8 if front else -6); fy = GY-(6 if front else 2)
        if pose == 'att' and not i: fx = x+(3 if front else 2)
        L.part(C((x, y, w+.3), (kx, (y+fy)/2, w-.2), (fx, fy, w-.4)), col)
        for q in range(-1, 3): L.dot(fx+q, fy+1, hoof or sock or (c[2] if near else c[0]))
        if hoof or sock:
            for q in range(-1, 2): L.dot(fx+q, fy, hoof or sock)
    noga(fr[0]+2, fr[1]+2, pi, 0, 1)
    if pose != 'sit': noga(rear[0]+2.5, rear[1]+2, 0, 0, 0)
    # tijelo
    body = C((rear[0], rear[1], r0), ((rear[0]+fr[0])/2, (rear[1]+fr[1])/2, (r0+r1)/2-.3), (fr[0], fr[1], r1)); m = L.part(body, c, sh=2)
    L.paint(m, C((rear[0]+3, rear[1]+r0, 1.6), (fr[0]+2, fr[1]+r1-.5, 1.6)), o['belly'])
    if n == 'tux': L.paint(m, lambda d: circ(d, fr[0]+4, fr[1]+1, 3.4), 'f4f1ea')
    if o.get('mark') == 'stripe':
        for q in range(4): x = rear[0]-1+q*4.4; L.paint(m, P((x, by-9), (x+1.4, by-9), (x+.6, by+1)), o['dark'])
    if o.get('mark') == 'mane': L.paint(m, P((rear[0]-2, by-8), (fr[0]+2, fr[1]-9), (fr[0]+3, fr[1]-2), (fr[0]-2, fr[1]-4), (rear[0]+3, by-3)), '6c7488')
    noga(fr[0]-2, fr[1]+2, 0, 1, 1)
    if pose == 'sit': L.part(C((rear[0]+1, GY-5, 4.4)*1, (rear[0]+2, GY-4.6, 4.4)), c); L.part(C((rear[0]+2, GY-1.4, 1.5), (rear[0]+8, GY-1.4, 1.5)), c); [L.dot(rear[0]+7+q, GY-1, hoof or sock or c[2]) for q in range(3)]
    else: noga(rear[0]-1.5, rear[1]+2, pi, 1, 0)
    # vrat i glava
    L.part(C((fr[0]+1, fr[1]-2, r1-1.6), (hx-2, hy+3, 4)), c, line=False)
    R = o['head']; sn = o.get('snout', 2.5); e = o['ear']; hy += look*1.5
    if o.get('collar'): L.part(C((fr[0]+1, fr[1]-6.5, 1.1), (hx+1, hy+R, 1.1)), (o['collar'], '7c1c24', 'ff7a6a')); L.dot(hx+1, hy+R+2, 'ffd23e'); L.dot(hx+1, hy+R+1, 'ffe97a')
    def uho(x, near):
        col = c if near else far
        if e == 'tri': L.part(P((x-3, hy-R+3), (x, hy-R-5), (x+3.4, hy-R+2)), col); near and L.dot(x, hy-R, 'f2a0ae') or None; near and L.dot(x, hy-R+1, 'f2a0ae')
        if e == 'tall': L.part(P((x-2.6, hy-R+4), (x-.6, hy-R-6), (x+3, hy-R+2)), col); near and L.dot(x, hy-R, '4a4454')
        if e == 'fold': L.part(P((x-3, hy-R+1), (x+3, hy-R-3), (x+4, hy-R+4)), (c[1], tuple_dark(c[1]), c[0]) if near else far)
    if e in ('tri', 'tall', 'fold'): uho(hx+3, 0)
    if o.get('horn'): L.part(C((hx+2, hy-R+1, 1.6), (hx-1, hy-R-5, 1.5), (hx-6, hy-R-6, 1.2), (hx-9, hy-R-2, .8)), ('a8926c', '6e5a3e', 'd2bd94'))
    hm = L.part(lambda d: circ(d, hx, hy, R), c, sh=2)
    if o.get('mark') == 'stripe': [L.paint(hm, P((hx-2+q*3, hy-R), (hx-1+q*3, hy-R), (hx-1+q*2.6, hy-R+4)), o['dark']) for q in range(3)]
    # njuska
    if mouth: L.part(C((hx+R-3, hy+5, 2), (hx+R+sn-2, hy+6, 1.2)), (o['muz'], c[1], o['muz'])); L.rect(hx+R-2, hy+3, 4, 2, '8a1c2c')
    L.part(C((hx+R-3.5, hy+2, 2.7), (hx+R+sn-2.5, hy+2.2, 2.3 if not o.get('disc') else 2.8)), (o['muz'], c[1] if n not in ('macka', 'tux') else 'd8c8b4', 'ffffff' if n != 'svinja' else 'ffd8de'), line=n not in ('macka', 'tux'))
    nx = hx+R+sn-1
    if o.get('disc'): L.rect(nx-1, hy, 2, 5, 'd87c90'); L.dot(nx, hy+1, K); L.dot(nx, hy+3, K)
    else: L.rect(nx-1, hy+.6, 2, 2 if sn > 3 else 1, 'e86c80' if sn < 3 else K)
    if n == 'koza': L.part(P((hx+R-1, hy+5), (hx+R+2, hy+5), (hx+R, hy+10)), c)
    if n in ('macka', 'tux'): [L.dot(hx+R+q, hy+4+q % 2, 'fff6e8') for q in (1, 3)]
    # oko
    ex, ey = hx+2.5, hy-2
    if pose == 'idle' and i and n != 'pas': L.rect(ex, ey+1, 3, 1, K)
    else: L.rect(ex-.5, ey-1, 4, 4, 'ffffff'); L.rect(ex+1, ey-1, 2, 4, o['eye']); L.rect(ex+1.6, ey, 1, 3, K); L.dot(ex+1, ey-1, 'ffffff')
    if n == 'vuk' or pose == 'att': L.rect(ex-1, ey-2, 5, 1, o['dark'])
    if e in ('tri', 'tall', 'fold'): uho(hx-3.4, 1)
    if e == 'flop': L.part(C((hx-3, hy-4, 2.4), (hx-5-tw*.2, hy+1, 2.8), (hx-5-tw*.4, hy+5, 1.8)), (c[1], tuple_dark(c[1]), c[0]))
    if e == 'side': L.part(C((hx-3, hy-1, 1.6), (hx-9, hy+1+tw*.2, 1.2)), c)
    return L.done()
def tuple_dark(h): return ''.join('%02x' % int(int(h[i:i+2], 16)*.7) for i in (0, 2, 4))

def kokos(pose, i):
    L = Lik(PW, PH); w = ('f6f0e4', 'c4b6a4', 'ffffff'); ph = i/6*2*pi; b = {'walk': -abs(sin(ph))*1.6, 'idle': i*.8, 'sit': 6, 'att': 0}[pose]; y = 24+b
    peck = pose == 'att'; hx, hy = (33, y-12) if not peck else ((37, y-7) if i else (30, y-14)); hx += cos(ph*2)*1.4 if pose == 'walk' else 0; hy += 2 if pose == 'sit' and i else 0
    if pose != 'sit':
        for s in (pi, 0):
            a = ph+s; fx = 23+(cos(a)*4.5 if pose == 'walk' else (2 if s else -1)); fy = GY-1-(max(0, sin(a))*3.4 if pose == 'walk' else 0)
            for q in range(12): L.rect(23+(fx-23)*q/11, y+6+(fy-y-6)*q/11, 2, 1, 'e8962c' if not s else 'b46a1c')
            L.rect(fx-1, fy, 6, 1, 'e8962c' if not s else 'b46a1c')
    for q, a in enumerate((-.4, 0, .4)): L.part(C((14, y-2, 2.6), (8-q, y-9-q*2+a, 2), (5+q*2, y-14+q, 1)), ('3c5a4c', '22382e', '6a927c') if q % 2 else w)
    m = L.part(C((15, y-1, 6), (22, y+1, 8), (29, y-2, 5.6)), w, sh=2); L.part(C((29, y-4, 4.6), (hx, hy+2, 3.6)), w, line=False)
    fl = 4 if pose == 'att' or (pose == 'walk' and i % 3 == 1) else 0
    L.part(P((14, y-3), (25, y-4), (26, y+2), (19, y+5-fl), (10, y+3-fl*2)), ('e2d6c4', 'a89a88', 'fffaf0')); [L.dot(15+q*3, y+1-fl*.5, 'a89a88') for q in range(4)]
    for q in range(3): L.part(lambda d: circ(d, hx-2.4+q*2.6, hy-5+(q % 2)*-1, 1.7), ('d8322c', '96202a', 'ff6a5a'))
    L.part(lambda d: circ(d, hx, hy, 4.6), w, sh=1); L.part(P((hx+3, hy-1), (hx+9, hy+1), (hx+3, hy+2.6)), ('f2a83a', 'b46a1c', 'ffd27a')); L.part(C((hx+3, hy+5, 1.3), (hx+3, hy+7, 1.4)), ('d8322c', '96202a', 'ff6a5a'))
    L.rect(hx+.5, hy-2, 2, 3, K); L.dot(hx+1, hy-2, 'ffffff'); return L.done()

def ptica(n, pose, i):
    """sova i papiga: hod = let"""
    L = Lik(PW, PH); so = n == 'sova'; c = ('8a5f38', '583a22', 'b48a58') if so else ('2fae4e', '1a7038', '6cde7c'); wing = ('6e4826', '40281a', '9a7044') if so else ('2a6cc8', '1a4488', '5ca4f0')
    fly = pose in ('walk', 'att'); a = i/6*2*pi if pose == 'walk' else (pi/2 if i else -pi/2); up = sin(a) if fly else 0; y = 21-up*1.6 if fly else 23+(i*.8 if pose == 'idle' else 2); x = 23
    if fly: tip = -17*up+2; L.part(P((x+2, y-3), (x+9, y-6+tip*.7), (x+15, y-3+tip), (x+12, y+3+tip*.6), (x+6, y+5)), (wing[1], tuple_dark(wing[1]), wing[0]))
    if so: L.part(P((x-8, y+4), (x-14, y+11), (x-5, y+9)), wing)
    else:
        for q, col in enumerate((('d8322c', '96202a', 'ff6a5a'), ('2a6cc8', '1a4488', '5ca4f0'))): L.part(C((x-7, y+5, 2.6), (x-15+q*3, y+(9 if fly else 13)+q*2, 1.4)), col)
    if not fly: [L.rect(x-2+q*5, GY-3, 2, 3, 'e8a43a') for q in range(2)]; [L.rect(x-3+q*5, GY, 4, 1, 'e8a43a') for q in range(2)]
    else: [L.rect(x-1+q*4, y+11, 2, 2, 'e8a43a') for q in range(2)]
    m = L.part(C((x-3, y+4, 6.4 if so else 5.4), (x+3, y-2, 7 if so else 5.6)), c, sh=2); L.paint(m, C((x+2, y+7, 3.6), (x+7, y+1, 3.2)), 'ecd2a0' if so else 'f2d23c')
    if so: [L.dot(x+1+q % 3*2, y+3+q//3*2, 'b48a58') for q in range(6)]
    hx, hy = x+7, y-8+(1 if pose == 'sit' and i else 0)
    if so:
        L.part(P((hx-7, hy-3), (hx-7, hy-10), (hx-1, hy-6)), c); L.part(P((hx+3, hy-6), (hx+8, hy-10), (hx+8, hy-2)), c); L.part(lambda d: d.ellipse((hx-8, hy-7, hx+8, hy+6), fill=1), c, sh=2)
        for q in (-3, 4): L.part(lambda d: circ(d, hx+q, hy-.5, 3.6), ('f6e6c4', 'c8a878', 'fff8e4'), line=False); (L.rect(hx+q-2, hy, 5, 1, K) if pose == 'idle' and i else (L.part(lambda d: circ(d, hx+q, hy-.5, 2.2), ('f2b02c', 'c87c1c', 'ffe07a'), line=False), L.rect(hx+q, hy-1, 2, 2, K)))
        L.part(P((hx-.6, hy+1), (hx+2.6, hy+1), (hx+1, hy+5)), ('e8a43a', 'a86a1c', 'ffd27a'))
    else:
        L.part(P((hx-4, hy-4), (hx-9, hy-10), (hx-2, hy-7), (hx-3, hy-12), (hx+2, hy-6)), ('d8322c', '96202a', 'ff6a5a')); L.part(lambda d: circ(d, hx, hy, 6), c, sh=2); L.part(lambda d: circ(d, hx+2.4, hy+.4, 3), ('f6f0e4', 'd0c4b0', 'ffffff'), line=False)
        L.part(C((hx+6, hy-1, 2.6), (hx+9, hy+2, 1.6), (hx+8, hy+5, .8)), ('f2a83a', 'b4641c', 'ffd890')); L.rect(hx+2, hy-1, 2, 3 if not (pose == 'idle' and i) else 1, K); L.dot(hx+2, hy-1, 'ffffff')
    if fly: L.part(P((x-1, y-3), (x-6, y-6+tip*.7), (x-13, y-3+tip), (x-12, y+4+tip*.6), (x-4, y+5)), wing); [L.dot(x-11+q*2, y-1+tip*(.9-q*.12), wing[2]) for q in range(4)]
    else: L.part(P((x-5, y-3), (x+1, y-1), (x, y+7), (x-8, y+10)), wing); [L.dot(x-4+q % 2*2, y+2+q*2, wing[2]) for q in range(3)]
    return L.done()

def zmija(pose, i):
    L = Lik(PW, PH); c = ('3e9e48', '226432', '7cda74'); ph = i/6*2*pi if pose == 'walk' else i*.5; pts = []
    if pose in ('idle', 'sit'):
        for r, yy in ((11, GY-3), (8, GY-8)): L.part(lambda d: d.ellipse((20-r, yy-4, 20+r, yy+3), fill=1), c, sh=2); [L.rect(20-r+4+q*5, yy-3, 2, 3, 'd8d43c') for q in range(int(r*2/5)-1)]
        L.part(C((7, GY-2, 1.4), (2, GY-4-i, .7)), c); base = (22, GY-10)
    else:
        for q in range(19): x = 3+q*1.5; pts.append((x, GY-4.5+sin(q*.62-ph)*2.8, 1+min(q, 7)*.32))
        m = L.part(C(*pts), c, sh=2); [L.paint(m, lambda d: circ(d, pts[q][0], pts[q][1]-1, 1.2), 'd8d43c') for q in range(3, 19, 3)]; base = pts[-1][:2]
    hx, hy = (34, GY-17+(i if pose in ('idle', 'sit') else sin(ph))) if pose != 'att' else ((40, GY-12) if i else (28, GY-19))
    m = L.part(C((base[0], base[1], 3.2), ((base[0]+hx)/2-2, (base[1]+hy)/2+1, 3), (hx-2, hy+1, 3)), c, sh=1); L.paint(m, C((base[0]+3, base[1], .8), (hx, hy+5, .8)), 'e8e49c')
    if pose == 'att' and i: L.part(C((hx-1, hy+4, 2), (hx+5, hy+7, 1.4)), c); L.rect(hx+1, hy+3, 4, 2, 'c8324c'); L.rect(hx+4, hy+3, 1, 3, 'ffffff')
    elif i % 2 == 0: L.rect(hx+7, hy+1, 3, 1, 'e83c4c'); L.dot(hx+10, hy, 'e83c4c'); L.dot(hx+10, hy+2, 'e83c4c')
    L.part(C((hx-2, hy, 4), (hx+4, hy+1, 2.8)), c, sh=1); L.rect(hx, hy-2, 3, 3, 'f2e23c'); L.rect(hx+1, hy-2, 1, 3, K); L.rect(hx-1, hy-3, 4, 1, '226432'); return L.done()

def pet(n): return [ImageChops.offset(f, 2, 0) for f in crtaj(n)]
def crtaj(n): return [quad(n, *p) if n in QUAD else kokos(*p) if n == 'kokos' else zmija(*p) if n == 'zmija' else ptica(n, *p) for p in POSE]
PETS = ['macka', 'tux', 'pas', 'sova', 'svinja', 'kokos', 'zmija', 'vuk', 'papiga', 'koza']

# ---------- ZMAJ IZ KAFANE ----------
BW, BH = 128, 108
def zmaj(f, f3):
    L = Lik(BW, BH); G = 104; ph = f/4*2*pi
    g = ('2f7a45', '1b4a30', '5cb262') if not f3 else ('6c2430', '3a1220', 'b04438'); gd = (g[1], tuple_dark(g[1]), g[0])
    bel = ('dcbf7c', 'a07c48', 'f6e2a8') if not f3 else ('f08a34', 'b04420', 'ffd060'); wm = ('6a3480', '3e1c54', '9654ac') if not f3 else ('a02c30', '5a1424', 'e85c34')
    horn = ('e2d2ac', '9a8460', 'fff4d4') if not f3 else ('4a3438', '24161c', '80585a')
    pije, puni, vatra = f == 4, f == 5, f in (6, 7); mrt = f-7 if f > 7 else 0
    dy = [0, -2, 0, -2, 1, 3, 1, 2, 2, 16, 34][f]; lean = [0, 0, 0, 0, -3, -6, 7, 6, -7, -2, 6][f]
    hipx, hipy, chx, chy = 52, 74+min(dy, 14), 55+lean*.5, 51+dy; hx, hy = 72+lean, 29+dy
    if pije: hx, hy = 68, 30
    if mrt == 1: hx, hy = 60, 26
    if mrt == 2: hx, hy = 78, 56
    if mrt == 3: hx, hy = 88, 94
    fl = [0, 8, 14, 6, -4, -10, 12, 8, -8, 22, 40][f]
    # krila
    for near in (0, 1):
        sx, sy = chx-8+(1-near)*12, chy-6; s = -1 if near else 1; wx = 0 if near else -6; tipx, tipy = sx+s*(38+wx), sy-34+fl
        el = (sx+s*16, sy-26+fl*.5); a, b, d3 = (sx+s*(44+wx), sy+2+fl*.6), (sx+s*30, sy+12+fl*.4), (sx+s*14, sy+14)
        mid = lambda u, v, k: ((u[0]+v[0])/2*(1-k)+sx*k, (u[1]+v[1])/2*(1-k)+sy*k); w = wm if near else (wm[1], tuple_dark(wm[1]), wm[0])
        m = L.part(P((sx, sy), el, (tipx, tipy), mid((tipx, tipy), a, .28), a, mid(a, b, .25), b, mid(b, d3, .2), d3), w, sh=2)
        if f3: [L.paint(m, lambda d: circ(d, sx+s*q[0], sy+q[1]+fl*.5, q[2]), 'ffb040') for q in ((26, -8, 1.8), (17, -4, 1.4), (34, -12, 1.3))]
        for e in ((tipx, tipy), a, b): L.part(C((el[0], el[1], 1.5), (e[0], e[1], .8)), g if near else gd, line=False)
        L.part(C((sx, sy, 3), (el[0], el[1], 2.2)), g if near else gd); L.part(P((el[0]-2, el[1]), (el[0]+s*1, el[1]-7), (el[0]+3, el[1])), horn)
    # rep
    tw = sin(ph)*4 if f < 4 else 0; tl = [(hipx-8, hipy+8, 9), (hipx-24, min(G-6, hipy+20), 6), (hipx-38, G-8+tw*.3, 4), (hipx-46, G-18+tw, 2)]; L.part(C(*tl), g, sh=2); tx, ty = tl[-1][:2]; L.part(P((tx-6, ty-2), (tx, ty-11), (tx+5, ty-1), (tx, ty+3)), wm)
    [L.part(P((x-3, y-r+1), (x-2, y-r-5), (x+3, y-r+1)), wm) for x, y, r in tl[:3]]
    # noge
    def noga(x, off, near):
        q = ph+off; fx = x+(cos(q)*7 if f < 4 else (5 if near else 0)); fy = G-4-(max(0, sin(q))*6 if f < 4 else 0); c = g if near else gd
        if mrt > 1: fx = x+(14 if near else 18)
        L.part(C((x, hipy+4, 10.5), ((x+fx)/2+3, (hipy+fy)/2+3, 7), (fx, fy-3, 5)), c, sh=2); L.part(C((fx-3, fy, 4), (fx+9, fy, 3.4)), c, sh=1)
        [L.part(P((fx+3+k*4, fy+1), (fx+8+k*4, fy+3), (fx+3+k*4, fy+4)), horn) for k in range(3)]
    noga(hipx+12, pi, 0)
    # daleka ruka
    if mrt < 3:
        ax, ay = chx+15, chy+2; ex, ey = (ax+13, ay+13) if not vatra else (ax+16, ay+6); L.part(C((ax, ay, 5), (ex, ey, 4.4), (ex+7, ey-(8 if vatra else 3), 3.8)), gd, sh=1); [L.part(P((ex+8, ey-6+k*3), (ex+15, ey-7+k*4), (ex+8, ey-3+k*3)), horn) for k in range(3)]
    # trup
    L.part(C((hipx, hipy, 19), ((hipx+chx)/2, (hipy+chy)/2, 18), (chx, chy, 15)), g, sh=3)
    bm = L.part(C((hipx+9, hipy+3, 13.5), (chx+7, chy, 10)), bel, line=False, sh=2)
    for q in range(8): yy = chy-7+q*6; L.paint(bm, lambda d: d.arc((hipx-10, yy-6, hipx+30, yy+4), 20, 160, fill=1), bel[1])
    for q in range(5): xx = chx-15-q*.8; yy = chy-8+q*8; L.part(P((xx, yy), (xx-7, yy-3), (xx+1, yy+6)), wm)
    if f3: [L.paint(L.mask(C((hipx, hipy, 18), (chx, chy, 14))), lambda d: d.line(q, fill=1), 'ff9a30') for q in (((hipx-14, hipy-10), (hipx-8, hipy-4), (hipx-11, hipy+3), (hipx-5, hipy+9)), ((chx-11, chy-6), (chx-6, chy+1), (chx-10, chy+7)))]
    noga(hipx-5, 0, 1)
    # vrat, glava
    L.part(C((chx+1, chy-8, 11), (hx-6, hy+6, 8.5)), g, line=False, sh=2); L.part(C((chx+8, chy-9, 5), (hx+1, hy+9, 4.5)), bel if not puni else ('ffb03a', 'e06a20', 'fff0a0'), line=False)
    # zlatni lanac
    for q in range(9): t = q/8; x = chx-7+t*21; y = chy-9+sin(t*pi)*7; L.rect(x, y, 2, 2, 'ffd23e' if q % 2 else 'c88a1c')
    L.part(lambda d: circ(d, chx+4, chy+1, 3.4), ('f2b83a', 'a8701c', 'fff0a0'))
    op = {4: 5, 6: 19, 7: 21, 8: 9, 9: 5}.get(f, 2)
    for k, (dx, h) in enumerate(((2, 17), (-6, 14))): L.part(C((hx+dx, hy-8, 3.4), (hx+dx-8, hy-h, 2.6), (hx+dx-17, hy-h-(1 if not (f3 and k) else -4), 1)), horn if k else (horn[1], tuple_dark(horn[1]), horn[0]))
    L.part(P((hx-9, hy-2), (hx-21, hy-6), (hx-17, hy+1), (hx-22, hy+6), (hx-8, hy+7)), wm)
    L.part(C((hx, hy+7, 6), (hx+12, hy+7+op*.7, 5), (hx+23, hy+6+op, 3.4)), g, sh=2)                                 # donja celjust
    if op > 3: L.part(P((hx+4, hy+4), (hx+28, hy+4), (hx+26, hy+4+op), (hx+8, hy+4+op*.7)), ('8a1c2c', '561020', 'c8405a') if not vatra else ('ffd040', 'f07820', 'fff8c0')); [L.part(P((hx+11+k*5, hy+5+op*.85), (hx+13+k*5, hy+op*.85), (hx+15+k*5, hy+5+op*.85)), ('fff6e4', 'c8b898', 'ffffff'), line=False) for k in range(3)]
    ch = 3 if puni else 0; L.part(C((hx-1, hy, 11+ch*.6), (hx+9, hy, 9.5+ch), (hx+24, hy+1, 6.6)), g, sh=2)            # lubanja i njuska
    [L.part(P((hx+8+k*5, hy+7), (hx+12+k*5, hy+7), (hx+10+k*5, hy+12)), ('fff6e4', 'c8b898', 'ffffff'), line=False) for k in range(4)]
    L.part(C((hx+28, hy-3, 2.6), (hx+27, hy-3, 2.6)), g); L.rect(hx+28, hy-4, 2, 2, K)
    br = '2a1a14' if not f3 else 'ff9a30'; L.part(C((hx+25, hy+4, 2.2), (hx+17, hy+6, 2.4), (hx+11, hy+4, 1.4), (hx+8, hy+1, .8)), (br, K[:3] and '160a0a', '54382c' if not f3 else 'ffe070'))   # brkovi
    if mrt > 1: [L.dot(hx+5+k, hy-5+k, K) or L.dot(hx+9-k, hy-5+k, K) or L.dot(hx+5+k, hy-4+k, K) for k in range(5)]
    else:
        L.part(lambda d: d.ellipse((hx+3, hy-8, hx+13, hy), fill=1), ('fff0c0', 'd8b060', 'ffffff') if not f3 else ('ffe040', 'ff8020', 'ffffd0')); L.rect(hx+9, hy-7, 2, 6, K if not f3 else 'c01818'); L.part(P((hx+1, hy-12), (hx+15, hy-6), (hx+14, hy-3), (hx+1, hy-8)), gd)
    [L.part(P((hx-8+k*6, hy-9), (hx-7+k*6, hy-15+k), (hx-3+k*6, hy-9)), wm) for k in range(3)]
    # ruka s kriglom
    ax, ay = chx-8, chy+3
    if pije: ex, ey, kx, ky = ax-1, ay+10, hx+18, hy+14
    elif mrt == 3: ex, ey, kx, ky = ax+10, G-6, 116, 98
    elif mrt == 2: ex, ey, kx, ky = ax+4, ay+13, ax+18, 95
    else: ex, ey = ax-4, ay+13; kx, ky = ex+16, ey+(0 if f % 2 else 2)-(4 if puni else 0)
    if mrt < 3:
        L.part(C((ax, ay, 6.4), (ex, ey, 5.4), (kx-5, ky+2, 4.6)), g, sh=2)
    beer = ('f2a82c', 'b86a18', 'ffd870') if not f3 else ('ff6a20', 'c02c14', 'ffd040')
    if mrt == 3: L.part(P((kx-9, ky-4), (kx+5, ky-5), (kx+5, ky+5), (kx-9, ky+4)), ('c8dce4', '7c98a8', 'ffffff')); L.part(C((kx-14, G-1, 1.6), (kx-24, G, 1.6)), beer)
    else:
        L.part(lambda d: d.arc((kx+4, ky-6, kx+14, ky+6), -100, 100, fill=1, width=3), ('c8dce4', '7c98a8', 'ffffff')); L.part(lambda d: d.rectangle((kx-6, ky-9, kx+6, ky+9), fill=1), beer, sh=2); [L.rect(kx-4+q*4, ky-5, 1, 11, beer[2]) for q in range(3)]
        for q, (x, r) in enumerate(((-6, 3), (-1, 3.8), (4, 3.2))): L.part(lambda d: circ(d, kx+x, ky-10-(q == 1), r), ('f8f4e8', 'cfc4b0', 'ffffff') if not f3 else ('ffd040', 'ff8020', 'fff8c0'), line=q == 0)
        [L.part(P((kx-7, ky-3+k*4), (kx-1, ky-2+k*4), (kx-7, ky+k*4)), horn) for k in range(3)]
    if f3 and mrt < 2: [L.part(P((x-3, y), (x+sin(f*2+x)*2, y-8-(f+x) % 4), (x+3, y)), ('ff9a30', 'e04a18', 'ffe060')) for x, y in ((chx-16, chy-10), (hipx-28, hipy+15), (hx-6, hy-10))]
    return L.done()

# ---------- vatra (za bljuvanje) ----------
def vatra():
    out = Image.new('RGBA', (32*6, 32))
    for i in range(6):
        L = Lik(32, 32); r = (4, 7, 9.5, 11, 10, 7)[i]; rnd = random.Random(i*7+3); pal = [('f04a18', '96202a', 'ff7a28'), ('ff9a28', 'f06a18', 'ffc040'), ('ffe060', 'ffc030', 'fffce0')] if i < 4 else [('5a4048', '34242c', '7a5a60'), ('b83a20', '7a2420', 'e8602c')]
        for k, c in enumerate(pal): rr = r*(1-.3*k); L.part(lambda d: [circ(d, 16+cos(a*1.26+i)*rr*.45, 16+sin(a*1.26+i)*rr*.45, rr*(.55+.25*rnd.random())) for a in range(5)], c, line=False)
        out.paste(L.im, (i*32, 0))
    return out

# ---------- ZADNJA KAFANA: plocice 32x32 ----------
T = 32
def mix(a, b, t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))+(255,)
def sh(c, k): return tuple(max(0, min(255, int(v*k))) for v in c[:3])+(255,)
def parket(s):
    """riblja kost, daske 8x16"""
    im = Image.new('RGBA', (T, T)); q = im.load(); R = random.Random(s); base = rgb('54301f'); tone = {}
    for y in range(T):
        for x in range(T):
            u, v = x//8, y//8; k = (u+v) % 4; key, lx, ly = ((u, (v-(k-0)) % 4, 'v'), x % 8, (y-(v-k)*8)) if k in (0, 1) else (((u-(k-2)) % 4, v, 'h'), y % 8, (x-(u-(k-2))*8))
            if key not in tone: tone[key] = R.uniform(.84, 1.12)
            c = sh(base, tone[key]*(1+.05*sin(lx*2.1+key[0]*3+ly*.15)))
            if lx == 0 or ly == 0: c = rgb('2c1712')
            elif lx == 1: c = sh(base, tone[key]*1.2)
            q[x, y] = c
    for _ in range(R.randint(0, 3)): x, y = R.randrange(3, 26), R.randrange(3, 28); [q.__setitem__((min(31, x+i), y+i//3), sh(q[min(31, x+i), y+i//3], .8)) for i in range(R.randint(3, 6))]
    return im
def daske(s, base, gap):
    im = Image.new('RGBA', (T, T)); q = im.load(); R = random.Random(s); base = rgb(base)
    for r in range(4):
        t = R.uniform(.86, 1.12); cut = R.choice((None, R.randrange(6, 26)))
        for y in range(8):
            for x in range(T):
                c = sh(base, t*(1+.06*sin(x*.35+r*5+s+sin(y*1.7)*1.4)))
                if y == 0: c = rgb(gap)
                elif y == 1: c = sh(base, t*1.18)
                if cut is not None and x == cut: c = rgb(gap)
                if cut is not None and x in (cut-2, cut+2) and y in (3, 5): c = sh(base, .5)
                q[x, r*8+y] = c
    return im
def sank(s):
    im = Image.new('RGBA', (T, T)); q = im.load(); R = random.Random(s)
    for y in range(T):
        for x in range(T):
            a = (x//16+y//16) % 2; b = rgb('6a5a4c') if a else rgb('3a2a30'); lx, ly = x % 16, y % 16; q[x, y] = rgb('1e1418') if lx == 0 or ly == 0 else sh(b, 1.14) if lx == 1 or ly == 1 else sh(b, .86) if lx == 15 or ly == 15 else sh(b, 1+((x*7+y*13+s) % 5-2)*.012)
    if R.random() < .6: x, y = R.randrange(4, 26), R.randrange(4, 20); [q.__setitem__((x+(i//2) % 3-i//5, y+i), rgb('1e1418')) for i in range(9)]
    return im
KIL = [rgb(c) for c in ('5a1a2a', '7c2434', 'c08a3a', '223a4c', 'd8c49a', '34101c')]
def cilim(s):
    """64x64 uzorak: romb u rombu, s nazubljenim rubom"""
    im = Image.new('RGBA', (64, 64)); q = im.load()
    for y in range(64):
        for x in range(64):
            X, Y = abs((x//2*2+1)-32), abs((y//2*2+1)-32); d = X+Y; c = KIL[0]
            if d < 8: c = KIL[2]
            elif d < 12: c = KIL[5]
            elif d < 18: c = KIL[3]
            elif d < 20: c = KIL[2]
            elif d < 28: c = KIL[1]
            elif 30 <= d < 33: c = KIL[5]
            elif d > 56: c = KIL[3] if d > 59 else KIL[2]
            elif 40 < d < 46 and (X//4+Y//4) % 2 == 0: c = KIL[1]
            c = mix(c, rgb('461826'), .7); q[x, y] = sh(c, .93 if (x+y) % 2 else 1.03)
    return im
def rub():
    """gornji rub cilima (rese gore); ostale strane dobiju se okretanjem"""
    im = Image.new('RGBA', (T, T)); q = im.load()
    for y in range(T):
        for x in range(T):
            if y < 5: c = rgb('b8a27a') if x % 4 < 2 and y > (x//4) % 2 else None
            elif y < 8: c = KIL[5]
            elif y < 11: c = KIL[2]
            elif y < 23: X = abs(x % 16-8); Y = abs(y-17); c = KIL[4] if X+Y < 3 else KIL[1] if X+Y < 7 else KIL[3]
            elif y < 26: c = KIL[2]
            elif y < 28: c = KIL[5]
            else: c = KIL[0]
            if c: q[x, y] = sh(mix(c, rgb('461826'), .42), .93 if (x+y) % 2 else 1.03)
    return im
def kut():
    a = rub(); im = Image.new('RGBA', (T, T)); q = im.load(); p = a.load()
    for y in range(T):
        for x in range(T): q[x, y] = p[x, y] if y <= x else p[y, x]
    for y in range(11, 23):
        for x in range(11, 23): q[x, y] = sh(KIL[2] if abs(x-17)+abs(y-17) < 5 else KIL[5], .9)
    return im
def lamperija():
    im = Image.new('RGBA', (T, 24)); q = im.load()
    for y in range(24):
        for x in range(T):
            b = rgb('3c2018'); lx = x % 16; c = rgb('7a4a28') if y < 3 else rgb('1c0e0c') if y in (3, 21) or lx == 0 else rgb('5a3420') if y > 21 else sh(b, 1.25) if lx == 1 else sh(b, .7) if 4 < lx < 13 and y in (7, 17) or 6 < y < 18 and lx in (4, 13) else b; q[x, y] = c
    return im
def mrlje():
    """10 sitnica na podu, 32x32"""
    out = Image.new('RGBA', (T*10, T)); S = []
    def novo(): L = Lik(T, T); S.append(L); return L
    def flat(L, f, c, a): m = L.mask(f).load(); [L.dot(x, y, rgb(c, a)) for y in range(T) for x in range(T) if m[x, y]]
    L = novo(); flat(L, lambda d: (d.ellipse((5, 10, 25, 22), fill=1), circ(d, 24, 21, 3), circ(d, 8, 9, 2)), 'e09a30', 70); flat(L, lambda d: d.arc((8, 12, 22, 20), 190, 280, fill=1), 'fff0b0', 120)      # pivo
    L = novo(); flat(L, lambda d: (circ(d, 15, 15, 7), circ(d, 22, 19, 4), circ(d, 9, 21, 2), circ(d, 25, 10, 1)), '3a0c18', 150)                                                                           # vino
    L = novo(); [(L.rect(x, y, 4, 2, 'd8ccb8'), L.rect(x+4, y, 2, 2, 'b06a2c'), L.dot(x-1, y, '5a5450')) for x, y in ((7, 9), (17, 14), (11, 21), (22, 23))]                                               # opusci
    L = novo(); [(L.rect(x, y, 3, 3, c), L.dot(x+1, y+1, 'fff0c0')) for x, y, c in ((8, 12, 'b8923c'), (20, 8, '96303a'), (17, 21, 'b8923c'))]                                                                # cepovi
    L = novo(); [(L.rect(x, y, 7, 9, '1c1216'), L.rect(x, y, 6, 8, 'd8d0bc'), L.rect(x+2, y+3, 2, 2, c)) for x, y, c in ((6, 7, 'a82830'), (15, 12, '1c1216'), (9, 19, 'a82830'))]                            # karte
    L = novo(); [L.part(P(*p), ('7ea08c', '4a6c5c', 'c8e4d0')) for p in (((6, 14), (12, 11), (11, 17)), ((15, 18), (22, 16), (18, 22)), ((20, 9), (24, 12), (19, 13)), ((9, 22), (13, 23), (10, 26)))]       # staklo
    L = novo(); flat(L, lambda d: (d.line((4, 6, 12, 13, 10, 19, 19, 27), fill=1), d.line((12, 13, 21, 11, 27, 15), fill=1)), '1c0e0c', 190)                                                                  # pukotina
    L = novo(); [flat(L, lambda d: (d.ellipse((x, y, x+5, y+7), fill=1), d.rectangle((x+1, y+9, x+4, y+11), fill=1)), '1c0e0c', 70) for x, y in ((7, 3), (17, 15))]                                          # stopa
    L = novo(); L.rect(8, 10, 14, 10, 'c8bca0'); L.rect(8, 19, 14, 1, '8a7c64'); [L.rect(10, 12+q*2, 9-q, 1, '6a5c50') for q in range(3)]; L.rect(17, 16, 3, 2, 'a82830')                                      # racun
    L = novo(); flat(L, lambda d: (circ(d, 12, 18, 5), circ(d, 19, 14, 6), circ(d, 20, 21, 3)), '1c0e0c', 60)                                                                                              # masna mrlja
    for i, L in enumerate(S): out.paste(L.im, (i*T, 0))
    return out
def tlo():
    """red 0 parket, 1 daske, 2 sank, 3 bina (po 4 inacice), desno cilim 64x64, rub, kut i lamperija, dolje sitnice"""
    im = Image.new('RGBA', (320, 160))
    for i in range(4): im.paste(parket(i+1), (i*T, 0)); im.paste(daske(i+1, '45281c', '22120f'), (i*T, T)); im.paste(sank(i+1), (i*T, T*2)); im.paste(daske(i+11, '3a2838', '1a0f1c'), (i*T, T*3))
    im.paste(cilim(0), (160, 0)); im.paste(rub(), (224, 0)); im.paste(kut(), (256, 0)); im.paste(lamperija(), (224, 40)); im.paste(mrlje(), (0, 128)); return im

# ---------- namjestaj kafane (1 piksel = 2 u igri) ----------
WD = ('7a4a2a', '4a2a1a', 'a86c40')
def noga4(L, pts, y0, y1): [L.part(lambda d: d.rectangle((x, y0, x+2, y1), fill=1), WD) for x in pts]
def boca(L, x, y, c, h=9): L.part(lambda d: (d.rectangle((x, y-h, x+3, y), fill=1), d.rectangle((x+1, y-h-4, x+2, y-h), fill=1)), c); L.rect(x, y-h+3, 4, 3, 'e8dcc0')
def casa(L, x, y, c='f2a82c'): L.part(lambda d: d.rectangle((x, y-5, x+4, y), fill=1), (c, 'b86a18', 'ffd870')); L.rect(x, y-6, 5, 2, 'f8f4e8')
ZEL = ('2f7a45', '1b4a30', '7cc88a'); SME = ('8a4a20', '54280f', 'c88448')
def stolica(L, x, y, back):
    if back: L.part(lambda d: d.rectangle((x, y-13, x+13, y-2), fill=1), WD); L.rect(x+3, y-10, 8, 5, '160a0a'); L.rect(x+6, y-10, 2, 5, '7a4a2a')
    L.part(lambda d: d.rectangle((x, y-3, x+13, y+2), fill=1), ('96303a', '5c1826', 'c85a5a')); noga4(L, (x, x+11), y+3, y+9)
def stol(v):
    L = Lik(64, 60); stolica(L, 25, 13, 1); stolica(L, 1, 32, 0); stolica(L, 49, 32, 0)
    L.part(lambda d: d.rectangle((29, 38, 34, 55), fill=1), WD); L.part(lambda d: d.ellipse((21, 51, 42, 57), fill=1), WD)
    cl = lambda d: (d.ellipse((9, 14, 54, 40), fill=1), d.polygon([(9, 27), (54, 27), (52, 40), (46, 44), (39, 42), (32, 46), (24, 42), (17, 44), (11, 40)], fill=1)); m = L.part(cl, ('d8ccb8', '9a8c7c', 'fffaf0'), sh=1)
    L.paint(m, lambda d: [d.rectangle((x, y, x+3, y+3), fill=1) for x in range(8, 56, 8) for y in range(12, 48, 8)] + [d.rectangle((x+4, y+4, x+7, y+7), fill=1) for x in range(8, 56, 8) for y in range(12, 48, 8)], 'a83440')
    if v == 0: boca(L, 24, 28, ZEL); casa(L, 35, 30); casa(L, 17, 27); L.part(lambda d: d.ellipse((28, 30, 38, 35), fill=1), ('8c90a0', '5c6070', 'c8ccd8')); L.rect(31, 31, 3, 2, 'd8ccb8')
    if v == 1: L.part(lambda d: d.ellipse((20, 21, 42, 32), fill=1), ('e8e0d0', 'a89a88', 'ffffff')); L.part(lambda d: d.ellipse((24, 22, 38, 30), fill=1), ('d8963c', '96581c', 'ffc870')); L.dot(29, 25, '96581c'); L.dot(33, 27, '96581c'); boca(L, 44, 29, SME)
    if v == 2: casa(L, 20, 25); casa(L, 27, 33); casa(L, 40, 27); L.part(lambda d: d.rectangle((31, 21, 35, 27), fill=1), ('d8d0bc', '9a907c', 'ffffff')); L.rect(32, 23, 2, 2, 'a82830'); L.part(C((44, 32, 1.8), (50, 31, 1.6)), ZEL)
    return L.done()
def sank_pult(v):
    L = Lik(96, 72); L.part(lambda d: d.rectangle((6, 1, 89, 34), fill=1), ('4a2a1c', '2c1712', '6a4028')); L.rect(9, 4, 78, 13, '1c0e10'); L.rect(9, 20, 78, 12, '1c0e10'); L.rect(8, 17, 80, 2, 'a86c40')
    R = random.Random(v+4); cs = [ZEL, SME, ('c8d8dc', '7c98a8', 'ffffff'), ('96303a', '5c1826', 'd86a6a'), ('d8963c', '96581c', 'ffd080')]
    for row in (16, 31): [boca(L, 11+q*7, row, R.choice(cs), R.choice((5, 6))) for q in range(11) if R.random() < .85]
    L.part(lambda d: d.rectangle((2, 42, 93, 67), fill=1), ('5a3420', '34190f', '7c4c2c'), sh=2); [L.part(lambda d: d.rectangle((7+q*22, 47, 22+q*22, 62), fill=1), ('46281a', '2c1712', '6a4028')) for q in range(4)]
    L.part(lambda d: d.rectangle((0, 36, 95, 42), fill=1), ('a86c40', '6a3c22', 'd89a60')); L.rect(3, 65, 90, 1, 'c8963c')
    if v: L.part(lambda d: (d.rectangle((40, 26, 45, 37), fill=1), d.rectangle((33, 24, 52, 28), fill=1)), ('d8b048', '8c6420', 'fff0a0')); [L.rect(34+q*7, 20, 2, 5, c) for q, c in enumerate(('a82830', 'f4f1e8', '2a4c8a'))]
    casa(L, 14, 38); casa(L, 70, 39); casa(L, 77, 38); return L.done()
def bacva():
    L = Lik(40, 48); m = L.part(lambda d: (d.ellipse((5, 2, 34, 14), fill=1), d.polygon([(5, 8), (2, 24), (5, 42), (34, 42), (37, 24), (34, 8)], fill=1), d.ellipse((5, 36, 34, 46), fill=1)), WD, sh=3)
    [L.paint(m, lambda d: d.line((x, 10, x+(x-20)*.1, 45), fill=1), '4a2a1a') for x in (11, 17, 23, 29)]; [L.paint(m, lambda d: d.arc((2, y-6, 37, y+4), 0, 180, fill=1, width=3), '8c90a0') for y in (17, 38)]
    L.part(lambda d: d.ellipse((7, 3, 32, 13), fill=1), ('96603a', '5c3620', 'c08850')); L.part(lambda d: d.rectangle((17, 26, 22, 30), fill=1), ('d8b048', '8c6420', 'fff0a0')); return L.done()
def bina():
    """zvucnici, bubnjevi, stalak i harmonika"""
    L = Lik(160, 80); zv = ('34303c', '1c1a22', '56505e')
    for x in (4, 124): L.part(lambda d: d.rectangle((x, 8, x+31, 72), fill=1), zv, sh=2); [(L.part(lambda d: circ(d, x+16, y, r), ('1c1a22', '100e14', '46424e')), L.part(lambda d: circ(d, x+16, y, r/3), ('6a6472', '3a3642', '9a94a4'))) for y, r in ((23, 8), (51, 13))]
    red = ('a82c38', '6a1824', 'e06058'); hr = ('d8b048', '8c6420', 'fff0a0')
    for x, y in ((58, 20), (104, 18)): L.part(C((x, y, 1), (x, 62, 1)), ('8c90a0', '5c6070', 'c8ccd8')); L.part(lambda d: d.ellipse((x-11, y-3, x+11, y+2), fill=1), hr)
    for x, y, r in ((68, 34, 9), (92, 34, 9)): L.part(lambda d: d.rectangle((x-r, y, x+r, y+11), fill=1), red, sh=2); L.part(lambda d: d.ellipse((x-r, y-4, x+r, y+4), fill=1), ('e8e0d0', 'a89a88', 'ffffff'))
    L.part(lambda d: circ(d, 80, 56, 17), red, sh=2); L.part(lambda d: circ(d, 80, 56, 13), ('e8e0d0', 'b0a290', 'ffffff')); L.rect(73, 54, 14, 2, 'a82c38'); L.rect(77, 58, 6, 2, 'a82c38')
    L.part(C((46, 30, 1), (46, 72, 1)), ('8c90a0', '5c6070', 'c8ccd8')); L.part(C((46, 27, 3), (48, 25, 3)), ('5c6070', '34303c', 'c8ccd8')); L.part(lambda d: d.ellipse((38, 70, 54, 75), fill=1), zv)
    L.part(lambda d: d.rectangle((100, 58, 121, 74), fill=1), red); [L.rect(107+q*2, 58, 1, 17, 'f4e8d0') for q in range(4)]; L.rect(117, 60, 4, 13, 'f4f1e8'); [L.rect(119, 61+q*3, 2, 1, K) for q in range(4)]; return L.done()

# ---------- spremanje i pregled ----------
def strip(fr):
    o = Image.new('RGBA', (sum(f.width for f in fr), max(f.height for f in fr))); x = 0
    for f in fr: o.paste(f, (x, 0)); x += f.width
    return o
def save(im, n): im.save(os.path.join(OUT, n+'.png'), optimize=True); return im
if __name__ == '__main__':
    with Pool(min(4, os.cpu_count() or 1)) as pool: PF, ZF = pool.map(pet, PETS), pool.starmap(zmaj, [(f, r) for r in (0, 1) for f in range(11)])
    ps = []
    for n, fr in zip(PETS, PF): s = strip(fr); save(s, 'pet_'+n+'_list'); save(s.crop((0, 0, PW, PH)), 'pet_'+n); ps.append(s)
    zs = [strip(ZF[r*11:r*11+11]) for r in (0, 1)]; z = Image.new('RGBA', (zs[0].width, BH*2)); z.paste(zs[0], (0, 0)); z.paste(zs[1], (0, BH)); save(z, 'boss_zmaj_list')
    save(vatra(), 'fx_vatra'); t = save(tlo(), 'tlo_kafana'); rk = [save(f, 'rk_'+n) for n, f in (('stol0', stol(0)), ('stol1', stol(1)), ('stol2', stol(2)), ('sank0', sank_pult(0)), ('sank1', sank_pult(1)), ('bacva', bacva()), ('bina', bina()))]
    if len(sys.argv) > 2:
        bg = (70, 62, 80); pre = Image.new('RGB', (1440, 1480), bg); y = 0
        for i, s in enumerate(ps): b = s.resize((s.width*5//4*1, s.height*5//4), 0) if 0 else s; pre.paste(b, ((i % 2)*690+10, i//2*42+4), b)
        big = Image.new('RGB', (1440, 10*84), bg)
        pre.paste(z, (10, 230), z); q = strip(rk).resize((sum(r.width for r in rk)*2, 160), 0); pre.paste(q, (10, 470), q); tt = t.resize((960, 480), 0); pre.paste(tt, (10, 660), tt); fv = vatra().resize((384, 64), 0); pre.paste(fv, (1000, 700), fv); pre.save(sys.argv[2])
        [big.paste(b, (10, i*84), b) for i, s in enumerate(ps) for b in [s.resize((s.width*2, s.height*2), 0)]]; big.save(sys.argv[2].replace('.png', '-petovi.png'))
