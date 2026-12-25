"""MEGA art: 20 Ivek variants (+frames), 20 recruits, 40 enemies, 20 mini-bosses,
20 bosses, 20 weapons, 20 consumables, 10 relics, 8 buildings, 20 NPCs,
20 region backgrounds, 20 props, dragons, rarity frames. Drawing-tool style:
thick outlines, isaac_style helpers, individual transparent PNGs.
  python art_mega.py build <game folder>
  python art_mega.py contact <out.png>"""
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

def blank(w=W,h=H): return Image.new("RGBA",(w,h))
def line(img,pts,col,w=1): ImageDraw.Draw(img).line(pts,fill=col+(255,),width=w)
def shade(c,f=0.68): return tuple(max(0,int(v*f)) for v in c)
def eyes(img,y=20,dx=7,col=BLACK,angry=False):
    for cx in (22-dx,22+dx):
        put(img,rect(cx-3,y,cx+3,y+4),WHITE); put(img,rect(cx-1,y+1,cx+1,y+3),col)
    if angry:
        line(img,[(11,y-3),(18,y-1)],BLACK,2); line(img,[(33,y-3),(26,y-1)],BLACK,2)

# ---------- humanoid base with outfit/accessory ----------
# outfit: (shirt, pants, skin, hair, accessory)
VARIANTS = {
 'ivek':((170,116,40),(52,52,66),SKIN,(82,48,34),'cig'),
 'christmas':((186,34,38),(52,52,66),SKIN,(82,48,34),'santa'),
 'drunk':((90,130,70),(70,60,50),(232,160,140),(70,50,36),'bottle'),
 'biker':((36,36,44),(30,30,38),SKIN,(40,32,28),'bandana'),
 'businessman':((44,52,86),(36,40,60),SKIN,(50,40,34),'tie'),
 'farmer':((120,150,80),(90,110,150),SKIN,(110,80,44),'strawhat'),
 'kafana':((150,60,50),(52,44,40),SKIN,(60,42,30),'mug'),
 'zombie':((90,110,80),(60,64,58),(150,180,140),(50,70,50),'wound'),
 'vampire':((40,30,54),(30,26,40),(232,224,214),(26,20,30),'cape'),
 'cowboy':((170,120,70),(80,100,150),SKIN,(90,62,36),'cowboyhat'),
 'prisoner':((210,210,205),(210,210,205),SKIN,(60,48,38),'stripes'),
 'mafia':((28,28,34),(28,28,34),SKIN,(128,82,46),'shades'),
 'king':((128,40,90),(90,40,70),SKIN,(82,48,34),'crown'),
 'peasant':((150,128,96),(110,92,70),SKIN,(100,72,44),'cap'),
 'footballer':((200,40,50),(240,240,240),SKIN,(70,48,32),'ball'),
 'boxer':((220,90,60),(180,40,50),SKIN,(46,34,26),'gloves'),
 'mechanic':((60,90,140),(50,60,80),SKIN,(66,48,34),'wrench'),
 'scientist':((236,236,230),(70,74,90),SKIN,(150,150,150),'glasses'),
 'ghost':((214,226,238),(190,204,224),(226,238,248),(180,198,220),'ghost'),
 'golden':((240,190,56),(210,160,40),(250,220,140),(240,190,56),'crown'),
}
def humanoid(outfit, frame='idle'):
    shirt,pants,skin,hair,acc = outfit
    img=blank()
    bob = -1 if frame in ('walk','shoot') else 0
    legL,legR = (16,19),(24,27)
    if frame=='walk': legL,legR=(14,17),(26,29)
    if frame=='death':
        # lying: squashed body + X eyes drawn over normal then rotate-ish overlay
        pass
    legs=rect(legL[0],40+bob,legL[1],43+bob)|rect(legR[0],40-bob,legR[1],43-bob)
    torso=poly([(17,30+bob),(26,30+bob),(29,39+bob),(28,40+bob),(15,40+bob),(14,39+bob)])
    part(img,[(legs,pants,shade(pants)),(torso,shirt,shade(shirt))])
    armY=35+bob
    if frame=='pickup': armY=27
    if frame=='shoot':
        part(img,[(ell(13.5,armY,3,3.4),shirt,shade(shirt))],2)
        part(img,[(ell(32,31,3.4,3),shirt,shade(shirt))],2)
        put(img,ell(13,38+bob,2,1.8)|ell(35,31,2,1.8),skin)
    elif frame=='pickup':
        part(img,[(ell(12,26,3,3.4)|ell(32,26,3,3.4),shirt,shade(shirt))],2)
        put(img,ell(11,23,2,1.8)|ell(33,23,2,1.8),skin)
        put(img,rect(19,12,25,19),GOLD); put(img,rect(21,12,23,19),RED)
    else:
        part(img,[(ell(13.5,armY,3,3.4)|ell(30.5,armY,3,3.4),shirt,shade(shirt))],2)
        put(img,ell(13,38+bob,2,1.8)|ell(31,38+bob,2,1.8),skin)
    if acc=='stripes':
        for y in (32,35,38): put(img,rect(15,y+bob,28,y+1+bob),(90,90,100))
    if acc=='tie':
        put(img,poly([(20,30+bob),(24,30+bob),(23,38+bob),(21,38+bob)]),RED)
        put(img,rect(17,30+bob,27,31+bob),WHITE)
    if acc=='cape':
        part(img,[(poly([(13,30),(8,46),(16,44)])|poly([(31,30),(36,46),(28,44)]),(120,26,40),(84,16,28))],1)
    # head
    part(img,[(ell(22,19+bob,14.5,13),skin,shade(skin))])
    cap={(x,y) for x,y in ell(22,18+bob,15,13.5) if y<=13+bob}
    if acc not in ('santa','cowboyhat','strawhat','crown','bandana','cap'):
        part(img,[(cap|ell(15,8+bob,5,3.5)|ell(24,7+bob,6,3.5),hair,shade(hair))],2)
    # accessories on head
    if acc=='santa':
        part(img,[(ell(22,11+bob,15,8)|poly([(30,6+bob),(42,14+bob),(34,16+bob)]),RED,RED_S)],2)
        put(img,rect(8,15+bob,36,19+bob),WHITE); put(img,ell(42,16+bob,4,4),WHITE)
    elif acc=='cowboyhat':
        part(img,[(ell(22,13+bob,17,4)|ell(22,9+bob,9,6),(150,104,58),(108,72,38))],2)
    elif acc=='strawhat':
        part(img,[(ell(22,13+bob,17,4)|ell(22,9+bob,9,6),(226,196,110),(184,154,76))],2)
    elif acc=='crown':
        part(img,[(poly([(11,14+bob),(11,4+bob),(17,10+bob),(22,2+bob),(27,10+bob),(33,4+bob),(33,14+bob)]),GOLD,GOLD_S)],1)
        put(img,ell(22,11+bob,2.4,2.4),RED)
    elif acc=='bandana':
        put(img,rect(8,9+bob,36,15+bob),(40,40,48)); put(img,ell(22,12+bob,3,3),WHITE)
    elif acc=='cap':
        part(img,[(ell(22,12+bob,14,7),(110,90,64),(80,64,44))],2)
        put(img,rect(24,15+bob,38,17+bob),(110,90,64))
    # face
    if frame=='death':
        for cx in (15,29):
            line(img,[(cx-3,19+bob),(cx+3,25+bob)],BLACK,2); line(img,[(cx+3,19+bob),(cx-3,25+bob)],BLACK,2)
        put(img,ell(22,29+bob,3,2.4),BLACK)
    elif frame=='hurt':
        eyes(img,20+bob,7,(200,40,40),angry=True); put(img,ell(22,29+bob,3.4,3),BLACK)
        put(img,rect(10,24+bob,13,27+bob),(220,60,60))
    else:
        eyes(img,20+bob,7)
        if acc=='shades':
            put(img,rect(10,19+bob,20,25+bob),(16,16,20)); put(img,rect(24,19+bob,34,25+bob),(16,16,20))
            put(img,rect(20,21+bob,24,22+bob),(16,16,20))
        if acc=='glasses':
            for cx in (15,29):
                d=ImageDraw.Draw(img); d.ellipse((cx-6,17+bob,cx+6,28+bob),outline=BLACK+(255,),width=2)
        put(img,rect(19,29+bob,24,29+bob),BLACK)
    if acc=='cig' or acc=='santa':
        put(img,rect(24,28+bob,33,30+bob),WHITE); put(img,rect(33,28+bob,36,30+bob),(255,140,40))
        put(img,ell(38,24+bob,2.6,2.6),(190,195,210)); put(img,ell(40,19+bob,2,2),(190,195,210))
    if acc=='bottle':
        put(img,rect(32,30,36,42),(52,110,60)); put(img,rect(33,25,35,30),(52,110,60))
        put(img,ell(15,25+bob,3,2),(240,150,150)); put(img,ell(29,25+bob,3,2),(240,150,150))
    if acc=='mug':
        put(img,rect(31,31,39,41),GOLD); put(img,rect(31,31,39,34),WHITE)
    if acc=='wound':
        put(img,rect(27,10+bob,31,15+bob),(170,40,40)); put(img,rect(12,34+bob,16,37+bob),(170,40,40))
        put(img,ell(15,22+bob,2,2),(240,240,220))
    if acc=='ball':
        put(img,ell(36,40,6,6),WHITE); put(img,ell(36,40,2.4,2.4),BLACK)
    if acc=='gloves':
        put(img,ell(11,37,5,5),RED); put(img,ell(33,37,5,5),RED)
    if acc=='wrench':
        line(img,[(33,38),(40,28)],STONE,3); put(img,ell(40,26,4,4),STONE); put(img,ell(40,26,2,2),(30,26,36))
    if acc=='ghost':
        put(img,ell(22,36,10,7),(226,238,248))
    return img

RECRUITS = {  # id: (shirt,pants,skin,hair,acc)
 'tavernOwner':((150,60,50),(52,44,40),SKIN,(60,42,30),'mug'),
 'oldSoldier':((80,96,64),(60,70,54),SKIN,(170,170,170),'cap'),
 'drunkHunter':((96,110,70),(80,66,48),(232,160,140),(90,62,36),'bottle'),
 'villageDoctor':((236,236,230),(70,74,90),SKIN,(120,100,80),'glasses'),
 'exiledKnight':((150,154,166),(110,114,128),SKIN,(70,60,50),'wrench'),
 'travelingMerchant':((150,90,160),(90,60,110),SKIN,(60,44,34),'ball'),
 'madScientist':((236,236,230),(60,60,80),(210,230,200),(220,220,220),'glasses'),
 'kafanaBouncer':((36,36,44),(30,30,38),SKIN,(30,24,20),'shades'),
 'retiredBoxer':((200,80,60),(150,60,50),SKIN,(140,130,120),'gloves'),
 'firefighter':((220,140,40),(180,60,40),SKIN,(70,50,34),'cap'),
 'snowmanHunter':((90,140,180),(70,90,130),SKIN,(100,72,44),'strawhat'),
 'graveyardKeeper':((60,60,70),(44,44,54),(206,200,188),(90,90,90),'wound'),
 'streetThief':((70,70,84),(50,50,64),SKIN,(46,36,28),'bandana'),
 'villagePriest':((40,36,48),(36,32,44),SKIN,(170,160,150),'tie'),
 'wanderingMusician':((180,110,60),(110,80,60),SKIN,(110,76,44),'cowboyhat'),
 'royalGuard':((170,40,50),(120,40,50),SKIN,(60,46,34),'crown'),
 'explosivesExpert':((200,120,50),(100,80,54),SKIN,(80,56,36),'wound'),
 'gambler':((90,50,120),(60,40,90),SKIN,(54,40,30),'tie'),
 'smithApprentice':((120,90,70),(80,64,50),SKIN,(96,64,40),'wrench'),
 'mysteriousStranger':((44,38,66),(34,30,52),(206,200,214),(26,22,38),'shades'),
}
NPCS = ['tavernKeeper','blacksmith','townDoctor','merchant','farmer','recruiter','townGuard',
 'stableKeeper','alchemist','builder','banker','townElder','mysteriousTraveler','streetMusician',
 'drunkCustomer','wanderingChild','retiredAdventurer','townMessenger','dragonKeeper','travelingCollector']
NPC_PAL=[(150,60,50),(120,90,70),(236,236,230),(150,90,160),(120,150,80),(90,50,120),(170,40,50),
 (150,110,70),(90,160,140),(200,140,60),(60,90,140),(140,130,120),(44,38,66),(180,110,60),
 (90,130,70),(240,190,90),(110,100,90),(80,140,180),(60,150,110),(190,90,140)]

# ---------- enemies: shape archetypes ----------
# id: (body colour, accent, shape) shape: human/blob/beast/ghost/object/tree
ENEMIES = {
 'angryVillager':((150,110,80),RED,'human'),'drunkBrawler':((90,130,70),(240,190,56),'human'),
 'kafanaThug':((50,50,60),RED,'human'),'rabidDog':((150,120,90),RED,'beast'),
 'giantRat':((140,130,140),(240,160,180),'beast'),'zombie':((110,150,100),(170,40,40),'human'),
 'skeleton':((238,234,222),BLACK,'human'),'angryChicken':((245,240,230),RED,'beast'),
 'corruptedFarmer':((110,90,60),(120,200,90),'human'),'possessedCustomer':((120,80,140),(255,80,80),'human'),
 'bandit':((90,70,54),BLACK,'human'),'thief':((70,70,84),GOLD,'human'),
 'madClown':((240,230,220),RED,'human'),'evilWaiter':((240,240,240),BLACK,'human'),
 'cursedGambler':((90,50,120),GOLD,'human'),'walkingBarrel':((140,96,54),GOLD,'object'),
 'flyingBottle':((52,110,60),WHITE,'object'),'animatedChair':((150,104,58),RED,'object'),
 'angrySnowman':((240,246,250),(240,140,40),'blob'),'lostTourist':((240,180,60),(90,160,220),'human'),
 'armoredBandit':((150,154,166),RED,'human'),'explosiveZombie':((110,150,100),(240,120,40),'human'),
 'eliteSkeleton':((238,234,222),GOLD,'human'),'vampireHunter':((90,60,50),(220,220,230),'human'),
 'fireDemon':((200,70,40),(255,190,60),'blob'),'iceDemon':((140,200,235),(240,250,255),'blob'),
 'giantSpider':((60,50,70),(200,60,80),'beast'),'poisonRatKing':((120,160,90),(170,240,90),'beast'),
 'berserkerVillager':((180,90,60),RED,'human'),'shieldedBrawler':((110,110,130),GOLD,'human'),
 'sniperBandit':((70,90,70),BLACK,'human'),'invisibleStalker':((180,190,215),(120,140,200),'ghost'),
 'teleportingGhost':((200,215,240),(150,120,255),'ghost'),'cursedKnight':((80,84,100),(200,60,80),'human'),
 'possessedTree':((90,70,48),(90,200,90),'tree'),'livingChristmasTree':((50,130,70),RED,'tree'),
 'explosivePresent':((200,50,60),GOLD,'object'),'corruptedReindeer':((150,105,72),(255,60,60),'beast'),
 'killerNutcracker':((190,40,50),GOLD,'human'),'miniSanta':((200,40,48),WHITE,'human'),
 'christmasElf':((60,160,90),RED,'human'),
}
def enemy_sprite(col,acc,shape,frame=0):
    img=blank(); bob=-1 if frame else 0
    if shape=='human':
        img=humanoid((col,(52,52,66),SKIN,(60,44,32),'none'),'walk' if frame else 'idle')
        put(img,ell(22,36+bob,5,4),acc)
        eyes(img,20+bob,7,(220,50,50),angry=True)
    elif shape=='beast':
        body=ell(22,32+bob,15,11)
        part(img,[(body,col,shade(col))])
        for x in (12,18,27,33): put(img,rect(x,40+bob,x+3,45+bob),shade(col))
        part(img,[(ell(22,18+bob,12,10),col,shade(col))])
        put(img,poly([(12,12+bob),(10,2+bob),(19,8+bob)])|poly([(32,12+bob),(34,2+bob),(25,8+bob)]),shade(col))
        put(img,ell(17,17+bob,2.6,3),(255,60,60)); put(img,ell(27,17+bob,2.6,3),(255,60,60))
        put(img,ell(22,24+bob,5,3.4),shade(col,0.8)); put(img,ell(22,22+bob,2.4,1.8),acc)
        for x in (18,21,24): put(img,rect(x,26+bob,x+1,29+bob),WHITE)
    elif shape=='blob':
        part(img,[(ell(22,30+bob,16,15)|ell(22,14+bob,11,10),col,shade(col))])
        put(img,ell(17,13+bob,2.6,3),(255,60,60)); put(img,ell(27,13+bob,2.6,3),(255,60,60))
        put(img,ell(22,21+bob,4,3),acc)
        put(img,rect(14,34+bob,30,37+bob),acc)
    elif shape=='ghost':
        g=ell(22,18+bob,14,13)|poly([(9,22+bob),(35,22+bob),(35,44),(29,38),(22,45),(15,38),(9,44)])
        part(img,[(g,col,shade(col))])
        put(img,ell(16,18+bob,3,4.4),acc); put(img,ell(28,18+bob,3,4.4),acc)
        put(img,ell(22,28+bob,4,5),shade(col,0.55))
    elif shape=='tree':
        part(img,[(poly([(22,2+bob),(36,24+bob),(30,24+bob),(40,40+bob),(4,40+bob),(14,24+bob),(8,24+bob)]),col,shade(col))])
        put(img,rect(19,40,25,46),WOOD)
        put(img,ell(17,20+bob,2.6,3),(255,60,60)); put(img,ell(27,20+bob,2.6,3),(255,60,60))
        put(img,ell(22,28+bob,4,3),BLACK)
        for (x,y) in [(14,32),(30,34),(22,12),(18,38)]: put(img,ell(x,y+bob,2.4,2.4),acc)
    else: # object
        part(img,[(rect(10,14+bob,34,44),col,shade(col))])
        put(img,rect(10,20+bob,34,24+bob),acc); put(img,rect(10,34+bob,34,38+bob),acc)
        put(img,ell(17,29+bob,2.8,3.4),(255,60,60)); put(img,ell(27,29+bob,2.8,3.4),(255,60,60))
        put(img,rect(18,40+bob,26,42+bob),BLACK)
    return img

MINIBOSSES=['drunkChampion','ratKing','kafanaBouncerBoss','headlessKnight','giantSnowman',
 'possessedBartender','explosiveMerchant','madButcher','vampireLandlord','corruptedHunter',
 'dancingSkeleton','giantReindeer','cursedGamblerBoss','beerGolem','frozenWaiter',
 'abandonedSoldier','threeBrothers','evilTwins','hauntedPiano','livingFireplace']
BOSSES=['dedaMraz','ratKingSupreme','kafanaDevil','forgottenKing','drunkenGiant','frozenButcher',
 'vampireLord','forestMonster','mechanicalBeast','corruptedIveek','headlessGeneral',
 'undergroundTyrant','ghostOfVillage','goldenGambler','plagueFather','blacksmithDemon',
 'cursedLandlord','ancientSnowman','dragonOfKafana','finalUnknown']
BOSS_PAL=[(200,40,48),(140,130,140),(150,40,60),(120,100,160),(110,150,80),(160,210,240),
 (70,40,90),(70,130,80),(140,146,160),(90,70,110),(100,104,120),(80,60,50),(200,215,240),
 (240,190,56),(110,170,90),(200,110,50),(90,60,110),(230,242,250),(190,70,50),(30,26,44)]
def boss_sprite(idx,frame=0,mini=False):
    isaac_style.W, isaac_style.H = 88, 76
    img=blank(88,76); col=BOSS_PAL[idx%len(BOSS_PAL)]; acc=BOSS_PAL[(idx+7)%len(BOSS_PAL)]
    squash=[(1,1),(1.02,.96),(1.08,.88),(.97,1.05)][frame%4]
    cx,base=44,68
    def E(x,y,rx,ry): return ell(cx+(x-cx)*squash[0],base+(y-base)*squash[1],rx*squash[0],ry*squash[1])
    def P(pts): return poly([(cx+(x-cx)*squash[0],base+(y-base)*squash[1]) for x,y in pts])
    body=P([(44,10),(68,28),(74,68),(56,62),(44,68),(32,62),(14,68),(20,28)])
    part(img,[(body,col,shade(col))])
    part(img,[(E(44,30,20,18),SKIN if idx%3 else col,shade(SKIN if idx%3 else col))])
    horns=P([(27,18),(13,3),(21,26)])|P([(61,18),(75,3),(67,26)])
    part(img,[(horns,acc,shade(acc))],2)
    put(img,E(36,30,4,5),(255,60,60)); put(img,E(52,30,4,5),(255,60,60))
    line(img,[(29,23),(40,27)],BLACK,3); line(img,[(59,23),(48,27)],BLACK,3)
    if frame==3:
        put(img,E(44,44,10,8),(90,16,20))
        for x in range(36,53,4): put(img,rect(x,37,x+2,42),WHITE)
        arm=P([(66,44),(84,28),(86,40),(70,54)]); part(img,[(arm,col,shade(col))],2)
        put(img,E(84,30,6,6),SKIN)
    else:
        put(img,rect(36,43,52,47),BLACK)
        for x in range(37,52,4): put(img,rect(x,40,x+2,44),WHITE)
    for x in range(32,57,4): put(img,ell(x,55+abs(x-44)//4,2.2,2.2),GOLD)
    put(img,ell(44,63,5,5),GOLD); put(img,ell(44,63,2,2),RED)
    if mini: put(img,ell(44,12,6,5),acc)
    isaac_style.W, isaac_style.H = W, H
    return img

WEAPONS=['woodenBat','ironPipe','kitchenKnife','brokenBottle','heavyBeerMug','huntingRifle',
 'oldPistol','doubleShotgun','revolver','machineGun','crossbow','slingshot','fireworkLauncher',
 'barrelLauncher','flamethrower','iceGun','poisonLauncher','electricBaton','chainsaw','goldenRevolver']
CONSUMABLES=['beerBottle','rakijaBottle','energyDrink','cigarettePack','medicalKit','bandage',
 'painkillers','homemadeSoup','sarma','sausageSandwich','explosiveFirework','smokeBombItem',
 'molotov','luckyDice','emergencyShield','staminaPotion','strengthPotion','speedPotion',
 'antidote','mysteriousElixir']
RELICS=['luckyCoin','brokenWatch','goldenTooth','oldPhotograph','cursedRing','silverLighter',
 'rustyCompass','kingsCrown','strangeAmulet','bloodyHandkerchief']
ITEM_PAL=[WOOD,STONE,(220,224,232),(52,110,60),GOLD,(120,80,50),(90,90,100),(80,60,44),
 (180,180,190),(70,70,80),(150,104,58),(200,80,60),(240,120,40),(140,96,54),(240,100,40),
 (140,210,240),(110,200,90),(255,220,80),(200,60,60),GOLD]
def icon48(idx,kind):
    isaac_style.W, isaac_style.H = 48, 48
    img=blank(48,48); col=ITEM_PAL[idx%len(ITEM_PAL)]; acc=ITEM_PAL[(idx+5)%len(ITEM_PAL)]
    if kind=='weapon':
        if idx%4==0: # melee stick/blade
            line(img,[(12,40),(34,14)],col,7); put(img,ell(36,12,6,6),acc); put(img,rect(8,36,16,44),WOOD)
        elif idx%4==1: # gun
            part(img,[(rect(6,18,38,27),col,shade(col))]); put(img,rect(12,27,19,40),shade(col))
            put(img,rect(38,20,45,25),BLACK); put(img,ell(45,22,3,3),(255,190,60))
        elif idx%4==2: # launcher / bow
            part(img,[(poly([(10,38),(30,10),(40,18),(20,44)]),col,shade(col))])
            put(img,ell(36,14,6,6),acc); put(img,ell(36,14,2.6,2.6),WHITE)
        else: # mug/baton
            part(img,[(rect(14,12,34,40),col,shade(col))]); put(img,rect(14,12,34,19),WHITE)
            line(img,[(34,20),(42,24),(34,32)],col,4)
    elif kind=='consumable':
        if idx%3==0: # bottle
            part(img,[(rect(17,16,31,42),col,shade(col))]); put(img,rect(21,6,27,16),col)
            put(img,rect(18,27,30,37),WHITE); put(img,ell(24,32,3,3),acc)
        elif idx%3==1: # food/box
            part(img,[(ell(24,28,15,11),col,shade(col))]); put(img,ell(24,20,8,5),acc)
            put(img,ell(18,26,3,3),WHITE)
        else: # vial/pill
            part(img,[(rect(18,10,30,42),(220,235,240),(170,195,210))])
            put(img,rect(19,26,29,41),col); put(img,rect(20,5,28,10),acc)
            put(img,ell(24,33,3,3),WHITE)
    else: # relic
        part(img,[(ell(24,24,15,15),col,shade(col))])
        put(img,ell(24,24,9,9),acc); put(img,ell(24,24,4,4),WHITE)
        put(img,rect(22,4,26,12),GOLD)
    isaac_style.W, isaac_style.H = W, H
    return img

NEW_BUILDINGS=['guild','stable','alchemist','weaponsWorkshop','trophyHall','cemetery','storage','expeditionHQ','dragonSanctuary','recruitmentHall']
def building(kind,level):
    isaac_style.W, isaac_style.H = 72, 72
    img=blank(72,72)
    roof=ITEM_PAL[sum(ord(c) for c in kind)%len(ITEM_PAL)]
    walls=(196,168,128); h=34+level*5
    part(img,[(rect(12,72-h,60,70),walls,shade(walls))])
    part(img,[(poly([(6,72-h),(36,72-h-18),(66,72-h)]),roof,shade(roof))],2)
    if level>=3: part(img,[(rect(52,72-h-16,60,72-h),walls,shade(walls))],1)
    put(img,rect(31,54,41,70),WOOD_S); put(img,rect(17,72-h+8,26,72-h+17),(255,220,130))
    put(img,rect(46,72-h+8,55,72-h+17),(255,220,130))
    cx,cy=36,72-h-8
    put(img,ell(cx,cy,7,7),GOLD); put(img,ell(cx,cy,3,3),RED)
    for i in range(level): put(img,ell(16+i*8,68,3,3),GOLD)
    isaac_style.W, isaac_style.H = W, H
    return img

REGIONS=['abandonedVillage','darkForest','frozenMountains','undergroundTunnels','hauntedCemetery',
 'forgottenCastle','swampOfMadness','burningWasteland','abandonedFactory','undergroundKafana',
 'snowyVillage','cursedFarm','vampireDistrict','royalPalace','forgottenMines','ruinedBattlefield',
 'oldRoad','dragonValley','blackFortress','finalRealm']
REGION_PAL=[((64,52,40),(96,78,56)),((34,54,40),(48,80,56)),((90,120,150),(170,205,235)),
 ((52,46,40),(84,74,62)),((44,50,58),(70,84,80)),((70,64,84),(104,96,128)),
 ((52,74,52),(80,110,70)),((110,54,36),(160,80,44)),((72,72,78),(110,110,118)),
 ((66,46,36),(104,72,48)),((120,140,170),(220,236,248)),((84,96,54),(130,140,74)),
 ((58,36,66),(92,54,104)),((110,90,60),(170,140,84)),((60,54,48),(96,86,74)),
 ((84,70,58),(128,106,84)),((96,82,60),(146,126,92)),((70,110,80),(110,170,110)),
 ((36,32,48),(62,54,84)),((30,24,44),(70,44,100))]
def region_bg(idx):
    random.seed(500+idx)
    img=Image.new("RGBA",(720,540)); d=ImageDraw.Draw(img)
    base,wall=REGION_PAL[idx%len(REGION_PAL)]
    d.rectangle((0,0,720,540),fill=base+(255,))
    for x in range(0,720,60):
        for y in range(0,540,60):
            if (x//60+y//60)%2: d.rectangle((x,y,x+59,y+59),fill=tuple(min(255,c+9) for c in base)+(255,))
    for _ in range(220):
        x,y=random.randrange(720),random.randrange(540)
        d.ellipse((x,y,x+random.randrange(4,20),y+3),fill=tuple(max(0,c-14) for c in base)+(255,))
    # richer detail: rug, cracks, glow spots, props silhouettes
    d.ellipse((250,190,470,350),outline=tuple(min(255,c+40) for c in wall)+(255,),width=5)
    d.ellipse((290,220,430,320),outline=tuple(min(255,c+24) for c in wall)+(255,),width=3)
    for _ in range(26):
        x,y=random.randrange(60,660),random.randrange(60,480)
        d.line((x,y,x+random.randrange(-30,30),y+random.randrange(-12,12)),fill=(18,12,10,255),width=2)
    d.rectangle((0,0,720,44),fill=wall+(255,)); d.rectangle((0,496,720,540),fill=wall+(255,))
    d.rectangle((0,0,36,540),fill=wall+(255,)); d.rectangle((684,0,720,540),fill=wall+(255,))
    for x in range(0,720,48):
        d.line((x,0,x,44),fill=(20,14,12,255),width=3); d.line((x,496,x,540),fill=(20,14,12,255),width=3)
    for y in range(0,540,48):
        d.line((0,y,36,y),fill=(20,14,12,255),width=3); d.line((684,y,720,y),fill=(20,14,12,255),width=3)
    for (x,y) in [(90,80),(630,80),(90,460),(630,460),(360,70)]:
        d.ellipse((x-16,y-20,x+16,y+20),fill=(255,170,60,90))
        d.ellipse((x-9,y-13,x+9,y+13),fill=(255,180,70,255)); d.ellipse((x-4,y-7,x+4,y+7),fill=(255,235,170,255))
    return img

PROPS=['woodenTable','brokenTable','chair','brokenChair','beerBarrel','woodenCrate','treasureChest',
 'bookshelf','fireplace','candles','hangingLamp','streetSign','fence','stoneStatue','gravestone',
 'cursedAltar','explosiveBarrel','iceBlock','spikes','destructibleContainer']
def prop(idx):
    isaac_style.W, isaac_style.H = 56, 56
    img=blank(56,56); col=ITEM_PAL[idx%len(ITEM_PAL)]
    if idx%5==0:
        part(img,[(rect(6,20,50,32),col,shade(col))])
        put(img,rect(10,32,15,50),shade(col)); put(img,rect(41,32,46,50),shade(col))
        put(img,ell(20,16,5,5),GOLD); put(img,ell(36,16,5,5),RED)
    elif idx%5==1:
        part(img,[(rect(14,8,42,48),col,shade(col))])
        put(img,rect(14,18,42,23),shade(col)); put(img,rect(14,36,42,41),shade(col))
        put(img,ell(28,28,4,4),GOLD)
    elif idx%5==2:
        part(img,[(poly([(28,4),(48,48),(8,48)]),col,shade(col))])
        put(img,ell(28,30,6,6),WHITE); put(img,ell(28,30,2.6,2.6),BLACK)
    elif idx%5==3:
        part(img,[(ell(28,30,18,16),col,shade(col))])
        put(img,ell(21,24,4,4),WHITE); put(img,ell(35,36,5,4),shade(col))
    else:
        for x in (12,24,36):
            part(img,[(poly([(x,48),(x+5,14),(x+10,48)]),col,shade(col))],1)
    isaac_style.W, isaac_style.H = W, H
    return img

DRAGONS={'babyDragon':(120,200,130),'fireDragon':(220,90,50),'iceDragon':(150,210,245),
 'poisonDragon':(130,210,90),'lightningDragon':(250,220,80),'shadowDragon':(70,56,100),
 'goldenDragon':(240,190,56),'ancientDragon':(150,130,110)}
def dragon(col,frame=0,big=False):
    w,h=(88,76) if big else (56,52)
    isaac_style.W, isaac_style.H = w, h
    img=blank(w,h); cx,cy=w//2,h//2+4; s=1.5 if big else 1
    wing=poly([(cx-6*s,cy-6*s),(cx-26*s,cy-22*s-(4 if frame else 0)),(cx-18*s,cy+2*s)])|poly([(cx+6*s,cy-6*s),(cx+26*s,cy-22*s-(4 if frame else 0)),(cx+18*s,cy+2*s)])
    part(img,[(wing,shade(col,0.8),shade(col,0.55))],2)
    part(img,[(ell(cx,cy,13*s,11*s),col,shade(col))])
    part(img,[(ell(cx,cy-14*s,10*s,9*s),col,shade(col))])
    put(img,poly([(cx-9*s,cy-20*s),(cx-14*s,cy-30*s),(cx-3*s,cy-23*s)])|poly([(cx+9*s,cy-20*s),(cx+14*s,cy-30*s),(cx+3*s,cy-23*s)]),WHITE)
    put(img,ell(cx-4*s,cy-15*s,2.4*s,3*s),BLACK); put(img,ell(cx+4*s,cy-15*s,2.4*s,3*s),BLACK)
    put(img,ell(cx,cy-8*s,4*s,2.6*s),shade(col,0.75))
    put(img,ell(cx,cy+3*s,7*s,7*s),(245,238,220))
    line(img,[(cx+10*s,cy+6*s),(cx+24*s,cy+14*s)],col,int(5*s))
    put(img,poly([(cx+24*s,cy+14*s),(cx+30*s,cy+8*s),(cx+28*s,cy+18*s)]),shade(col))
    isaac_style.W, isaac_style.H = W, H
    return img
def egg(idx=0):
    isaac_style.W, isaac_style.H = 48, 56
    img=blank(48,56); col=list(DRAGONS.values())[idx%len(DRAGONS)]
    part(img,[(ell(24,30,16,22),(245,238,220),(210,198,178))])
    for (x,y) in [(16,22),(30,30),(20,40),(32,18)]: put(img,ell(x,y,4,5),col)
    isaac_style.W, isaac_style.H = W, H
    return img

RARITIES={'common':(170,170,180),'uncommon':(90,200,110),'rare':(80,150,240),'epic':(180,90,240),
 'legendary':(240,190,56),'cursed':(200,50,70),'unique':(255,240,200)}
def rarity_frame(col):
    isaac_style.W, isaac_style.H = 64, 64
    img=blank(64,64); d=ImageDraw.Draw(img)
    d.rounded_rectangle((2,2,61,61),radius=10,outline=col+(255,),width=5)
    d.rounded_rectangle((8,8,55,55),radius=8,outline=shade(col)+(255,),width=2)
    for (x,y) in [(6,6),(58,6),(6,58),(58,58)]: put(img,ell(x,y,4,4),col)
    isaac_style.W, isaac_style.H = W, H
    return img

def files():
    f={}
    for vid,outfit in VARIANTS.items():
        for fr in ('idle','walk','shoot','hurt','death','pickup'):
            f['var_%s_%s'%(vid,fr)]=humanoid(outfit,fr)
        f['var_%s_portrait'%vid]=humanoid(outfit,'idle').resize((88,96),Image.NEAREST)
    for rid,outfit in RECRUITS.items():
        f['rec_%s'%rid]=humanoid(outfit,'idle')
        f['rec_%s_walk'%rid]=humanoid(outfit,'walk')
    for i,nid in enumerate(NPCS):
        f['npc_%s'%nid]=humanoid((NPC_PAL[i],(60,56,70),SKIN,(80,60,42),'none'),'idle')
    for eid,(col,acc,shape) in ENEMIES.items():
        f['e_%s_0'%eid]=enemy_sprite(col,acc,shape,0)
        f['e_%s_1'%eid]=enemy_sprite(col,acc,shape,1)
    for i,mid in enumerate(MINIBOSSES):
        for fr in range(4): f['mini_%s_%d'%(mid,fr)]=boss_sprite(i,fr,mini=True)
    for i,bid in enumerate(BOSSES):
        for fr in range(4): f['boss_%s_%d'%(bid,fr)]=boss_sprite(i,fr)
    for i,wid in enumerate(WEAPONS): f['w_%s'%wid]=icon48(i,'weapon')
    for i,cid in enumerate(CONSUMABLES): f['c_%s'%cid]=icon48(i,'consumable')
    for i,rid in enumerate(RELICS): f['r_%s'%rid]=icon48(i,'relic')
    for b in NEW_BUILDINGS:
        for lv in (1,2,3): f['b_%s_%d'%(b,lv)]=building(b,lv)
    for i,rid in enumerate(REGIONS): f['region_%s'%rid]=region_bg(i)
    for i,pid in enumerate(PROPS): f['prop_%s'%pid]=prop(i)
    for did,col in DRAGONS.items():
        f['drag_%s_0'%did]=dragon(col,0); f['drag_%s_1'%did]=dragon(col,1)
    f['drag_ancientDragon_big']=dragon(DRAGONS['ancientDragon'],0,big=True)
    for i in range(4): f['egg_%d'%i]=egg(i)
    for rid,col in RARITIES.items(): f['frame_%s'%rid]=rarity_frame(col)
    return f

def build(game):
    out=os.path.join(game,"assets","mega"); os.makedirs(out,exist_ok=True)
    fs=files()
    for n,im in fs.items(): im.save(os.path.join(out,n+".png"))
    print("ok",len(fs))
def contact(path):
    f=files(); names=[n for n in f if not n.startswith('region_') and not n.endswith('_portrait')]
    cols=10; cell=96; rows=(len(names)+cols-1)//cols
    sheet=Image.new("RGB",(cols*cell,rows*(cell+14)+150),(36,26,30)); d=ImageDraw.Draw(sheet)
    for i,n in enumerate(names):
        im=f[n].copy(); im.thumbnail((cell-8,cell-8),Image.NEAREST)
        x,y=(i%cols)*cell,(i//cols)*(cell+14)
        sheet.paste(im,(x+4,y+4),im); d.text((x+4,y+cell+1),n[:18],fill=(255,235,200))
    regs=[n for n in f if n.startswith('region_')][:10]
    for j,n in enumerate(regs):
        im=f[n].resize((92,69),Image.NEAREST)
        sheet.paste(im,(j*96,rows*(cell+14)+6)); d.text((j*96+4,rows*(cell+14)+78),n[7:20],fill=(255,235,200))
    sheet.save(path); print("ok",path,len(f))

if __name__=="__main__":
    (build if sys.argv[1]=="build" else contact)(sys.argv[2])
