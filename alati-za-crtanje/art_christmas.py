"""v39 Christmas Update art: Bozicni Ivek, Deda Mraz boss, sobovi, pokloni,
8 item icons and the kafana boss arena. Same 44x48 / 88x76 pixel style as
art31.py + art_bosses.py, drawn with the shared isaac_style helpers.
  python art_christmas.py build <game folder>
  python art_christmas.py contact <out.png>"""
import math, os, random, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
import isaac_style
from isaac_style import W, H, OUT, BLACK, WHITE, ell, poly, rect, mirror, grow, put, part
import art31

RED, RED_S, RED_D = (186, 34, 38), (132, 22, 28), (96, 16, 22)
FUR, FUR_S = (244, 240, 232), (204, 196, 182)
SKIN, SKIN_S = (226, 178, 160), (190, 130, 118)
GOLD, GOLD_S = (240, 190, 56), (178, 124, 32)
GREEN, GREEN_S = (52, 120, 58), (34, 84, 40)
BROWN, BROWN_S = (122, 78, 46), (88, 54, 32)
WOOD, WOOD_S = (120, 76, 42), (84, 50, 28)

def blank(w=W, h=H):
    return Image.new("RGBA", (w, h))

def line(img, pts, col, w=1):
    ImageDraw.Draw(img).line(pts, fill=col + (255,), width=w)

# ================= Bozicni Ivek (playable) =================
BOZ = dict(skin=SKIN, ss=SKIN_S, hair=(82, 48, 34), hs=(58, 32, 24), hl=(120, 76, 50),
           style="messy", shirt=RED, sh=RED_S, pants=(44, 40, 48), eyes="tired",
           mouth="flat", buttons=True)

def santa_hat(img, face):
    """Red cap with white fur band + pompom, over Ivek's hair."""
    if face == "left":
        h = blank(); santa_hat(h, "right")
        img.alpha_composite(h.transpose(Image.FLIP_LEFT_RIGHT)); return
    flop = 6 if face == "right" else 0
    cap = ell(22 + flop, 8, 15, 8) | poly([(8 + flop, 12), (22 + flop, 0), (38 + flop, 10), (40 + flop, 16), (30 + flop, 13)])
    part(img, [(cap, RED, RED_S)], 2)
    band = {(x, y) for x, y in ell(22, 13.5, 15.5, 4.6) if y >= 11}
    if face == "right":
        band = {(x, y) for x, y in ell(24, 13.5, 14, 4.6) if y >= 11}
    part(img, [(band, FUR, FUR_S)], 1)
    pom = ell(39 + flop, 17, 4.2, 4.2) if face != "up" else ell(38, 15, 4.2, 4.2)
    part(img, [(pom, FUR, FUR_S)], 1)
    put(img, ell(18 + flop, 5, 6, 2), (224, 84, 78))

def cigarette(img, face, shoot=False):
    if face == "up":
        return
    if face == "left":
        c = blank(); cigarette(c, "right", shoot)
        img.alpha_composite(c.transpose(Image.FLIP_LEFT_RIGHT)); return
    if face == "down":
        x, y = 25, 29
        put(img, rect(x, y, x + 6, y + 1), WHITE)
        put(img, rect(x + 7, y, x + 8, y + 1), (255, 140, 40))
        put(img, {(x + 9, y - 3), (x + 10, y - 5), (x + 9, y - 7), (x + 10, y - 9)}, (200, 204, 214))
    else:  # right
        put(img, rect(31, 29, 38, 30), WHITE)
        put(img, rect(39, 29, 40, 30), (255, 140, 40))
        put(img, {(41, 26), (42, 24), (41, 22)}, (200, 204, 214))

def fur_trim(img, view, frame=0):
    bob = -1 if frame % 4 == 2 else 0
    if view == "down":
        put(img, rect(21, 30 + bob, 22, 39 + bob), FUR)
        put(img, rect(15, 38 + bob, 28, 40 + bob), FUR)
        put(img, ell(13, 39 + bob, 2.4, 2) | ell(31, 39 + bob, 2.4, 2), FUR)
        put(img, rect(19, 34 + bob, 24, 36 + bob), (40, 32, 30))
        put(img, rect(21, 34 + bob, 22, 36 + bob), GOLD)
    elif view == "up":
        put(img, rect(15, 38 + bob, 28, 40 + bob), FUR)
    else:
        put(img, rect(24, 30 + bob, 26, 39 + bob), FUR)
        put(img, rect(17, 38 + bob, 27, 40 + bob), FUR)

def boz_head(face, shoot=False):
    img = art31.phead(BOZ, face, shoot)
    santa_hat(img, face)
    cigarette(img, face, shoot)
    return img

def boz_body(frame, view):
    img = art31.pbody(BOZ, frame, view)
    fur_trim(img, view, frame)
    return img

def boz_frame(face, frame=0, shoot=False):
    side = face in ("left", "right")
    img = boz_body(frame, "side" if side else face)
    if face == "left":
        img = img.transpose(Image.FLIP_LEFT_RIGHT)
    img.alpha_composite(boz_head(face, shoot))
    return img

def boz_sheet():
    sheet = Image.new("RGBA", (W * 8, H * 5))
    for i, face in enumerate(art31.FACES):
        sheet.alpha_composite(boz_head(face, False), (i * W, 0))
        sheet.alpha_composite(boz_head(face, True), (i * W, H))
    for f in range(8):
        for row, view in ((2, "down"), (3, "side"), (4, "up")):
            sheet.alpha_composite(boz_body(f, view), (f * W, row * H))
    return sheet

# ================= Sob (reindeer enemy, 2 frames) =================
def sob(f):
    img = blank()
    bob = 1 if f else 0
    # legs + hooves
    art31.feet(img, (70, 44, 30), f, 39, (15, 25), 5)
    # body
    part(img, [(ell(22, 35 + bob, 10.5, 6.5), BROWN, BROWN_S)])
    put(img, ell(22, 38 + bob, 6, 3.4), (214, 180, 140))
    # scarf
    part(img, [(rect(13, 28 + bob, 31, 31 + bob), RED, RED_S)], 1)
    put(img, rect(17, 28 + bob, 19, 31 + bob) | rect(25, 28 + bob, 27, 31 + bob), GREEN)
    put(img, rect(28, 31 + bob, 31, 36 + bob), RED)
    # ears
    part(img, [(ell(8, 17 + bob, 4.6, 3) | ell(36, 17 + bob, 4.6, 3), BROWN, BROWN_S)], 1)
    put(img, ell(8, 17 + bob, 2.4, 1.6) | ell(36, 17 + bob, 2.4, 1.6), (226, 160, 150))
    # antlers
    for s in (-1, 1):
        bx = 22 + s * 8
        pts = [(bx, 12 + bob), (bx + s * 3, 6 + bob), (bx + s * 6, 2 + bob)]
        line(img, pts, (196, 164, 116), 2)
        line(img, [(bx + s * 3, 6 + bob), (bx + s * 7, 5 + bob)], (196, 164, 116), 2)
        line(img, [(bx + s * 5, 3 + bob), (bx + s * 5, 0 + bob)], (196, 164, 116), 2)
        line(img, [(bx + s * 2, 8 + bob), (bx - s * 1, 5 + bob)], (196, 164, 116), 2)
    # head
    part(img, [(ell(22, 19 + bob, 12.5, 11), (140, 92, 56), BROWN_S)])
    put(img, ell(22, 25 + bob, 7.5, 5), (224, 192, 152))
    # angry eyes
    for x0 in (13, 25):
        put(img, rect(x0, 16 + bob, x0 + 6, 20 + bob), WHITE)
        put(img, rect(x0 + 2, 18 + bob, x0 + 4, 20 + bob), BLACK)
    line(img, [(12, 14 + bob), (20, 17 + bob)], BLACK, 2)
    line(img, [(32, 14 + bob), (24, 17 + bob)], BLACK, 2)
    # glowing red nose + mouth
    part(img, [(ell(22, 23.5 + bob, 3.6, 3), (232, 44, 40), (170, 24, 24))], 1)
    put(img, {(20, 22 + bob), (21, 22 + bob)}, (255, 200, 190))
    put(img, rect(19, 28 + bob, 25, 28 + bob), BLACK)
    put(img, rect(20, 29 + bob, 21, 30 + bob) | rect(23, 29 + bob, 24, 30 + bob), WHITE)
    return img

def sob_sheet():
    sheet = Image.new("RGBA", (W * 2, H))
    sheet.alpha_composite(sob(0), (0, 0)); sheet.alpha_composite(sob(1), (W, 0))
    return sheet

# ================= Deda Mraz (boss sheet 4x 88x76) =================
BW, BH = 88, 76

def _ell(cx, cy, rx, ry):
    return {(x, y) for x in range(BW) for y in range(BH)
            if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1}

def _poly(pts):
    m = Image.new("1", (BW, BH), 0)
    ImageDraw.Draw(m).polygon(pts, fill=1)
    return {(x, y) for x in range(BW) for y in range(BH) if m.getpixel((x, y))}

def _rect(x0, y0, x1, y1):
    return {(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)}

def _part(img, layers, r2=4):
    union = set()
    for m, c, s in layers:
        union |= m
    for x, y in grow(union, r2):
        if 0 <= x < BW and 0 <= y < BH:
            img.putpixel((x, y), OUT)
    for m, c, s in layers:
        for x, y in m:
            if 0 <= x < BW and 0 <= y < BH:
                img.putpixel((x, y), c + (255,))
        if s:
            for x, y in m:
                if (x + 1, y + 2) not in union and 0 <= x < BW and 0 <= y < BH:
                    img.putpixel((x, y), s + (255,))

def _put(img, m, col):
    for x, y in m:
        if 0 <= x < BW and 0 <= y < BH:
            img.putpixel((x, y), col + (255,))

def mug(img, cx, cy):
    _part(img, [(_rect(cx - 7, cy - 6, cx + 7, cy + 8), (168, 110, 58), WOOD_S)], 2)
    _put(img, _rect(cx - 7, cy - 3, cx + 7, cy - 2) | _rect(cx - 7, cy + 4, cx + 7, cy + 5), (70, 44, 24))
    _part(img, [(_ell(cx, cy - 7, 8, 3.6), (250, 244, 224), (220, 204, 168))], 1)
    _put(img, _ell(cx - 4, cy - 5, 2.4, 2.6) | _ell(cx + 3, cy - 4, 2, 3), (250, 244, 224))
    d = ImageDraw.Draw(img)
    d.arc((cx + 5, cy - 4, cx + 13, cy + 6), -80, 80, fill=(70, 44, 24, 255), width=3)

def deda(f):
    """f: 0 idle, 1 idle2, 2 wind-up (mug back, crouch), 3 attack (mug up, roar)."""
    img = Image.new("RGBA", (BW, BH))
    crouch = (0, 1, 4, -2)[f]
    # boots + legs
    _part(img, [(_rect(30, 66, 38, 72) | _rect(50, 66, 58, 72), (40, 32, 30), None)], 2)
    # big coat belly
    coat = _ell(44, 52 + crouch, 27, 19) | _poly([(20, 44 + crouch), (68, 44 + crouch), (70, 68), (18, 68)])
    _part(img, [(coat, RED, RED_S)])
    _put(img, _rect(41, 40 + crouch, 46, 66), FUR)                       # fur placket
    _put(img, _rect(19, 62, 69, 66), FUR)                                # fur hem
    _put(img, _rect(20, 52 + crouch, 68, 57 + crouch), (40, 32, 30))     # belt
    _put(img, _rect(39, 51 + crouch, 49, 58 + crouch), GOLD)
    _put(img, _rect(42, 53 + crouch, 46, 56 + crouch), (40, 32, 30))
    # left arm (viewer left) fist
    _part(img, [(_ell(16, 50 + crouch, 7, 9), RED, RED_S)], 2)
    _put(img, _ell(14, 58 + crouch, 4.6, 3.4), FUR)
    _part(img, [(_ell(13, 62 + crouch, 4.4, 4), SKIN, SKIN_S)], 1)
    # right arm + mug by frame
    if f == 3:
        _part(img, [(_poly([(64, 46), (78, 26), (84, 30), (70, 52)]), RED, RED_S)], 2)
        _put(img, _ell(79, 29, 4.6, 3.6), FUR)
        mug(img, 76, 16)
    elif f == 2:
        _part(img, [(_poly([(64, 50), (80, 58), (78, 66), (64, 60)]), RED, RED_S)], 2)
        _put(img, _ell(77, 62, 4.6, 3.6), FUR)
        mug(img, 72, 52)
    else:
        ay = 48 + crouch
        _part(img, [(_ell(72, ay, 7, 9), RED, RED_S)], 2)
        _put(img, _ell(74, ay + 8, 4.6, 3.4), FUR)
        mug(img, 72, ay + 12)
    # head
    hy = 24 + crouch
    _part(img, [(_ell(44, hy, 19, 16), SKIN, SKIN_S)])
    # beard: big white mass with wavy bottom
    beard = _ell(44, hy + 13, 19, 13)
    for cx in (30, 38, 46, 54, 60):
        beard |= _ell(cx, hy + 23, 5.5, 5)
    beard = {(x, y) for x, y in beard if y >= hy + 4}
    _part(img, [(beard, FUR, FUR_S)], 2)
    _put(img, _ell(44, hy + 12, 9, 4.5), (232, 224, 208))  # moustache shade
    # cheeks + nose
    _put(img, _ell(31, hy + 4, 4.5, 3.4) | _ell(57, hy + 4, 4.5, 3.4), (232, 140, 128))
    _part(img, [(_ell(44, hy + 5, 4.6, 3.8), (232, 60, 52), (176, 34, 32))], 1)
    _put(img, {(42, hy + 3), (43, hy + 3)}, (255, 205, 195))
    # angry eyes + white brows
    for x0 in (32, 49):
        _put(img, _rect(x0, hy - 4, x0 + 7, hy + 1), WHITE)
        _put(img, _rect(x0 + (3 if x0 == 32 else 2), hy - 2, x0 + (5 if x0 == 32 else 4), hy + 1), BLACK)
    d = ImageDraw.Draw(img)
    d.line([(30, hy - 8), (41, hy - 4)], fill=FUR + (255,), width=4)
    d.line([(58, hy - 8), (47, hy - 4)], fill=FUR + (255,), width=4)
    d.line([(30, hy - 6), (41, hy - 2)], fill=(120, 110, 96, 255), width=1)
    d.line([(58, hy - 6), (47, hy - 2)], fill=(120, 110, 96, 255), width=1)
    # mouth in the beard
    if f == 3:
        _part(img, [(_ell(44, hy + 15, 6.5, 4.6), (110, 24, 26), None)], 1)
        _put(img, _rect(39, hy + 12, 49, hy + 13), WHITE)
        _put(img, _ell(44, hy + 17, 3.6, 2), (196, 84, 84))
    elif f == 2:
        _put(img, _rect(38, hy + 14, 50, hy + 17), WHITE)
        for x in (41, 44, 47):
            _put(img, _rect(x, hy + 14, x, hy + 17), (150, 140, 126))
    else:
        _put(img, _rect(39, hy + 15, 49, hy + 16), (120, 60, 56))
    # hat flopped to his left + fur band + pompom
    cap = _ell(42, hy - 13, 20, 9) | _poly([(24, hy - 12), (40, hy - 24), (64, hy - 16), (70, hy - 6), (58, hy - 10)])
    _part(img, [(cap, RED, RED_S)], 2)
    band = {(x, y) for x, y in _ell(44, hy - 8, 20.5, 5.4) if y >= hy - 11}
    _part(img, [(band, FUR, FUR_S)], 1)
    _part(img, [(_ell(70, hy - 4, 5, 5), FUR, FUR_S)], 1)
    _put(img, _ell(36, hy - 17, 8, 2.6), (224, 84, 78))
    return img

def deda_sheet():
    sheet = Image.new("RGBA", (BW * 4, BH))
    for f in range(4):
        sheet.alpha_composite(deda(f), (f * BW, 0))
    return sheet

# ================= item icons (24x24, saved 2x) =================
def icon(fn):
    img = Image.new("RGBA", (W, H))
    fn(img)
    return img.crop((0, 0, 24, 24)).resize((48, 48), Image.NEAREST)

def p(img, mask, col, shade=None, r2=2):
    part(img, [(mask, col, shade)], r2)

def gift_draw(img, box, rib, x0=4, y0=8, x1=19, y1=21):
    p(img, rect(x0, y0, x1, y1), box, tuple(int(v * .68) for v in box))
    put(img, rect(x0 - 1, y0 - 2, x1 + 1, y0), box)
    put(img, rect(11, y0 - 2, 12, y1), rib)
    put(img, rect(x0 - 1, y0 + 4, x1 + 1, y0 + 5), rib)
    p(img, ell(8, y0 - 4, 3.4, 2.4) | ell(15, y0 - 4, 3.4, 2.4), rib, tuple(int(v * .68) for v in rib), 1)

def i_pivo(img):
    p(img, rect(6, 7, 17, 21), WOOD, WOOD_S)
    put(img, rect(6, 10, 17, 11) | rect(6, 17, 17, 18), (70, 44, 24))
    d = ImageDraw.Draw(img); d.arc((15, 9, 23, 19), -80, 80, fill=(70, 44, 24, 255), width=3)
    p(img, ell(11.5, 6, 6.5, 3.4), (250, 244, 224), (220, 204, 168), 1)
    put(img, ell(8, 8, 2, 2.6) | ell(14, 8.6, 1.8, 3), (250, 244, 224))
    put(img, rect(8, 13, 9, 15), (214, 164, 96))

def i_poklon(img):
    gift_draw(img, (52, 120, 58), GOLD)

def i_kapa(img):
    p(img, ell(12, 11, 9.5, 7) | poly([(4, 13), (12, 2), (21, 9), (22, 15), (16, 12)]), RED, RED_S)
    band = {(x, y) for x, y in ell(12, 15.5, 10, 3.6) if y >= 13}
    p(img, band, FUR, FUR_S, 1)
    p(img, ell(21, 17, 3.2, 3.2), FUR, FUR_S, 1)
    put(img, ell(9, 7, 4, 1.6), (224, 84, 78))

def i_trska(img):
    d = ImageDraw.Draw(img)
    d.arc((6, 0, 21, 14), 180, 360, fill=OUT, width=8)
    d.line([(21, 7), (21, 22)], fill=OUT, width=8)
    d.arc((6, 0, 21, 14), 180, 360, fill=WHITE + (255,), width=5)
    d.line([(21, 7), (21, 22)], fill=WHITE + (255,), width=5)
    for x, y in ((7, 5), (10, 2), (14, 1), (18, 3), (21, 8), (21, 13), (21, 18)):
        d.line([(x - 2, y + 2), (x + 2, y - 2)], fill=RED + (255,), width=3)

def i_zvoncic(img):
    p(img, ell(12, 13, 8, 7.5) | rect(5, 16, 19, 19), GOLD, GOLD_S)
    put(img, rect(5, 17, 19, 18), GOLD_S)
    p(img, ell(12, 21, 2.6, 2.2), (160, 110, 30), None, 1)
    put(img, rect(11, 3, 12, 6), (120, 84, 30))
    p(img, ell(12, 3.4, 2.4, 2), RED, RED_S, 1)
    put(img, ell(9, 10, 2.4, 3.4), (255, 232, 150))

def i_nos(img):
    for s in (-1, 1):
        bx = 12 + s * 5
        line(img, [(bx, 9), (bx + s * 3, 4), (bx + s * 5, 1)], (196, 164, 116), 2)
        line(img, [(bx + s * 3, 4), (bx + s * 6, 4)], (196, 164, 116), 2)
    p(img, ell(12, 15, 8.5, 7), (140, 92, 56), BROWN_S)
    put(img, ell(12, 18, 5.5, 3.6), (224, 192, 152))
    p(img, ell(12, 14.5, 4.4, 3.8), (232, 44, 40), (170, 24, 24), 1)
    put(img, {(10, 12), (11, 12)}, (255, 205, 195))
    put(img, ell(8, 8, 1.6, 1.6) | ell(16, 8, 1.6, 1.6), (170, 230, 255))

def i_vijenac(img):
    ring = ell(12, 12, 9.5, 9.5) - ell(12, 12, 5, 5)
    p(img, ring, GREEN, GREEN_S)
    rnd = random.Random(7)
    for _ in range(26):
        a = rnd.uniform(0, 6.28); r = rnd.uniform(6.4, 9)
        put(img, {(int(12 + math.cos(a) * r), int(12 + math.sin(a) * r))}, (86, 168, 92))
    for a in (0.4, 1.5, 2.6, 3.8, 5.0, 5.9):
        put(img, ell(12 + math.cos(a) * 7.6, 12 + math.sin(a) * 7.6, 1.7, 1.7), (232, 44, 40))
    p(img, ell(9, 21.5, 3.4, 2.2) | ell(15, 21.5, 3.4, 2.2), RED, RED_S, 1)

def i_vreca(img):
    p(img, ell(12, 15, 9, 7.5) | poly([(8, 10), (10, 5), (14, 5), (16, 10)]), (150, 44, 40), (104, 28, 28))
    put(img, rect(8, 8, 15, 9), GOLD)
    gift_draw(img, (52, 120, 58), GOLD, 8, 13, 15, 19)
    put(img, ell(7, 13, 2.4, 3.4), (196, 84, 78))

ICONS = {"bozicnoPivo": i_pivo, "poklonKafane": i_poklon, "dedinaKapa": i_kapa,
         "secernaTrska": i_trska, "zvoncic": i_zvoncic, "rudolfovNos": i_nos,
         "vijenacSrece": i_vijenac, "vrecaPoklona": i_vreca}
GIFTS = {"red": ((186, 34, 38), GOLD), "blue": ((52, 92, 168), FUR),
         "green": ((52, 120, 58), (232, 44, 40)), "purple": ((110, 62, 150), GOLD)}

def gift_img(name):
    box, rib = GIFTS[name]
    img = Image.new("RGBA", (W, H))
    gift_draw(img, box, rib)
    return img.crop((0, 0, 24, 24)).resize((48, 48), Image.NEAREST)

# ================= kafana arena (720x540) =================
def kafana():
    RW2, RH2, WL2 = 720, 540, 36
    img = Image.new("RGB", (RW2, RH2), (58, 36, 22))
    d = ImageDraw.Draw(img)
    rnd = random.Random("kafana-v39")
    # plank floor
    for y in range(WL2, RH2 - WL2, 34):
        tone = rnd.choice([(96, 62, 36), (88, 56, 32), (104, 68, 40), (92, 58, 34)])
        d.rectangle((WL2, y, RW2 - WL2, min(y + 33, RH2 - WL2)), fill=tone)
        d.line((WL2, y, RW2 - WL2, y), fill=(52, 32, 18), width=2)
        for _ in range(7):
            x = rnd.randint(WL2 + 8, RW2 - WL2 - 60)
            d.line((x, y + rnd.randint(6, 28), x + rnd.randint(24, 60), y + rnd.randint(6, 28)), fill=(74, 46, 26), width=2)
        for x in range(WL2 + rnd.randint(0, 120), RW2 - WL2, 180):
            d.line((x, y, x, y + 33), fill=(52, 32, 18), width=2)
    # centre rug
    d.ellipse((RW2 // 2 - 190, RH2 // 2 - 105, RW2 // 2 + 190, RH2 // 2 + 125), fill=(110, 30, 34), outline=(214, 158, 60), width=4)
    d.ellipse((RW2 // 2 - 160, RH2 // 2 - 82, RW2 // 2 + 160, RH2 // 2 + 102), outline=(214, 158, 60), width=2)
    for a in range(12):
        x = RW2 // 2 + math.cos(a * math.pi / 6) * 128
        y = RH2 // 2 + 10 + math.sin(a * math.pi / 6) * 66
        d.ellipse((x - 5, y - 5, x + 5, y + 5), fill=(214, 158, 60))
    # walls
    d.polygon([(0, 0), (RW2, 0), (RW2 - WL2, WL2), (WL2, WL2)], fill=(84, 52, 32))
    d.polygon([(0, RH2), (RW2, RH2), (RW2 - WL2, RH2 - WL2), (WL2, RH2 - WL2)], fill=(66, 40, 24))
    d.polygon([(0, 0), (WL2, WL2), (WL2, RH2 - WL2), (0, RH2)], fill=(74, 46, 28))
    d.polygon([(RW2, 0), (RW2 - WL2, WL2), (RW2 - WL2, RH2 - WL2), (RW2, RH2)], fill=(74, 46, 28))
    for x in range(0, RW2, 46):
        d.line((x, 0, x + 14, WL2), fill=(52, 32, 18), width=2)
        d.line((x, RH2, x + 14, RH2 - WL2), fill=(44, 26, 14), width=2)
    d.rectangle((WL2 - 2, WL2 - 2, RW2 - WL2 + 1, RH2 - WL2 + 1), outline=(30, 17, 9), width=4)
    d.rectangle((0, 0, RW2 - 1, RH2 - 1), outline=(14, 7, 7), width=6)
    # fireplace (left wall)
    d.rectangle((WL2, 196, WL2 + 62, 344), fill=(96, 62, 52), outline=(30, 17, 9), width=3)
    for y in range(204, 340, 22):
        d.line((WL2, y, WL2 + 62, y), fill=(64, 40, 34), width=2)
    d.rectangle((WL2 + 12, 248, WL2 + 52, 330), fill=(24, 10, 6))
    for cx, cy, r, col in ((WL2 + 32, 312, 17, (232, 92, 30)), (WL2 + 26, 300, 12, (255, 150, 44)),
                           (WL2 + 38, 296, 10, (255, 196, 72)), (WL2 + 32, 288, 6, (255, 236, 160))):
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)
    d.rectangle((WL2 + 14, 322, WL2 + 50, 330), fill=(70, 42, 22))
    d.rectangle((WL2 - 2, 188, WL2 + 70, 200), fill=(120, 76, 42), outline=(30, 17, 9), width=2)
    for i, gx in enumerate((WL2 + 8, WL2 + 26, WL2 + 44)):
        d.ellipse((gx, 172, gx + 14, 190), fill=(52, 120, 58), outline=(30, 17, 9))
        d.ellipse((gx + 4, 178, gx + 9, 183), fill=(232, 44, 40))
    # christmas tree (right)
    tx, ty = RW2 - WL2 - 66, 300
    d.rectangle((tx - 16, ty + 96, tx + 16, ty + 122), fill=(84, 50, 28), outline=(30, 17, 9), width=2)
    for i, (w2, yy) in enumerate(((86, 96), (68, 58), (48, 22), (28, -12))):
        d.polygon([(tx - w2, ty + yy), (tx + w2, ty + yy), (tx, ty + yy - 58)], fill=(34, 92, 44) if i % 2 else (42, 112, 52), outline=(18, 48, 24))
    d.polygon([(tx, ty - 84), (tx + 7, ty - 66), (tx + 22, ty - 66), (tx + 10, ty - 56), (tx + 14, ty - 42),
               (tx, ty - 50), (tx - 14, ty - 42), (tx - 10, ty - 56), (tx - 22, ty - 66), (tx - 7, ty - 66)], fill=GOLD, outline=(120, 84, 20))
    cols = [(232, 44, 40), GOLD, (90, 170, 255), (255, 140, 200), (140, 255, 170)]
    for i in range(30):
        yy = ty - 44 + i * 4.6
        spread = 14 + (yy - (ty - 44)) * 0.52
        x = tx + math.sin(i * 2.4) * spread
        c = cols[i % len(cols)]
        d.ellipse((x - 4, yy - 4, x + 4, yy + 4), fill=c, outline=(20, 20, 20))
    for gx, gy, box, rib in ((tx - 66, ty + 112, RED, GOLD), (tx + 34, ty + 118, (52, 92, 168), FUR), (tx - 20, ty + 126, GREEN, RED)):
        d.rectangle((gx, gy, gx + 34, gy + 26), fill=box, outline=(20, 10, 8), width=2)
        d.rectangle((gx + 14, gy, gx + 19, gy + 26), fill=rib)
        d.rectangle((gx, gy + 10, gx + 34, gy + 14), fill=rib)
    # checkered tables (match colliders added in v39.js)
    for cx, cy in ((168, 150), (552, 150), (168, 420), (552, 420)):
        d.ellipse((cx - 52, cy - 34, cx + 52, cy + 40), fill=(40, 24, 14))
        d.ellipse((cx - 50, cy - 40, cx + 50, cy + 32), fill=(236, 228, 214), outline=(30, 17, 9), width=3)
        for gx in range(-4, 5):
            for gy in range(-3, 4):
                if (gx + gy) % 2 == 0:
                    x, y = cx + gx * 12, cy - 4 + gy * 10
                    if ((x - cx) / 48) ** 2 + ((y - cy + 4) / 34) ** 2 < 0.92:
                        d.rectangle((x - 6, y - 5, x + 6, y + 5), fill=(186, 44, 44))
        d.ellipse((cx - 12, cy - 16, cx + 2, cy - 4), fill=WOOD, outline=(30, 17, 9), width=2)
        d.ellipse((cx - 12, cy - 19, cx + 2, cy - 11), fill=(250, 244, 224))
        d.ellipse((cx + 14, cy + 2, cx + 24, cy + 12), fill=(250, 244, 224), outline=(30, 17, 9))
    # barrels + crates corners
    for cx, cy in ((86, 96), (128, 84), (86, 470)):
        d.ellipse((cx - 26, cy - 20, cx + 26, cy + 22), fill=(110, 70, 38), outline=(30, 17, 9), width=3)
        d.ellipse((cx - 26, cy - 20, cx + 26, cy - 4), fill=(140, 92, 52), outline=(30, 17, 9), width=2)
        d.line((cx - 26, cy + 6, cx + 26, cy + 6), fill=(52, 34, 20), width=3)
        d.ellipse((cx - 20, cy - 24, cx + 18, cy - 12), fill=(244, 248, 252))
    # KAFANA sign top centre
    d.rectangle((RW2 // 2 - 104, 40, RW2 // 2 + 104, 92), fill=(122, 78, 40), outline=(30, 17, 9), width=4)
    d.rectangle((RW2 // 2 - 96, 47, RW2 // 2 + 96, 85), outline=(214, 158, 60), width=2)
    try:
        from PIL import ImageFont
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 34)
    except Exception:
        font = None
    d.text((RW2 // 2, 66), "KAFANA", fill=(255, 222, 150), font=font, anchor="mm", stroke_width=2, stroke_fill=(40, 20, 8))
    d.ellipse((RW2 // 2 - 104, 30, RW2 // 2 + 104, 48), fill=(244, 248, 252))
    # garland lights along top wall
    for i in range(25):
        x = 60 + i * 25
        y = 104 + int(math.sin(i * 0.9) * 7)
        if i:
            px = 60 + (i - 1) * 25; py = 104 + int(math.sin((i - 1) * 0.9) * 7)
            d.line((px, py, x, y), fill=(30, 60, 34), width=3)
        c = cols[i % len(cols)]
        d.ellipse((x - 5, y - 2, x + 5, y + 9), fill=c, outline=(20, 20, 20))
        d.ellipse((x - 2, y, x + 1, y + 3), fill=(255, 255, 240))
    # snow piles in corners + window glow top-left
    for cx, cy, r in ((70, 506, 44), (650, 506, 48), (656, 66, 36)):
        d.ellipse((cx - r, cy - r // 3, cx + r, cy + r // 3), fill=(238, 244, 250))
        d.ellipse((cx - r // 2, cy - r // 2, cx + r // 2, cy + r // 4), fill=(250, 252, 255))
    # vignette
    mask = Image.new("L", (180, 135))
    for x in range(180):
        for y in range(135):
            dist = math.hypot((x - 90) / 90, (y - 67) / 67)
            mask.putpixel((x, y), int(max(0, min(1, (dist - .5) / .95)) * 120))
    img.paste((10, 4, 4), (0, 0), mask.resize(img.size, Image.BILINEAR))
    return img

# ================= build / contact =================
def build(game):
    v39 = os.path.join(game, "assets", "sprites", "v39")
    items = os.path.join(game, "assets", "items")
    bosses = os.path.join(game, "assets", "sprites", "bosses")
    rooms = os.path.join(game, "assets", "rooms")
    for d in (v39, items, bosses, rooms):
        os.makedirs(d, exist_ok=True)
    boz_sheet().save(os.path.join(v39, "p_bozicni.png"))
    boz_frame("down").resize((W * 4, H * 4), Image.NEAREST).save(os.path.join(v39, "portrait_bozicni.png"))
    dead = boz_frame("down", shoot=True).rotate(90, expand=True)
    dead.resize((dead.width * 4, dead.height * 4), Image.NEAREST).save(os.path.join(v39, "dead_bozicni.png"))
    sob_sheet().save(os.path.join(v39, "e_sob.png"))
    deda_sheet().save(os.path.join(bosses, "boss_dedaMraz.png"))
    for name, fn in ICONS.items():
        icon(fn).save(os.path.join(items, name + ".png"))
    for name in GIFTS:
        gift_img(name).save(os.path.join(v39, "gift_" + name + ".png"))
    kafana().save(os.path.join(rooms, "bg39_kafana.png"))
    print("ok christmas art")

def contact(path):
    bg = (46, 26, 22)
    rows = [
        [("bozicni", boz_frame("down")), ("bozicni side", boz_frame("right", 2)),
         ("bozicni up", boz_frame("up")), ("sob", sob(0)), ("sob 2", sob(1))],
    ]
    sheet = Image.new("RGB", (880, 760), bg)
    d = ImageDraw.Draw(sheet)
    for i, (name, im) in enumerate(rows[0]):
        big = im.resize((W * 3, H * 3), Image.NEAREST)
        sheet.paste(big, (16 + i * 172, 12), big)
        d.text((22 + i * 172, 12 + H * 3 + 4), name, fill=(240, 230, 214))
    for f in range(4):
        big = deda(f).resize((BW * 2, BH * 2), Image.NEAREST)
        sheet.paste(big, (16 + f * 216, 190), big)
        d.text((22 + f * 216, 190 + BH * 2 + 4), "deda mraz " + str(f), fill=(240, 230, 214))
    for i, (name, fn) in enumerate(ICONS.items()):
        big = icon(fn).resize((96, 96), Image.NEAREST)
        x, y = 16 + i * 108, 372
        sheet.paste(big, (x, y), big)
        d.text((x + 2, y + 100), name, fill=(240, 230, 214))
    for i, name in enumerate(GIFTS):
        big = gift_img(name).resize((72, 72), Image.NEAREST)
        sheet.paste(big, (16 + i * 108, 500), big)
        d.text((18 + i * 108, 576), "gift " + name, fill=(240, 230, 214))
    arena = kafana().resize((360, 270), Image.NEAREST)
    sheet.paste(arena, (460, 486))
    d.text((466, 486 + 274 - 14), "kafana arena", fill=(240, 230, 214))
    sheet = sheet.crop((0, 0, 880, 760))
    sheet.save(path)
    print("ok contact", path)


# ================= Christmas Update expansion (full spec) =================
# Individual transparent PNGs under assets/christmas/: character + boss
# animation frames, 4 more enemies, 10 named item icons, kafana room
# variants, doors and effects. Same isaac_style helpers / scale / outlines.

def _shift(img, dx, dy):
    out = Image.new("RGBA", img.size)
    out.alpha_composite(img, (dx, dy))
    return out

def _tint(img, col, amt=0.45):
    solid = Image.new("RGBA", img.size, col + (255,))
    mixed = Image.blend(img.convert("RGBA"), solid, amt)
    mixed.putalpha(img.split()[3])
    return mixed

def boz_anim():
    """idle/walk/shoot/hurt/death/pickup/special frames, 44x48 each."""
    frames = {}
    frames["idle0"] = boz_frame("down", 0)
    frames["idle1"] = _shift(boz_frame("down", 0), 0, 1)
    for i, f in enumerate((1, 3, 5, 7)):
        frames["walk%d" % i] = boz_frame("right", f)
    frames["shoot0"] = boz_frame("right", 0, shoot=True)
    frames["shoot1"] = boz_frame("down", 0, shoot=True)
    hurt = _tint(boz_frame("down", 0), (255, 70, 60), 0.4)
    d = ImageDraw.Draw(hurt)
    d.line([(13, 20), (19, 26)], fill=(20, 10, 10, 255), width=2)
    d.line([(19, 20), (13, 26)], fill=(20, 10, 10, 255), width=2)
    d.line([(25, 20), (31, 26)], fill=(20, 10, 10, 255), width=2)
    d.line([(31, 20), (25, 26)], fill=(20, 10, 10, 255), width=2)
    frames["hurt"] = hurt
    dead = boz_frame("down", 0, shoot=True).rotate(90, expand=False)
    frames["death"] = _shift(dead, 0, 8)
    pick = boz_frame("down", 0)
    gift = Image.new("RGBA", (W, H)); gift_draw(gift, RED, GOLD, 14, 2, 29, 13)
    pick.alpha_composite(gift.crop((0, 0, W, 20)), (0, -2))
    frames["pickup"] = pick
    spec = boz_frame("right", 2, shoot=True)
    mug_i = Image.new("RGBA", (W, H)); i_pivo(mug_i)
    spec.alpha_composite(mug_i.crop((2, 0, 24, 24)).resize((18, 18), Image.NEAREST), (24, 2))
    frames["special"] = spec
    return frames

def deda_anim():
    """idle/move/prep/attack/hurt/death frames, 88x76 each."""
    return {
        "idle": deda(0), "move0": _shift(deda(0), -2, 1), "move1": _shift(deda(1), 2, 0),
        "prep": deda(2), "attack": deda(3),
        "hurt": _tint(deda(0), (255, 80, 70), 0.38),
        "death": _shift(deda(2).rotate(-14, expand=False), 0, 10),
    }

# ---- 4 more enemies (2 frames each, 44x48) ----
def e_ljuti_poklon(f):
    img = blank(); hop = -3 if f else 1
    art31.feet(img, (60, 30, 30), f, 40, (15, 26), 5)
    gift_draw(img, RED, GOLD, 9, 12 + hop, 34, 38 + hop)
    for x0 in (14, 25):
        put(img, rect(x0, 20 + hop, x0 + 5, 24 + hop), WHITE)
        put(img, rect(x0 + 1, 22 + hop, x0 + 3, 24 + hop), BLACK)
    line(img, [(13, 18 + hop), (20, 21 + hop)], BLACK, 2)
    line(img, [(31, 18 + hop), (24, 21 + hop)], BLACK, 2)
    put(img, rect(17, 30 + hop, 27, 33 + hop), (90, 16, 18))
    put(img, rect(18, 30 + hop, 19, 32 + hop) | rect(22, 30 + hop, 23, 32 + hop) | rect(25, 30 + hop, 26, 32 + hop), WHITE)
    return img

def e_snjegovic(f):
    img = blank(); bob = 1 if f else 0
    part(img, [(ell(22, 38 + bob, 13, 8), (240, 246, 252), (196, 210, 224))])
    part(img, [(ell(22, 25 + bob, 10.5, 9), (246, 250, 254), (204, 218, 232))])
    part(img, [(ell(22, 12 + bob, 8, 7), (250, 252, 255), (210, 224, 238))])
    # stick arms, one raised with a snowball
    line(img, [(13, 24 + bob), (4, 18 + bob)], BROWN_S, 2)
    line(img, [(4, 18 + bob), (2, 14 + bob)], BROWN_S, 2)
    if f:
        line(img, [(31, 24 + bob), (39, 14 + bob)], BROWN_S, 2)
        part(img, [(ell(40, 12 + bob, 4, 4), WHITE, (196, 210, 224))], 1)
    else:
        line(img, [(31, 24 + bob), (40, 28 + bob)], BROWN_S, 2)
    # scarf + hat
    part(img, [(rect(14, 18 + bob, 30, 21 + bob), RED, RED_S)], 1)
    put(img, rect(27, 21 + bob, 30, 27 + bob), RED)
    part(img, [(rect(15, 2 + bob, 29, 7 + bob), (40, 36, 44), None)], 1)
    put(img, rect(12, 7 + bob, 32, 8 + bob), (40, 36, 44))
    # angry coal eyes, carrot nose, coal mouth/buttons
    put(img, rect(17, 11 + bob, 19, 13 + bob) | rect(25, 11 + bob, 27, 13 + bob), BLACK)
    line(img, [(16, 9 + bob), (20, 11 + bob)], BLACK, 2)
    line(img, [(28, 9 + bob), (24, 11 + bob)], BLACK, 2)
    part(img, [(poly([(21, 14 + bob), (21, 17 + bob), (33, 15 + bob)]), (240, 130, 40), (196, 96, 26))], 1)
    for x in (18, 21, 24):
        put(img, {(x, 18 + bob)}, BLACK)
    put(img, ell(22, 27 + bob, 1.8, 1.8) | ell(22, 33 + bob, 1.8, 1.8), BLACK)
    return img

def e_kuglica(f):
    img = blank(); bob = 1 if f else 0
    part(img, [(ell(22, 27 + bob, 15, 14), (52, 92, 188), (34, 62, 132))])
    put(img, ell(22, 27 + bob, 15, 4), (240, 190, 56))
    put(img, ell(22, 20 + bob, 12, 2.6), (255, 220, 120))
    for x in (12, 20, 28):
        put(img, ell(x, 33 + bob, 2.2, 2.2), (255, 140, 200))
    put(img, ell(15, 18 + bob, 3.4, 2.4), (200, 228, 255))
    part(img, [(rect(18, 8 + bob, 26, 12 + bob), GOLD, GOLD_S)], 1)
    d = ImageDraw.Draw(img); d.arc((17, 0 + bob, 27, 10 + bob), 180, 360, fill=GOLD + (255,), width=2)
    for x0 in (14, 25):
        put(img, rect(x0, 23 + bob, x0 + 5, 27 + bob), WHITE)
        put(img, rect(x0 + 1, 25 + bob, x0 + 3, 27 + bob), BLACK)
    line(img, [(13, 21 + bob), (20, 24 + bob)], BLACK, 2)
    line(img, [(31, 21 + bob), (24, 24 + bob)], BLACK, 2)
    put(img, rect(18, 31 + bob, 26, 31 + bob), BLACK)
    return img

def e_mini_deda(f):
    img = blank(); bob = 1 if f else 0
    art31.feet(img, (40, 32, 30), f, 40, (15, 26), 5)
    part(img, [(ell(22, 34 + bob, 11, 8), RED, RED_S)])
    put(img, rect(21, 28 + bob, 23, 40 + bob), FUR)
    put(img, rect(12, 36 + bob, 32, 38 + bob), (40, 32, 30))
    put(img, rect(20, 35 + bob, 24, 39 + bob), GOLD)
    part(img, [(ell(22, 17 + bob, 11, 10), SKIN, SKIN_S)])
    beard = {(x, y) for x, y in ell(22, 24 + bob, 11, 8) if y >= 20 + bob}
    part(img, [(beard, FUR, FUR_S)], 1)
    part(img, [(ell(22, 21 + bob, 3, 2.6), (232, 60, 52), (176, 34, 32))], 1)
    for x0 in (15, 25):
        put(img, rect(x0, 14 + bob, x0 + 4, 17 + bob), WHITE)
        put(img, rect(x0 + 1, 15 + bob, x0 + 3, 17 + bob), BLACK)
    line(img, [(14, 12 + bob), (20, 14 + bob)], FUR, 2)
    line(img, [(30, 12 + bob), (24, 14 + bob)], FUR, 2)
    cap = ell(21, 8 + bob, 11, 5.5) | poly([(12, 10 + bob), (21, 1 + bob), (33, 6 + bob), (35, 12 + bob), (28, 9 + bob)])
    part(img, [(cap, RED, RED_S)], 1)
    band = {(x, y) for x, y in ell(22, 11.5 + bob, 11.5, 3.2) if y >= 9 + bob}
    part(img, [(band, FUR, FUR_S)], 1)
    part(img, [(ell(35, 13 + bob, 3, 3), FUR, FUR_S)], 1)
    # mini mug in raised hand on frame 1
    if f:
        m = Image.new("RGBA", (W, H)); i_pivo(m)
        img.alpha_composite(m.crop((4, 2, 22, 22)).resize((15, 15), Image.NEAREST), (28, 16))
    return img

ENEMIES2 = {"ljutiPoklon": e_ljuti_poklon, "snjegovic": e_snjegovic,
            "kuglica": e_kuglica, "miniDeda": e_mini_deda}

def enemy_sheet(fn):
    sheet = Image.new("RGBA", (W * 2, H))
    sheet.alpha_composite(fn(0), (0, 0)); sheet.alpha_composite(fn(1), (W, 0))
    return sheet

# ---- 10 named item icons ----
def i_cigara(img):
    d = ImageDraw.Draw(img)
    d.line([(3, 17), (17, 13)], fill=OUT, width=6)
    d.line([(3, 17), (17, 13)], fill=WHITE + (255,), width=3)
    d.line([(15, 13.6), (19, 12.4)], fill=(255, 140, 40, 255), width=4)
    put(img, {(20, 9), (21, 6), (20, 3)}, (200, 204, 214))
    p(img, ell(7, 19, 4.5, 3), (150, 110, 80), (110, 78, 54), 1)

def i_rakija(img):
    p(img, rect(9, 8, 15, 21), (120, 170, 90), (84, 128, 60))
    p(img, rect(10, 3, 14, 8), (120, 170, 90), (84, 128, 60), 1)
    put(img, rect(10, 2, 14, 3), (150, 44, 40))
    put(img, rect(9, 13, 15, 18), (244, 238, 218))
    put(img, ell(12, 15.5, 2.2, 2.2), RED)
    put(img, rect(10, 9, 11, 20), (190, 230, 170))

def i_poklon_izn(img):
    gift_draw(img, (110, 62, 150), GOLD)
    put(img, rect(11, 12, 12, 16) | rect(11, 18, 12, 19), (255, 240, 180))

def i_rogovi(img):
    for s in (-1, 1):
        bx = 12 + s * 4
        line(img, [(bx, 14), (bx + s * 4, 7), (bx + s * 7, 2)], (196, 164, 116), 3)
        line(img, [(bx + s * 4, 7), (bx + s * 8, 7)], (196, 164, 116), 2)
        line(img, [(bx + s * 6, 4), (bx + s * 6, 0)], (196, 164, 116), 2)
    p(img, ell(12, 18, 7, 5), (140, 92, 56), BROWN_S)
    put(img, ell(12, 20, 4, 2.6), (224, 192, 152))
    p(img, ell(12, 17, 2.6, 2.2), (232, 44, 40), (170, 24, 24), 1)

def i_krigla(img):
    i_pivo(img)
    put(img, rect(8, 12, 15, 16), RED)
    put(img, ell(11.5, 14, 2.4, 1.8), GOLD)

def i_sarma(img):
    p(img, ell(12, 13, 9.5, 8), (110, 168, 80), (76, 124, 52))
    put(img, ell(12, 11, 7, 4.6), (150, 206, 110))
    for x in (7, 12, 17):
        line(img, [(x, 7), (x - 1, 18)], (76, 124, 52), 1)
    put(img, ell(8, 6, 3, 2) | ell(16, 6, 3, 2), (220, 240, 250))
    put(img, ell(12, 4.5, 2.6, 1.8), (240, 250, 255))
    p(img, ell(18, 18, 3, 2.4), (232, 60, 52), (176, 34, 32), 1)

def i_eksplozivni(img):
    gift_draw(img, (40, 36, 44), (232, 44, 40))
    put(img, ell(12, 15, 3.4, 3.4), (255, 196, 72))
    put(img, {(18, 3), (20, 1), (16, 1)}, (255, 220, 120))

def i_pecat(img):
    p(img, ell(12, 12, 9.5, 9.5), (150, 44, 40), (104, 28, 28))
    ring = ell(12, 12, 7, 7) - ell(12, 12, 5.6, 5.6)
    put(img, ring, GOLD)
    d = ImageDraw.Draw(img)
    d.polygon([(12, 6), (14, 10), (18, 10), (15, 13), (16, 17), (12, 14), (8, 17), (9, 13), (6, 10), (10, 10)], fill=GOLD + (255,))

ICONS2 = {"dedasCigara": i_cigara, "bozicnaRakija": i_rakija,
          "poklonIznenadenja": i_poklon_izn, "sobovskiRogovi": i_rogovi,
          "kafanskaKrigla": i_krigla, "dedaMrazovaKapa": i_kapa,
          "zamrznutaSarma": i_sarma, "bozicniVijenac": i_vijenac,
          "eksplozivniPoklon": i_eksplozivni, "zadnjiBosovPecat": i_pecat}

# ---- kafana room variants + doors + effects ----
def kafana_variant(kind):
    img = kafana().convert("RGBA")
    d = ImageDraw.Draw(img)
    tint = {"combat": None, "treasure": (255, 196, 72, 34), "shop": (120, 220, 140, 26),
            "secret": (150, 110, 255, 44), "challenge": (255, 90, 50, 36), "boss": (220, 30, 30, 30)}[kind]
    if tint:
        img.alpha_composite(Image.new("RGBA", img.size, tint))
    labels = {"combat": "BOŽIĆNA KAFANA", "treasure": "★ BLAGO", "shop": "$ KAFANA SHOP",
              "secret": "? TAJNA SOBA", "challenge": "⚔ IZAZOV", "boss": "DEDA MRAZ"}
    d.rectangle((216, 446, 504, 496), fill=(40, 20, 12, 235), outline=(214, 158, 60), width=3)
    try:
        from PIL import ImageFont
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 30)
    except Exception:
        font = None
    d.text((360, 471), labels[kind], fill=(255, 222, 150), font=font, anchor="mm",
           stroke_width=2, stroke_fill=(40, 20, 8))
    if kind == "treasure":
        for cx in (250, 360, 470):
            d.rectangle((cx - 30, 250, cx + 30, 292), fill=(122, 78, 40), outline=(30, 17, 9), width=3)
            d.ellipse((cx - 26, 232, cx + 26, 262), fill=(240, 190, 56), outline=(120, 84, 20), width=3)
    if kind == "shop":
        d.rectangle((180, 120, 540, 168), fill=(96, 58, 32), outline=(30, 17, 9), width=4)
        d.rectangle((180, 120, 540, 134), fill=(150, 96, 52))
        for cx in range(220, 540, 64):
            d.rectangle((cx, 88, cx + 12, 120), fill=(90, 140, 70), outline=(30, 17, 9))
            d.ellipse((cx - 4, 108, cx + 16, 124), fill=(250, 244, 224))
    if kind == "secret":
        for cx, cy in ((150, 270), (570, 270), (360, 150)):
            d.ellipse((cx - 34, cy - 20, cx + 34, cy + 24), fill=(70, 50, 110), outline=(30, 20, 50), width=3)
            d.ellipse((cx - 10, cy - 8, cx + 10, cy + 8), fill=(200, 180, 255))
    if kind == "challenge":
        for cx, cy in ((140, 140), (580, 140), (140, 400), (580, 400)):
            d.polygon([(cx, cy - 34), (cx + 12, cy), (cx, cy + 34), (cx - 12, cy)], fill=(255, 140, 50), outline=(90, 40, 10))
    return img.convert("RGB")

def door_christmas(open_):
    img = Image.new("RGBA", (64, 64))
    d = ImageDraw.Draw(img)
    d.rectangle((6, 2, 58, 62), fill=(84, 52, 32), outline=(24, 14, 8), width=4)
    if open_:
        d.rectangle((14, 10, 50, 62), fill=(16, 10, 12))
        d.polygon([(14, 10), (34, 18), (34, 62), (14, 62)], fill=(110, 70, 40), outline=(24, 14, 8))
    else:
        for x in (20, 32, 44):
            d.line((x, 4, x, 60), fill=(52, 32, 18), width=3)
        d.ellipse((44, 30, 52, 38), fill=GOLD, outline=(24, 14, 8))
    # wreath
    d.ellipse((18, 8, 46, 36), outline=(42, 112, 52), width=7)
    for a in range(8):
        x = 32 + math.cos(a * 0.785) * 12; y = 22 + math.sin(a * 0.785) * 12
        d.ellipse((x - 3, y - 3, x + 3, y + 3), fill=(232, 44, 40))
    d.ellipse((2, 0, 62, 10), fill=(244, 248, 252))
    return img

def fx_sprites():
    out = {}
    s = Image.new("RGBA", (24, 24)); d = ImageDraw.Draw(s)
    for a in range(6):
        x = 12 + math.cos(a * 1.047) * 9; y = 12 + math.sin(a * 1.047) * 9
        d.line((12, 12, x, y), fill=(230, 246, 255, 255), width=2)
        d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=(255, 255, 255, 255))
    out["snowflake"] = s
    ice = Image.new("RGBA", (24, 24)); d = ImageDraw.Draw(ice)
    d.polygon([(20, 12), (6, 6), (9, 12), (6, 18)], fill=(170, 230, 255, 255), outline=(40, 90, 140, 255))
    d.line((18, 12, 8, 12), fill=(255, 255, 255, 255), width=2)
    out["ice_shard"] = ice
    for i, r in enumerate((6, 10, 13)):
        ex = Image.new("RGBA", (32, 32)); d = ImageDraw.Draw(ex)
        for a in range(8):
            x = 16 + math.cos(a * 0.785 + i) * r; y = 16 + math.sin(a * 0.785 + i) * r
            d.ellipse((x - 5, y - 5, x + 5, y + 5), fill=(255, 150, 44, 255))
        d.ellipse((16 - r // 2, 16 - r // 2, 16 + r // 2, 16 + r // 2), fill=(255, 220, 130, 255))
        out["explosion%d" % i] = ex
    beer = Image.new("RGBA", (32, 24)); d = ImageDraw.Draw(beer)
    d.ellipse((2, 8, 30, 22), fill=(220, 164, 64, 255), outline=(90, 58, 20, 255))
    for cx, cy in ((9, 8), (16, 5), (23, 8), (13, 11), (20, 11)):
        d.ellipse((cx - 5, cy - 4, cx + 5, cy + 4), fill=(250, 244, 224, 255))
    out["beer_splash"] = beer
    smoke = Image.new("RGBA", (24, 24)); d = ImageDraw.Draw(smoke)
    for cx, cy, r in ((12, 16, 6), (9, 10, 5), (14, 5, 4)):
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(200, 204, 214, 170))
    out["smoke"] = smoke
    spark = Image.new("RGBA", (24, 24)); d = ImageDraw.Draw(spark)
    d.polygon([(12, 1), (15, 9), (23, 12), (15, 15), (12, 23), (9, 15), (1, 12), (9, 9)], fill=(255, 222, 120, 255))
    out["sparkle"] = spark
    ring = Image.new("RGBA", (64, 64)); d = ImageDraw.Draw(ring)
    d.ellipse((4, 14, 60, 50), outline=(255, 255, 255, 230), width=5)
    d.ellipse((12, 20, 52, 44), outline=(170, 230, 255, 200), width=3)
    out["shockwave"] = ring
    return out

def prop_sprites():
    out = {}
    tree = Image.new("RGBA", (64, 96)); d = ImageDraw.Draw(tree)
    d.rectangle((26, 82, 38, 94), fill=(84, 50, 28), outline=(24, 14, 8))
    for w2, yy in ((30, 84), (24, 58), (17, 34), (10, 14)):
        d.polygon([(32 - w2, yy), (32 + w2, yy), (32, yy - 30)], fill=(42, 112, 52), outline=(18, 48, 24))
    cols = [(232, 44, 40), GOLD, (90, 170, 255), (255, 140, 200)]
    for i in range(16):
        y = 18 + i * 4; x = 32 + math.sin(i * 2.2) * (6 + i * 1.2)
        d.ellipse((x - 3, y - 3, x + 3, y + 3), fill=cols[i % 4])
    d.polygon([(32, 0), (35, 7), (42, 7), (36, 11), (38, 18), (32, 13), (26, 18), (28, 11), (22, 7), (29, 7)], fill=GOLD)
    out["tree"] = tree
    barrel = Image.new("RGBA", (48, 48)); d = ImageDraw.Draw(barrel)
    d.ellipse((4, 8, 44, 44), fill=(110, 70, 38), outline=(24, 14, 8), width=3)
    d.ellipse((4, 8, 44, 24), fill=(140, 92, 52), outline=(24, 14, 8), width=2)
    d.line((4, 32, 44, 32), fill=(52, 34, 20), width=3)
    d.ellipse((8, 4, 40, 14), fill=(244, 248, 252))
    out["barrel"] = barrel
    chair = Image.new("RGBA", (40, 48)); d = ImageDraw.Draw(chair)
    d.rectangle((8, 4, 32, 26), fill=(96, 58, 32), outline=(24, 14, 8), width=3)
    d.rectangle((6, 26, 34, 34), fill=(122, 78, 40), outline=(24, 14, 8), width=3)
    d.rectangle((9, 34, 13, 46), fill=(70, 42, 22)); d.rectangle((27, 34, 31, 46), fill=(70, 42, 22))
    d.ellipse((6, 0, 34, 8), fill=(244, 248, 252))
    out["chair"] = chair
    counter = Image.new("RGBA", (96, 48)); d = ImageDraw.Draw(counter)
    d.rectangle((2, 16, 94, 46), fill=(96, 58, 32), outline=(24, 14, 8), width=3)
    d.rectangle((0, 8, 96, 18), fill=(150, 96, 52), outline=(24, 14, 8), width=3)
    for cx in (16, 40, 64):
        d.rectangle((cx, 0, cx + 8, 10), fill=(90, 140, 70), outline=(24, 14, 8))
    d.ellipse((76, 2, 90, 12), fill=(250, 244, 224))
    out["bar_counter"] = counter
    return out


# ---- Bozicni Ivek attack: dim iz cigarete (smoke puffs + blowing) ----
def smoke_puff(f):
    """f 0..3: grey-white puff expanding and thinning."""
    img = Image.new("RGBA", (32, 32))
    d = ImageDraw.Draw(img)
    r = (6, 9, 12, 14)[f]
    alpha = (235, 215, 180, 130)[f]
    cols = [(140, 140, 150), (168, 168, 178), (196, 196, 204), (228, 228, 234)]
    for cx, cy, rr, ci in ((16, 17, r, 1), (16 - r // 2, 19, r * 3 // 4, 0),
                           (16 + r // 2, 18, r * 3 // 4, 2), (16, 16 - r // 3, r * 2 // 3, 3)):
        d.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), fill=cols[ci] + (alpha,))
    d.ellipse((12, 10, 18, 15), fill=(248, 248, 250, alpha))
    return img

def boz_blow(f):
    """Blowing smoke: puffed cheeks, flared cigarette tip, smoke cloud."""
    img = boz_frame("right", 0, shoot=True)
    d = ImageDraw.Draw(img)
    # puffed cheek
    part(img, [(ell(29, 27, 4.6, 3.8), SKIN, SKIN_S)], 1)
    put(img, ell(30, 26, 2, 1.6), (240, 196, 176))
    # pursed lips around the cigarette
    put(img, rect(31, 28, 33, 31), (196, 110, 100))
    # flared glowing tip
    put(img, ell(40, 29.5, 2.6 + f, 2.2 + f * 0.6), (255, 120, 30))
    put(img, ell(40, 29.5, 1.4, 1.2), (255, 220, 130))
    # smoke cloud leaving the tip
    puff = smoke_puff(1 + f).resize((20 + f * 6, 20 + f * 6), Image.NEAREST)
    img.alpha_composite(puff, (30 + f * 2, 16 - f * 3))
    return img

def build2(game):
    root = os.path.join(game, "assets", "christmas")
    subs = {k: os.path.join(root, k) for k in
            ("bozicni", "deda", "enemies", "items", "rooms", "fx", "props")}
    for d in subs.values():
        os.makedirs(d, exist_ok=True)
    for name, im in boz_anim().items():
        im.save(os.path.join(subs["bozicni"], name + ".png"))
    for name, im in deda_anim().items():
        im.save(os.path.join(subs["deda"], name + ".png"))
    for name, fn in ENEMIES2.items():
        enemy_sheet(fn).save(os.path.join(subs["enemies"], "e_" + name + ".png"))
        fn(0).save(os.path.join(subs["enemies"], name + "_0.png"))
        fn(1).save(os.path.join(subs["enemies"], name + "_1.png"))
    sob_sheet().save(os.path.join(subs["enemies"], "e_sob.png"))
    items_dir = os.path.join(game, "assets", "items")
    os.makedirs(items_dir, exist_ok=True)
    for name, fn in ICONS2.items():
        icon(fn).save(os.path.join(subs["items"], name + ".png"))
        icon(fn).save(os.path.join(items_dir, name + ".png"))  # toast/item-bar path
    for kind in ("combat", "treasure", "shop", "secret", "challenge", "boss"):
        kafana_variant(kind).save(os.path.join(subs["rooms"], "bg_" + kind + ".png"))
    door_christmas(True).save(os.path.join(subs["rooms"], "door_open.png"))
    door_christmas(False).save(os.path.join(subs["rooms"], "door_shut.png"))
    for name, im in fx_sprites().items():
        im.save(os.path.join(subs["fx"], name + ".png"))
    for f in range(4):
        smoke_puff(f).save(os.path.join(subs["fx"], "smoke_puff%d.png" % f))
    for f in range(2):
        boz_blow(f).save(os.path.join(subs["bozicni"], "blow%d.png" % f))
    for name, im in prop_sprites().items():
        im.save(os.path.join(subs["props"], name + ".png"))
    print("ok christmas expansion art")

def contact2(path):
    bg = (46, 26, 22)
    sheet = Image.new("RGB", (1360, 1340), bg)
    d = ImageDraw.Draw(sheet)
    def cell(im, x, y, scale, label):
        big = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
        sheet.paste(big, (x, y), big if big.mode == "RGBA" else None)
        d.text((x + 2, y + big.height + 3), label, fill=(240, 230, 214))
        return big.width
    x = 14
    for name, im in boz_anim().items():
        x += cell(im, x, 12, 2, name) + 14
    x = 14
    for name, im in deda_anim().items():
        x += cell(im, x, 150, 2, "deda " + name) + 12
    x = 14
    for name, fn in list(ENEMIES2.items()) + [("sob", sob)]:
        for f in (0, 1):
            x += cell(fn(f), x, 340, 2, name + str(f)) + 12
    x = 14
    for name, fn in ICONS2.items():
        x += cell(icon(fn), x, 470, 2, name) + 10
    for i, kind in enumerate(("combat", "treasure", "shop", "secret", "challenge", "boss")):
        im = kafana_variant(kind).resize((270, 202), Image.NEAREST)
        px, py = 14 + (i % 3) * 292, 610 + (i // 3) * 232
        sheet.paste(im, (px, py))
        d.text((px + 4, py + 206), "room " + kind, fill=(240, 230, 214))
    x = 14
    for name, im in fx_sprites().items():
        big = im.resize((im.width * 2, im.height * 2), Image.NEAREST)
        sheet.paste(big, (x, 1090), big)
        d.text((x, 1090 + big.height + 3), name, fill=(240, 230,214))
        x += big.width + 26
    x = 14
    for f in range(2):
        x += cell(boz_blow(f), x, 1190, 2, "blow%d" % f) + 14
    for f in range(4):
        x += cell(smoke_puff(f), x, 1190, 2, "dim puff%d" % f) + 14
    sheet.save(path)
    print("ok contact2", path)

if __name__ == "__main__":
    if sys.argv[1] == "contact":
        contact2(sys.argv[2])
    else:
        build(sys.argv[2]); build2(sys.argv[2])
