"""Icon-style Jesus for the angel room, drawn inside the golden frame that is already in the picture.
  python art_portret.py <game folder> [preview.png]"""
import os, sys
from PIL import Image, ImageDraw
P = os.path.join(sys.argv[1], 'assets', 'deals', 'jesus_portrait.png'); Z = 3
c = lambda h: tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (255,)
K, BG, BG2, GOLD, PALE, DEEP = map(c, ('1a0e0c', '24406e', '1b3158', 'eab83e', 'ffe89a', 'b47a1e'))
SKIN, SHADE, LIGHT, HAIR, HAIR2, HAIR3 = map(c, ('d9a274', 'b67a52', 'edc096', '5a3420', '3e2214', '7a4a2c'))
ROBE, ROBE2, RED, RED2, RED3, EYE = map(c, ('efe6d2', 'c9bca2', 'a8302c', '7c1f22', 'c8504a', 'f7f2e6'))
m = Image.new('RGBA', (92, 92), BG); d = ImageDraw.Draw(m); X = 46
for y in range(92):
    for x in range(92):
        if (x-X)**2 + (y-40)**2 > 34**2 and (x+y) % 2: m.putpixel((x, y), BG2)
def ell(cx, cy, rx, ry, f): d.ellipse((cx-rx, cy-ry, cx+rx, cy+ry), fill=f)
def both(pts, f):  # the same shape on both sides of the face
    d.polygon([(X+x, y) for x, y in pts], fill=f); d.polygon([(X-x, y) for x, y in pts], fill=f)
# halo with a cross
ell(X, 37, 25, 25, K); ell(X, 37, 24, 24, DEEP); ell(X, 37, 22, 22, GOLD); ell(X, 37, 19, 19, PALE)
d.rectangle((X-3, 14, X+3, 24), fill=RED); both([(17, 34), (23, 34), (23, 40), (17, 40)], RED)
# shoulders: white robe, red mantle over one side
d.polygon([(14, 92), (17, 74), (30, 65), (62, 65), (75, 74), (78, 92)], fill=K); d.polygon([(16, 92), (19, 75), (31, 67), (61, 67), (73, 75), (76, 92)], fill=ROBE)
d.polygon([(76, 92), (73, 75), (61, 67), (55, 67), (52, 78), (40, 92)], fill=RED); d.line((55, 68, 52, 78, 41, 91), fill=RED2, width=2)
for a in ((62, 72, 58, 91), (68, 76, 67, 91)): d.line(a, fill=RED2)
d.line((65, 72, 62, 91), fill=RED3)
for a in ((24, 76, 27, 91), (32, 72, 34, 91)): d.line(a, fill=ROBE2)
# neck, long hair
both([(0, 14), (9, 15), (15, 21), (17, 32), (17, 48), (20, 60), (17, 70), (9, 70), (0, 60)], K)
both([(0, 16), (8, 17), (13, 22), (15, 32), (15, 48), (18, 60), (16, 68), (9, 68), (0, 60)], HAIR)
both([(12, 30), (13, 48), (16, 60), (13, 67), (10, 60), (10, 40)], HAIR2); both([(14, 34), (15, 48), (17, 58), (15, 56), (14, 46)], HAIR3)
d.rectangle((X-5, 56, X+5, 68), fill=SHADE); d.polygon([(X-6, 67), (X+6, 67), (X, 74)], fill=SHADE)
# face, parting, beard
both([(0, 20), (6, 22), (10, 28), (11, 40), (9, 50), (5, 56), (0, 58)], SKIN); d.polygon([(X+5, 24), (X+10, 29), (X+11, 40), (X+9, 50), (X+7, 47), (X+8, 36)], fill=SHADE)
both([(0, 17), (8, 18), (13, 25), (12, 38), (10, 33), (7, 26), (0, 21)], HAIR); d.line((X, 17, X, 21), fill=HAIR2); both([(3, 18), (8, 21), (11, 27), (9, 25)], HAIR3)
both([(11, 40), (9, 46), (5, 47), (0, 46), (0, 63), (4, 62), (8, 56), (10, 50)], HAIR); both([(8, 50), (6, 57), (2, 62), (3, 56)], HAIR2)
d.line((X-4, 50, X+4, 50), fill=SHADE); d.line((X-3, 51, X+3, 51), fill=RED2); d.line((X-2, 52, X+2, 52), fill=SHADE)
# calm eyes, brows, nose
for s in (-1, 1):
    d.line((X+s*3, 32, X+s*8, 32), fill=HAIR2); d.point((X+s*8, 33), fill=HAIR2)
    d.line((X+s*3, 36, X+s*7, 36), fill=K); d.line((X+s*3, 37, X+s*7, 37), fill=EYE); d.rectangle((min(X+s*5, X+s*4), 36, max(X+s*5, X+s*4), 38), fill=HAIR2); d.line((X+s*4, 39, X+s*6, 39), fill=SHADE)
d.line((X+1, 35, X+1, 43), fill=SHADE); d.line((X-1, 35, X-1, 42), fill=LIGHT); d.line((X-2, 44, X+2, 44), fill=SHADE); both([(5, 41), (7, 41), (7, 42), (5, 42)], LIGHT)
low = Image.new('RGBA', (92, 92), BG); low.paste(m, (0, 6)); m = low  # room for the halo under the frame
m = m.resize((92*Z, 92*Z), Image.NEAREST)
old = Image.open(P).convert('RGBA'); box = (48, 42, 228, 232)  # opening of the frame
gold = lambda p: p[3] and p[0] > 105 and p[0]-p[2] > 60 and p[0] > p[1] > p[2]
out = old.copy()
for y in range(box[1], box[3]):
    for x in range(box[0], box[2]):
        ex, ey = min(x-box[0], box[2]-1-x), min(y-box[1], box[3]-1-y)
        leaf = ex < 27 and ey < 27  # carved corners stay
        q = old.getpixel((x, y)); rim = min(ex, ey) < 3 and max(q[:3]) < 60  # dark outline of the frame
        if not (leaf and gold(q) or rim): out.putpixel((x, y), m.getpixel((x, y)))
out.save(P)
if len(sys.argv) > 2: out.resize((828, 828), Image.NEAREST).save(sys.argv[2])
