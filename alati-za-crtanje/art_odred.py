"""Art for THE DESCENT squad mode. python art_odred.py <game folder> [preview.png]"""
import sys, os, random, math
from PIL import Image, ImageDraw
G = sys.argv[1]; A = lambda *p: os.path.join(G, 'assets', *p); O = lambda n: A('odred', n+'.png')
rgb = lambda h, a=255: tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (a,)
K = rgb('160a0a'); cell = lambda m, c, r: m.crop((c*44, r*48, c*44+44, r*48+48))
sheet = lambda n: Image.open(A(*n.split('/'))).convert('RGBA')

# ---------- heroes: strip of idle, step, attack (facing right) + front portrait ----------
def recolor(m, table):
    t = {rgb(a): rgb(b) for a, b in table.items()}; p = m.load()
    for y in range(m.height):
        for x in range(m.width):
            if p[x, y] in t: p[x, y] = t[p[x, y]]
    return m
HAIR = lambda b, d, l: {'523022': b, '3a2018': d, '784c32': l}
COAT = lambda b, d, g='f0b83a': {'aa7428': b, '80521c': d, 'ecd28c': g}
def moustache(d, side, col):
    if side: d.rectangle((26, 25, 34, 27), fill=rgb(col)); d.line((26, 28, 28, 28), fill=rgb(col))
    else: d.rectangle((14, 25, 29, 26), fill=rgb(col)); d.rectangle((12, 26, 15, 28), fill=rgb(col)); d.rectangle((28, 26, 31, 28), fill=rgb(col))
def glasses(d, side):
    if side: d.ellipse((24, 17, 34, 27), outline=K, width=2); d.line((14, 21, 24, 21), fill=K)
    else: d.ellipse((9, 17, 20, 27), outline=K, width=2); d.ellipse((23, 17, 34, 27), outline=K, width=2); d.line((20, 21, 23, 21), fill=K)
def flat_cap(d, side, a, b):
    d.polygon([(6, 13), (9, 3), (22, 6), (35, 3), (38, 13)] if not side else [(5, 13), (8, 4), (36, 2), (39, 13)], fill=K); d.polygon([(8, 12), (10, 5), (22, 8), (34, 5), (36, 12)] if not side else [(7, 12), (9, 6), (34, 4), (37, 12)], fill=rgb(a)); d.rectangle((6, 11, 38, 14), fill=K); d.rectangle((7, 11, 37, 13), fill=rgb(b))
def fedora(d, side, a, b):
    d.polygon([(10, 12), (12, 2), (22, 0), (32, 2), (35, 12)], fill=K); d.polygon([(12, 11), (14, 3), (22, 1), (31, 3), (33, 11)], fill=rgb(a)); d.rectangle((12, 9, 33, 11), fill=rgb(b)); d.rounded_rectangle((1, 11, 42, 15), 2, fill=K); d.rectangle((3, 12, 40, 13), fill=rgb(a))
def new(kind):
    m = sheet('sprites/v31/p_ivek.png').copy()
    pal = {'baba': {**HAIR('b03040', '7c1c30', 'd8586a'), **COAT('6a3c78', '46264f')}, 'konobar': {**HAIR('2c2430', '1a141c', '4a4050'), **COAT('f0ece4', 'b8b0b4', 'c1272e')},
           'vojnik': {**HAIR('8a8480', '5c5654', 'aaa49e'), **COAT('66703c', '444c26')}, 'boksac': {**HAIR('3a2a24', '241814', '54403a'), **COAT('2f6fb0', '1f4c80', 'f4f1e8')},
           'doktor': {**HAIR('c8c4c0', '96908e', 'e8e4e0'), **COAT('f4f4f0', 'b8c0c8', '6aa8d0')}, 'svirac': {**HAIR('241c22', '140e14', '3a3038'), **COAT('8a2434', '5c1422')}}[kind]
    recolor(m, pal); d0 = ImageDraw.Draw(m)
    for r in (0, 1):
        for c in (0, 1):
            h = cell(m, c, r); d = ImageDraw.Draw(h); s = c == 1
            if kind == 'baba': glasses(d, s); d.ellipse((19, 31, 26, 36) if not s else (22, 31, 29, 36), fill=K); d.ellipse((20, 32, 25, 35) if not s else (23, 32, 28, 35), fill=rgb('b03040'))
            if kind == 'konobar': moustache(d, s, '1a141c')
            if kind == 'vojnik': moustache(d, s, 'aaa49e'); h.paste((0,)*4, (0, 0, 44, 9)); d = ImageDraw.Draw(h); flat_cap(d, s, '66703c', '4c5630'); d.point([(22, 9), (21, 10), (22, 10), (23, 10), (22, 11)] if not s else [(33, 9), (32, 10), (33, 10), (34, 10), (33, 11)], fill=rgb('f0b83a'))
            if kind == 'boksac': d.rectangle((7, 12, 37, 16), fill=K); d.rectangle((7, 13, 37, 15), fill=rgb('e03a30')); d.rectangle((3, 14, 7, 17), fill=K); d.rectangle((4, 15, 7, 16), fill=rgb('e03a30'))
            if kind == 'doktor': glasses(d, s)
            if kind == 'svirac': moustache(d, s, '140e14'); h.paste((0,)*4, (0, 0, 44, 11)); fedora(ImageDraw.Draw(h), s, '5a4030', 'c8963c')
            m.paste(h, (c*44, r*48))
    for r in (2, 3):
        for c in range(8):
            b = cell(m, c, r); d = ImageDraw.Draw(b); p = b.load(); hands = [(x, y) for y in range(48) for x in range(44) if p[x, y] == rgb('e2b2a0')]
            if kind == 'boksac':
                for side in ((0, 22), (22, 44)) if r == 2 else ((0, 44),):
                    q = [(x, y) for x, y in hands if side[0] <= x < side[1]]
                    if q: x = sum(i for i, _ in q)//len(q); y = sum(j for _, j in q)//len(q); d.ellipse((x-4, y-4, x+4, y+4), fill=K); d.ellipse((x-3, y-3, x+3, y+3), fill=rgb('d8322c')); d.point((x-1, y-2), fill=rgb('ff8a7c'))
            if kind == 'svirac':
                x, y = (15, 33) if r == 2 else (18, 33); w = 13 if r == 2 else 11; d.rectangle((x-1, y-1, x+w+1, y+7), fill=K)
                for i in range(w+1): d.line((x+i, y, x+i, y+6), fill=rgb('f4f1e8' if i < 3 else ('c8323a' if i % 2 else '7c1c24')))
            if kind == 'konobar' and r == 2: d.rectangle((20, 31, 23, 32), fill=rgb('c1272e'))
            m.paste(b, (c*44, r*48))
    return m
def strip(m, name):
    out = Image.new('RGBA', (132, 48))
    for i, (b, h) in enumerate(((0, 0), (2, 0), (6, 1))): f = cell(m, b, 3).copy(); f.alpha_composite(cell(m, 1, h)); out.paste(f, (i*44, 0))
    out.save(O('h_'+name)); f = cell(m, 0, 2).copy(); f.alpha_composite(cell(m, 0, 0)); f.save(O('p_'+name))
HEROES = ['ivek', 'pivek', 'filip', 'baba', 'mafija', 'garfield', 'konobar', 'bozicni', 'vojnik', 'boksac', 'doktor', 'svirac']
for n in HEROES: strip(sheet('sprites/v39/p_bozicni.png') if n == 'bozicni' else sheet(f'sprites/v31/p_{n}.png') if n in ('ivek', 'pivek', 'filip', 'mafija', 'garfield') else new(n), n)

# ---------- the friend's other recruits and Ivek versions, redrawn on the same body ----------
SKIN = lambda b, d: {'e2b2a0': b, 'be8276': d}
def R(d, box, c, b=None): d.rectangle((box[0]-1, box[1]-1, box[2]+1, box[3]+1), fill=K); d.rectangle(box, fill=rgb(c)); b and d.rectangle((box[0], box[3], box[2], box[3]), fill=rgb(b))
def dome(d, c, b, brim=None, y=12):
    d.chord((5, 0, 39, 27), 180, 360, fill=K); d.chord((7, 2, 37, 25), 180, 360, fill=rgb(c)); d.rectangle((6, y, 38, y+3), fill=K); d.rectangle((7, y, 37, y+2), fill=rgb(b)); brim and (d.rectangle((2, y+1, 42, y+4), fill=K), d.rectangle((3, y+2, 41, y+3), fill=rgb(brim)))
def crown(d, s): d.polygon([(8, 13), (8, 1), (15, 6), (22, 0), (29, 6), (36, 1), (36, 13)], fill=K); d.polygon([(10, 11), (10, 4), (15, 9), (22, 3), (29, 9), (34, 4), (34, 11)], fill=rgb('f0b83a')); d.rectangle((21, 8, 23, 10), fill=rgb('d8322c'))
def hood(d, s, c):
    d.chord((2, 0, 42, 36), 180, 360, fill=K); d.chord((4, 2, 40, 34), 180, 360, fill=rgb(c)); d.rectangle((3, 16, 11 if s else 6, 32), fill=K); d.rectangle((4, 16, 10 if s else 5, 31), fill=rgb(c))
    if not s: d.rectangle((37, 16, 40, 32), fill=K); d.rectangle((38, 16, 39, 31), fill=rgb(c))
def helm(d, s): dome(d, 'b8bcc8', '8c90a0'); d.rectangle((3, 14, 14 if s else 8, 30), fill=K); d.rectangle((5, 14, 12 if s else 7, 28), fill=rgb('a4a8b4')); s or (d.rectangle((35, 14, 40, 30), fill=K), d.rectangle((36, 14, 38, 28), fill=rgb('a4a8b4'))); d.rectangle((21, 0, 25, 6), fill=rgb('c1272e'))
def tophat(d, s, c, b): R(d, (11, 1, 33, 11), c); d.rectangle((11, 8, 33, 10), fill=rgb(b)); R(d, (4, 12, 40, 13), c)
def cap(d, s, c, b): dome(d, c, b); s and (d.rectangle((30, 13, 43, 16), fill=K), d.rectangle((31, 14, 42, 15), fill=rgb(b)))
def band(d, s, c): d.rectangle((6, 11, 38, 16), fill=K); d.rectangle((7, 12, 37, 15), fill=rgb(c)); d.rectangle((2, 13, 6, 18), fill=K); d.rectangle((3, 14, 6, 17), fill=rgb(c))
def shades(d, s):
    for x in ((23,) if s else (9, 23)): d.rectangle((x, 18, x+12, 24), fill=K); d.point((x+3, 20), fill=rgb('8c90a0'))
    d.line((8, 19, 35, 19), fill=K)
def beard(d, s, c): d.rectangle((16, 26, 36, 33) if s else (10, 27, 33, 33), fill=rgb(c)); d.rectangle((28, 28, 34, 28) if s else (18, 29, 26, 29), fill=K)
def patch(d, s): d.rectangle((24, 17, 33, 24) if s else (10, 17, 19, 24), fill=K); d.line((6, 15, 38, 19), fill=K)
def blush(d, s): [d.rectangle((x, 25, x+4, 26), fill=rgb('e2685c')) for x in ((25,) if s else (9, 30))]
def mask(d, s, c): d.rectangle((12, 25, 37, 34) if s else (9, 26, 35, 34), fill=K); d.rectangle((13, 26, 36, 33) if s else (10, 27, 34, 33), fill=rgb(c))
def fangs(d, s): [d.rectangle((x, 28, x+1, 30), fill=rgb('ffffff')) for x in ((28, 32) if s else (19, 24))]
def cig(d, s): x = 34 if s else 26; d.rectangle((x, 27, x+8, 29), fill=K); d.line((x, 28, x+6, 28), fill=rgb('f4f1e8')); d.point((x+7, 28), fill=rgb('ff7a2c'))
def scar(d, s): d.line((26, 14, 30, 27) if s else (12, 14, 16, 27), fill=rgb('a8423a'))
HATS = {'dome': lambda d, s, *c: dome(d, *c), 'crown': crown, 'hood': hood, 'helm': helm, 'top': tophat, 'cap': cap, 'band': band, 'flat': flat_cap, 'fedora': fedora}
FACE = {'shades': shades, 'beard': beard, 'patch': patch, 'blush': blush, 'mask': mask, 'fangs': fangs, 'cig': cig, 'scar': scar, 'glasses': glasses, 'mo': lambda d, s, c: moustache(d, s, c)}
def item(d, k, x, y):
    L = lambda pts, c, w=1: (d.line(pts, fill=K, width=w+2), d.line(pts, fill=rgb(c), width=w))
    if k == 'mug': R(d, (x-3, y-3, x+2, y+4), 'f0b83a'); d.rectangle((x-3, y-4, x+2, y-3), fill=rgb('f4f1e8'))
    if k == 'bottle': R(d, (x-2, y-1, x+1, y+6), '3f8a4a'); R(d, (x-1, y-5, x, y-2), '3f8a4a')
    if k == 'wrench': L((x, y+5, x, y-5), 'b8bcc8', 2); R(d, (x-3, y-8, x+2, y-6), 'b8bcc8')
    if k == 'hammer': L((x, y+6, x, y-5), '8a5a34'); R(d, (x-4, y-9, x+3, y-5), '8c90a0')
    if k == 'ball': d.ellipse((x-4, y+1, x+4, y+9), fill=K); d.ellipse((x-3, y+2, x+3, y+8), fill=rgb('f4f1e8')); d.rectangle((x-1, y+4, x, y+5), fill=K)
    if k == 'cards': [R(d, (x-4+i*3, y-5+i, x-1+i*3, y+1+i), 'f4f1e8') or d.point((x-3+i*3, y-2+i), fill=rgb('d8322c')) for i in range(3)]
    if k == 'gun': R(d, (x-6, y-1, x+4, y+1), '6c6470'); R(d, (x-6, y+2, x-4, y+4), '8a5a34')
    if k == 'shovel': L((x, y+7, x, y-6), '8a5a34'); R(d, (x-3, y-12, x+2, y-7), 'b8bcc8')
    if k == 'fork': L((x, y+7, x, y-6), '8a5a34'); [L((x+i, y-7, x+i, y-11), 'b8bcc8') for i in (-3, 0, 3)]
    if k == 'sword': L((x, y+1, x, y-13), 'dfe3ea', 2); R(d, (x-4, y+2, x+3, y+3), 'f0b83a')
    if k == 'spear': L((x, y+8, x, y-10), '8a5a34'); d.polygon((x-3, y-9, x, y-16, x+3, y-9), fill=K); d.polygon((x-1, y-10, x, y-14, x+1, y-10), fill=rgb('dfe3ea'))
    if k == 'bomb': d.ellipse((x-5, y-3, x+4, y+6), fill=K); d.ellipse((x-3, y-1, x-1, y+1), fill=rgb('6c6470')); L((x, y-4, x+2, y-7), 'ffb84a')
    if k == 'cross': L((x, y+5, x, y-8), 'f0b83a', 2); L((x-3, y-4, x+4, y-4), 'f0b83a', 2)
    if k == 'bag': d.ellipse((x-6, y-3, x+4, y+8), fill=K); d.ellipse((x-5, y-2, x+3, y+7), fill=rgb('a8703c')); d.rectangle((x-2, y+1, x, y+4), fill=rgb('f0b83a'))
    if k == 'flask': d.polygon((x-1, y-6, x+1, y-6, x+5, y+5, x-5, y+5), fill=K); d.polygon((x, y-3, x+3, y+4, x-3, y+4), fill=rgb('6cf08a'))
    if k == 'glove': d.ellipse((x-7, y-4, x+3, y+6), fill=K); d.ellipse((x-6, y-3, x+2, y+5), fill=rgb('d8322c'))
    if k == 'case': R(d, (x-6, y+1, x+3, y+7), '6a4028'); R(d, (x-3, y-1, x, y), 'f0b83a')
    if k == 'hose': R(d, (x-6, y-1, x+4, y+1), 'f0b83a'); d.rectangle((x+3, y-2, x+5, y+2), fill=rgb('b8bcc8'))
    if k == 'knife': L((x, y+1, x, y-7), 'dfe3ea', 2); R(d, (x-1, y+2, x+1, y+5), '46281c')
    if k == 'lamp': R(d, (x-3, y-1, x+2, y+5), 'ffe14a'); L((x-1, y-2, x-1, y-6), '8c90a0')
BLK, WHT, GRY, BRN = ('2c2430', '1a141c'), ('f0ece4', 'b8b0b4'), ('8a8480', '5c5654'), ('523022', '3a2018')
H3 = lambda p: HAIR(*p, p[0]); C2 = lambda p, g='f0b83a': COAT(*p, g)
# id: hair, coat, extra colours, hat, face things, item, cape
LOOK = {
 'gazda': (GRY, ('8a2434', '5c1422'), {}, None, [('mo', '5c5654')], 'mug', None), 'lovac': (BRN, ('4f7a3a', '365626'), {}, ('fedora', '4f6a34', 'c1272e'), [('blush',)], 'gun', None),
 'vitez': (GRY, ('9aa0b0', '6c7284'), {}, ('helm',), [], 'sword', '8a2434'), 'trgovac': (BRN, ('7a4a9a', '54306e'), {}, ('dome', 'e8dcc8', 'c8963c'), [('beard', '3a2018')], 'bag', None),
 'znanstvenik': (('e8e4e0', 'b8b4b0'), ('f4f4f0', 'b8c0c8'), SKIN('d4e0b4', 'a4b488'), None, [('glasses',)], 'flask', None), 'izbacivac': (BLK, BLK, {}, None, [('shades',), ('scar',)], None, None),
 'vatrogasac': (BRN, ('d87a1c', 'a0520c'), {}, ('dome', 'c92a1c', 'f0b83a', 'c92a1c'), [('mo', '3a2018')], 'hose', None), 'snjegolovac': (BRN, ('4a88c0', '2f5e8c'), {}, ('dome', 'c8a078', 'f4f1e8'), [('mask', 'c1272e')], 'spear', None),
 'grobar': (GRY, ('4a4652', '302c38'), SKIN('c8c0b8', '9c948c'), ('fedora', '3a3640', '5c5654'), [], 'shovel', None), 'lopov': (BLK, ('4a4a5c', '30303e'), {}, ('hood', '3c4a3c'), [('mask', '2c2430')], 'knife', None),
 'svecenik': (GRY, BLK, {}, ('dome', '2c2430', '1a141c'), [('beard', 'b8b4b0')], 'cross', None), 'strazar': (BRN, ('b02838', '7c1826'), {}, ('dome', 'f0b83a', 'c1272e'), [('mo', '3a2018')], 'spear', None),
 'miner': (BRN, ('c8642c', '8c421a'), {}, ('dome', 'f0b83a', 'c8963c', 'f0b83a'), [('scar',)], 'bomb', None), 'kockar': (BLK, ('5a3a8a', '3c2460'), {}, ('top', '2c2430', 'c1272e'), [('mo', '1a141c')], 'cards', None),
 'segrt': (('a8562c', '783a1a'), ('6a4a34', '46301f'), {}, ('band', '8a5a34'), [], 'hammer', None), 'stranac': (BLK, ('2c3048', '1c2034'), {}, ('hood', '2c2c50'), [('shades',)], 'lamp', '2c2c50'),
 'pijani': (BRN, ('4f8a3a', '365f26'), {}, ('band', 'f4f1e8'), [('blush',)], 'bottle', None), 'bajker': (BLK, BLK, {}, ('band', 'c1272e'), [('shades',), ('beard', '3a2018')], None, None),
 'poslovni': (BLK, ('2f4a8a', '1f325e'), {}, None, [('glasses',)], 'case', None), 'farmer': (BRN, ('4a7ab0', '305480'), {}, ('fedora', 'e8c860', 'c1272e'), [], 'fork', None),
 'kafanski': (BRN, ('c1272e', '84181e'), {}, ('flat', '8a5a34', '6a4028'), [('blush',), ('cig',)], 'mug', None), 'zombi': (('4a5a34', '343f24'), ('6a7a4a', '4a5632'), SKIN('93b87c', '688a56'), None, [('scar',)], None, None),
 'vampir': (('1a141c', '0e0a10'), ('2c2430', '1a141c', ), SKIN('ece4e4', 'b8a8b4'), None, [('fangs',)], None, 'a31c2c'), 'kauboj': (BRN, ('a86a34', '784620'), {}, ('fedora', 'a8703c', '5c361a'), [('cig',)], 'gun', None),
 'zatvorenik': (GRY, ('e8e4dc', '4a4652'), {}, ('dome', 'e8e4dc', '4a4652'), [], 'ball', None), 'mafijas': (BLK, ('4a4a5c', '30303e'), {}, ('fedora', '3c3c4c', 'f4f1e8'), [('shades',), ('cig',)], None, None),
 'kralj': (BRN, ('8a2a7a', '5e1a54'), {}, ('crown',), [('beard', '523022')], None, 'c1272e'), 'seljak': (BRN, ('b09a6a', '806e48'), {}, ('flat', '6a5a3a', '4c4028'), [('mo', '3a2018')], 'shovel', None),
 'nogometas': (BRN, ('f4f1e8', 'd8322c'), {}, ('band', 'd8322c'), [], 'ball', None), 'ivboksac': (BRN, ('e2483a', 'a82a20'), {}, ('band', '4a88c0'), [('scar',)], 'glove', None),
 'mehanicar': (BRN, ('3a62a8', '264478'), {}, ('cap', '3a62a8', 'f0b83a'), [], 'wrench', None), 'kemicar': (GRY, ('f4f4f0', 'b8c0c8'), {}, None, [('glasses',), ('mask', '9ad0e8')], 'flask', None),
 'duh': (('c4dcf4', '9ab8d8'), ('d8ecfc', 'a8c8e4', 'ffffff'), SKIN('e4f2fc', 'b4d0e8'), None, [], None, 'c4dcf4'), 'zlatni': (('f0b83a', 'c8862c'), ('f0b83a', 'c8862c', 'fff0b0'), SKIN('ffdf80', 'd8a840'), ('crown',), [], None, 'c8862c')}
def dress(n):
    hair, coat, extra, hat, face, hold, cape = LOOK[n]; m = recolor(sheet('sprites/v31/p_ivek.png').copy(), {**H3(hair), **(C2(coat) if len(coat) < 3 else COAT(*coat)), **extra})
    for c, r in ((0, 0), (1, 0), (1, 1)):
        h = cell(m, c, r); d = ImageDraw.Draw(h); s = c == 1
        for f in face: FACE[f[0]](d, s, *f[1:])
        if hat:
            if hat[0] in ('top', 'fedora', 'helm', 'dome', 'cap', 'flat'): h.paste((0,)*4, (0, 0, 44, 10))
            HATS[hat[0]](ImageDraw.Draw(h), s, *hat[1:])
        m.paste(h, (c*44, r*48))
    for c, r in ((0, 2), (0, 3), (2, 3), (6, 3)):
        b = cell(m, c, r); s = r == 3
        if cape: g = Image.new('RGBA', b.size); d = ImageDraw.Draw(g); q = (6, 32, 20, 45) if s else (10, 32, 33, 45); d.rectangle((q[0]-1, q[1]-1, q[2]+1, q[3]+1), fill=K); d.rectangle(q, fill=rgb(cape)); g.alpha_composite(b); b = g
        if hold: item(ImageDraw.Draw(b), hold, 38, 36 - (2 if c == 6 else 0))
        m.paste(b, (c*44, r*48))
    return m
for n in LOOK: strip(dress(n), n)

# ---------- town: every building gets its own shape, roof and sign ----------
TOWN = {'kafana': ('tavern', 'c1272e', 'mug'), 'kovac': ('smith', '6c7284', 'hammer'), 'ambulanta': ('infirmary', 'e8e4dc', 'plus'), 'put': ('board', '8a5a34', 'map'), 'odred': ('training', '4f7a3a', 'swords'), 'pivovara': ('brewery', 'b8742c', 'barrel'),
 'trznica': ('market', 'd8822c', 'stall'), 'riznica': ('treasury', 'f0b83a', 'coin'), 'opcina': ('hall', '5a3a8a', 'flag'), 'zbirka': ('collection', '2f8a8a', 'book'), 'farma': ('farm', '5f9a3a', 'fence'), 'straza': ('watch', '8c90a0', 'eye'),
 'ceh': ('guild', 'a8432c', 'shield'), 'staja': ('stable', '8a6a3a', 'horse'), 'alkemicar': ('alchemist', '3a9a6a', 'flask'), 'radionica': ('weapons', '4a5a7a', 'sword'), 'trofeji': ('trophy', 'c8962c', 'cup'), 'groblje': ('cemetery', '4a4652', 'grave'),
 'skladiste': ('storage', '9a5a34', 'crate'), 'stozer': ('hq', '2f4a8a', 'banner'), 'zmajevi': ('dragon', 'b8322c', 'dragon'), 'regruti': ('recruit', '3a7ab0', 'people')}
WALL = {'smith': '8c8a94', 'watch': '9a9690', 'cemetery': '7c7884', 'hall': 'd8ccb0', 'treasury': 'd0c4a0', 'infirmary': 'ece4d8', 'dragon': '8a6a5c', 'storage': 'a8804c', 'stable': 'a87a48', 'farm': 'b8844c', 'hq': 'a8aab8', 'weapons': '948a84'}
def house(key, roof, sign, lv):
    m = Image.new('RGBA', (72, 72)); d = ImageDraw.Draw(m); wall = WALL.get(key, 'c4a878'); dk = lambda c, f=.72: '%02x%02x%02x' % tuple(int(int(c[i:i+2], 16)*f) for i in (0, 2, 4)); rf, wl = rgb(roof), rgb(wall); GB = 70
    lit = 'ffe08a'; win = lambda x, y, w=7, h=8: (d.rectangle((x-1, y-1, x+w, y+h), fill=K), d.rectangle((x, y, x+w-1, y+h-1), fill=rgb(lit)), d.line((x+w//2, y, x+w//2, y+h-1), fill=rgb('a8703c')))
    def door(x, w=10, h=15): d.rectangle((x-1, GB-h-1, x+w, GB), fill=K); d.rectangle((x, GB-h, x+w-1, GB), fill=rgb('5c361a')); d.point((x+w-3, GB-h//2), fill=rgb('f0b83a'))
    def body(x0, x1, y): d.rectangle((x0, y, x1, GB), fill=K); d.rectangle((x0+2, y, x1-2, GB-1), fill=wl); d.rectangle((x1-6, y, x1-2, GB-1), fill=rgb(dk(wall, .84))); d.rectangle((x0+2, GB-4, x1-2, GB-1), fill=rgb(dk(wall, .66)))
    def gable(x0, x1, y0, y1): c = (x0+x1)//2; d.polygon((x0, y1, c-2, y0, c+2, y0, x1, y1), fill=K); d.polygon((x0+5, y1-2, c, y0+2, x1-5, y1-2), fill=rf); [d.line((x0+5+int((c-x0-5)*(y1-2-q)/(y1-y0-4)), q, x1-5-int((c-x0-5)*(y1-2-q)/(y1-y0-4)), q), fill=rgb(dk(roof))) for q in range(y1-5, y0+4, -5)]
    tall = lv == 3
    if key in ('watch', 'hq'):                                       # tower
        t = 14 if tall else 22; body(20, 52, t); d.rectangle((15, t-4, 57, t+5), fill=K); [d.rectangle((x, t-8, x+6, t+3), fill=K) or d.rectangle((x+1, t-7, x+5, t+3), fill=wl) for x in range(15, 56, 9)]; d.rectangle((17, t, 55, t+3), fill=rf); door(31); win(33, t+24, 6, 7); sx, sy = 36, t+15
        if key == 'hq': d.line((36, 0, 36, t-6), fill=K, width=3); d.polygon((38, 1, 54, 4, 38, 9), fill=rf)
    elif key in ('hall', 'treasury', 'trophy'):                       # columns
        body(8, 64, 32); gable(3, 69, 6 if tall else 12, 33); [d.rectangle((x, 34, x+6, GB), fill=K) or d.rectangle((x+1, 34, x+5, GB-1), fill=rgb('f0e8d4')) for x in (12, 23, 43, 54)]; door(31); sx, sy = 36, 24
    elif key == 'market':                                            # stall
        body(8, 64, 30); [d.rectangle((x, 14, x+8, 32), fill=rf if i % 2 else rgb('f4f1e8')) for i, x in enumerate(range(4, 68, 9))]; d.rectangle((4, 13, 68, 15), fill=K); d.rectangle((4, 32, 68, 33), fill=K); d.rectangle((9, 50, 63, 54), fill=K); d.rectangle((10, 51, 62, 53), fill=rgb('8a5a34')); [d.ellipse((x, 44, x+6, 50), fill=rgb(c)) for x, c in zip(range(12, 60, 7), ('d8322c', 'f0b83a', '5fbf5f', 'd8322c', 'e7862c', '5fbf5f', 'f0b83a'))]; sx = None
    elif key in ('stable', 'farm', 'storage', 'dragon'):             # barn with a wide gate
        body(6, 66, 34); d.polygon((2, 36, 12, 16, 26, 8 if tall else 11, 46, 8 if tall else 11, 60, 16, 70, 36), fill=K); d.polygon((6, 33, 14, 18, 27, 11 if tall else 14, 45, 11 if tall else 14, 58, 18, 66, 33), fill=rf); [d.line((10, q, 62, q), fill=rgb(dk(roof))) for q in (22, 28)]; d.rectangle((19, 42, 53, GB), fill=K); d.rectangle((21, 44, 51, GB-1), fill=rgb('2c1a14')); sx, sy = (36, 57) if sign in ('horse', 'dragon', 'crate') else (36, 24)
        if key == 'farm': [d.rectangle((x, 54, x+3, GB), fill=rgb('f0b83a')) for x in (23, 29, 35, 41, 47)]
    elif key == 'cemetery':                                          # chapel with graves
        body(20, 52, 34); gable(15, 57, 14, 35); d.rectangle((35, 1, 37, 15), fill=rgb('f0b83a')); d.rectangle((31, 5, 41, 7), fill=rgb('f0b83a')); door(31); win(32, 40, 8, 8); [d.rounded_rectangle((x, 54, x+11, GB), 4, fill=K) or d.rounded_rectangle((x+2, 56, x+9, GB-1), 3, fill=rgb('b8b4bc')) for x in ((3, 58) if lv < 3 else (3, 58))]; sx = None
    elif key == 'board': body(14, 58, 32); gable(9, 63, 14, 33); d.rectangle((17, 36, 55, 62), fill=K); d.rectangle((19, 38, 53, 60), fill=rgb('8a5a34')); [d.rectangle((x, y, x+8, y+7), fill=rgb('f0ddbb')) or d.line((x+2, y+3, x+6, y+3), fill=rgb('5c361a')) for x in (21, 32, 43) for y in (40, 50)]; sx = None
    else:                                                            # house
        y = 30 if tall else 36; body(10, 62, y); gable(5, 67, 6 if tall else 13, y+1)
        if key in ('smith', 'brewery', 'alchemist', 'tavern'): d.rectangle((50, 4, 59, 22), fill=K); d.rectangle((52, 6, 57, 22), fill=rgb('8a4a3a')); [d.ellipse((x, q, x+5, q+4), fill=rgb('c8c0c8')) for x, q in ((56, 0),)]
        door(31); win(16, y+8); win(49, y+8); tall and (win(16, y+23), win(49, y+23)); sx, sy = 36, y-8
    if sx:
        big = sy > 40; q = Image.new('RGBA', (20, 20)); e = ImageDraw.Draw(q)
        if not big: e.ellipse((0, 0, 19, 19), fill=K); e.ellipse((2, 2, 17, 17), fill=rgb('f0ddbb'))
        z = {'mug': lambda: item(e, 'mug', 10, 10), 'hammer': lambda: item(e, 'hammer', 10, 11), 'plus': lambda: (e.rectangle((8, 4, 11, 15), fill=rgb('d8322c')), e.rectangle((4, 8, 15, 11), fill=rgb('d8322c'))), 'swords': lambda: (e.line((5, 5, 14, 14), fill=K, width=3), e.line((14, 5, 5, 14), fill=rgb('8c90a0'), width=3)), 'barrel': lambda: (e.rounded_rectangle((5, 3, 14, 16), 3, fill=rgb('8a4a1c')), e.line((5, 7, 14, 7), fill=K), e.line((5, 12, 14, 12), fill=K)),
         'coin': lambda: (e.ellipse((4, 4, 15, 15), fill=rgb('e09a1c')), e.rectangle((9, 7, 10, 12), fill=K)), 'flag': lambda: (e.line((6, 4, 6, 16), fill=K, width=2), e.polygon((8, 4, 15, 7, 8, 11), fill=rgb('d8322c'))), 'book': lambda: (e.rectangle((4, 5, 15, 14), fill=rgb('8a2434')), e.line((9, 5, 9, 14), fill=rgb('f4f1e8'), width=2)), 'eye': lambda: (e.ellipse((3, 6, 16, 13), fill=rgb('ffffff')), e.ellipse((7, 6, 12, 12), fill=K)), 'shield': lambda: e.polygon((4, 4, 15, 4, 15, 9, 9, 16, 4, 9), fill=rgb('2f6ab0')), 'flask': lambda: item(e, 'flask', 9, 9), 'sword': lambda: (e.line((14, 4, 6, 12), fill=rgb('5a6a8a'), width=3), e.line((4, 10, 8, 15), fill=K, width=2)), 'cup': lambda: (e.rectangle((6, 4, 13, 9), fill=rgb('e09a1c')), e.rectangle((9, 9, 10, 13), fill=rgb('e09a1c')), e.rectangle((6, 13, 13, 15), fill=K)),
         'banner': lambda: e.polygon((9, 3, 12, 8, 16, 8, 13, 11, 15, 16, 9, 13, 4, 16, 6, 11, 3, 8, 7, 8), fill=rgb('e09a1c')), 'people': lambda: (e.ellipse((3, 5, 8, 10), fill=rgb('8a5a34')), e.ellipse((11, 5, 16, 10), fill=rgb('2f6ab0')), e.rectangle((3, 11, 8, 15), fill=rgb('8a5a34')), e.rectangle((11, 11, 16, 15), fill=rgb('2f6ab0'))), 'fence': lambda: (e.rectangle((8, 7, 11, 16), fill=rgb('5f9a3a')), e.ellipse((5, 3, 14, 10), fill=rgb('f0b83a')))}
        if sign in z: z[sign](); m.alpha_composite(q, (sx-10, sy-10))
        elif sign == 'horse': d.polygon((28, 69, 28, 54, 33, 48, 35, 45, 37, 48, 45, 54, 45, 58, 38, 57, 38, 69), fill=rgb('a8703c')); d.rectangle((38, 52, 39, 53), fill=K); d.line((30, 52, 28, 66), fill=rgb('46281c'), width=3)
        elif sign == 'crate': [d.rectangle((x, y, x+12, y+11), fill=K) or d.rectangle((x+1, y+1, x+11, y+10), fill=rgb('c8965a')) or d.line((x+1, y+1, x+11, y+10), fill=rgb('8a5a34')) for x, y in ((23, 58), (37, 58), (30, 46))]
        elif sign == 'dragon': g = Image.open(A('mega', 'drag_fireDragon_0.png')).convert('RGBA').resize((33, 31), 0); m.alpha_composite(g, (20, 39))
    if lv > 1: d.rectangle((1, 60, 2, GB), fill=K); d.rectangle((0, 56, 3, 60), fill=rgb('ffe08a'))
    if tall: d.rectangle((69, 60, 70, GB), fill=K); d.rectangle((68, 56, 71, 60), fill=rgb('ffe08a'))
    return m
for n, a in TOWN.items():
    for lv in (1, 2, 3): house(*a, lv).save(O(f'b_{n}_{lv}'))
for i, n in enumerate(('babyDragon', 'fireDragon', 'ancientDragon')):
    out = Image.new('RGBA', (112, 52)); [out.paste(Image.open(A('mega', f'drag_{n}_{f}.png')).convert('RGBA'), (f*56, 0)) for f in (0, 1)]; out.save(O(f'z_{i+1}'))

# ---------- icons 16x16: flat shapes, dark outline added automatically ----------
def icon(name, *ops):
    m = Image.new('RGBA', (16, 16)); d = ImageDraw.Draw(m)
    for op, xy, col, *w in ops:
        kw = {'fill': rgb(col)}
        if op == 'l': d.line(xy, width=w[0] if w else 1, **kw)
        else: {'e': d.ellipse, 'r': d.rectangle, 'p': d.polygon, 'd': d.point}[op](xy, **kw)
    o = m.copy(); p, q = m.load(), o.load()
    for y in range(16):
        for x in range(16):
            if not p[x, y][3] and any(0 <= x+i < 16 and 0 <= y+j < 16 and p[x+i, y+j][3] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))): q[x, y] = K
    o.save(O('i_'+name)); return o
W, RD, GD, GR, BL, PU, BR, SI = 'f4f1e8', 'e2483a', 'f0b83a', '5fbf5f', '6ab4ec', 'b07ad8', '8a5a34', 'b8bcc8'
ICONS = [icon(*a) for a in (
 ('dim', ('e', (2, 7, 8, 13), '9fb4c8'), ('e', (6, 3, 13, 10), 'c4d4e2'), ('e', (7, 8, 13, 13), '9fb4c8'), ('d', (9, 5), W)),
 ('rakija', ('r', (7, 1, 8, 4), BR), ('p', (6, 5, 9, 5, 12, 9, 12, 13, 3, 13, 3, 9), 'd8f0e0'), ('r', (4, 9, 11, 13), GD), ('d', (5, 8), W)),
 ('inat', ('p', (7, 1, 10, 5, 13, 4, 11, 8, 14, 11, 10, 11, 8, 14, 6, 11, 1, 11, 4, 8, 2, 4, 6, 5), RD), ('r', (6, 7, 9, 8), GD)),
 ('merak', ('e', (2, 2, 13, 13), GR), ('r', (4, 5, 5, 7), K and '160a0a'), ('r', (10, 5, 11, 7), '160a0a'), ('l', (4, 9, 7, 11, 8, 11, 11, 9), '160a0a')),
 ('sevdah', ('e', (2, 9, 6, 13), PU), ('e', (9, 7, 13, 11), PU), ('l', (6, 3, 6, 11), PU, 2), ('l', (13, 1, 13, 9), PU, 2), ('p', (6, 2, 13, 1, 13, 4, 6, 5), PU)),
 ('udarac', ('r', (3, 4, 12, 9), 'e2b2a0'), ('r', (5, 10, 11, 13), 'e2b2a0'), ('l', (5, 4, 5, 7), 'be8276'), ('l', (8, 4, 8, 7), 'be8276'), ('l', (11, 4, 11, 7), 'be8276'), ('l', (3, 9, 9, 9), 'be8276')),
 ('rez', ('p', (13, 1, 14, 3, 6, 11, 4, 9), SI), ('l', (13, 2, 6, 9), W), ('l', (2, 13, 5, 10), BR, 2)),
 ('ubod', ('l', (4, 1, 4, 5), SI), ('l', (7, 1, 7, 5), SI), ('l', (10, 1, 10, 5), SI), ('r', (4, 5, 10, 7), SI), ('r', (6, 8, 8, 14), BR)),
 ('vatra', ('p', (8, 1, 11, 5, 13, 9, 11, 14, 4, 14, 2, 9, 5, 6), 'ff7a2c'), ('p', (8, 7, 10, 10, 9, 13, 6, 13, 5, 10), 'ffe14a')),
 ('krv', ('p', (8, 1, 12, 8, 12, 12, 9, 14, 6, 14, 3, 12, 3, 8), 'd2202c'), ('l', (5, 9, 5, 11), 'ff8a84')),
 ('pijan', ('p', (3, 5, 11, 5, 10, 14, 4, 14), GD), ('r', (3, 3, 11, 5), W), ('l', (12, 7, 13, 8, 13, 10, 11, 11), W), ('e', (12, 1, 14, 3), SI)),
 ('snaga', ('p', (8, 1, 13, 7, 10, 7, 10, 14, 6, 14, 6, 7, 3, 7), GD), ('l', (7, 7, 7, 12), 'fff0b0')),
 ('stit', ('p', (2, 2, 13, 2, 13, 8, 8, 14, 7, 14, 2, 8), BL), ('p', (4, 4, 7, 4, 7, 11, 4, 8), 'b8dcf8')),
 ('glava', ('e', (1, 1, 14, 14), GD), ('e', (3, 3, 12, 12), 'ffd968'), ('p', (8, 4, 10, 7, 12, 7, 10, 9, 11, 12, 8, 10, 5, 12, 6, 9, 4, 7, 6, 7), 'b06a1c')),
 ('pismo', ('e', (1, 1, 14, 14), '6c6470'), ('e', (3, 3, 12, 12), '8c848e'), ('l', (6, 6, 10, 10), '4a444e'), ('l', (10, 6, 6, 10), '4a444e')),
 ('brzina', ('p', (9, 1, 3, 9, 7, 9, 6, 14, 13, 6, 8, 6), 'ffe14a')),
 ('zivot', ('p', (8, 13, 2, 7, 2, 4, 4, 2, 6, 2, 8, 4, 10, 2, 12, 2, 14, 4, 14, 7), RD), ('d', (4, 4), W)),
 ('nervi', ('e', (2, 2, 13, 11), 'f2a8b4'), ('l', (8, 2, 8, 11), 'c0687c'), ('l', (4, 5, 6, 6), 'c0687c'), ('l', (10, 7, 12, 6), 'c0687c'), ('r', (7, 11, 9, 14), 'c0687c')),
 ('km', ('e', (1, 3, 11, 13), 'c8862c'), ('e', (4, 2, 14, 12), GD), ('e', (6, 4, 12, 10), 'ffe08a'), ('r', (8, 5, 9, 9), 'b06a1c')),
 ('borba', ('l', (2, 2, 12, 12), SI, 2), ('l', (13, 2, 3, 12), SI, 2), ('l', (2, 10, 5, 13), BR, 2), ('l', (13, 10, 10, 13), BR, 2)),
 ('elita', ('p', (2, 1, 5, 6, 3, 7), W), ('p', (13, 1, 10, 6, 12, 7), W), ('e', (3, 4, 12, 13), RD), ('r', (5, 7, 6, 9), 'ffe14a'), ('r', (9, 7, 10, 9), 'ffe14a'), ('l', (6, 11, 9, 11), '160a0a')),
 ('boss', ('p', (1, 3, 4, 6, 7, 1, 8, 1, 11, 6, 14, 3, 13, 9, 2, 9), GD), ('e', (3, 6, 12, 13), W), ('r', (5, 8, 6, 10), '160a0a'), ('r', (9, 8, 10, 10), '160a0a'), ('r', (6, 13, 9, 14), W)),
 ('trgovina', ('p', (1, 6, 3, 1, 12, 1, 14, 6), RD), ('p', (5, 1, 7, 1, 7, 6, 4, 6), W), ('p', (9, 1, 11, 1, 12, 6, 9, 6), W), ('r', (2, 7, 13, 14), BR), ('r', (4, 8, 11, 11), 'ffe08a')),
 ('kafana', ('r', (3, 5, 10, 13), W), ('r', (4, 7, 9, 12), 'e8dcd0'), ('l', (11, 7, 13, 7, 13, 10, 11, 10), W), ('r', (2, 14, 12, 14), SI), ('l', (5, 1, 6, 3), SI), ('l', (9, 1, 8, 3), SI)),
 ('dogadaj', ('l', (5, 4, 6, 2, 9, 2, 11, 4, 11, 6, 8, 8, 8, 10), GD, 2), ('r', (7, 12, 9, 14), GD)),
 ('blago', ('r', (2, 6, 13, 13), BR), ('p', (2, 6, 3, 2, 12, 2, 13, 6), 'a8703c'), ('r', (2, 6, 13, 7), GD), ('r', (7, 6, 8, 9), 'ffe08a')),
 ('grad', ('p', (1, 7, 8, 1, 14, 7), RD), ('r', (3, 7, 12, 14), 'd9b887'), ('r', (7, 10, 9, 14), BR), ('r', (4, 9, 5, 10), 'ffe14a')),
 ('put', ('p', (1, 3, 5, 1, 10, 3, 14, 1, 14, 12, 10, 14, 5, 12, 1, 14), 'd9b887'), ('l', (5, 2, 5, 11), 'a8804c'), ('l', (10, 4, 10, 13), 'a8804c'), ('d', (3, 9, 4, 8, 6, 7, 8, 7, 9, 6), RD), ('l', (11, 4, 13, 6), RD), ('l', (13, 4, 11, 6), RD)),
 ('odred', ('e', (1, 2, 6, 7), 'e2b2a0'), ('r', (1, 8, 6, 13), GD), ('e', (9, 2, 14, 7), 'e2b2a0'), ('r', (9, 8, 14, 13), BL), ('e', (5, 4, 10, 9), 'e2b2a0'), ('r', (5, 10, 10, 14), RD)),
 ('knjiga', ('r', (2, 1, 12, 14), '8a2434'), ('r', (4, 12, 13, 13), W), ('r', (5, 4, 10, 7), GD)),
 ('osamucen', ('e', (3, 6, 12, 14), 'e2b2a0'), ('l', (5, 9, 7, 11), '160a0a'), ('l', (7, 9, 5, 11), '160a0a'), ('l', (9, 9, 11, 11), '160a0a'), ('l', (11, 9, 9, 11), '160a0a'), ('p', (3, 1, 4, 3, 2, 4), 'ffe14a'), ('p', (8, 0, 9, 3, 7, 3), 'ffe14a'), ('p', (13, 1, 14, 4, 12, 3), 'ffe14a')),
 ('lokot', ('l', (5, 7, 5, 3, 7, 1, 9, 1, 11, 3, 11, 7), SI, 2), ('r', (3, 7, 12, 14), GD), ('r', (7, 9, 8, 12), '160a0a')),
 ('izlaz', ('l', (3, 3, 12, 12), W, 3), ('l', (12, 3, 3, 12), W, 3)),
 ('pomoc', ('l', (5, 4, 6, 2, 9, 2, 11, 4, 11, 6, 8, 8, 8, 10), W, 2), ('r', (7, 12, 9, 14), W)),
 ('meta', ('e', (2, 2, 13, 13), RD), ('e', (4, 4, 11, 11), W), ('e', (6, 6, 9, 9), RD)),
 ('tocno', ('l', (2, 8, 6, 12, 13, 3), GR, 3)),
 ('zeton', ('e', (1, 1, 14, 14), 'c1272e'), ('r', (7, 1, 8, 3), W), ('r', (7, 12, 8, 14), W), ('r', (1, 7, 3, 8), W), ('r', (12, 7, 14, 8), W), ('e', (4, 4, 11, 11), W), ('e', (5, 5, 10, 10), 'c1272e'), ('r', (7, 6, 8, 9), GD)),
 ('recka', ('l', (2, 3, 2, 12), W), ('l', (5, 3, 5, 12), W), ('l', (8, 3, 8, 12), W), ('l', (11, 3, 11, 12), W), ('l', (1, 11, 13, 4), RD, 2)),
 ('zvijezda', ('p', (7, 1, 8, 1, 10, 5, 14, 6, 11, 9, 12, 14, 8, 11, 7, 11, 3, 14, 4, 9, 1, 6, 5, 5), GD), ('d', (7, 4), 'fff0b0')),
 ('tura', ('p', (2, 10, 3, 7, 5, 5, 7, 4, 8, 4, 10, 5, 12, 7, 13, 10), SI), ('r', (7, 1, 8, 3), GD), ('l', (4, 8, 6, 6), W), ('r', (1, 12, 14, 13), GD)))]
# the lid and the tray of the "tura" screen, drawn at half their size on screen
m = Image.new('RGBA', (56, 36)); d = ImageDraw.Draw(m)
d.ellipse((25, 0, 31, 6), fill=K); d.ellipse((26, 1, 30, 5), fill=rgb(GD)); d.pieslice((2, 5, 53, 61), 180, 360, fill=K); d.pieslice((4, 7, 51, 59), 180, 360, fill=rgb('8c90a0')); d.pieslice((4, 7, 45, 59), 180, 360, fill=rgb(SI))
d.line((12, 24, 14, 18, 19, 13), fill=rgb(W), width=2); d.rectangle((0, 31, 55, 35), fill=K); d.rectangle((1, 32, 54, 34), fill=rgb('d8dce6')); m.save(O('klos'))
m = Image.new('RGBA', (72, 12)); d = ImageDraw.Draw(m)
d.rounded_rectangle((0, 0, 71, 6), 3, fill=K); d.rounded_rectangle((1, 1, 70, 5), 2, fill=rgb(GD)); d.line((4, 2, 66, 2), fill=rgb('ffe08a')); d.polygon((12, 6, 59, 6, 50, 11, 21, 11), fill=K); d.polygon((15, 6, 56, 6, 49, 10, 22, 10), fill=rgb('c8862c')); m.save(O('pladanj'))

# ---------- side-view backdrops 320x150; the floor starts at y=88 ----------
BW, BH, FY = 320, 150, 88
def bricks(d, c1, c2, h=8, w=18, y1=FY):
    for j, y in enumerate(range(0, y1, h)):
        d.line((0, y, BW, y), fill=rgb(c2))
        for x in range(-w+(j % 2)*w//2, BW, w): d.line((x, y, x, y+h), fill=rgb(c2))
def planks(d, c, n, y0=FY):
    y = y0; s = 5
    while y < BH: d.line((0, y, BW, y), fill=rgb(c)); [d.line((x, y, x, y+s), fill=rgb(c)) for x in range(random.randrange(40), BW, 56)]; y += s; s += 2
def lamp(m, x, y, r=34, col='ffb84a'):
    g = Image.new('RGBA', m.size); d = ImageDraw.Draw(g)
    for i in range(5): q = r-i*6; d.ellipse((x-q, y-q, x+q, y+q), fill=rgb(col, 22))
    m.alpha_composite(g); d = ImageDraw.Draw(m); d.line((x, 0, x, y-6), fill=K); d.polygon((x-7, y, x-3, y-6, x+3, y-6, x+7, y), fill=K); d.polygon((x-5, y-1, x-2, y-5, x+2, y-5, x+5, y-1), fill=rgb('8a2434')); d.rectangle((x-2, y, x+2, y+2), fill=rgb('ffe9a0'))
def back(name, wall, floor):
    m = Image.new('RGBA', (BW, BH), rgb(wall)); d = ImageDraw.Draw(m); d.rectangle((0, FY, BW, BH), fill=rgb(floor)); random.seed(name); return m, d
def barrel(d, x, y): d.rounded_rectangle((x, y, x+20, y+26), 4, fill=K); d.rounded_rectangle((x+1, y+1, x+19, y+25), 4, fill=rgb('7a4a26')); [d.rectangle((x+1, q, x+19, q+1), fill=rgb('a8a0a0')) for q in (y+5, y+19)]; d.line((x+6, y+2, x+6, y+24), fill=rgb('5c361a')); d.line((x+13, y+2, x+13, y+24), fill=rgb('5c361a'))
def done(m, name, dark=70):
    g = Image.new('RGBA', m.size); d = ImageDraw.Draw(g)
    for i in range(12): d.rectangle((i, i//2, BW-1-i, BH-1-i//2), outline=rgb('0c0405', dark-i*dark//12))
    d.rectangle((0, FY-2, BW, FY-1), fill=rgb('0c0405', 150)); d.rectangle((0, FY, BW, FY+3), fill=rgb('0c0405', 60)); m.alpha_composite(g); m.convert('RGB').save(O('bg_'+name))
m, d = back('podrum', '4a2a24', '3a2620'); bricks(d, '4a2a24', '38201c'); planks(d, '2c1c18', 0)
for x in (52, 164, 276): d.rectangle((x-6, 0, x+6, FY), fill=rgb('2e1a16')); d.rectangle((x-4, 0, x+2, FY), fill=rgb('5a3626'))
d.rectangle((84, 34, 136, 38), fill=rgb('2e1a16')); [d.rectangle((88+i*8, 22, 92+i*8, 33), fill=rgb(c)) or d.rectangle((89+i*8, 18, 91+i*8, 22), fill=rgb(c)) for i, c in enumerate(('3f7a4a', 'a86a2c', '3f7a4a', '8a2434', 'a86a2c', '3f7a4a'))]
for x in (196, 220, 244): barrel(d, x, 62)
barrel(d, 208, 38); barrel(d, 232, 38); d.rectangle((10, 40, 34, 60), fill=K); d.rectangle((12, 42, 32, 58), fill=rgb('6a86a0')); d.line((22, 42, 22, 58), fill=K); lamp(m, 108, 52-34); lamp(m, 300, 26); done(m, 'podrum')
m, d = back('sava', '26405a', '2c5a62')
for y in range(0, FY, 4): d.rectangle((0, y, BW, y+3), fill=tuple(int(a+(b-a)*y/FY) for a, b in zip(rgb('1a2848'), rgb('4a7890')))[:3]+(255,))
d.ellipse((248, 10, 268, 30), fill=rgb('f0ead0')); d.ellipse((254, 8, 274, 28), fill=rgb('223858'))
for x, w, h in ((0, 34, 34), (36, 26, 48), (66, 40, 28), (110, 22, 40), (190, 30, 32), (224, 44, 44), (272, 48, 26)): d.rectangle((x, FY-h, x+w, FY), fill=rgb('1c2c40')); [d.rectangle((a, b, a+2, b+3), fill=rgb('f0c45a')) for a in range(x+4, x+w-3, 7) for b in range(FY-h+4, FY-6, 8) if random.random() < .45]
d.rectangle((0, FY, BW, BH), fill=rgb('28505c')); [d.line((x, y, x+random.randrange(6, 26), y), fill=rgb('4c8890')) for _ in range(90) for x, y in [(random.randrange(BW), random.randrange(FY+4, BH))]]
for x in (14, 150, 300): d.line((x, FY-20, x, FY+10), fill=K, width=4); d.line((x, FY-20, x, FY+10), fill=rgb('6a4a30'), width=2)
d.polygon((120, FY+2, 176, FY+2, 168, FY+12, 128, FY+12), fill=K); d.polygon((123, FY+3, 173, FY+3, 166, FY+10, 130, FY+10), fill=rgb('8a4a2c')); done(m, 'sava')
m, d = back('kuca', '7a3c48', '6a4028'); planks(d, '50301e', 0)
for x in range(0, BW, 16): d.rectangle((x, 0, x+7, 60), fill=rgb('84444f')); [d.point((x+11, y), fill=rgb('d8a07a')) or d.point((x+11, y+1), fill=rgb('5c9a60')) for y in range(6, 60, 12)]
d.rectangle((0, 60, BW, FY), fill=rgb('5a3424')); [d.line((x, 60, x, FY), fill=rgb('46281c')) for x in range(0, BW, 12)]; d.rectangle((0, 59, BW, 61), fill=rgb('8a5a38'))
d.rectangle((30, 14, 70, 48), fill=K); d.rectangle((32, 16, 68, 46), fill=rgb('f0ddbb')); d.polygon((36, 44, 48, 26, 56, 36, 60, 30, 66, 44), fill=rgb('5a8a5a')); d.ellipse((56, 19, 62, 25), fill=rgb('f0b83a'))
d.rectangle((120, 20, 190, FY), fill=K); d.rectangle((122, 22, 188, FY-1), fill=rgb('6a4028')); [d.rectangle((126, y, 184, y+2), fill=rgb('46281c')) for y in (36, 54, 72)]; [d.ellipse((128+i*9, 26+j*18, 134+i*9, 35+j*18), fill=rgb(random.choice(('d84a3a', 'f0b83a', '5a9a4a', 'e8dcc8', '4a7ab0')))) for i in range(6) for j in range(3)]
d.rectangle((232, 38, 284, FY), fill=K); d.rectangle((234, 40, 282, FY-1), fill=rgb('e8e4dc')); d.rectangle((240, 56, 276, 80), fill=rgb('2c2230')); d.rectangle((244, 60, 272, 76), fill=rgb('ff8c30')); [d.ellipse((240+i*10, 44, 246+i*10, 50), fill=rgb('c1272e')) for i in range(4)]; d.ellipse((60, 104, 260, 142), fill=rgb('8a2434')); d.ellipse((72, 108, 248, 138), fill=rgb('b04048')); d.ellipse((90, 113, 230, 133), fill=rgb('8a2434')); lamp(m, 100, 24); done(m, 'kuca')
m, d = back('most', '6a88a4', '8a8478')
for y in range(0, FY, 4): d.rectangle((0, y, BW, y+3), fill=tuple(int(a+(b-a)*y/FY) for a, b in zip(rgb('e08a5a'), rgb('f0c890')))[:3]+(255,))
d.polygon((0, FY, 0, 40, 50, 18, 96, 58, 140, 40, 190, 66, 240, 28, 290, 50, 320, 34, 320, FY), fill=rgb('8a5a5c')); d.polygon((0, FY, 0, 62, 60, 48, 120, 72, 200, 60, 260, 74, 320, 56, 320, FY), fill=rgb('6a444c'))
for x in (22, 262): d.rectangle((x, 26, x+34, FY), fill=K); d.rectangle((x+2, 28, x+32, FY), fill=rgb('a89c8a')); d.rectangle((x-2, 20, x+36, 27), fill=K); d.rectangle((x, 22, x+34, 26), fill=rgb('8a4030')); d.rectangle((x+13, 40, x+21, 54), fill=rgb('2c2230')); [d.line((x+3, y, x+31, y), fill=rgb('8a8070')) for y in range(34, FY, 9)]
d.rectangle((0, FY-14, BW, FY), fill=rgb('a89c8a')); [d.rectangle((x, FY-22, x+9, FY-14), fill=rgb('a89c8a')) for x in range(62, 256, 18)]; [d.line((x, FY-14, x, FY), fill=rgb('80766a')) for x in range(0, BW, 14)]
for y, s in ((FY+2, 20), (FY+14, 26), (FY+30, 34), (FY+50, 44)): d.line((0, y, BW, y), fill=rgb('6c665c')); [d.line((x, y, x-4, y+s//2), fill=rgb('6c665c')) for x in range(random.randrange(s), BW, s)]
done(m, 'most')
m, d = back('pakao', '3a0c12', '2a0a0e'); bricks(d, '3a0c12', '24060a', 12, 26)
for x in range(0, BW, 40): d.polygon((x, 0, x+8, random.randrange(14, 30), x+16, 0), fill=rgb('1c0508'))
for x in (40, 160, 280): d.rectangle((x-18, 34, x+18, FY), fill=K); d.pieslice((x-18, 18, x+18, 52), 180, 360, fill=K); d.rectangle((x-14, 36, x+14, FY), fill=rgb('8a1c14')); d.pieslice((x-14, 22, x+14, 50), 180, 360, fill=rgb('8a1c14')); d.polygon((x-14, FY, x-10, 60, x-4, 72, x, 50, x+5, 70, x+10, 58, x+14, FY), fill=rgb('ff7a2c')); d.polygon((x-8, FY, x-4, 74, x, 64, x+4, 76, x+8, FY), fill=rgb('ffe14a'))
[d.line((x, y, x+random.randrange(-8, 9), y+random.randrange(3, 9)), fill=rgb('ff6a24')) for _ in range(46) for x, y in [(random.randrange(BW), random.randrange(FY+4, BH-8))]]
for x in (100, 220): barrel(d, x-10, 62)
done(m, 'pakao')
m, d = back('nebo', 'c8b48a', 'e0d2ae')
for y in range(0, FY, 4): d.rectangle((0, y, BW, y+3), fill=tuple(int(a+(b-a)*y/FY) for a, b in zip(rgb('5a3a6a'), rgb('e8a068')))[:3]+(255,))
for x, y, r in ((30, 70, 20), (56, 76, 16), (150, 78, 22), (180, 72, 16), (262, 70, 24), (300, 78, 20), (96, 80, 14), (222, 82, 12)): d.ellipse((x-r, y-r//2, x+r, y+r//2+8), fill=rgb('f0dcc0'))
for x in (64, 128, 192, 256): d.rectangle((x-9, 14, x+9, FY), fill=K); d.rectangle((x-7, 16, x+7, FY), fill=rgb('ece2cc')); d.line((x-3, 18, x-3, FY), fill=rgb('c8baa0')); d.line((x+3, 18, x+3, FY), fill=rgb('c8baa0')); d.rectangle((x-12, 10, x+12, 16), fill=K); d.rectangle((x-11, 11, x+11, 15), fill=rgb('f0b83a'))
d.rectangle((0, FY, BW, BH), fill=rgb('b89a6a')); [d.rectangle((x+(k % 2)*13, y, x+12+(k % 2)*13, y+7), fill=rgb('d8c090')) for k, y in enumerate(range(FY, BH, 8)) for x in range(0, BW, 26)]
d.rectangle((96, FY-14, 224, FY-9), fill=K); d.rectangle((97, FY-13, 223, FY-4), fill=rgb('f4f1e8')); [d.polygon((x, FY-4, x+8, FY-4, x+4, FY), fill=rgb('f4f1e8')) for x in range(98, 220, 8)]; [d.ellipse((x, FY-19, x+9, FY-12), fill=rgb(c)) for x, c in zip(range(104, 214, 14), ('c1272e', 'a86a2c', '5a9a4a', 'f0b83a', 'a86a2c', 'c1272e', '5a9a4a', 'f0b83a'))]; done(m, 'nebo', 50)
m, d = back('bozic', '5a3426', '4a2c1e'); [d.line((0, y, BW, y), fill=rgb('482a1e')) for y in range(0, FY, 11)]; planks(d, '36200f', 0)
for x in (50, 226): d.rectangle((x, 18, x+44, 54), fill=K); d.rectangle((x+2, 20, x+42, 52), fill=rgb('24385c')); [d.point((x+random.randrange(4, 40), random.randrange(22, 50)), fill=rgb('f4f1e8')) for _ in range(22)]; d.rectangle((x+21, 20, x+22, 52), fill=K); d.rectangle((x+2, 35, x+42, 36), fill=K); d.rectangle((x, 51, x+44, 54), fill=rgb('f4f1e8'))
d.polygon((160, 6, 134, 40, 146, 40, 124, 66, 142, 66, 118, FY, 202, FY, 178, 66, 196, 66, 174, 40, 186, 40), fill=K); d.polygon((160, 9, 138, 38, 150, 38, 128, 64, 146, 64, 122, FY-2, 198, FY-2, 174, 64, 192, 64, 170, 38, 182, 38), fill=rgb('2c7a44')); [d.ellipse((x, y, x+4, y+4), fill=rgb(c)) for x, y, c in ((156, 24, 'e2483a'), (164, 34, 'f0b83a'), (146, 48, '6ab4ec'), (170, 54, 'e2483a'), (158, 60, 'f0b83a'), (136, 76, 'e2483a'), (152, 74, '6ab4ec'), (168, 78, 'f0b83a'), (184, 74, 'e2483a'))]; d.polygon((160, 0, 162, 5, 168, 5, 163, 9, 165, 14, 160, 11, 155, 14, 157, 9, 152, 5, 158, 5), fill=rgb('ffe14a'))
for i, x in enumerate(range(0, BW, 13)): y = 6+int(5*math.sin(i*.9)**2); d.ellipse((x, y, x+3, y+4), fill=rgb(('e2483a', 'f0b83a', '5fbf5f', '6ab4ec')[i % 4]))
for x, c in ((104, 'c1272e'), (206, '3a6ab0')): d.rectangle((x, 72, x+18, FY), fill=K); d.rectangle((x+1, 73, x+17, FY-1), fill=rgb(c)); d.rectangle((x+8, 73, x+10, FY-1), fill=rgb('f0b83a'))
done(m, 'bozic')
# later chapters
m, d = back('ulica', '1c2036', '3a3a44')
for y in range(0, FY, 4): d.rectangle((0, y, BW, y+3), fill=tuple(int(a+(b-a)*y/FY) for a, b in zip(rgb('10142a'), rgb('3c3a5c')))[:3]+(255,))
for x, w, h, c in ((0, 46, 66, '2c2a3e'), (48, 38, 52, '3a3048'), (88, 52, 74, '28283c'), (142, 40, 58, '382e44'), (184, 56, 70, '2a2a40'), (242, 36, 50, '3a3048'), (280, 40, 64, '2c2a3e')): d.rectangle((x, FY-h, x+w, FY), fill=K); d.rectangle((x+1, FY-h+1, x+w-1, FY), fill=rgb(c)); [d.rectangle((a, b, a+4, b+6), fill=rgb('f0c45a' if random.random() < .35 else '1a1a2a')) for a in range(x+5, x+w-6, 9) for b in range(FY-h+6, FY-20, 12)]; d.rectangle((x+4, FY-14, x+w-4, FY), fill=rgb('5a2a2c' if x % 4 else '2c4a4a')); d.rectangle((x+4, FY-14, x+w-4, FY-11), fill=rgb('c8a05a'))
for x in (66, 206): d.rectangle((x-1, 26, x+1, FY), fill=K); lamp(m, x, 28, 30)
for y in (FY+20, FY+26, FY+44, FY+52): d.rectangle((0, y, BW, y+1), fill=rgb('8a8a96')); d.line((0, y+2, BW, y+2), fill=rgb('1c1c24'))
[d.rectangle((x, FY+4, x+16, FY+10), outline=rgb('2c2c36')) for x in range(0, BW, 18)]; d.line((0, 12, BW, 18), fill=K); done(m, 'ulica')
m, d = back('tavan', '4a3426', '5a4030'); planks(d, '3a281c', 0); [d.line((x, 0, x, FY), fill=rgb('3a281c')) for x in range(0, BW, 14)]
for x in (0, 80, 160, 240, 320): d.rectangle((x-5, 0, x+5, FY), fill=K); d.rectangle((x-3, 0, x+3, FY), fill=rgb('6e4c32'))
d.polygon((0, 0, 0, 44, 90, 0), fill=K); d.polygon((BW, 0, BW, 44, BW-90, 0), fill=K); d.polygon((0, 0, 0, 39, 80, 0), fill=rgb('2e2018')); d.polygon((BW, 0, BW, 39, BW-80, 0), fill=rgb('2e2018'))
d.ellipse((142, 12, 178, 48), fill=K); d.ellipse((145, 15, 175, 45), fill=rgb('3a5a86')); d.ellipse((160, 19, 171, 30), fill=rgb('f4f1e8')); d.rectangle((159, 14, 161, 46), fill=K); d.rectangle((144, 31, 176, 33), fill=K)
for x, y, w, h, c in ((26, 58, 34, 30, 'b08a56'), (34, 36, 26, 22, 'a07a48'), (92, 66, 28, 22, 'b08a56'), (200, 54, 32, 34, 'a07a48'), (262, 62, 36, 26, 'b08a56')): d.rectangle((x, y, x+w, y+h), fill=K); d.rectangle((x+1, y+1, x+w-1, y+h-1), fill=rgb(c)); d.rectangle((x+w//2-2, y+1, x+w//2+2, y+h-1), fill=rgb('d8c08a')); d.line((x+1, y+6, x+w-1, y+6), fill=rgb('80603a'))
for x, y in ((80, 0), (240, 0)): [d.line((x, y, x+q, y+22-abs(q)//2), fill=rgb('a8a098')) for q in (-22, -10, 10, 22)]; [d.line((x-r, y+r, x+r, y+r), fill=rgb('a8a098')) for r in (6, 12)]
done(m, 'tavan')
m, d = back('kuhinja', 'b0bcb0', '9a5a40')
for y in range(0, FY, 11): d.line((0, y, BW, y), fill=rgb('8e9c90')); [d.line((x, y, x, y+11), fill=rgb('8e9c90')) for x in range(0, BW, 11)]; [d.rectangle((x+1, y+1, x+10, y+10), fill=rgb('5a8a8a')) for x in range((y//11 % 2)*11, BW, 44) if y in (33, 44)]
[d.rectangle(((x+(k % 2)*12), y, x+11+(k % 2)*12, y+9), fill=rgb('d0bc98')) for k, y in enumerate(range(FY, BH, 10)) for x in range(0, BW, 24)]
d.rectangle((20, 10, 130, 13), fill=K)
for x, r in ((34, 9), (60, 7), (84, 10), (112, 8)): d.line((x, 13, x, 24), fill=K, width=2); d.ellipse((x-r, 22, x+r, 22+2*r), fill=K); d.ellipse((x-r+2, 24, x+r-2, 20+2*r), fill=rgb('5a5a66')); d.ellipse((x-r+4, 26, x+1, 20+r), fill=rgb('8a8a98'))
d.rectangle((160, 46, 250, FY), fill=K); d.rectangle((162, 48, 248, FY-1), fill=rgb('5a5e68')); d.rectangle((170, 60, 206, 82), fill=K); d.rectangle((173, 63, 203, 79), fill=rgb('ff8c30')); d.rectangle((214, 60, 242, 82), fill=rgb('484c56')); [d.ellipse((166+i*14, 50, 172+i*14, 56), fill=rgb('c1272e')) for i in range(6)]
for x in (176, 222): d.rectangle((x-12, 28, x+12, 45), fill=K); d.rectangle((x-10, 30, x+10, 44), fill=rgb('a8b0bc')); d.rectangle((x-13, 26, x+13, 30), fill=K); [d.ellipse((x-6+i*5, 10+i*4, x+2+i*5, 18+i*4), fill=rgb('eef4ee')) for i in range(3)]
d.rectangle((262, 22, 312, 26), fill=K); [d.rectangle((264+i*12, 8, 272+i*12, 21), fill=K) or d.rectangle((265+i*12, 11, 271+i*12, 20), fill=rgb(c)) for i, c in enumerate(('c1272e', 'f0b83a', '5a9a4a', 'a86a2c'))]
d.rectangle((264, 50, 310, FY), fill=K); d.rectangle((266, 52, 308, FY-1), fill=rgb('e8e4dc')); d.line((266, 66, 308, 66), fill=K); d.rectangle((302, 56, 304, 62), fill=K); d.rectangle((302, 70, 304, 80), fill=K); done(m, 'kuhinja')
m, d = back('salter', '8a987f', '7c7668'); d.rectangle((0, 52, BW, FY), fill=rgb('5e6e58')); d.rectangle((0, 50, BW, 52), fill=rgb('445042')); [d.line((x, FY, x-30, BH), fill=rgb('625c50')) for x in range(0, BW+40, 24)]; [d.line((0, y, BW, y), fill=rgb('625c50')) for y in (FY+14, FY+34)]
for i, x in enumerate((24, 122, 220)): d.rectangle((x, 20, x+76, FY), fill=K); d.rectangle((x+2, 22, x+74, FY), fill=rgb('7a5a3c')); d.rectangle((x+8, 34, x+68, 64), fill=K); d.rectangle((x+10, 36, x+66, 62), fill=rgb(('3a4a56', '3a4a56', 'e8dca0')[i])); d.line((x+16, 40, x+30, 58), fill=rgb('8aa0b0')); d.rectangle((x+4, 66, x+72, 72), fill=rgb('a8845a')); d.rectangle((x+26, 8, x+50, 26), fill=K); d.rectangle((x+28, 10, x+48, 24), fill=rgb('24303a')); d.rectangle((x+34, 13, x+42, 21), fill=rgb(('c1272e', 'c1272e', '5fbf5f')[i])); i < 2 and d.rectangle((x+18, 44, x+58, 54), fill=rgb('e8e4dc'))
for x in range(12, BW, 44): d.rectangle((x, FY-4, x+2, FY+16), fill=K); d.line((x+2, FY-1, x+23, FY+4), fill=rgb('8a2434'), width=2); d.line((x+23, FY+4, x+44, FY-1), fill=rgb('8a2434'), width=2)
d.ellipse((104, 4, 118, 18), fill=K); d.ellipse((105, 5, 117, 17), fill=rgb(W)); d.line((111, 11, 111, 7), fill=K); d.line((111, 11, 114, 13), fill=K); done(m, 'salter')
m, d = back('katedrala', '4a4658', '6a6474'); bricks(d, '4a4658', '3c384a', 11, 24)
for x in (40, 120, 200, 280):
    d.rectangle((x-15, 24, x+15, 74), fill=K); d.pieslice((x-15, 6, x+15, 42), 180, 360, fill=K); d.rectangle((x-12, 24, x+12, 71), fill=rgb('3a6ab0')); d.pieslice((x-12, 9, x+12, 39), 180, 360, fill=rgb('c1272e'))
    [d.polygon((x+a, b, x+a+6, b+6, x+a, b+12, x+a-6, b+6), fill=rgb(c)) for a, b, c in ((0, 26, 'f0b83a'), (-6, 38, '5a9a4a'), (6, 38, 'c1272e'), (0, 50, 'f0b83a'), (-6, 58, '8a4ab0'), (6, 58, '5a9a4a'))]; d.line((x, 8, x, 71), fill=K); d.line((x-12, 32, x+12, 32), fill=K); d.line((x-12, 52, x+12, 52), fill=K)
for x in (0, 80, 160, 240, 320): d.rectangle((x-9, 0, x+9, FY), fill=K); d.rectangle((x-7, 0, x+7, FY), fill=rgb('8a8496')); d.line((x-3, 0, x-3, FY), fill=rgb('a8a2b4')); d.line((x+4, 0, x+4, FY), fill=rgb('6a6478'))
[d.line((0, y, BW, y), fill=rgb('544e60')) for y in (FY+10, FY+24, FY+42)]; d.polygon((130, FY, 190, FY, 224, BH, 96, BH), fill=rgb('7a1c28')); d.line((134, FY, 102, BH), fill=rgb('c8a05a')); d.line((186, FY, 218, BH), fill=rgb('c8a05a'))
for x in (100, 220): d.rectangle((x-1, 64, x+1, FY+4), fill=K); d.rectangle((x-6, 62, x+6, 64), fill=rgb('c8a05a')); [d.rectangle((x+q, 55, x+q+2, 61), fill=rgb('f4f1e8')) or d.rectangle((x+q, 51, x+q+1, 54), fill=rgb('ffb43a')) for q in (-6, -1, 4)]
done(m, 'katedrala')
m, d = back('svemir', '0e1024', '7a7a8a'); [d.point((random.randrange(BW), random.randrange(FY)), fill=rgb(random.choice(('f4f1e8', '8aa0d0', 'f0dc9a')))) for _ in range(190)]
[d.rectangle((x, y-2, x, y+2), fill=rgb('f4f1e8')) or d.rectangle((x-2, y, x+2, y), fill=rgb('f4f1e8')) for x, y in ((40, 20), (130, 12), (214, 40), (300, 16), (92, 52))]
d.ellipse((228, 10, 284, 66), fill=K); d.ellipse((230, 12, 282, 64), fill=rgb('3a7ab8')); [d.ellipse(q, fill=rgb('5a9a4a')) for q in ((238, 20, 258, 34), (256, 34, 276, 52), (240, 44, 252, 56))]; d.ellipse((60, 14, 84, 38), fill=rgb('c86a3a')); d.line((50, 32, 94, 20), fill=rgb('f0c890'), width=2)
d.polygon((0, FY, 0, 72, 40, 80, 84, 70, 130, 82, 190, 74, 240, 83, 320, 70, 320, FY), fill=rgb('5a5a6a'))
for x, y, r in ((40, 104, 16), (120, 126, 22), (208, 100, 14), (274, 122, 20), (170, 142, 12)): d.ellipse((x-r, y-r//3, x+r, y+r//3), fill=rgb('50505e')); d.ellipse((x-r+3, y-r//3+2, x+r-1, y+r//3), fill=rgb('686878'))
d.rectangle((150, 50, 152, FY+2), fill=rgb('d8dce6')); d.rectangle((153, 51, 176, 65), fill=rgb('f4f1e8')); [d.rectangle((153+a*6, 51+b*5, 158+a*6, 55+b*5), fill=rgb('c1272e')) for a in range(4) for b in range(3) if (a+b) % 2]; done(m, 'svemir')
m, d = back('tvrdava', '6a5a7a', '7a7a58')
for y in range(0, FY, 4): d.rectangle((0, y, BW, y+3), fill=tuple(int(a+(b-a)*y/FY) for a, b in zip(rgb('3a3a6a'), rgb('e89a6a')))[:3]+(255,))
d.ellipse((30, 40, 62, 72), fill=rgb('ffd07a')); d.polygon((0, FY, 0, 66, 50, 58, 110, 70, 180, 60, 250, 70, 320, 58, 320, FY), fill=rgb('5a4a6a'))
d.rectangle((0, 58, BW, FY), fill=K); d.rectangle((0, 60, BW, FY), fill=rgb('8a7a68')); [d.line((0, y, BW, y), fill=rgb('6e6054')) for y in range(60, FY, 7)]; [d.line((x+(k % 2)*8, y, x+(k % 2)*8, y+7), fill=rgb('6e6054')) for k, y in enumerate(range(60, FY, 7)) for x in range(0, BW, 16)]
for x in range(0, BW, 20): d.rectangle((x, 48, x+11, 60), fill=K); d.rectangle((x+1, 50, x+10, 60), fill=rgb('8a7a68'))
for x in (84, 250): d.rectangle((x-22, 24, x+22, FY), fill=K); d.rectangle((x-20, 26, x+20, FY), fill=rgb('a08e78')); [d.line((x-20, y, x+20, y), fill=rgb('80705e')) for y in range(34, FY, 8)]; [d.rectangle((x+q, 15, x+q+9, 26), fill=K) or d.rectangle((x+q+1, 17, x+q+8, 26), fill=rgb('a08e78')) for q in (-22, -5, 12)]; d.rectangle((x-4, 42, x+4, 58), fill=rgb('2c2230')); d.line((x, 0, x, 15), fill=K, width=2); d.polygon((x+1, 0, x+20, 4, x+1, 9), fill=rgb('c1272e'))
d.rectangle((158, 22, 172, FY), fill=K); d.rectangle((160, 24, 170, FY), fill=rgb('d8ccb4')); d.line((163, 24, 163, FY), fill=rgb('b0a48c')); d.rectangle((153, 17, 177, 23), fill=K); d.rectangle((155, 18, 175, 22), fill=rgb('d8ccb4')); d.rectangle((150, FY-10, 180, FY), fill=K); d.rectangle((152, FY-8, 178, FY), fill=rgb('b8ac94'))
[d.line((x, y, x, y-3), fill=rgb(c)) for _ in range(150) for x, y, c in [(random.randrange(BW), random.randrange(FY+8, BH), random.choice(('5a6a3e', '96966a')))]]; done(m, 'tvrdava')
m, d = back('zadnja', '3a1420', '4a2a20'); planks(d, '341c16', 0); [d.rectangle((x, 0, x+5, FY), fill=rgb('461a28')) for x in range(0, BW, 12)]
d.rectangle((96, 14, 224, FY), fill=K); d.rectangle((98, 16, 222, FY), fill=rgb('1c0a14')); [d.polygon((x, 16, x+12, 16, x+10, FY, x+2, FY), fill=rgb('a81c2c' if (x//12) % 2 else '8a1424')) for q in (98, 186) for x in range(q, q+36, 12)]; [d.pieslice((x, 6, x+26, 30), 0, 180, fill=rgb('c8283a')) for x in range(97, 200, 25)]; d.rectangle((94, 10, 226, 17), fill=rgb('c8a05a'))
d.rectangle((158, 40, 161, FY), fill=rgb('8a8a98')); d.ellipse((155, 34, 164, 44), fill=rgb('c8c8d4')); d.rectangle((140, FY-6, 180, FY), fill=K); d.rectangle((141, FY-5, 179, FY-1), fill=rgb('7a4a26'))
for x in (18, 246): d.rectangle((x, 26, x+56, 30), fill=K); d.rectangle((x, 48, x+56, 52), fill=K); [d.rectangle((x+3+i*9, 16+j*22, x+8+i*9, 25+j*22), fill=rgb(random.choice(('3f7a4a', 'a86a2c', '8a2434', 'c8a05a')))) or d.rectangle((x+5+i*9, 12+j*22, x+6+i*9, 16+j*22), fill=rgb('c8a05a')) for i in range(6) for j in range(2)]
barrel(d, 30, 62); barrel(d, 54, 62); barrel(d, 262, 62)
for x in (48, 160, 272): lamp(m, x, 12 if x != 160 else 28, 30)
for x in (60, 262): d.ellipse((x-30, 112, x+30, 128), fill=K); d.ellipse((x-28, 113, x+28, 126), fill=rgb('8a2434')); d.ellipse((x-8, 114, x, 119), fill=rgb('f4f1e8')); d.rectangle((x+8, 108, x+11, 117), fill=rgb('3f7a4a'))
done(m, 'zadnja')

if len(sys.argv) > 2:
    s = Image.new('RGB', (1680, 1000), (52, 66, 52))
    for i, n in enumerate(LOOK): a = Image.open(O('h_'+n)); a = a.resize((176*3//4*1, 64), 0) if 0 else a.resize((132, 48), 0).crop((0, 0, 44, 48)).resize((88, 96), 0); b = Image.open(O('p_'+n)).resize((88, 96), 0); x, y = i % 9*186, i//9*102; s.paste(a, (x, y), a); s.paste(b, (x+90, y), b)
    for i, n in enumerate(TOWN):
        for j, lv in enumerate((1, 3)): a = Image.open(O(f'b_{n}_{lv}')).resize((72 if j == 0 else 144, 72 if j == 0 else 144), 0); j and s.paste(a, (i % 11*150, 420+i//11*160), a)
    s.save(sys.argv[2])
print(len(HEROES)+len(LOOK), 'heroes', len(TOWN), 'buildings', len(ICONS), 'icons')
