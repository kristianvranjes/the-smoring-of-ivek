"""Icons for the v32 items: 24x24 pixel art, saved 2x (48x48) into assets/items/."""
import os, sys, math
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from isaac_style import W, H, BLACK, WHITE, ell, poly, rect, put, part

def line(img, pts, col, w=1):
    ImageDraw.Draw(img).line(pts, fill=col + (255,), width=w)
def p(img, mask, col, shade=None, r2=2):
    part(img, [(mask, col, shade)], r2)

def nudli(i):
    p(i, poly([(4,10),(19,10),(16,21),(7,21)]), (214,52,44), (160,34,34))
    p(i, ell(11.5,10,8,3), (244,206,80), (206,164,50))
    for x in (6,9,12,15):
        line(i, [(x,10),(x+1,8),(x+2,11)], (255,232,140))
    line(i, [(14,10),(20,2)], (170,120,70), 2)
    put(i, rect(7,15,16,17), (244,228,190))

def cigare(i):
    for x in (8,11,14):
        p(i, rect(x,2,x+1,9), (240,236,228), None, 1)
        put(i, rect(x,2,x+1,3), (226,140,60))
    p(i, rect(5,8,18,21), (196,44,40), (146,28,32))
    put(i, rect(5,12,18,16), (236,232,224))
    put(i, ell(11.5,14,2,2), (214,170,50))

def trava(i):
    g, d = (96,176,70), (60,124,46)
    for tip, w in (((12,2),3),((3,6),2.6),((21,6),2.6),((2,13),2),((22,13),2)):
        mx, my = (tip[0]+12)/2, (tip[1]+16)/2
        dx, dy = tip[0]-12, tip[1]-16
        n = math.hypot(dx,dy)
        px, py = -dy/n*w, dx/n*w
        p(i, poly([(12,16),(mx+px,my+py),tip,(mx-px,my-py)]), g, d, 1)
    line(i, [(12,14),(12,22)], d, 2)

def gemist(i):
    p(i, poly([(6,3),(18,3),(16,21),(8,21)]), (190,214,220), (150,178,190))
    put(i, poly([(7,8),(17,8),(15,20),(9,20)]), (222,226,110))
    for x, y in ((10,11),(13,14),(11,17),(14,10),(12,6)):
        put(i, rect(x,y,x+1,y+1), (252,252,224))
    put(i, rect(8,5,8,18), WHITE)

def pivo(i):
    p(i, ell(17,13,4,5) - ell(16.5,13,2,3), (214,214,220), None)
    p(i, rect(5,7,16,21), (232,168,40), (184,122,24))
    p(i, ell(7,6,3,2.5)|ell(11,5,3.5,3)|ell(15,6,3,2.5)|rect(5,6,16,8), (250,248,240), (206,204,198), 1)
    for x in (8,12):
        put(i, rect(x,10,x,19), (252,208,90))

def travarica(i):
    p(i, rect(7,9,17,22)|rect(10,3,14,9), (70,130,84), (44,92,60))
    p(i, rect(10,1,14,3), (170,124,76), None, 1)
    put(i, rect(8,12,16,18), (240,230,200))
    line(i, [(12,18),(12,13)], (70,130,60))
    line(i, [(12,16),(9,14)], (70,130,60)); line(i, [(12,15),(15,13)], (70,130,60))

def hotdog(i):
    p(i, ell(12,14,10.5,6), (222,166,82), (176,120,52))
    p(i, ell(12,11,11,3), (178,62,40), (132,38,28))
    line(i, [(3,11),(6,9),(9,12),(12,9),(15,12),(18,9),(21,11)], (250,210,50), 2)

def kartica(i):
    p(i, rect(2,6,21,18), (52,92,180), (34,64,136))
    put(i, rect(2,8,21,10), (24,24,34))
    put(i, rect(4,12,8,15), (244,200,70))
    for x in (4,8,12,16):
        put(i, rect(x,17,x+2,17), WHITE)

def wolt(i):
    p(i, rect(8,2,15,6) - rect(10,4,13,6), (30,120,150), None)
    p(i, rect(4,6,19,21), (0,170,226), (0,120,168))
    put(i, rect(4,9,19,10), (0,120,168))
    # a chunky "G" (the delivery service is called Golt+ in the game)
    put(i, rect(9,12,15,13)|rect(8,13,9,18)|rect(9,18,15,19)|rect(14,16,15,18)|rect(12,15,15,16), WHITE)

def taxi(i):
    p(i, rect(3,9,20,18), (248,198,36), (198,150,20))
    p(i, rect(7,5,16,9), (248,198,36), None)
    for k, x in enumerate(range(3,21,3)):
        put(i, rect(x,16,x+2,18), BLACK if k % 2 == 0 else WHITE)
    line(i, [(6,11),(9,11)], BLACK); line(i, [(7,11),(7,14)], BLACK)
    line(i, [(11,14),(12,11),(13,14)], BLACK); line(i, [(15,11),(18,14)], BLACK); line(i, [(18,11),(15,14)], BLACK)

def parfem(i):
    p(i, ell(10,15,7,7), (186,110,196), (138,72,150))
    p(i, rect(8,5,12,9), (214,190,120), (164,140,80), 1)
    p(i, ell(17,5,2.5,2.5), (150,200,90), None, 1)
    for x, y in ((20,10),(18,12),(21,15),(21,2)):
        put(i, rect(x,y,x+1,y+1), (150,200,90))
    put(i, rect(6,12,7,15), (232,196,240))

def krastavci(i):
    p(i, rect(5,6,18,21), (200,224,224), (156,186,192))
    p(i, rect(5,2,18,5), (190,60,50), (140,40,36), 1)
    for x, y in ((8,13),(12,15),(15,12)):
        p(i, ell(x,y,2,6), (110,152,48), (78,112,34), 1)
        put(i, rect(x,y-2,x,y-1), (190,220,110))

def bijeliUmak(i):
    p(i, rect(7,9,17,21)|poly([(7,9),(10,5),(14,5),(17,9)]), (244,242,234), (200,196,188))
    p(i, rect(11,1,13,4), (214,52,44), None, 1)
    put(i, rect(8,12,16,17), (96,160,90))
    put(i, ell(12,14.5,3,1.6), WHITE)

def budilica(i):
    p(i, ell(5,6,3.5,3.5)|ell(18,6,3.5,3.5), (222,184,60), (170,134,38))
    line(i, [(7,21),(5,23)], BLACK, 2); line(i, [(16,21),(18,23)], BLACK, 2)
    p(i, ell(11.5,13,8.5,8.5), (208,56,48), (156,36,34))
    put(i, ell(11.5,13,6,6), (244,240,228))
    line(i, [(12,13),(12,8)], BLACK); line(i, [(12,13),(15,15)], BLACK)

def vegeta(i):
    p(i, rect(6,4,18,21), (40,86,168), (26,58,122))
    put(i, rect(6,4,18,7), (248,206,50))
    put(i, ell(12,14,5,4), (248,206,50))
    put(i, ell(10.5,13,1.6,1.6), (214,60,40)); put(i, ell(14,15,1.8,1.4), (90,160,60))
    line(i, [(7,2),(17,2)], (200,200,206), 2)

def papuca(i):
    p(i, ell(12,13,6,10.5), (214,96,140), (162,64,104))
    put(i, ell(12,15,4,7.5), (240,170,196))
    p(i, poly([(6,9),(12,5),(18,9),(18,13),(12,10),(6,13)]), (96,70,150), (66,46,110), 1)
    put(i, rect(11,7,12,8), (250,220,90))

def listic(i):
    p(i, rect(5,2,18,21), (244,240,226), (206,200,184))
    put(i, rect(5,2,18,5), (40,140,80))
    for y in (8,12,16):
        line(i, [(7,y),(12,y)], (110,106,100))
        put(i, rect(14,y-1,16,y+1), (210,214,206))
    line(i, [(14,8),(15,9),(17,6)], (40,150,70)); line(i, [(14,12),(15,13),(17,10)], (40,150,70))
    line(i, [(14,15),(17,18)], (206,50,44)); line(i, [(17,15),(14,18)], (206,50,44))

def deka(i):
    p(i, poly([(3,6),(19,4),(21,18),(5,21)]), (176,60,62), (128,40,46))
    for x in (7,12,17):
        line(i, [(x,5),(x+2,20)], (232,190,90))
    for y in (10,15):
        line(i, [(4,y+1),(20,y-1)], (90,120,170))
    for x in range(5,22,3):
        line(i, [(x,21),(x,23)], (232,190,90))

def laser(i):
    p(i, poly([(3,17),(14,6),(18,10),(7,21)]), (150,154,168), (104,108,122))
    put(i, ell(9,14,1.5,1.5), (210,40,40))
    line(i, [(17,7),(22,2)], (255,50,50), 2)
    for pt in ((21,6),(18,2),(22,9),(14,1)):
        put(i, {pt}, (255,140,120))

def kisobran(i):
    line(i, [(12,10),(12,20),(10,22),(8,20)], (150,110,70), 2)
    cap = {(x,y) for x,y in ell(12,12,10.5,9.5) if y <= 12}
    cap -= ell(5,13,2.5,2)|ell(12,13,2.5,2)|ell(19,13,2.5,2)
    p(i, cap, (60,110,180), (40,78,134))
    line(i, [(12,3),(8,11)], (40,78,134)); line(i, [(12,3),(16,11)], (40,78,134))
    put(i, rect(11,1,12,2), BLACK)

def magnet(i):
    u = (ell(12,12,9,9) - ell(12,12,4,4))
    u = {(x,y) for x,y in u if y <= 12} | rect(3,12,8,19) | rect(16,12,21,19)
    p(i, u, (204,48,48), (150,32,36))
    put(i, rect(3,16,8,19)|rect(16,16,21,19), (214,218,228))
    for pt in ((10,19),(13,21),(11,22),(13,17)):
        put(i, {pt}, (250,220,90))

def svijeca(i):
    p(i, rect(8,9,15,21), (236,226,196), (190,178,148))
    p(i, ell(11.5,5,3,4)|poly([(9,4),(11,0),(14,4)]), (250,170,40), None, 1)
    put(i, ell(11.5,6,1.4,2), (255,240,150))
    put(i, rect(10,13,13,14)|rect(11,12,12,17), (196,60,60))

def kravata(i):
    p(i, poly([(8,2),(15,2),(13,7),(10,7)]), (40,38,52), (24,22,34))
    p(i, poly([(10,8),(13,8),(17,17),(11.5,23),(6,17)]), (52,48,66), (30,28,42))
    line(i, [(9,14),(14,10)], (190,50,50), 2); line(i, [(9,19),(15,14)], (190,50,50), 2)

def detektor(i):
    line(i, [(18,2),(9,16)], (150,154,168), 2)
    p(i, rect(14,2,21,6), (232,170,40), (180,128,26), 1)
    p(i, ell(8,18,7,4.5) - ell(8,18,3.5,2), (60,64,80), (40,42,56))
    for pt in ((18,14),(20,17),(18,20)):
        put(i, rect(pt[0],pt[1],pt[0]+1,pt[1]+1), (190,150,255))

ICONS = [nudli, cigare, trava, gemist, pivo, travarica, hotdog, kartica, wolt, taxi, parfem, krastavci,
         bijeliUmak, budilica, vegeta, papuca, listic, deka, laser, kisobran, magnet, svijeca, kravata, detektor]

def render(fn):
    img = Image.new("RGBA", (W, H))
    fn(img)
    return img.crop((0, 0, 24, 24))

if __name__ == "__main__":
    mode, target = sys.argv[1], sys.argv[2]
    if mode == "contact":
        sheet = Image.new("RGB", (6*112, 4*128), (70,48,42))
        d = ImageDraw.Draw(sheet)
        for n, fn in enumerate(ICONS):
            big = render(fn).resize((96, 96), Image.NEAREST)
            x, y = (n % 6)*112, (n // 6)*128
            sheet.paste(big, (x+8, y+8), big)
            d.text((x+10, y+108), fn.__name__, fill=(240,230,214))
        sheet.save(target)
    else:
        out = os.path.join(target, "assets", "items")
        os.makedirs(out, exist_ok=True)
        for fn in ICONS:
            render(fn).resize((48, 48), Image.NEAREST).save(os.path.join(out, fn.__name__ + ".png"))
    print("ok", len(ICONS))
