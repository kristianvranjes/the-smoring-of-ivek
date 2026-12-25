import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H = 44, 48
OUT = (22, 10, 10, 255)

def ell(cx, cy, rx, ry):
    return {(x, y) for x in range(W) for y in range(H)
            if ((x+.5-cx)/rx)**2 + ((y+.5-cy)/ry)**2 <= 1}
def poly(pts):
    m = Image.new("1", (W, H), 0)
    ImageDraw.Draw(m).polygon(pts, fill=1)
    return {(x, y) for x in range(W) for y in range(H) if m.getpixel((x, y))}
def rect(x0, y0, x1, y1):
    return {(x, y) for x in range(x0, x1+1) for y in range(y0, y1+1)}
def mirror(m):
    return {(W-1-x, y) for x, y in m}
def grow(m, r2):
    return {(x+dx, y+dy) for x, y in m for dx in (-2,-1,0,1,2) for dy in (-2,-1,0,1,2)
            if dx*dx+dy*dy <= r2}
def put(img, m, col):
    for x, y in m:
        if 0 <= x < W and 0 <= y < H:
            img.putpixel((x, y), col + (255,) if len(col) == 3 else col)
def part(img, layers, r2=4):
    union = set()
    for m, c, s in layers:
        union |= m
    put(img, grow(union, r2), OUT)
    for m, c, s in layers:
        put(img, m, c)
        if s:
            put(img, {(x, y) for x, y in m if (x+1, y+2) not in union}, s)
def stamp(img, rows, x, y, pal, flip=False):
    for j, row in enumerate(rows):
        if flip:
            row = row[::-1]
        for i, ch in enumerate(row):
            if ch in pal:
                img.putpixel((x+i, y+j), pal[ch] + (255,))

BLACK, WHITE = (18, 6, 8), (240, 236, 232)

def ivek():
    img = Image.new("RGBA", (W, H))
    skin, skin_s = (226, 178, 160), (190, 130, 118)
    shirt, shirt_s = (170, 116, 40), (128, 82, 28)
    pants = (52, 52, 66)
    legs = rect(16, 40, 19, 43) | rect(24, 40, 27, 43)
    arms = ell(14, 36, 2.6, 3.2) | ell(30, 36, 2.6, 3.2)
    torso = poly([(17, 30), (26, 30), (29, 39), (28, 40), (15, 40), (14, 39)])
    part(img, [(legs, pants, None), (torso, shirt, shirt_s)])
    part(img, [(ell(13.5, 35, 3, 3.4) | ell(30.5, 35, 3, 3.4), shirt, shirt_s)], 2)
    put(img, ell(13, 38, 2, 1.8) | ell(31, 38, 2, 1.8), skin)
    put(img, {(19, 32), (20, 33), (21, 34), (22, 34), (23, 33), (24, 32)}, shirt_s)
    for y in (36, 38):
        put(img, rect(21, y, 22, y), (236, 210, 140))
    head = ell(22, 19, 14.5, 13)
    part(img, [(head, skin, skin_s)])
    hair, hair_s = (82, 48, 34), (58, 32, 24)
    low = [18,17,15,14,13,12,12,14,12,11,11,13,11,10,11,12,10,11,13,11,11,12,11,13,12,12,14,16,18]
    cap = {(x, y) for x, y in ell(22, 18, 15, 13.5) if 8 <= x <= 36 and y <= low[x-8]}
    tufts = ell(15, 8.5, 5, 3.5) | ell(23, 7, 6, 3.5) | ell(31, 10, 4, 3.5) | poly([(22, 6), (30, 2), (29, 8)])
    part(img, [(cap | tufts, hair, hair_s)], 2)
    put(img, {(x, y) for x, y in ell(19, 9, 6, 2) if (x, y) in cap}, (120, 76, 50))
    eye = ["#######", "#oo####", "#oo####", "#######", ".#####."]
    pal = {"#": BLACK, "o": WHITE}
    stamp(img, eye, 12, 20, pal)
    stamp(img, eye, 25, 20, pal)
    for x0 in (12, 25):
        put(img, rect(x0, 18, x0+6, 19), skin_s)
        put(img, rect(x0-1, 19, x0+7, 19), BLACK)
    put(img, rect(21, 25, 22, 26), (196, 112, 108))
    put(img, rect(19, 29, 24, 29), BLACK)
    return img

def vukodlak():
    img = Image.new("RGBA", (W, H))
    fur, fur_s = (112, 90, 74), (80, 62, 52)
    muz, muz_s = (176, 154, 134), (140, 118, 102)
    pants, pants_s = (86, 52, 42), (62, 36, 30)
    legs = rect(15, 40, 19, 44) | rect(24, 40, 28, 44)
    arms = ell(12, 37, 3.6, 4.4) | ell(32, 37, 3.6, 4.4)
    torso = poly([(16, 30), (27, 30), (30, 40), (13, 40)])
    part(img, [(legs, fur, fur_s), (torso, fur, fur_s),
               (rect(15, 37, 28, 40) | poly([(15, 40), (17, 43), (19, 40)]) | poly([(24, 40), (26, 43), (28, 40)]), pants, pants_s),
               (arms, fur, fur_s)])
    for x in (9, 11, 13, 29, 31, 33):
        put(img, {(x, 40), (x, 41)}, WHITE)
    ear = poly([(8, 16), (7, 1), (18, 8)])
    side = poly([(10, 17), (4, 23), (10, 23), (6, 28), (14, 28)])
    head = ell(22, 19, 14, 12.5)
    part(img, [(head | ear | mirror(ear) | side | mirror(side), fur, fur_s)])
    inner = poly([(10, 11), (10, 5), (15, 9)])
    put(img, inner | mirror(inner), (150, 78, 76))
    put(img, ell(22, 26, 9, 6), muz)
    left = ["###.....", "######..", "#yyy####", "#yoy###.", ".#####.."]
    pal = {"#": BLACK, "y": (232, 182, 46), "o": WHITE}
    stamp(img, left, 11, 15, pal)
    stamp(img, left, 25, 15, pal, flip=True)
    put(img, ell(22, 22.5, 3.4, 2.4), BLACK)
    put(img, {(20, 21), (21, 21)}, (130, 120, 118))
    put(img, rect(21, 24, 22, 25), BLACK)
    mouth = poly([(14, 26), (29, 26), (26, 30), (17, 30)])
    put(img, mouth, (96, 18, 22))
    for x, y in ((14, 26), (15, 26), (14, 27), (28, 26), (29, 26), (29, 27)):
        pass
    for x0 in (16, 25):
        stamp(img, ["###", ".#."], x0, 26, {"#": WHITE})
        img.putpixel((x0+1, 28), WHITE + (255,))
    for x0 in (20, 23):
        put(img, {(x0, 30), (x0, 29)}, WHITE)
    put(img, grow(mouth, 1) - mouth, BLACK)
    return img

def rusalka():
    img = Image.new("RGBA", (W, H))
    hair, hair_s = (40, 78, 58), (24, 52, 40)
    skin, skin_s = (160, 186, 196), (114, 140, 160)
    dress, dress_s = (206, 204, 190), (156, 154, 146)
    back = (ell(22, 19, 17, 16)
            | poly([(5, 20), (4, 40), (8, 35), (10, 43), (14, 30)])
            | poly([(39, 20), (40, 40), (36, 35), (34, 43), (30, 30)]))
    part(img, [(back, hair, hair_s)])
    arms = ell(14, 36, 2.4, 3.2) | ell(30, 36, 2.4, 3.2)
    body = poly([(18, 30), (25, 30), (31, 44), (28, 43), (25, 45), (22, 43), (19, 45), (16, 43), (12, 44)])
    part(img, [(arms, skin, skin_s), (body, dress, dress_s)])
    put(img, {(18, 33), (19, 34), (20, 35), (21, 35), (22, 35), (23, 35), (24, 34), (25, 33)}, (150, 40, 44))
    for p in ((16, 41), (17, 41), (27, 39), (25, 42)):
        img.putpixel(p, (112, 124, 76, 255))
    head = ell(22, 19, 13, 12.5)
    part(img, [(head, skin, skin_s)])
    low = [24,23,18,15,13,12,11,10,10,9,8,8,7,6,7,8,8,9,10,10,11,12,13,15,18,23,24]
    cap = {(x, y) for x, y in ell(22, 18, 14.5, 13.5) if 9 <= x <= 35 and y <= low[x-9]}
    part(img, [(cap, hair, None)], 1)
    put(img, {(x, y) for x, y in ell(15, 9, 4, 2) if (x, y) in cap}, (70, 116, 80))
    eye = [".####.", "######", "##oo##", "##oo##", "######", ".####."]
    pal = {"#": BLACK, "o": WHITE}
    stamp(img, eye, 13, 17, pal)
    stamp(img, eye, 25, 17, pal)
    for x0 in (14, 28):
        put(img, rect(x0, 23, x0+1, 27), (116, 196, 224))
        put(img, rect(x0, 27, x0+1, 27), (210, 240, 248))
    put(img, ell(22, 28, 2.6, 2.2), BLACK)
    return img

if __name__ == "__main__":
    blobs, floor, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
    os.makedirs(outdir, exist_ok=True)
    chars = [("Ivek", ivek(), "1796856819891-i0zlnx"), ("Vukodlak", vukodlak(), "1796857059038-y3lzi7"),
             ("Rusalka", rusalka(), "1796857076476-j93w2z")]
    for n, s, _ in chars:
        s.save(os.path.join(outdir, n.lower() + ".png"))
    font = ImageFont.truetype("arial.ttf", 24)
    sheet = Image.new("RGB", (1200, 1040), (22, 18, 16))
    d = ImageDraw.Draw(sheet)
    for k, (n, s, old) in enumerate(chars):
        big = s.resize((W*8, H*8), Image.NEAREST)
        sheet.paste(big, (k*400 + (400-W*8)//2, 40), big)
        d.text((k*400+200, 440), n, font=font, fill=(230, 220, 200), anchor="mm")
    d.text((16, 12), "Novo (Isaac stil)", font=font, fill=(230, 220, 200))
    tile = Image.open(floor).convert("RGB").point(lambda v: int(v*.7))
    room = Image.new("RGB", (1200, 280))
    for y in range(0, 280, tile.height):
        for x in range(0, 1200, tile.width):
            room.paste(tile, (x, y))
    shade = Image.new("L", room.size, 0)
    sd = ImageDraw.Draw(shade)
    spots = [(260, 90, 0), (600, 70, 1), (940, 110, 2), (430, 150, 1)]
    for x, y, i in spots:
        sd.ellipse((x+18, y+80, x+70, y+98), fill=150)
    room.paste((0, 0, 0), (0, 0), shade.filter(ImageFilter.GaussianBlur(3)))
    for x, y, i in spots:
        s = chars[i][1].resize((W*2, H*2), Image.NEAREST)
        room.paste(s, (x, y), s)
    sheet.paste(room, (0, 470))
    d.text((16, 478), "U sobi", font=font, fill=(230, 220, 200))
    d.text((16, 764), "Za usporedbu: prethodna verzija", font=font, fill=(230, 220, 200))
    for k, (n, s, old) in enumerate(chars):
        o = Image.open(os.path.join(blobs, "mcp-pixellab-blob-%s.png" % old)).convert("RGBA")
        o = o.resize((o.width*3, o.height*3), Image.NEAREST)
        sheet.paste(o, (k*400 + (400-o.width)//2, 820), o)
    sheet.save(os.path.join(outdir, "isaac-stil.png"))
