"""Bozicni Ivek, drawn over the normal Ivek sheet so he turns the same way. python art_bozicni.py <game folder> [preview.png]"""
import sys, os
from PIL import Image, ImageDraw
G = sys.argv[1]; A = lambda *p: os.path.join(G, 'assets', *p)
rgb = lambda h: tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (255,)
K, RED, DARK, LIGHT, FUR, SHADE, GOLD, BELT = map(rgb, ('160a0a', 'c1272e', '841622', 'e0504c', 'f4f1e8', 'c4bcc0', 'f0b83a', '2c2230'))
src = Image.open(A('sprites', 'v31', 'p_ivek.png')).convert('RGBA'); out = Image.new('RGBA', src.size)
cell = lambda m, c, r: m.crop((c*44, r*48, c*44+44, r*48+48))

def pom(d, x, y): d.ellipse((x-4, y-4, x+4, y+4), fill=K); d.ellipse((x-3, y-3, x+3, y+3), fill=FUR); d.line((x-1, y+3, x+2, y+2), fill=SHADE); d.line((x+3, y, x+2, y+2), fill=SHADE)
def hat(m, side):
    """side: where the tip hangs, 1 = viewer's right, -1 = viewer's left"""
    h = Image.new('RGBA', (44, 48)); d = ImageDraw.Draw(h)
    d.polygon([(8, 12), (9, 7), (14, 2), (21, 0), (29, 0), (35, 3), (40, 9), (42, 15), (36, 16), (35, 12)], fill=K)
    d.polygon([(9, 12), (10, 8), (15, 3), (21, 1), (29, 1), (34, 4), (39, 10), (40, 14), (37, 14), (34, 10)], fill=RED)
    d.line((13, 6, 18, 3), fill=LIGHT, width=2); d.line((28, 5, 34, 10), fill=DARK); d.line((10, 10, 34, 10), fill=DARK)
    d.rounded_rectangle((5, 10, 39, 17), 3, fill=K); d.rounded_rectangle((6, 11, 38, 16), 2, fill=FUR); d.line((8, 16, 36, 16), fill=SHADE)
    pom(d, 39, 18)
    if side < 0: h = h.transpose(Image.FLIP_LEFT_RIGHT)
    m.paste((0, 0, 0, 0), (0, 0, 44, 10)); m.alpha_composite(h)
def cig(m, x, y, s):
    d = ImageDraw.Draw(m); d.line((x, y+1, x+s*7, y+1), fill=K); d.line((x, y-1, x+s*7, y-1), fill=K); d.point((x+s*8, y), fill=K); d.line((x, y, x+s*5, y), fill=(255,)*4); d.line((x+s*6, y, x+s*7, y), fill=rgb('ff8c30'))

for r in (0, 1):
    for c, (tip, mouth) in enumerate(((1, (24, 27, 1)), (-1, (32, 27, 1)), (-1, None), (1, (11, 27, -1)))):
        m = cell(src, c, r); hat(m, tip)
        if mouth: cig(m, *mouth)
        out.paste(m, (c*44, r*48))
COAT = {rgb('aa7428'): RED, rgb('80521c'): DARK, rgb('ecd28c'): GOLD}; SKIN = rgb('e2b2a0')
for r in (2, 3, 4):
    for c in range(8):
        a = cell(src, c, r); m = a.copy(); p, q = a.load(), m.load(); coat = [(x, y) for y in range(48) for x in range(44) if p[x, y] in COAT]; low = max(y for _, y in coat)
        for x, y in coat:
            q[x, y] = COAT[p[x, y]] if p[x, y] != rgb('ecd28c') else RED
            if y == low: q[x, y] = SHADE
            elif y == low-1: q[x, y] = FUR
            elif y == low-2: q[x, y] = BELT
            elif r != 4 and p[x, y+1] == SKIN or (r == 4 and p[x, y+1] == SKIN): q[x, y] = FUR
            elif r == 2 and x in (21, 22): q[x, y] = FUR
        if r == 2: q[21, low-2] = q[22, low-2] = GOLD
        out.paste(m, (c*44, r*48))
out.save(A('sprites', 'v39', 'p_bozicni.png'))
def whole(head, row, body, col=0): m = cell(out, col, body).copy(); m.alpha_composite(cell(out, head, row)); return m
idle = whole(0, 0, 2); idle.save(A('christmas', 'bozicni', 'idle0.png')); idle.resize((176, 192), 0).save(A('sprites', 'v39', 'portrait_bozicni.png'))
dead = whole(0, 1, 2).rotate(90, expand=True); dead.resize((192, 176), 0).save(A('sprites', 'v39', 'dead_bozicni.png'))
v = A('mega', 'var_christmas_idle.png')
if os.path.exists(v): assert Image.open(v).size == (44, 48), Image.open(v).size; idle.save(v)
if len(sys.argv) > 2:
    s = Image.new('RGB', (4*230, 2*270+500), (90, 70, 60)); 
    for c, b in enumerate((2, 3, 4, 3)):
        for r in (0, 1):
            body = cell(out, r*2, b); body = body.transpose(Image.FLIP_LEFT_RIGHT) if c == 3 else body; w = body.copy(); w.alpha_composite(cell(out, c, r)); w = w.resize((220, 240), 0); s.paste(w, (c*230, r*250), w)
    o = out.resize((880, 600), 0).crop((0, 230, 880, 600)); s.paste(o, (0, 520), o); s.save(sys.argv[2])
