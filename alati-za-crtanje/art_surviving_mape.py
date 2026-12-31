"""Podovi i predmeti za ostalih pet mapa moda SURVIVING IVEK (stil i alat iz art_surviving.py).
python -P alati-za-crtanje/art_surviving_mape.py The-Smoring-of-Ivek-v29 pregled.png
tlo_<mapa>.png: redovi plocica 32x32 (po 4 inacice), zadnji red je 10 sitnica. Znacenje redova je u TLO u surviving.js."""
import sys, os, random
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_surviving import *

# ---------- plocice ----------
def tex(f, s):
    im = Image.new('RGBA', (T, T)); q = im.load(); R = random.Random(s)
    n = [[R.random() for _ in range(T)] for _ in range(T)]
    for y in range(T):
        for x in range(T): q[x, y] = f(x, y, n[y][x], R)
    return im, q, R
def vor(n, seed):
    """celije koje se nastavljaju preko ruba: (broj celije, udaljenost od ruba)"""
    R = random.Random(seed); P0 = [(R.uniform(0, T), R.uniform(0, T)) for _ in range(n)]; o = {}
    for y in range(T):
        for x in range(T):
            d = sorted((math.hypot(min(abs(x-a), T-abs(x-a)), min(abs(y-b), T-abs(y-b))), i) for i, (a, b) in enumerate(P0)); o[x, y] = d[0][1], d[1][0]-d[0][0]
    return o
def stamp(q, R, n, f):
    for _ in range(n): f(q, R.randrange(2, 27), R.randrange(2, 27), R)
def snijeg(s):
    b = rgb('7389a4'); im, q, R = tex(lambda x, y, n, r: sh(b, .96+.05*n+.03*sin(x*.2)*sin(y*.2)), s)
    def hump(q, x, y, r): [q.__setitem__((x+i, y), rgb('96adc6')) or q.__setitem__((min(31, x+i+1), y+1), rgb('5f7590')) for i in range(r.randrange(2, 5))]
    stamp(q, R, 5, hump); stamp(q, R, 2, lambda q, x, y, r: q.__setitem__((x, y), rgb('dce8f4'))); return im
def kamen(s, base='565c70', gap='8197b2', n=11, seed=5, d=1.7):
    V = vor(n, seed); R = random.Random(s); t = [R.uniform(.84, 1.14) for _ in range(n)]; b, g = rgb(base), rgb(gap)
    return tex(lambda x, y, k, r: g if V[x, y][1] < d else sh(b, t[V[x, y][0]]*(1.2 if V[x, (y-2) % T][1] < d else .8 if V[x, (y+2) % T][1] < d else 1)*(.98+.04*k)), s)[0]
def led(s):
    b = rgb('4a86ae'); im, q, R = tex(lambda x, y, n, r: sh(b, 1+.05*sin((x+y)*.2)+.03*n), s)
    for _ in range(2): x, y = R.randrange(4, 20), R.randrange(8, 28); [q.__setitem__((x+i, y-i//2), rgb('8cc6e2')) for i in range(R.randrange(5, 10))]
    if s % 2: x, y = R.randrange(4, 14), R.randrange(4, 12); [q.__setitem__((x+i, y+(i*3 % 5)//2+i//2), rgb('c4e6f4')) for i in range(13)]
    return im
def staza(s): b, c = rgb('5c6a80'), rgb('6e6260'); return tex(lambda x, y, n, r: sh(b if n < .72 else c, .92+.12*sin(x*.7+sin(y*.5))*.3+.06*n), s)[0]
def kvadrat(s, a, c, gap, n=16, checker=1):
    R = random.Random(s); t = {}; A, B, G2 = rgb(a), rgb(c), rgb(gap)
    def f(x, y, k, r):
        u, v = x//n, y//n; t.setdefault((u, v), R.uniform(.9, 1.1)); lx, ly = x % n, y % n; b = A if (u+v) % 2 or not checker else B
        return G2 if lx == 0 or ly == 0 else sh(b, t[u, v]*(1.16 if lx == 1 or ly == 1 else .84 if lx == n-1 or ly == n-1 else 1)*(.98+.04*k))
    return tex(f, s)[0]
def rebrasti(s): b = rgb('444a58'); return tex(lambda x, y, n, r: rgb('6c7486') if (x % 8 == y % 8 and (x//8+y//8) % 2 and 1 < x % 8 < 6) or (x % 8 == 7-y % 8 and not (x//8+y//8) % 2 and 1 < x % 8 < 6) else sh(b, .97+.06*n), s)[0]
def trava(s, base='2d5532', hi='487c42', lo='21422a', n=16):
    b = rgb(base); im, q, R = tex(lambda x, y, k, r: sh(b, .94+.1*k), s)
    def busen(q, x, y, r): q[x, y] = q[x, y+1] = rgb(hi); q[x+2, y+1] = q[x+2, y+2] = rgb(hi); q[x+1, y+2] = q[x+1, y+3] = rgb(lo)
    stamp(q, R, n, busen); return im
def suma(s):
    im = trava(s, '1f3f2a', '2f5c38', '162e20', 9); q = im.load(); R = random.Random(s+50)
    for _ in range(5): x, y = R.randrange(1, 28), R.randrange(1, 29); c = rgb(R.choice(('8a5a2c', '6e4424', 'a87434'))); q[x, y] = q[x+1, y] = q[x+1, y+1] = c
    return im
def voda(s):
    b = rgb('1c5674'); im, q, R = tex(lambda x, y, n, r: sh(b, 1+.05*sin(y*.4)+.02*n), s)
    for _ in range(3): x, y = R.randrange(3, 20), R.randrange(3, 29); w = R.randrange(5, 10); [q.__setitem__((x+i, y-(0 < i < w-1)), rgb('3c86a4')) or q.__setitem__((x+i, y+1), rgb('164660')) for i in range(w)]
    return im
def zemlja(s, base, hi, lo):
    b = rgb(base); im, q, R = tex(lambda x, y, n, r: sh(b, .93+.12*n), s); stamp(q, R, 6, lambda q, x, y, r: (q.__setitem__((x, y), rgb(hi)), q.__setitem__((x+1, y), rgb(hi)), q.__setitem__((x, y+1), rgb(lo)), q.__setitem__((x+1, y+1), rgb(lo)))); return im
def bazalt(s):
    V = vor(8, 9); R = random.Random(s); t = [R.uniform(.84, 1.16) for _ in range(8)]; hot = {R.randrange(8) for _ in range(2)}; b = rgb('38232a')
    return tex(lambda x, y, n, r: (rgb('a83a14') if V[x, y][0] in hot and V[x, y][1] < .8 else rgb('5a1e14') if V[x, y][0] in hot else rgb('1a0e12')) if V[x, y][1] < 1.5 else sh(b, t[V[x, y][0]]*(1.22 if V[x, (y-2) % T][1] < 1.5 else 1)*(.95+.1*n)), s)[0]
def cigla(s, base, gap):
    R = random.Random(s); t = {}; b, g = rgb(base), rgb(gap)
    def f(x, y, n, r):
        v = y//8; X = (x+(v % 2)*8) % T; u = X//16; t.setdefault((u, v), R.uniform(.82, 1.15)); return g if y % 8 == 0 or X % 16 == 0 else sh(b, t[u, v]*(1.2 if y % 8 == 1 else .82 if y % 8 == 7 else 1)*(.97+.06*n))
    return tex(f, s)[0]
def obred(s):
    im = kvadrat(s, '3c2036', '321a2e', '170a14', 32, 0); q = im.load()
    for y in range(T):
        for x in range(T):
            d = math.hypot(x-16, y-16)
            if s == 4 and (10 < d < 11.3 or (d < 10 and (abs(x-16) == abs(y-16) or x == 16))): q[x, y] = rgb('7a2438')
    return im
def svemir(s):
    b = rgb('12102a'); im, q, R = tex(lambda x, y, n, r: sh(b, .95+.1*n) if n < .985 else rgb('4a4a78'), s)
    for _ in range(3): x, y = R.randrange(2, 30), R.randrange(2, 30); c = R.choice(('d8dcff', '8ab4e8', 'e8b4e0')); q[x, y] = rgb(c); [q.__setitem__((x+i, y+j), sh(rgb(c), .4)) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)) if R.random() < .6]
    return im
def panel(s, a='363c58', hi='525c82', lo='1c2036', light=None):
    im = Image.new('RGBA', (T, T)); q = im.load(); R = random.Random(s); b = rgb(a); k = R.uniform(.92, 1.08)
    for y in range(T):
        for x in range(T): e = min(x, y, 31-x, 31-y); q[x, y] = rgb(lo) if x == 0 or y == 0 else rgb(hi) if x == 1 or y == 1 else rgb(lo) if x == 31 or y == 31 else sh(b, k*(1.06 if (x+y) % 8 < 1 and s % 2 else 1))
    for x, y in ((4, 4), (27, 4), (4, 27), (27, 27)): q[x, y] = rgb(hi); q[x+1, y+1] = rgb(lo)
    if s == 2: [q.__setitem__((x, y), rgb(lo)) for y in range(11, 22, 3) for x in range(9, 24)]
    if light: [q.__setitem__((x, y), rgb(light if x % 8 < 5 else lo)) for y in (15, 16) for x in range(3, 29)]
    return im

# ---------- sitnice: oblik je (vrsta, boje, polozaji) ----------
def sit(items):
    out = Image.new('RGBA', (T*10, T))
    for i, f in enumerate(items): L = Lik(T, T); f(L); out.paste(L.im, (i*T, 0))
    return out
def fl(L, f, c, a=255): m = L.mask(f).load(); [L.dot(x, y, rgb(c, a)) for y in range(T) for x in range(T) if m[x, y]]
def D(*a): return lambda L: [L.part(f, c) if isinstance(c, tuple) else fl(L, f, *c.split(':')[:1], int((c.split(':')+['255'])[1])) for f, c in a]
El = lambda x, y, a, b: (lambda d: d.ellipse((x-a, y-b, x+a, y+b), fill=1))
Ln = lambda *p: (lambda d: d.line(p, fill=1)); Re = lambda x, y, w, h: (lambda d: d.rectangle((x, y, x+w-1, y+h-1), fill=1))
STOPE = D(*[(El(x, y, 2, 3), '4e6078:150') for x, y in ((8, 5), (15, 11), (9, 18), (16, 25))]); KOST = ('d8ccb4', '9a8a74', 'f8f0dc')
def cvijet(c): return D(*[(El(x+i, y+j, 1, 1), c) for x, y in ((8, 9), (20, 14), (12, 23)) for i, j in ((-2, 0), (2, 0), (0, -2), (0, 2))], *[(El(x, y, 1, 1), 'f2d23c') for x, y in ((8, 9), (20, 14), (12, 23))])
def busenje(c, h): return D(*[(Ln(x, y, x+k, y-h), c) for x, y in ((10, 20), (20, 25)) for k in (-3, -1, 1, 3)])
SIT = {
 'bozic': [STOPE, D((El(16, 18, 9, 5), 'a4bad0:160'), (El(14, 16, 5, 2), 'dce8f4:170')), D((El(12, 14, 3, 3), ('c1272e', '7c1420', 'f06a60')), (Re(11, 9, 3, 2), 'f0c040')), D((Ln(8, 22, 20, 10), '5a3c24'), (Ln(13, 17, 12, 11), '5a3c24'), (Ln(16, 14, 22, 15), '5a3c24')), D(*[(Re(12, y, 3, 2), 'd8322c' if y % 4 else 'f8f4e8') for y in range(10, 26, 2)], (Re(13, 8, 6, 3), 'f8f4e8'), (Re(17, 9, 3, 5), 'd8322c')),
           D((El(18, 16, 3, 3), ('e0b040', '94681c', 'fff0a0')), (Re(17, 11, 3, 2), 'c8ccd8')), STOPE, D((El(14, 14, 7, 4), 'a4bad0:140')), D(*[(Ln(16-a, 16-b, 16+a, 16+b), 'e4f0fa:190') for a, b in ((6, 0), (0, 6), (4, 4), (4, -4))]), D((P((8, 14), (22, 17), (8, 18)), ('e8862c', 'a8541a', 'ffb468')))],
 'kuhinja': [D((El(12, 13, 4, 4), ('d8322c', '8c1a1c', 'ff7a60')), (Re(11, 8, 3, 2), '3e8c3c')), D((El(16, 17, 8, 5), 'f0e8d8:110'), (El(23, 10, 3, 2), 'f0e8d8:110')), D((El(15, 16, 9, 6), '2a1c10:80'), (El(12, 14, 3, 1), 'f0d890:90')), D((P((6, 20), (18, 10), (20, 13)), ('c8ccd8', '7c8090', 'ffffff')), (C((20, 11, 1.6), (25, 7, 1.6)), WD)), D((C((8, 22, 1), (18, 12, 1)), ('b0b4c0', '6c7080', 'f0f4f8')), (El(21, 9, 3, 4), ('b0b4c0', '6c7080', 'f0f4f8'))),
             D((El(10, 14, 3, 4), ('f4e8d4', 'c4ae90', 'ffffff')), (El(18, 17, 3, 3), ('f4e8d4', 'c4ae90', 'ffffff')), (El(24, 20, 4, 2), 'f0b83a')), D((El(13, 16, 6, 4), ('4e9a3c', '2c6428', '94d070')), (Ln(8, 16, 18, 16), 'b8e094')), D((El(16, 16, 9, 5), '9ac4d8:70'), (Ln(10, 14, 15, 13), 'e8f8ff:150')), D((C((9, 20, 1.6), (21, 11, 1.6)), KOST), (El(8, 21, 2, 2), KOST), (El(22, 10, 2, 2), KOST)), D(*[(El(x, y, 2, 1), 'e8d8a8') for x, y in ((9, 10), (15, 18), (21, 13), (12, 24), (24, 22))])],
 'sava': [cvijet('f4f1ea'), cvijet('e86c80'), busenje('5c9a4c', 7), D((Re(11, 15, 3, 5), 'f0e4cc'), (El(12, 14, 4, 2), ('c8322c', '841a1c', 'ff8068')), (Re(20, 21, 2, 3), 'f0e4cc'), (El(20, 20, 3, 1), 'c8322c')), D(*[(El(x, y, r, r-1), ('7c8088', '4c5058', 'b0b4bc')) for x, y, r in ((9, 12, 3), (15, 15, 2), (22, 22, 3))]), busenje('3f7a3c', 5), D((El(16, 16, 9, 5), '2a4a4c:120'), (El(13, 15, 4, 1), '9ac4d8:110')), D((C((8, 20, 2), (22, 14, 2)), WD), (El(23, 13, 2, 2), 'c89a60')), cvijet('6aa0e8'), busenje('6cae54', 4)],
 'pakao': [D((C((9, 20, 1.6), (21, 11, 1.6)), KOST), (El(8, 21, 2, 2), KOST), (El(22, 10, 2, 2), KOST)), D((El(15, 14, 6, 5), KOST), (Re(12, 18, 7, 4), KOST), (Re(12, 13, 2, 3), '160a0a'), (Re(17, 13, 2, 3), '160a0a')), D((Ln(4, 8, 12, 13, 10, 20, 20, 27), 'e85a1c'), (Ln(12, 13, 22, 10, 28, 15), 'a83a14')), D((El(16, 17, 9, 5), '0c0608:110')), D(*[(El(8+q*4, 12+(q % 2)*2, 2, 1), ('6c6470', '3a343e', 'a09aa8')) for q in range(5)]),
           D((Re(10, 14, 4, 9), ('e8dcc4', 'a89a80', 'ffffff')), (El(12, 11, 1, 2), 'ffb030'), (Re(18, 18, 4, 5), ('e8dcc4', 'a89a80', 'ffffff')), (El(20, 15, 1, 2), 'ffb030')), D((El(15, 16, 7, 5), '5a0c18:170'), (El(23, 21, 2, 1), '5a0c18:170')), D((P((8, 24), (12, 8), (16, 24)), ('4a3440', '281a22', '745868')), (P((16, 25), (20, 14), (24, 25)), ('4a3440', '281a22', '745868'))), D(*[(El(x, y, 1, 1), 'ff8a30') for x, y in ((8, 9), (17, 14), (11, 22), (24, 19), (21, 7))]), D((El(16, 16, 10, 6), '0c0608:90'))],
 'svemir': [D((El(16, 16, 9, 6), '080616:130'), (El(16, 15, 6, 3), '2a264a:160')), D(*[(El(x, y, 1, 1), 'b48aff:200') for x, y in ((8, 9), (17, 14), (11, 22), (24, 19), (21, 7))]), D((C((6, 20, 1), (14, 14, 1), (20, 20, 1), (27, 12, 1)), ('c8503c', '7c2a24', 'ff8a70'))), D((El(13, 14, 4, 4), ('9aa2b8', '5a6078', 'd8def0')), (El(13, 14, 1, 1), '1c2036')), D((P((10, 24), (13, 8), (17, 24)), ('a45cf0', '5c2c98', 'e0b8ff'))),
            D((El(16, 16, 6, 6), ('e8a04c', '9a5a28', 'ffd49a')), (Ln(6, 19, 26, 13), 'f4e4c0')), D((El(15, 17, 8, 5), '080616:120')), D((P((8, 18), (14, 10), (20, 15), (16, 22)), ('5c5a74', '34324a', '8a88a8'))), D(*[(Ln(16-a, 16-b, 16+a, 16+b), 'd8dcff:170') for a, b in ((6, 0), (0, 6), (2, 2), (2, -2))]), D((Re(10, 12, 11, 7), ('3c8a78', '1c4a44', '7cd8b8')), (Re(12, 14, 4, 1), 'e8f8d0'))]}
REDOVI = {'bozic': [snijeg, lambda s: kamen(s, '66748c', '7a8ca8', 9, 5, 1.3), led, staza], 'kuhinja': [lambda s: kvadrat(s, '6c6054', '584a42', '342a28'), rebrasti, lambda s: kvadrat(s, '7a4632', '6c3c2c', '3a201a', 16), lambda s: daske(s, '5a3c26', '2a1a14')],
 'sava': [trava, voda, lambda s: zemlja(s, '7c6c4a', '9a8a64', '5c4e36'), lambda s: daske(s, '6c4a2e', '2c1c14'), suma, lambda s: zemlja(s, '5a4632', '745c42', '402f22')],
 'pakao': [bazalt, lambda s: kamen(s, '332a40', '120c18', 6, 4, 1.4), lambda s: cigla(s, '66222a', '24090e'), obred], 'svemir': [svemir, panel, lambda s: panel(s, '2c4662', '4c7898', '142238', '6ad4f0' if s == 3 else None)]}
def tlo_mape(m):
    r = REDOVI[m]; im = Image.new('RGBA', (320, (len(r)+1)*T)); [im.paste(f(i+1), (i*T, k*T)) for k, f in enumerate(r) for i in range(4)]; im.paste(sit(SIT[m]), (0, len(r)*T)); return im

# ---------- predmeti (1 piksel = 2 u igri) ----------
SNI = ('dce8f4', '9ab0c8', 'ffffff'); KAM = ('6c7084', '444858', '9aa0b4'); MET = ('8c94a8', '545c70', 'c8d0e0')
def bor(v):
    L = Lik(52, 82); L.part(Re(23, 64, 6, 14), WD); g = ('256044', '143a2a', '3e8a60')
    for i, (y, w) in enumerate(((66, 23), (50, 19), (35, 15), (21, 10))): L.part(P((26, y-24), (26+w, y-3), (26+w-5, y-3), (26+w-8, y+1), (26+4, y-2), (26-4, y+1), (26-w+8, y+1), (26-w+5, y-3), (26-w, y-3)), g, sh=2); L.part(P((26, y-24), (26+w*.5, y-13), (26+w*.2, y-11), (25, y-14), (26-w*.3, y-10), (26-w*.55, y-12)), SNI, line=False)
    if v: [L.part(El(x, y, 2, 2), c) for x, y, c in ((18, 60, ('d8322c', '841a1c', 'ff8068')), (33, 55, ('f0c040', 'a87820', 'fff0a0')), (22, 44, ('3c8ae0', '1c4a94', '9ccaff')), (31, 38, ('d8322c', '841a1c', 'ff8068')), (26, 28, ('f0c040', 'a87820', 'fff0a0')))]; L.part(P((26, -1), (28, 4), (32, 4), (29, 7), (30, 11), (26, 9), (22, 11), (23, 7), (20, 4), (24, 4)), ('f0c040', 'a87820', 'fff0a0'))
    return L.done()
def poklon(v):
    L = Lik(32, 34); c, r = [(('c1272e', '7c1420', 'f06a60'), 'f0d060'), (('2a7a4c', '164a2c', '5cb87c'), 'f4f1ea'), (('3a5cb0', '203670', '7a9ce8'), 'f0d060')][v]; L.part(Re(4, 14, 24, 17), c, sh=2); L.part(Re(2, 9, 28, 7), c); L.rect(14, 9, 4, 22, r); L.part(El(11, 6, 4, 3), (r, 'b09040', 'ffffff')); L.part(El(21, 6, 4, 3), (r, 'b09040', 'ffffff')); return L.done()
def zgrada(v):
    """0 bozicna kafana, 1 seoska kuca, 2 vrata pakla"""
    L = Lik(200, 130)
    if v == 2:
        S2 = ('3e2a38', '1e1420', '64485a'); L.part(Re(20, 40, 160, 86), S2, sh=3); [L.part(P((x, 124), (x+2, 30), (x+13, 4), (x+24, 30), (x+26, 124)), S2, sh=3) for x in (6, 52, 122, 168)]
        L.part(lambda d: (d.ellipse((74, 38, 126, 100), fill=1), d.rectangle((74, 69, 126, 127), fill=1)), ('1a0c12', '0c0508', '5a1e14')); m = L.part(lambda d: (d.ellipse((79, 44, 121, 100), fill=1), d.rectangle((79, 72, 121, 127), fill=1)), ('d84a1a', '8c2410', 'ffa040'))
        [L.paint(m, P((80+q*8, 128), (84+q*8, 78+(q*13) % 24), (89+q*8, 128)), 'ffc850') for q in range(5)]; [L.rect(83+q*8, 60, 2, 67, '1a0c12') for q in range(5)]; L.part(El(100, 26, 13, 12), KOST, sh=2); L.part(Re(93, 34, 15, 8), KOST); [L.rect(x, 22, 6, 7, '160a0a') for x in (92, 103)]; [L.rect(94+q*4, 38, 1, 4, '6e5a3e') for q in range(4)]
        [L.part(C((100+s*11, 20, 3), (100+s*24, 12, 2.4), (100+s*26, 0, 1)), ('6e5a3e', '3e3020', 'a08a60')) for s in (-1, 1)]; [L.part(P((x, 60), (x+4, 48), (x+8, 60)), ('ffa030', 'd84a1a', 'fff0a0')) for x in (32, 150)]; return L.done()
    z = ('7a4a30', '4a2a1c', 'a06a48') if v == 0 else ('d8ccb4', 'a4967c', 'f4ecd8'); kr = ('6a2c2c', '3e181c', '94484a') if v == 0 else ('a8482c', '6c2a1c', 'd07850'); L.part(Re(18, 56, 164, 70), z, sh=3)
    [L.rect(20, y, 160, 1, z[1]) for y in range(66, 124, 9)] if v == 0 else [L.rect(20, 112, 160, 13, '8c7c66')]
    L.part(Re(146, 6, 15, 34), KAM, sh=2); L.part(P((6, 62), (34, 20), (166, 20), (194, 62)), kr, sh=2); [L.rect(14+(62-y)*.66, y, 172-(62-y)*1.32, 1, kr[1]) for y in range(28, 60, 7)]
    if v == 0: L.part(P((22, 40), (34, 18), (166, 18), (178, 40), (160, 36), (142, 43), (120, 35), (98, 42), (74, 36), (52, 43), (36, 37)), SNI, sh=2); L.part(Re(144, 3, 19, 5), SNI); [L.part(P((x, 62), (x+3, 62), (x+1, 69+(x % 5))), SNI) for x in range(14, 188, 9)]
    for x in (32, 142): L.part(Re(x, 74, 26, 24), WD); L.part(Re(x+3, 77, 20, 18), ('ffc850', 'd88a2c', 'fff0b0') if v == 0 else ('6a9ab0', '3c6478', 'a8d4e4')); L.rect(x+12, 77, 2, 18, WD[1]); L.rect(x+3, 85, 20, 2, WD[1]); v or L.part(Re(x-1, 98, 28, 3), SNI)
    L.part(Re(86, 78, 28, 48), WD, sh=2); L.rect(99, 80, 2, 46, WD[1]); L.part(El(108, 103, 1, 1), ('f0c040', 'a87820', 'fff0a0'))
    if v == 0: L.part(Re(70, 62, 60, 13), WD); L.rect(75, 65, 50, 7, 'f0d060'); [L.rect(77+q*6, 67, 3, 3, '6a2c2c') for q in range(8)]; L.part(El(100, 88, 7, 7), ('2a7a4c', '164a2c', '5cb87c')); L.part(El(100, 88, 3, 3), WD); L.rect(98, 93, 5, 3, 'd8322c'); [L.part(El(x, 72+(x//12) % 2*2, 1, 1), c) for x, c in zip(range(22, 180, 12), [('d8322c', '841a1c', 'ff8068'), ('f0c040', 'a87820', 'fff0a0'), ('5cb87c', '2a7a4c', 'b0f0c0')]*5) if not 66 < x < 134]
    else: [L.part(El(x, 108+(x % 3), 5, 4), ('3e7a3c', '22502a', '6cae54')) for x in range(26, 80, 9)]; [L.rect(x, 104+(x % 3), 2, 2, 'e86c80') for x in range(26, 80, 9)]; L.part(Re(128, 106, 44, 18), WD, sh=2); [L.part(El(x, 115, 5, 5), ('c89a60', '7c5a34', 'ecc890')) for x in (134, 145, 156, 167)]
    return L.done()
def stednjak():
    L = Lik(84, 66); L.part(Re(3, 14, 78, 49), ('3a3e4c', '20222c', '5c6274'), sh=2); L.part(Re(1, 10, 82, 9), MET); L.part(Re(12, 34, 60, 24), ('1c1e26', '101218', '3a3e4c')); L.rect(16, 38, 52, 16, '8c2c10'); [L.rect(18+q*7, 42+q % 2*3, 4, 10-q % 2*3, 'ffa030') for q in range(7)]; [L.part(El(12+q*12, 27, 2, 2), ('d8dce4', '8c94a8', 'ffffff')) for q in range(6)]
    L.part(Re(12, 0, 22, 12), ('c8503c', '7c2a24', 'ff8a70'), sh=2); L.part(El(23, 0, 11, 3), ('6a3820', '3e1e10', 'a8643c')); L.part(C((50, 9, 2), (64, 9, 2)), ('24262e', '14161c', '4c5060')); L.part(C((66, 8, 1), (78, 6, 1)), WD); L.part(El(57, 7, 5, 2), ('f4e8d4', 'c4ae90', 'ffffff')); L.rect(56, 6, 3, 2, 'f0b030'); return L.done()
def radni(v):
    L = Lik(112, 66); noga4(L, (8, 100), 40, 62); L.part(Re(4, 40, 104, 10), MET, sh=2); L.part(Re(2, 16, 108, 26), ('a8b0c0', '6c7488', 'e0e8f4'), sh=2)
    if v == 0: L.part(Re(12, 20, 34, 17), ('c08a50', '7c5430', 'e8b880')); L.part(El(25, 28, 8, 6), ('c8322c', '841a1c', 'ff8068')); L.part(El(37, 30, 4, 3), ('4e9a3c', '2c6428', '94d070')); L.part(P((52, 34), (72, 26), (74, 30)), ('d8dce4', '8c94a8', 'ffffff')); [L.part(El(84+q*7, 28+q % 2*4, 3, 3), ('e8862c', 'a8541a', 'ffb468')) for q in range(3)]
    if v == 1: L.part(El(30, 28, 18, 9), ('f0d8a0', 'b89a5c', 'fff4d0'), sh=2); L.part(El(30, 27, 12, 5), ('d8963c', '96581c', 'ffc870')); L.part(C((60, 32, 3), (88, 24, 3)), WD); [L.rect(56+q*9, 36-q % 2*2, 3, 2, 'f8f4e8') for q in range(5)]
    if v == 2: L.part(Re(12, 14, 20, 20), ('d8dce4', '8c94a8', 'ffffff'), sh=2); L.part(El(22, 13, 10, 3), ('7a3c20', '4a2010', 'b0683c')); L.part(El(56, 28, 13, 7), ('f4f1ea', 'b8b0a4', 'ffffff')); L.part(El(56, 27, 8, 4), ('8c5030', '54301c', 'b87850')); [boca(L, 80+q*8, 34, c) for q, c in enumerate((ZEL, SME, ('d8b048', '8c6420', 'fff0a0')))]
    return L.done()
def hladnjak(): L = Lik(48, 74); L.part(Re(4, 2, 40, 68), ('d0dce4', '8ca0b0', 'ffffff'), sh=3); L.rect(5, 26, 38, 2, '6c8090'); L.part(Re(36, 10, 3, 12), MET); L.part(Re(36, 32, 3, 18), MET); L.rect(12, 34, 10, 8, 'f0d060'); L.rect(14, 36, 6, 1, '6c5c30'); L.part(El(27, 12, 2, 2), ('d8322c', '841a1c', 'ff8068')); [L.part(P((x, 69), (x+4, 69), (x+2, 73)), SNI) for x in (6, 18, 32)]; return L.done()
def gajba(): L = Lik(44, 46); [L.part(El(x, y, 5, 5), c) for x, y, c in ((11, 13, ('d8322c', '841a1c', 'ff8068')), (22, 10, ('4e9a3c', '2c6428', '94d070')), (33, 13, ('e8862c', 'a8541a', 'ffb468')), (17, 17, ('d8322c', '841a1c', 'ff8068')), (28, 17, ('f0d060', 'a88a2c', 'fff4b0')))]; [L.part(Re(3, 19+q*8, 38, 7), WD) for q in range(3)]; [L.part(Re(x, 17, 4, 27), WD) for x in (3, 37)]; return L.done()
def lonac(): L = Lik(44, 48); L.part(Re(5, 16, 34, 28), MET, sh=3); [L.part(El(x, 24, 3, 3), MET) for x in (3, 41)]; L.part(El(22, 16, 18, 6), MET); L.part(El(22, 16, 14, 4), ('a8502c', '6c2c18', 'd88850')); [L.part(El(x, y, 2, 1), ('f0c890', 'b0804c', 'ffffff')) for x, y in ((16, 16), (25, 15), (30, 18))]; L.part(C((26, 14, 1.2), (36, 1, 1.4)), WD); return L.done()
def stablo(v):
    L = Lik(60, 84); L.part(C((30, 80, 6), (30, 56, 4.6), (28, 40, 4)), WD, sh=2); L.part(C((30, 58, 2), (42, 44, 1.6)), WD); g = (('3a7a3c', '1f4c2a', '64ac54'), ('5a7a34', '34501f', '90ac50'))[v]
    for x, y, r in ((16, 38, 13), (44, 38, 13), (30, 42, 14), (22, 22, 14), (40, 22, 13), (31, 14, 12)): L.part(El(x, y, r, r*.86), g, sh=3)
    [L.rect(x, y, 3, 1, g[2]) for x, y in ((14, 32), (24, 16), (38, 14), (42, 32), (28, 36), (20, 24), (48, 40))]; v or [L.part(El(x, y, 2, 2), ('c8322c', '841a1c', 'ff8068')) for x, y in ((18, 40), (36, 30), (26, 20), (46, 34))]; return L.done()
def stijena(v): L = Lik(34, 32); L.part(P(*(((3, 28), (6, 12), (15, 4), (26, 8), (31, 20), (30, 28)), ((2, 28), (4, 16), (12, 10), (20, 3), (29, 12), (32, 28)))[v]), KAM, sh=3); L.part(P((8, 24), (13, 11), (20, 14), (18, 25)), ('7c8096', '5c6074', 'aab0c4'), line=False); [L.rect(x, 27, 4, 2, '4c7a3c') for x in (5, 14, 24)]; return L.done()
def stup(v):
    L = Lik(48, 84); L.part(P((4, 80), (9, 58), (7, 40), (15, 22), (21, 3+v*5), (29, 14), (35, 34), (39, 54), (44, 80)), ('4a3442', '261a24', '745464'), sh=3); L.part(P((14, 74), (17, 42), (22, 24), (25, 46), (23, 74)), ('5a4252', '3a2836', '80607a'), line=False)
    [L.rect(a+t*(b-a)/9, y+t, 2, 2, 'ff9a30' if t % 3 else 'ffe070') for a, b, y in ((26, 32, 30), (32, 25, 44), (14, 19, 56), (25, 30, 62)) for t in range(10)]; return L.done()
def zrtvenik(): L = Lik(124, 72); L.part(Re(8, 38, 108, 30), ('4a2a40', '261420', '704a64'), sh=3); L.part(Re(2, 28, 120, 13), ('5c3850', '34202e', '886078'), sh=2); [L.part(El(24+q*25, 54, 5, 5), KOST) or L.rect(21+q*25, 53, 2, 3, '160a0a') or L.rect(25+q*25, 53, 2, 3, '160a0a') for q in range(4)]; [L.part(Re(x, 17, 5, 13), ('e8dcc4', 'a89a80', 'ffffff')) or L.part(El(x+2, 12, 2, 4), ('ffb030', 'e05a18', 'fff0a0')) for x in (12, 24, 95, 107)]; L.part(El(62, 25, 19, 6), ('d8b048', '8c6420', 'fff0a0')); L.part(El(62, 24, 14, 3), ('a81828', '640c18', 'e84a50')); return L.done()
def asteroid(v):
    L = Lik(56, 56); R = random.Random(v+3); L.part(P(*[(28+cos(a*pi/5)*R.uniform(20, 26), 28+sin(a*pi/5)*R.uniform(19, 25)) for a in range(10)]), ('5a5674', '322f4a', '8a86a8'), sh=4)
    for x, y, r in ((20, 20, 6), (36, 32, 7), (19, 38, 4), (36, 15, 3)): L.part(El(x, y, r, r*.8), ('423f5a', '2a2740', '5a5674'), line=False); L.rect(x-r*.5, y+r*.8, r, 1, '8a86a8')
    v == 2 and [L.part(P((x, 26), (x+3, 12), (x+6, 26)), ('a45cf0', '5c2c98', 'e0b8ff')) for x in (24, 30)]; return L.done()
def kristal(v): L = Lik(40, 66); c = (('a45cf0', '5c2c98', 'e8c8ff'), ('4cb8e0', '1c6490', 'c4f4ff'))[v]; [L.part(P((x-w, 60), (x-w-1, 60-h*.7), (x, 60-h), (x+w, 60-h*.72), (x+w-1, 60)), c, sh=2) or L.rect(x-w+2, 60-h*.6, 1, h*.45, 'ffffff') for x, w, h in ((11, 5, 28), (29, 5, 34), (20, 7, 55))]; L.part(El(20, 60, 16, 4), ('322f4a', '1e1c30', '5a5674')); return L.done()
def lava():
    """3 slicice bazena 128x100"""
    out = Image.new('RGBA', (384, 100))
    for f in range(3):
        L = Lik(128, 100); R = random.Random(8); rub2 = [R.uniform(.93, 1) for _ in range(24)]; ob = lambda k: P(*[(64+cos(a*pi/12)*62*rub2[a]*k, 50+sin(a*pi/12)*47*rub2[a]*k) for a in range(24)])
        L.part(ob(1), ('3a1a18', '1e0c0e', '5e2c24'), sh=3); L.part(ob(.9), ('a82c10', '781a0c', 'd8481a'), line=False, sh=2); L.part(ob(.8), ('e0561a', 'b8380f', 'ff8a30'), line=False, sh=2); m = L.part(ob(.62), ('f88a28', 'e0641c', 'ffc048'), line=False, sh=2); L.part(ob(.34), ('ffc848', 'f8a030', 'fff4b0'), line=False)
        for i in range(9): a = i*.7+f*.16; x, y = 64+cos(a)*(22+i*3.4), 50+sin(a)*(15+i*2.5); L.part(El(x, y, 6-i % 3, 3-i % 2), ('4a1c18', '2a0e10', '7a3420'), line=False)
        for i in range(4): x, y = R.uniform(34, 94), R.uniform(30, 70); r = (f+i) % 3+1; L.part(El(x, y, r+1, r), ('ffd860', 'f08a28', 'fffce0'), line=False)
        out.paste(L.im, (f*128, 0))
    return out
def ploca():
    L = Lik(56, 44); L.part(El(28, 22, 26, 20), ('2a2c36', '16171e', '4c5060'), sh=2); [L.part(lambda d: d.ellipse((28-r, 22-r*.77, 28+r, 22+r*.77), outline=1, width=2), c, line=False) for r, c in ((21, ('d8481a', 'a82c10', 'ff8a30')), (14, ('f07820', 'd8481a', 'ffc048')), (7, ('ffc048', 'f07820', 'fff4b0')))]; return L.im
RK = {'bor0': (bor, 0), 'bor1': (bor, 1), 'poklon0': (poklon, 0), 'poklon1': (poklon, 1), 'poklon2': (poklon, 2), 'kafana_bozic': (zgrada, 0), 'kuca': (zgrada, 1), 'vrata': (zgrada, 2), 'stednjak': (stednjak,), 'radni0': (radni, 0), 'radni1': (radni, 1), 'radni2': (radni, 2), 'hladnjak': (hladnjak,), 'gajba': (gajba,), 'lonac': (lonac,),
      'stablo0': (stablo, 0), 'stablo1': (stablo, 1), 'stijena0': (stijena, 0), 'stijena1': (stijena, 1), 'stup0': (stup, 0), 'stup1': (stup, 1), 'zrtvenik': (zrtvenik,), 'asteroid0': (asteroid, 0), 'asteroid1': (asteroid, 1), 'asteroid2': (asteroid, 2), 'kristal0': (kristal, 0), 'kristal1': (kristal, 1), 'lava': (lava,), 'ploca': (ploca,)}
def posao(n): return tlo_mape(n[4:]) if n.startswith('tlo_') else RK[n][0](*RK[n][1:])
if __name__ == '__main__':
    imena = ['tlo_'+m for m in REDOVI]+list(RK)
    with Pool(min(4, os.cpu_count() or 1)) as pool: S = dict(zip(imena, pool.map(posao, imena, chunksize=1)))
    for n, im in S.items(): save(im, n if n.startswith('tlo_') else 'rk_'+n)
    if len(sys.argv) > 2:
        pre = Image.new('RGB', (1640, 1500), (70, 62, 80)); x = y = h = 0
        for n, im in S.items():
            k = 1 if n == 'lava' else 2; b = im.resize((im.width*k, im.height*k), 0) if not n.startswith('tlo_') else im.resize((im.width*3//2, im.height*3//2), 0)
            if x+b.width > 1640: x = 0; y += h+8; h = 0
            pre.paste(b, (x, y), b); x += b.width+8; h = max(h, b.height)
        pre.crop((0, 0, 1640, min(1500, y+h))).save(sys.argv[2])
