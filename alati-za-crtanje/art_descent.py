"""THE DESCENT art: town buildings, 2 recruits, 3 enemies, final boss,
upgrade/node icons, town + arena backgrounds. Same pixel style as art31/
art_christmas (thick outlines, isaac_style helpers).
  python art_descent.py build <game folder>
  python art_descent.py contact <out.png>"""
import math, os, random, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
import isaac_style
from isaac_style import W, H, OUT, BLACK, WHITE, ell, poly, rect, grow, put, part

SKIN, SKIN_S = (226,178,160),(190,130,118)
GOLD, GOLD_S = (240,190,56),(178,124,32)
WOOD, WOOD_S = (120,76,42),(84,50,28)
STONE, STONE_S = (150,146,140),(104,100,96)
RED, RED_S = (186,34,38),(132,22,28)
PURP, PURP_S = (96,62,140),(64,40,98)
TEAL, TEAL_S = (52,140,140),(34,96,100)
DARK = (34,28,44)

def blank(w=W,h=H): return Image.new("RGBA",(w,h))
def line(img,pts,col,w=1): ImageDraw.Draw(img).line(pts,fill=col+(255,),width=w)
def eyes(img,y=20,dx=7,col=BLACK):
    for cx in (22-dx,22+dx):
        put(img,rect(cx-3,y,cx+3,y+4),WHITE); put(img,rect(cx-1,y+1,cx+1,y+3),col)
def head(img,skin=SKIN,ss=SKIN_S):
    part(img,[(ell(22,19,14.5,13),skin,ss)])
def body(img,shirt,sh,pants=(52,52,66)):
    legs=rect(16,40,19,43)|rect(24,40,27,43)
    torso=poly([(17,30),(26,30),(29,39),(28,40),(15,40),(14,39)])
    part(img,[(legs,pants,None),(torso,shirt,sh)])
    part(img,[(ell(13.5,35,3,3.4)|ell(30.5,35,3,3.4),shirt,sh)],2)
    put(img,ell(13,38,2,1.8)|ell(31,38,2,1.8),SKIN)

# ---------- recruits ----------
def baba():
    img=blank(); body(img,(110,52,92),(76,34,64),(60,44,70)); head(img)
    scarf=ell(22,13,15,10)|poly([(8,14),(14,34),(20,30),(12,12)])|poly([(36,14),(30,34),(24,30),(32,12)])
    part(img,[(scarf,(168,44,64),(120,28,44))],2)
    put(img,ell(22,8,5,3),(210,90,110))
    eyes(img,21,6); line(img,[(14,18),(20,17)],BLACK,2); line(img,[(30,18),(24,17)],BLACK,2)
    put(img,rect(19,28,25,28),BLACK); put(img,rect(28,30,34,38),(120,80,40))
    line(img,[(34,30),(36,44)],WOOD,2)
    return img
def konobar():
    img=blank(); body(img,WHITE,(200,196,188),(30,30,38)); head(img)
    hair={(x,y) for x,y in ell(22,15,15,10) if y<=13}
    part(img,[(hair,(40,32,28),(24,18,16))],2)
    eyes(img,20,7); put(img,rect(17,27,27,29),(60,44,34))  # moustache
    put(img,poly([(18,31),(26,31),(24,36),(20,36)]),RED)  # bowtie-ish
    put(img,rect(18,36,26,43),WHITE)  # apron
    line(img,[(31,34),(40,30)],STONE,2); put(img,ell(38,28,5,2),STONE)
    put(img,rect(36,20,39,27),(240,190,56)); put(img,rect(36,20,39,22),WHITE)
    return img

# ---------- enemies ----------
def sjena():
    img=blank()
    cloak=poly([(22,3),(36,20),(38,44),(30,40),(22,45),(14,40),(6,44),(8,20)])
    part(img,[(cloak,(44,38,66),(26,22,44))])
    put(img,ell(16,20,3,4),(255,80,80)); put(img,ell(28,20,3,4),(255,80,80))
    put(img,ell(22,30,5,3),(16,12,26))
    for x in (10,16,28,34): line(img,[(x,38),(x-2,46)],(44,38,66),3)
    return img
def vinski():
    img=blank()
    ghost=ell(22,18,13,12)|poly([(10,22),(34,22),(34,42),(28,37),(22,43),(16,37),(10,42)])
    part(img,[(ghost,(150,44,72),(104,28,50))])
    eyes(img,18,6,(120,10,30)); put(img,ell(22,27,4,5),(70,10,26))
    put(img,ell(15,24,3,2),(220,120,140)); put(img,ell(29,24,3,2),(220,120,140))
    put(img,rect(33,30,37,40),(52,90,52)); put(img,rect(34,26,36,30),(52,90,52))
    return img
def kostur():
    img=blank(); body(img,(40,40,48),(26,26,34),(30,30,36))
    head(img,(238,234,222),(196,190,172))
    put(img,ell(15,20,4,5),BLACK); put(img,ell(29,20,4,5),BLACK)
    put(img,ell(15,20,1.5,2),(255,60,60)); put(img,ell(29,20,1.5,2),(255,60,60))
    put(img,poly([(22,24),(19,29),(25,29)]),BLACK)
    for x in range(16,29,3): line(img,[(x,31),(x,35)],BLACK,1)
    line(img,[(31,34),(40,28)],STONE,2); put(img,ell(38,26,5,2),STONE)
    put(img,rect(36,18,39,25),(150,30,50))
    return img

# ---------- final boss: GAZDA TAME (88x76, 4 frames) ----------
def boss_frame(f):
    isaac_style.W, isaac_style.H = 88, 76
    img=blank(88,76)
    squash=[(1,1),(1.02,.96),(1.08,.88),(.97,1.05)][f]
    cx,base=44,68
    def E(x,y,rx,ry): return ell(cx+(x-cx)*squash[0],base+(y-base)*squash[1],rx*squash[0],ry*squash[1])
    def P(pts): return poly([(cx+(x-cx)*squash[0],base+(y-base)*squash[1]) for x,y in pts])
    cloak=P([(44,8),(70,26),(76,68),(58,62),(44,68),(30,62),(12,68),(18,26)])
    part(img,[(cloak,(38,30,58),(22,17,38))])
    part(img,[(E(44,30,20,18),(226,206,188),(190,164,146))])
    horns=P([(26,18),(12,4),(20,26)])|P([(62,18),(76,4),(68,26)])
    part(img,[(horns,(210,196,170),(160,146,120))],2)
    put(img,E(36,30,4,5),(255,60,60)); put(img,E(52,30,4,5),(255,60,60))
    if f==3:
        put(img,E(44,44,9,7),(90,16,20))
        for x in range(37,52,4): put(img,rect(x,38,x+2,42),WHITE)
        arm=P([(66,44),(84,30),(86,40),(70,54)]); part(img,[(arm,(38,30,58),(22,17,38))],2)
        put(img,E(84,32,6,6),SKIN)
    elif f==2:
        line(img,[(30,24),(40,28)],BLACK,3); line(img,[(58,24),(48,28)],BLACK,3)
        put(img,rect(36,43,52,46),BLACK)
        for x in range(37,52,4): put(img,rect(x,40,x+2,43),WHITE)
    else:
        line(img,[(30,25),(40,27)],BLACK,3); line(img,[(58,25),(48,27)],BLACK,3)
        put(img,rect(37,44,51,46),BLACK)
    # gold chain + medallion, smoke wisps
    for x in range(32,57,4): put(img,ell(x,54+abs(x-44)//4,2,2),GOLD)
    put(img,ell(44,62,5,5),GOLD); put(img,ell(44,62,2,2),RED)
    for (x,y) in [(16,14),(12,8),(72,14),(76,8)]: put(img,ell(x,y,4,3),(150,150,170))
    isaac_style.W, isaac_style.H = W, H
    return img

# ---------- buildings 72x72 ----------
def building(kind,level=1):
    isaac_style.W, isaac_style.H = 72, 72
    img=blank(72,72); d=ImageDraw.Draw(img)
    roof={ 'tavern':RED,'training':(70,110,60),'smith':(90,90,100),'market':(200,140,40),
      'infirmary':(220,220,215),'board':WOOD,'treasury':GOLD,'hall':PURP,'collection':TEAL,
      'brewery':(150,100,40),'farm':(90,150,60),'watch':STONE }[kind]
    walls=(196,168,128) if kind!='smith' else (140,138,140)
    h=34+level*5
    part(img,[(rect(12,72-h,60,70),walls,(150,124,92))])
    part(img,[(poly([(6,72-h),(36,72-h-18),(66,72-h)]),roof,tuple(max(0,c-50) for c in roof))],2)
    if level>=3: part(img,[(rect(52,72-h-16,60,72-h),walls,(150,124,92))],1)
    put(img,rect(31,54,41,70),WOOD_S); put(img,rect(17,72-h+8,26,72-h+17),(255,220,130))
    put(img,rect(46,72-h+8,55,72-h+17),(255,220,130))
    # sign icon
    cx,cy=36,72-h-8
    if kind=='tavern': put(img,rect(cx-5,cy-6,cx+5,cy+6),(240,190,56)); put(img,rect(cx-5,cy-6,cx+5,cy-3),WHITE)
    elif kind=='infirmary': put(img,rect(cx-2,cy-7,cx+2,cy+7),RED); put(img,rect(cx-7,cy-2,cx+7,cy+2),RED)
    elif kind=='smith': line(img,[(cx-7,cy+6),(cx+4,cy-5)],STONE,4); put(img,rect(cx+1,cy-8,cx+8,cy-2),STONE)
    elif kind=='treasury': put(img,ell(cx,cy,8,8),GOLD); put(img,rect(cx-1,cy-5,cx+1,cy+5),GOLD_S)
    elif kind=='board': put(img,rect(cx-8,cy-6,cx+8,cy+6),(240,230,200)); line(img,[(cx-5,cy-2),(cx+5,cy-2)],BLACK,1); line(img,[(cx-5,cy+2),(cx+3,cy+2)],BLACK,1)
    elif kind=='training': line(img,[(cx-6,cy+7),(cx+6,cy-7)],STONE,3); line(img,[(cx+6,cy+7),(cx-6,cy-7)],STONE,3)
    elif kind=='market': put(img,ell(cx,cy+2,8,6),(200,80,50)); put(img,rect(cx-1,cy-8,cx+1,cy-3),(70,140,60))
    elif kind=='hall': put(img,poly([(cx-8,cy+6),(cx,cy-8),(cx+8,cy+6)]),GOLD)
    elif kind=='collection': put(img,rect(cx-6,cy-7,cx+6,cy+7),(120,60,40)); put(img,rect(cx-6,cy-7,cx-3,cy+7),GOLD)
    elif kind=='brewery': put(img,rect(cx-6,cy-4,cx+6,cy+7),WOOD); put(img,rect(cx-6,cy-4,cx+6,cy-1),WHITE)
    elif kind=='farm': put(img,ell(cx,cy+2,7,6),(230,200,90)); line(img,[(cx,cy-8),(cx,cy+6)],(90,150,60),2)
    elif kind=='watch': put(img,ell(cx,cy,7,5),WHITE); put(img,ell(cx,cy,3,3),BLACK)
    for i in range(level): put(img,ell(16+i*8,68,3,3),GOLD)
    isaac_style.W, isaac_style.H = W, H
    return img

# ---------- icons 48x48 ----------
def icon(kind):
    isaac_style.W, isaac_style.H = 48, 48
    img=blank(48,48)
    c={'smoke':(180,180,195),'fire':(240,120,40),'ice':(140,210,240),'crit':(255,220,60),
       'boom':(240,80,40),'speed':(120,220,140),'heart':RED,'gold':GOLD,'ricochet':(200,160,255),
       'multi':(255,160,200),'vamp':(200,40,70),'shield':(160,190,230),'rakija':(190,220,190),
       'cig':WHITE,'magnet':(220,60,60),'thorn':(90,160,80),'haste':(255,190,90),'luck':(90,200,110)}[kind]
    if kind=='heart':
        part(img,[(ell(17,18,9,9)|ell(31,18,9,9)|poly([(9,22),(39,22),(24,42)]),RED,RED_S)])
    elif kind=='cig':
        put(img,rect(6,26,34,31),WHITE); put(img,rect(35,26,41,31),(255,140,40))
        for (x,y) in [(42,20),(44,14),(42,8)]: put(img,ell(x,y,3,3),(190,195,210))
    elif kind=='rakija':
        part(img,[(rect(18,14,30,42),(120,170,120),(84,128,84))]); put(img,rect(21,6,27,14),(120,170,120)); put(img,rect(19,26,29,36),(240,235,210))
    elif kind=='shield':
        part(img,[(poly([(24,4),(42,10),(42,26),(24,44),(6,26),(6,10)]),(160,190,230),(110,140,190))])
        put(img,ell(24,22,6,6),GOLD)
    elif kind in ('smoke','fire','ice','boom'):
        for (x,y,r) in [(24,26,13),(15,32,9),(33,32,9),(24,15,9)]:
            part(img,[(ell(x,y,r,r),c,tuple(max(0,v-60) for v in c))],1)
        put(img,ell(24,24,5,5),WHITE)
    elif kind=='crit': put(img,poly([(24,3),(29,18),(45,18),(32,28),(37,44),(24,34),(11,44),(16,28),(3,18),(19,18)]),c)
    elif kind=='gold': put(img,ell(24,24,16,16),GOLD); put(img,ell(24,24,11,11),(255,225,130)); put(img,rect(22,15,26,33),GOLD_S)
    elif kind=='multi':
        for dx in (-12,0,12): put(img,ell(24+dx,24,7,7),c); put(img,ell(24+dx,24,3,3),WHITE)
    elif kind=='ricochet':
        line(img,[(6,40),(20,12),(32,34),(44,8)],c,4); put(img,ell(44,8,5,5),WHITE)
    elif kind=='speed':
        for i,y in enumerate((14,24,34)): line(img,[(6+i*4,y),(30+i*4,y)],c,5)
    elif kind=='haste': put(img,ell(24,26,15,15),WHITE); line(img,[(24,26),(24,14)],BLACK,3); line(img,[(24,26),(33,30)],BLACK,3); put(img,rect(20,4,28,9),c)
    elif kind=='magnet':
        part(img,[(ell(24,22,15,15)|rect(9,22,17,40)|rect(31,22,39,40),c,(160,30,30))])
        put(img,rect(9,32,17,40),WHITE); put(img,rect(31,32,39,40),WHITE); put(img,ell(24,22,7,7),(30,24,36))
    elif kind=='thorn':
        line(img,[(24,44),(24,10)],(60,120,60),4)
        for y in (16,26,36): put(img,poly([(24,y),(12,y-6),(22,y+4)]),c); put(img,poly([(24,y),(36,y-6),(26,y+4)]),c)
    elif kind=='luck':
        for (x,y) in [(17,17),(31,17),(17,31),(31,31)]: put(img,ell(x,y,9,9),c)
        line(img,[(24,28),(30,44)],(60,140,70),4)
    elif kind=='vamp':
        put(img,ell(24,20,14,12),(240,230,220)); put(img,poly([(14,26),(19,26),(16,40)]),WHITE); put(img,poly([(29,26),(34,26),(32,40)]),WHITE); put(img,rect(14,30,34,34),RED)
    isaac_style.W, isaac_style.H = W, H
    return img

# ---------- backgrounds ----------
def arena(stage):
    random.seed(100+stage)
    img=Image.new("RGBA",(720,540)); d=ImageDraw.Draw(img)
    base=[(52,40,34),(40,44,52),(46,30,52)][stage%3]
    wall=[(84,62,48),(62,70,84),(74,50,92)][stage%3]
    d.rectangle((0,0,720,540),fill=base+(255,))
    for x in range(0,720,60):
        for y in range(0,540,60):
            if (x//60+y//60)%2: d.rectangle((x,y,x+59,y+59),fill=tuple(min(255,c+8) for c in base)+(255,))
    for _ in range(160):
        x,y=random.randrange(720),random.randrange(540)
        d.ellipse((x,y,x+random.randrange(4,18),y+3),fill=tuple(max(0,c-12) for c in base)+(255,))
    d.rectangle((0,0,720,44),fill=wall+(255,)); d.rectangle((0,496,720,540),fill=wall+(255,))
    d.rectangle((0,0,36,540),fill=wall+(255,)); d.rectangle((684,0,720,540),fill=wall+(255,))
    for x in range(0,720,48):
        d.line((x,0,x,44),fill=(20,14,12,255),width=3); d.line((x,496,x,540),fill=(20,14,12,255),width=3)
    for (x,y) in [(90,80),(630,80),(90,460),(630,460)]:
        d.ellipse((x-10,y-14,x+10,y+14),fill=(255,170,60,255)); d.ellipse((x-5,y-8,x+5,y+8),fill=(255,230,160,255))
    d.ellipse((300,210,420,330),outline=(120,90,50,255),width=4)
    return img
def town_bg():
    random.seed(7)
    img=Image.new("RGBA",(720,540)); d=ImageDraw.Draw(img)
    for y in range(300):
        t=y/300; d.line((0,y,720,y),fill=(int(24+40*t),int(20+30*t),int(52+30*t),255))
    for _ in range(90):
        x,y=random.randrange(720),random.randrange(220); d.point((x,y),fill=(255,255,230,255))
    d.ellipse((600,36,656,92),fill=(240,238,220,255)); d.ellipse((584,28,640,84),fill=(38,34,66,255))
    d.rectangle((0,300,720,540),fill=(44,58,40,255))
    for _ in range(200):
        x,y=random.randrange(720),random.randrange(300,540)
        d.line((x,y,x+2,y-6),fill=(60,86,50,255),width=2)
    d.polygon([(320,540),(400,540),(372,330),(348,330)],fill=(150,124,92,255))
    for (x,y,s) in [(40,300,60),(650,290,70),(120,330,44),(590,340,48)]:
        d.polygon([(x,y-s),(x-s//2,y),(x+s//2,y)],fill=(30,64,44,255))
        d.rectangle((x-4,y,x+4,y+16),fill=(90,62,40,255))
    return img

BUILDINGS=['tavern','training','smith','market','infirmary','board','treasury','hall','collection','brewery','farm','watch']
ICONS=['smoke','fire','ice','crit','boom','speed','heart','gold','ricochet','multi','vamp','shield','rakija','cig','magnet','thorn','haste','luck']
def files():
    f={}
    f['baba']=baba(); f['konobar']=konobar()
    f['e_sjena']=sjena(); f['e_vinski']=vinski(); f['e_kostur']=kostur()
    for i in range(4): f['boss_%d'%i]=boss_frame(i)
    for b in BUILDINGS:
        for lv in (1,2,3): f['b_%s_%d'%(b,lv)]=building(b,lv)
    for k in ICONS: f['i_'+k]=icon(k)
    for s in range(3): f['arena%d'%s]=arena(s)
    f['town']=town_bg()
    return f
def build(game):
    out=os.path.join(game,"assets","descent"); os.makedirs(out,exist_ok=True)
    for n,im in files().items(): im.save(os.path.join(out,n+".png"))
    print("ok",len(files()))
def contact(path):
    f=files(); names=[n for n in f if not n.startswith('arena') and n!='town']
    cols=8; cell=104; rows=(len(names)+cols-1)//cols
    sheet=Image.new("RGB",(cols*cell,rows*(cell+16)+300),(36,26,30)); d=ImageDraw.Draw(sheet)
    for i,n in enumerate(names):
        im=f[n].copy(); im.thumbnail((cell-8,cell-8),Image.NEAREST)
        x,y=(i%cols)*cell,(i//cols)*(cell+16)
        sheet.paste(im,(x+4,y+4),im); d.text((x+6,y+cell+2),n,fill=(255,235,200))
    for j,n in enumerate(['town','arena0','arena1','arena2']):
        im=f[n].resize((176,132),Image.NEAREST)
        sheet.paste(im,(j*180,rows*(cell+16)+8))
        d.text((j*180+6,rows*(cell+16)+144),n,fill=(255,235,200))
    sheet.save(path); print("ok",path)

# ---------- Christmas detail pack (critter hats, gingerbread, costumes) ----------
def santa_hat():
    img=blank(48,36)
    isaac_style.W, isaac_style.H = 48, 36
    cap=ell(24,16,17,11)|poly([(8,20),(28,2),(42,14),(40,22)])
    part(img,[(cap,RED,RED_S)],2)
    band={(x,y) for x,y in ell(24,24,18,6) if y>=20}
    part(img,[(band,WHITE,(204,196,182))],1)
    part(img,[(ell(42,20,5,5),WHITE,(204,196,182))],1)
    isaac_style.W, isaac_style.H = W, H
    return img
def gingerbread():
    isaac_style.W, isaac_style.H = 96, 84
    img=blank(96,84)
    part(img,[(rect(18,36,78,80),(150,96,52),(112,68,34))])
    part(img,[(poly([(10,38),(48,8),(86,38)]),(120,70,38),(88,48,26))],2)
    for x in range(14,84,10): put(img,ell(x,36-abs(x-48)//3,4,3),WHITE)
    put(img,rect(42,58,54,80),(96,56,30)); put(img,ell(48,52,6,6),GOLD)
    for (x,y,c) in [(28,48,RED),(68,48,(80,200,120)),(28,64,(90,160,240)),(68,64,(240,160,200))]:
        put(img,ell(x,y,5,5),c); put(img,ell(x,y,2,2),WHITE)
    for x in range(22,76,9): put(img,ell(x,42,3,3),(255,120,160))
    isaac_style.W, isaac_style.H = W, H
    return img
def candy():
    isaac_style.W, isaac_style.H = 48, 48
    img=blank(48,48)
    for i in range(7):
        put(img,ell(14+i*3,40-i*4,5,5),RED if i%2 else WHITE)
    for i in range(5):
        put(img,ell(32+i*3,14+i*2,5,5),WHITE if i%2 else RED)
    isaac_style.W, isaac_style.H = W, H
    return img
_orig_files=files
def files():
    f=_orig_files(); f['santa_hat']=santa_hat(); f['gingerbread']=gingerbread(); f['candy']=candy(); return f

if __name__=="__main__":
    (build if sys.argv[1]=="build" else contact)(sys.argv[2])
