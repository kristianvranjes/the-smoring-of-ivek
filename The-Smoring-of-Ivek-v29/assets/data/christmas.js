"use strict";
/* ============ CHRISTMAS UPDATE — full spec expansion ============
   On top of v39 (Bozicni Ivek, Deda Mraz 3 phases, sobovi, kafana arena,
   8 items, menu button): Floor 16 (Christmas) with combat / treasure
   / kafana shop / secret / challenge / final boss rooms, 4 more enemies
   (ljuti poklon, snjegovic, kuglica, mini Deda), 10 named items (18
   Christmas items total in the pool), character + boss animation frames,
   phase pips, snow/ice/explosion/beer/smoke effects.
   Art: alati-za-crtanje/art_christmas.py -> assets/christmas/ (individual
   transparent PNGs). Additive only: existing floors/saves/gameplay intact.
   Version reality: Matija calls it "v30"; the base code was already v38
   with v39 Christmas on top, so this ships as the Christmas Update. */

var XMAS_ITEMS=['dedasCigara','bozicnaRakija','poklonIznenadenja','sobovskiRogovi',
  'kafanskaKrigla','dedaMrazovaKapa','zamrznutaSarma','bozicniVijenac',
  'eksplozivniPoklon','zadnjiBosovPecat'];
var XMAS_DEF={
  dedasCigara:['DEDA’S CIGARA','#c9c0b0','DC','CHRISTMAS: +DMG, smoke trail, tears sometimes set enemies smouldering.'],
  bozicnaRakija:['BOŽIĆNA RAKIJA','#7ab35a','BR','CHRISTMAS: +DMG and faster tears, wobbly aim, -speed. Heals on pickup. Živjeli!'],
  poklonIznenadenja:['POKLON IZNENAĐENJA','#9630c8','PI','CHRISTMAS: unwrap it — gifts and coins burst out right now.'],
  sobovskiRogovi:['SOBOVSKI ROGOVI','#a9743f','SR','CHRISTMAS: +speed, and charging into enemies gores them.'],
  kafanskaKrigla:['KAFANSKA KRIGLA','#c98a3a','KK','CHRISTMAS: +DMG, hits splash beer that slows enemies.'],
  dedaMrazovaKapa:['DEDA MRAZOVA KAPA','#c1272e','DM','CHRISTMAS: +1 MAX HEART, +speed, a chill aura slows nearby enemies.'],
  zamrznutaSarma:['ZAMRZNUTA SARMA','#8fd8a8','ZS','CHRISTMAS: +1 MAX HEART, ice tears that slow and sometimes freeze.'],
  bozicniVijenac:['BOŽIĆNI VIJENAC','#3e8a4a','BV','CHRISTMAS: +2 LUCK, cleared rooms often drop a bonus pickup.'],
  eksplozivniPoklon:['EKSPLOZIVNI POKLON','#2a2a30','EP','CHRISTMAS: +3 bombs, tears sometimes explode. Handle with care.'],
  zadnjiBosovPecat:['ZADNJI BOSOV PEČAT','#96302c','ZP','CHRISTMAS: big +DMG; getting hurt stamps a shockwave into the room.']
};
XMAS_ITEMS.forEach(function(id){
  var d=XMAS_DEF[id]; ITEMS[id]={name:d[0],col:d[1],sym:d[2],desc:d[3]};
  POOL.push(id); /* treasure + shop pools, pedestal-only like the rest */
  var i=new Image(); i.src='assets/christmas/items/'+id+'.png'; ITEMIMG32[id]=i;
});
Object.assign(BONUS32,{
  dedasCigara:{dmg:0.5}, bozicnaRakija:{dmg:0.8,fire:40,spd:-10},
  sobovskiRogovi:{spd:24}, kafanskaKrigla:{dmg:0.4},
  dedaMrazovaKapa:{spd:12}, zadnjiBosovPecat:{dmg:1.2}
});

/* ---- Floor 16: Christmas ---- */
FLOORS.push({name:'FLOOR 16',title:'🎄',wall:'#5a2d20',wall2:'#7a3a28',
  fa:'#3a2016',fb:'#2c170f',boss:'dedaMraz',start:[5,5],
  text:'Snow on the roof, rakija on the bar, sobovi at the tables — and at the head table, ZADNJI BOS DEDA MRAZ is waiting. Sretan Božić, sine. Now fight.',
  rooms:{},
  tier:{easy:['sob','ljutiPoklon'],mid:['snjegovic','kuglica','sob'],hard:['miniDeda','ljutiPoklon','snjegovic']},
  names:['KAFANA STAGE','SNOWY BAR','RAKIJA CELLAR','SOBOVI TABLE','FIREPLACE HALL','GIFT STORAGE','CAROL CORNER','MULLED WINE VAULT','REINDEER STABLE','TINSEL HALL','BOŽIĆNI STOL','LAST ROUND ROOM'],
  special:{start:'KAFANA DOOR',treasure:'★ BOŽIĆNO BLAGO',shop:'$ KAFANA SHOP',
    boss:'ZADNJI BOS — DEDA MRAZ V KAFANI',secret:'? TAJNA SOBA',cellar:'🍷 RAKIJA PODRUM'}});
GEN_NAMES.push(FLOORS[15].names);
GEN_SPECIAL.push(FLOORS[15].special);
FLOOR_COUNT.push(7); FLOOR_MID.push(3); FLOOR_HARD.push(3);
GEN_NPC.push('baba');

/* ---- new enemies ---- */
EN34.ljutiPoklon=[7,17,58,'xmas'];
EN34.snjegovic=[10,18,42,'xmas'];
EN34.kuglica=[8,16,120,'xmas'];
EN34.miniDeda=[14,19,56,'xmas'];
['ljutiPoklon','snjegovic','kuglica','miniDeda'].forEach(function(n){
  var i=new Image(); i.src='assets/christmas/enemies/e_'+n+'.png'; V31ENEMY[n]=i;
});

/* ---- Christmas art registry ---- */
var XIMG={boz:{},deda:{},room:{},fx:{},door:{},gift:new Image(),mug:new Image()};
XIMG.gift.src='assets/christmas/items/poklonIznenadenja.png'; XIMG.mug.src='assets/christmas/items/kafanskaKrigla.png';
['idle0','idle1','walk0','walk1','walk2','walk3','shoot0','shoot1','hurt','death','pickup','special','blow0','blow1']
  .forEach(function(n){ var i=new Image(); i.src='assets/christmas/bozicni/'+n+'.png'; XIMG.boz[n]=i; });
['idle','move0','move1','prep','attack','hurt','death']
  .forEach(function(n){ var i=new Image(); i.src='assets/christmas/deda/'+n+'.png'; XIMG.deda[n]=i; });
['combat','treasure','shop','secret','challenge','boss']
  .forEach(function(n){ var i=new Image(); i.src='assets/christmas/rooms/bg_'+n+'.png'; XIMG.room[n]=i; });
['snowflake','ice_shard','explosion0','explosion1','explosion2','beer_splash','smoke','sparkle','shockwave','smoke_puff0','smoke_puff1','smoke_puff2','smoke_puff3']
  .forEach(function(n){ var i=new Image(); i.src='assets/christmas/fx/'+n+'.png'; XIMG.fx[n]=i; });
['open','shut'].forEach(function(n){ var i=new Image(); i.src='assets/christmas/rooms/door_'+n+'.png'; XIMG.door[n]=i; });
function xOk(i){ return !!(i&&i.complete&&i.naturalWidth>0); }
function isXmasFloor(){ return floorIdx===15; }
var pickupPoseT=0, specialPoseT=0, goreCd=0, pecatCd=0, smokeT=0;

function xmasBurst(x,y,n){
  for(var i=0;i<n;i++)parts.push({x:x+(Math.random()-0.5)*36,y:y+(Math.random()-0.5)*24,
    vx:(Math.random()-0.5)*60,vy:-30-Math.random()*50,life:0.7,t:0,
    color:['#ffffff','#ffd94d','#e8322a','#aee9ff'][i%4],r:2.4});
}

/* guarantee a challenge room + secret cell on the Christmas floor */
(function(){
  var _gen=applyGeneratedFloors;
  applyGeneratedFloors=function(seed,route){
    _gen(seed,route);
    var F=FLOORS[15]; if(!F||!F.rooms)return;
    var hasChal=Object.keys(F.rooms).some(function(k){return F.rooms[k].t==='challenge';});
    if(!hasChal){
      var cand=Object.keys(F.rooms).filter(function(k){
        if(F.rooms[k].t!=='combat')return false;
        var p=k.split(','),c=+p[0],r=+p[1];
        return !gNeighbours(c,r).some(function(n){
          var q=F.rooms[gKey(n[0],n[1])];
          return q&&['boss','treasure','shop','cellar','arcade','challenge','start'].indexOf(q.t)>=0;
        });
      });
      if(cand.length)F.rooms[cand[0]]={t:'challenge',name:'⚔ BOŽIĆNI IZAZOV'};
    }
    if(!F.secretCell&&typeof secretCandidates==='function'){
      var sec=secretCandidates(F.rooms);
      if(sec.length)F.secretCell={c:sec[0][0],r:sec[0][1],name:F.special.secret};
    }
  };
})();

/* campaign flow: Floor 15 trapdoor -> Floor 16, win after Deda */
(function(){
  var _win=winGame;
  winGame=function(){
    if(!christmasDone&&floorIdx===14){
      christmasMode='floor';
      addText(W/2,H/2-110,'🎄 SNOW FALLS ON THE KAFANA… 🎄','#ffd94d',18);
      loadFloor(15,false);
      giftPickup39(player.x,player.y+70);
      return;
    }
    _win();
  };
  var _load=loadFloor;
  loadFloor=function(idx,first){
    if(idx===15)christmasMode='floor';
    else if(christmasMode==='floor')christmasMode=null;
    _load(idx,first);
    if(idx===15)showRoomTag('🎄 FLOOR 16 🎄');
  };
  var _start=startGame;
  startGame=function(seed,startFloor){
    pickupPoseT=0; specialPoseT=0; goreCd=0; pecatCd=0;
    _start(seed,startFloor);
  };
  var _apply=applyItem;
  applyItem=function(id,silent){
    var had=has(id); _apply(id,silent);
    if(had||!has(id))return;
    pickupPoseT=0.9;
    if(id==='bozicnaRakija'){ player.hp=Math.min(player.maxHp,player.hp+2); addText(player.x,player.y-70,'🥃 ŽIVJELI! +HEART','#aef2b0',15); }
    if(id==='dedaMrazovaKapa'||id==='zamrznutaSarma'){ player.maxHp+=2; player.hp=Math.min(player.maxHp,player.hp+2); }
    if(id==='bozicniVijenac')player.luck=(player.luck||0)+2;
    if(id==='zadnjiBosovPecat')player.luck=(player.luck||0)+1;
    if(id==='eksplozivniPoklon'){ player.bombs+=3; addText(player.x,player.y-70,'🎁 +3 BOMBS','#ffd94d',15); }
    if(id==='poklonIznenadenja'){
      for(var i=0;i<3;i++)giftPickup39(player.x+(i-1)*56,player.y+52);
      player.coins+=10; xmasBurst(player.x,player.y,22);
      addText(player.x,player.y-76,'🎁 IZNENAĐENJE! +10 KM','#ffd94d',16);
    }
  };
  var _cleared=onRoomCleared;
  onRoomCleared=function(){
    _cleared();
    if(has('bozicniVijenac')&&Math.random()<0.5)dropRandom39(player.x+(Math.random()-0.5)*90,player.y+42);
    if(has('zadnjiBosovPecat'))rings.push({x:player.x,y:player.y,r:16,max:130,hitDone:true});
  };
  var _hurt=hurtPlayer;
  hurtPlayer=function(dmg,self){
    var before=player?player.hp:0;
    _hurt(dmg,self);
    if(has('zadnjiBosovPecat')&&player&&player.hp<before&&pecatCd<=0){
      pecatCd=4; shake=Math.max(shake,9); SFX.slam();
      rings.push({x:player.x,y:player.y,r:20,max:190,hitDone:false});
      addText(player.x,player.y-84,'🎅 PEČAT!','#ff9d8a',16);
      enemies.forEach(function(e){ if(dist(e.x,e.y,player.x,player.y)<190)damageEnemy(e,4,Math.atan2(e.y-player.y,e.x-player.x)); });
    }
  };
  var _bar=updateBossBar;
  updateBossBar=function(){
    _bar();
    if(boss&&boss.kind==='dedaMraz'&&!boss.dead){
      var pips=el('bossPips');
      if(pips){
        if(!el('pip3')){ var p3=document.createElement('i'); p3.id='pip3'; pips.appendChild(p3); }
        pips.style.display='flex';
        el('pip1').className=boss.phase>=1?'on':'';
        el('pip2').className=boss.phase>=2?'on':'';
        el('pip3').className=boss.phase>=3?'on':'';
      }
      var bs=el('bossSub');
      if(bs)bs.textContent='🎄 FAZA '+boss.phase+' / 3 — '+['','SOBOVI 🦌','POKLONE MEĆE 🎁','SKAČE PO TEBI 💥'][boss.phase||1];
    }
  };
})();

/* ---- new enemy AI (runs before core update; core still does contact) ---- */
function updateXmasEnemies(dt){
  enemies.forEach(function(e){
    if(e.beh!=='xmas'||e.stunT>0||e.charm39>0)return;
    var ang=Math.atan2(player.y-e.y,player.x-e.x), d=dist(e.x,e.y,player.x,player.y);
    var slow=e.slowT>0?0.45:1;
    if(has('dedaMrazovaKapa')&&d<150)slow*=0.55; /* chill aura */
    e.face=player.x>=e.x?1:-1;
    if(e.type==='ljutiPoklon'){ /* hops at you, fuse, explodes */
      if(e.fuse>0){ e.fuse-=dt; e.flash=(Math.floor(e.fuse*14)%2)?0.1:0;
        if(e.fuse<=0&&!e.boomDone){ e.boomDone=true; e.hp=0; e.noDrop=true;
          shake=Math.max(shake,9); SFX.explode(); xmasBurst(e.x,e.y,20);
          rings.push({x:e.x,y:e.y,r:14,max:82,hitDone:true});
          if(d<82&&!canFly())hurtPlayer(1);
          enemies.forEach(function(o){ if(o!==e&&dist(o.x,o.y,e.x,e.y)<82)damageEnemy(o,5,Math.atan2(o.y-e.y,o.x-e.x)); });
        }
      } else {
        e.hopT=(e.hopT===undefined?0.5:e.hopT)-dt*slow;
        if(e.air>0){ e.air-=dt; e.x+=e.vx*dt; e.y+=e.vy*dt; if(e.air<=0)e.hopT=0.55+Math.random()*0.4; }
        else if(e.hopT<=0){ var jump=Math.min(d,170); e.air=0.45; e.vx=Math.cos(ang)*jump/0.45; e.vy=Math.sin(ang)*jump/0.45; }
        if(d<62)e.fuse=0.65;
      }
    }
    else if(e.type==='snjegovic'){ /* keeps distance, throws ice */
      if(d>230){ e.x+=Math.cos(ang)*e.speed*slow*dt; e.y+=Math.sin(ang)*e.speed*slow*dt; }
      else if(d<150){ e.x-=Math.cos(ang)*e.speed*0.7*slow*dt; e.y-=Math.sin(ang)*e.speed*0.7*slow*dt; }
      else { e.x+=Math.cos(ang+Math.PI/2)*Math.sin(e.t*1.7)*e.speed*0.5*slow*dt;
             e.y+=Math.sin(ang+Math.PI/2)*Math.sin(e.t*1.7)*e.speed*0.5*slow*dt; }
      e.shootCd-=dt*slow;
      if(e.shootCd<=0&&d<400){ e.shootCd=2.5+Math.random()*0.7;
        ebullets.push({x:e.x,y:e.y-8,vx:Math.cos(ang)*225,vy:Math.sin(ang)*225,r:6,dmg:1,kind:'ice'});
        if(Math.random()<0.4){ ebullets.push({x:e.x,y:e.y-8,vx:Math.cos(ang+0.28)*210,vy:Math.sin(ang+0.28)*210,r:6,dmg:1,kind:'ice'});
          ebullets.push({x:e.x,y:e.y-8,vx:Math.cos(ang-0.28)*210,vy:Math.sin(ang-0.28)*210,r:6,dmg:1,kind:'ice'}); }
        SFX.spit();
      }
    }
    else if(e.type==='kuglica'){ /* rolls and bounces off walls */
      if(e.bx===undefined){ var a=Math.atan2(player.y-e.y,player.x-e.x); e.bx=Math.cos(a); e.by=Math.sin(a); }
      e.x+=e.bx*e.speed*slow*dt; e.y+=e.by*e.speed*slow*dt;
      if(e.x<=WALL+e.r+2||e.x>=W-WALL-e.r-2){ e.bx*=-1; e.x=clamp(e.x,WALL+e.r+2,W-WALL-e.r-2); burst(e.x,e.y,'#aee9ff',5); }
      if(e.y<=WALL+e.r+2||e.y>=H-WALL-e.r-2){ e.by*=-1; e.y=clamp(e.y,WALL+e.r+2,H-WALL-e.r-2); burst(e.x,e.y,'#aee9ff',5); }
      if(Math.random()<dt*2){ /* re-aims a little, faster over time */
        var want=Math.atan2(player.y-e.y,player.x-e.x), cur=Math.atan2(e.by,e.bx);
        var na=cur+clamp(angDiff(want,cur),-0.5,0.5); e.bx=Math.cos(na); e.by=Math.sin(na);
        e.speed=Math.min(190,e.speed+4);
      }
    }
    else if(e.type==='miniDeda'){ /* chases, throws mini exploding gifts */
      e.x+=Math.cos(ang)*e.speed*slow*dt; e.y+=Math.sin(ang)*e.speed*slow*dt;
      e.shootCd-=dt*slow;
      if(e.shootCd<=0&&d>130&&d<420){ e.shootCd=3.1+Math.random()*0.8;
        gifts39.push({x0:e.x,y0:e.y-16,x:player.x,y:player.y,t:0,dur:0.95,col:GIFT_COLS39[Math.floor(Math.random()*4)]});
        addText(e.x,e.y-e.r-20,'🎁','#ffd94d',14); SFX.spit();
      }
    }
  });
}


/* ---- Christmas room variety: 8 themes, deterministic per room+seed ----
   Every combat room used to share one bg + four corner tables. Now the
   theme (rotated by room coords so neighbours differ) drives the tint,
   floor pattern, prop layout, enemy mix and room tag. Special rooms get
   a fixed theme. Props reuse christmas/odred(rk_)/descent/karsiori art. */
XIMG.prop={};
[['sank','assets/surviving/rk_sank0.png'],['sank1','assets/surviving/rk_sank1.png'],
 ['bor0','assets/surviving/rk_bor0.png'],['bor1','assets/surviving/rk_bor1.png'],
 ['stablo','assets/surviving/rk_stablo0.png'],['poklon0','assets/surviving/rk_poklon0.png'],
 ['poklon1','assets/surviving/rk_poklon1.png'],['poklon2','assets/surviving/rk_poklon2.png'],
 ['kristal0','assets/surviving/rk_kristal0.png'],['kristal1','assets/surviving/rk_kristal1.png'],
 ['bacva','assets/surviving/rk_bacva.png'],['gajba','assets/surviving/rk_gajba.png'],
 ['stednjak','assets/surviving/rk_stednjak.png'],['hladnjak','assets/surviving/rk_hladnjak.png'],
 ['lonac','assets/surviving/rk_lonac.png'],['bina','assets/surviving/rk_bina.png'],
 ['zrtvenik','assets/surviving/rk_zrtvenik.png'],['stol','assets/surviving/rk_stol1.png'],
 ['tree','assets/christmas/props/tree.png'],['chair','assets/christmas/props/chair.png'],
 ['bar','assets/christmas/props/bar_counter.png'],['ginger','assets/descent/gingerbread.png'],
 ['candy','assets/descent/candy.png'],['cookies','assets/foods-karsiori/milk_and_cookies.png'],
 ['cake','assets/foods-karsiori/strawberry_cake.png'],['soup','assets/foods-karsiori/pumpkin_soup.png'],
 ['giftR','assets/sprites/v39/gift_red.png'],['giftB','assets/sprites/v39/gift_blue.png'],
 ['giftG','assets/sprites/v39/gift_green.png'],['giftP','assets/sprites/v39/gift_purple.png']
].forEach(function(p){ var i=new Image(); i.src=p[1]; XIMG.prop[p[0]]=i; });

/* layout entries: [kind, spr, x, y, r]  kind: table/barrel/crate/isaac_rock/
   isaac_pot/isaac_fire/brazier/decor/xmas. Door lanes (centre of each wall)
   and the room centre stay clear. */
var XTHEMES=[
 {id:'kafana',name:'🎄 KAFANA',tint:'rgba(120,40,20,.20)',glow:'#ffb84d',pat:'rug',
  pool:['sob','miniDeda','ljutiPoklon','sob'],
  lay:[['xmas','sank',150,118,36],['table',null,215,305,36],['table',null,505,305,36],
       ['xmas','chair',150,380,14],['xmas','chair',570,380,14],['barrel',null,612,125,22],
       ['xmas','tree',622,432,24],['decor','candles',110,205,13],['decor','candles',610,205,13]]},
 {id:'snijeg',name:'❄ SNIJEŽNO DVORIŠTE',tint:'rgba(140,190,255,.20)',glow:'#aee9ff',pat:'snow',
  pool:['snjegovic','sob','kuglica','snjegovic'],
  lay:[['isaac_rock',null,175,155,20],['isaac_rock',null,545,155,20],
       ['isaac_rock',null,175,405,20],['isaac_rock',null,545,405,20],
       ['xmas','bor0',105,110,22],['xmas','bor1',615,110,22],
       ['xmas','bor1',105,445,22],['xmas','bor0',615,445,22],['xmas','giftB',360,150,16]]},
 {id:'kuhinja',name:'🍲 BOŽIĆNA KUHINJA',tint:'rgba(200,120,40,.18)',glow:'#ffd94d',pat:'tiles',
  pool:['ljutiPoklon','miniDeda','snjegovic','ljutiPoklon'],
  lay:[['xmas','stednjak',145,120,34],['xmas','hladnjak',585,125,26],
       ['table',null,215,320,34],['table',null,505,320,34],
       ['xmas','cookies',215,312,0],['xmas','cake',505,312,0],['xmas','soup',360,425,16],
       ['crate',null,120,430,20],['xmas','lonac',600,430,20],['decor','candles',360,120,13]]},
 {id:'suma',name:'🌲 BOROVA ŠUMA',tint:'rgba(20,80,40,.24)',glow:'#aef2b0',pat:'needles',
  pool:['sob','snjegovic','ljutiPoklon','sob'],
  lay:[['xmas','bor0',120,130,24],['xmas','bor1',250,105,24],['xmas','bor0',475,105,24],
       ['xmas','bor1',600,130,24],['xmas','stablo',115,430,24],['xmas','bor0',605,430,24],
       ['isaac_rock',null,215,300,18],['isaac_rock',null,505,300,18],['brazier',null,360,415,16]]},
 {id:'poklon',name:'🎁 POKLON SOBA',tint:'rgba(150,48,200,.16)',glow:'#ff9ec6',pat:'confetti',
  pool:['ljutiPoklon','kuglica','miniDeda','ljutiPoklon'],
  lay:[['xmas','tree',150,150,28],['xmas','poklon0',245,120,16],['xmas','poklon1',480,120,16],
       ['xmas','giftR',120,320,18],['xmas','giftP',600,320,18],['crate',null,185,435,20],
       ['crate',null,535,435,20],['xmas','giftG',300,440,16],['xmas','giftB',425,440,16],
       ['decor','candles',610,150,13]]},
 {id:'ledena',name:'🧊 LEDENA SOBA',tint:'rgba(90,180,255,.26)',glow:'#cfefff',pat:'ice',
  pool:['kuglica','snjegovic','kuglica','sob'],
  lay:[['xmas','kristal0',140,140,20],['xmas','kristal1',580,140,20],
       ['isaac_rock',null,230,290,19],['isaac_rock',null,490,290,19],
       ['xmas','kristal1',140,425,20],['xmas','kristal0',580,425,20],
       ['isaac_pot',null,360,140,17],['decor','candles',360,440,13]]},
 {id:'svijece',name:'🕯 SOBA SVIJEĆA',tint:'rgba(60,30,90,.30)',glow:'#ffd94d',pat:'rug',
  pool:['miniDeda','kuglica','ljutiPoklon','miniDeda'],
  lay:[['brazier',null,150,150,16],['brazier',null,570,150,16],
       ['brazier',null,150,420,16],['brazier',null,570,420,16],
       ['xmas','zrtvenik',360,125,30],['decor','candles',245,300,13],
       ['decor','candles',475,300,13],['decor','candles',360,445,13],['xmas','candy',110,285,14]]},
 {id:'staja',name:'🦌 SOBOVSKA STAJA',tint:'rgba(140,100,40,.20)',glow:'#ffb199',pat:'straw',
  pool:['sob','sob','miniDeda','ljutiPoklon'],
  lay:[['xmas','bacva',130,140,22],['xmas','bacva',185,115,22],['xmas','gajba',560,125,20],
       ['table',null,190,330,34],['table',null,530,330,34],
       ['xmas','gajba',125,440,20],['barrel',null,600,440,22],
       ['xmas','ginger',360,130,18],['decor','torch',105,225,0],['decor','torch',615,225,0]]}
];
var XTHEME_SPECIAL={treasure:'poklon',shop:'kafana',secret:'svijece',boss:'staja',
  challenge:'ledena',cellar:'kuhinja',start:'snijeg',arcade:'poklon'};
function xTheme(c,r){
  var d=roomDef(c,r), t=d?d.t:'combat';
  if(XTHEME_SPECIAL[t])return XTHEMES.filter(function(x){return x.id===XTHEME_SPECIAL[t];})[0];
  var off=((runSeed>>>0)%XTHEMES.length+XTHEMES.length)%XTHEMES.length;
  return XTHEMES[(off+c+r*3)%XTHEMES.length]; /* neighbours always differ */
}
function xRng(c,r){ return mulberry32(((runSeed^Math.imul(c+11,131)^Math.imul(r+7,17)^0x9e3779b9)>>>0)); }
function xDressRoom(c,r){
  var d=roomDef(c,r); if(!d)return;
  var th=xTheme(c,r), rng=xRng(c,r);
  /* drop the old uniform dressing, keep core specials (counter, braziers) */
  roomProps=roomProps.filter(function(p){
    return p.kind==='counter'||p.kind==='block37'||(d.t==='boss'&&p.kind==='brazier');
  });
  var lay=th.lay;
  if(d.t==='shop')lay=lay.filter(function(p){return p[3]>240||p[2]<200||p[2]>520;});
  if(d.t==='treasure'||d.t==='secret'||d.t==='start')
    lay=lay.filter(function(p){return Math.abs(p[2]-W/2)>90||p[3]<170||p[3]>400;});
  lay.forEach(function(p){
    var jx=(rng()-0.5)*14, jy=(rng()-0.5)*10;
    roomProps.push({kind:p[0],spr:p[1],x:p[2]+jx,y:p[3]+jy,r:p[4],
      hp:p[0]==='isaac_fire'?4:2,seed:rng()*6.28});
  });
  /* enemy mix follows the theme (combat only, uncleared, count preserved) */
  if(d.t==='combat'&&enemies.length&&!cleared['15:'+c+','+r]){
    enemies=enemies.map(function(e,i){
      if(th.pool.indexOf(e.type)>=0)return e;
      var type=th.pool[Math.floor(rng()*th.pool.length)];
      var n=makeEnemy(type,e.x,e.y);
      if(e.el&&typeof ELITE37!=='undefined'&&ELITE37[e.el]){
        var E=ELITE37[e.el]; n.el=e.el; n.hp*=E[1]; n.speed*=E[2]; n.r*=E[3]; n.hp0=n.hp;
      }
      n.noDrop=e.noDrop; return n;
    });
  }
  if(d.t==='combat'||d.t==='challenge')showRoomTag(th.name);
}
function xDrawFloor(c,r){
  var th=xTheme(c,r), rng=xRng(c,r), i,x,y;
  ctx.fillStyle=th.tint; ctx.fillRect(WALL,WALL,W-2*WALL,H-2*WALL);
  ctx.save(); ctx.beginPath(); ctx.rect(WALL,WALL,W-2*WALL,H-2*WALL); ctx.clip();
  if(th.pat==='rug'){
    ctx.strokeStyle='rgba(212,175,55,.5)'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.ellipse(W/2,H/2,215,140,0,0,7); ctx.stroke();
    ctx.strokeStyle='rgba(160,30,45,.55)'; ctx.lineWidth=10;
    ctx.beginPath(); ctx.ellipse(W/2,H/2,198,126,0,0,7); ctx.stroke();
    ctx.strokeStyle='rgba(212,175,55,.35)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(W/2,H/2,150,92,0,0,7); ctx.stroke();
  } else if(th.pat==='snow'){
    for(i=0;i<16;i++){ x=WALL+rng()*(W-2*WALL); y=WALL+rng()*(H-2*WALL);
      ctx.fillStyle='rgba(240,248,255,'+(0.16+rng()*0.2)+')';
      ctx.beginPath(); ctx.ellipse(x,y,34+rng()*58,10+rng()*14,rng()*0.6-0.3,0,7); ctx.fill(); }
    ctx.fillStyle='rgba(255,255,255,.8)';
    for(i=0;i<40;i++)ctx.fillRect(WALL+rng()*(W-2*WALL),WALL+rng()*(H-2*WALL),2,2);
  } else if(th.pat==='tiles'){
    ctx.strokeStyle='rgba(255,220,180,.14)'; ctx.lineWidth=2;
    for(x=WALL+54;x<W-WALL;x+=54){ctx.beginPath();ctx.moveTo(x,WALL);ctx.lineTo(x,H-WALL);ctx.stroke();}
    for(y=WALL+54;y<H-WALL;y+=54){ctx.beginPath();ctx.moveTo(WALL,y);ctx.lineTo(W-WALL,y);ctx.stroke();}
    for(i=0;i<10;i++){ x=WALL+rng()*(W-2*WALL); y=WALL+rng()*(H-2*WALL);
      ctx.fillStyle='rgba(255,190,90,.10)'; ctx.beginPath(); ctx.ellipse(x,y,26,9,0,0,7); ctx.fill(); }
  } else if(th.pat==='needles'){
    ctx.strokeStyle='rgba(90,200,120,.35)'; ctx.lineWidth=2;
    for(i=0;i<70;i++){ x=WALL+rng()*(W-2*WALL); y=WALL+rng()*(H-2*WALL);
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+8-rng()*16,y+3-rng()*6); ctx.stroke(); }
    for(i=0;i<12;i++){ x=WALL+rng()*(W-2*WALL); y=WALL+rng()*(H-2*WALL);
      ctx.fillStyle='rgba(160,110,60,.5)'; ctx.beginPath(); ctx.ellipse(x,y,5,3,rng()*3,0,7); ctx.fill(); }
  } else if(th.pat==='confetti'){
    var cols=['#e8322a','#ffd94d','#53b5f9','#75f94c','#ff9ec6'];
    for(i=0;i<60;i++){ ctx.fillStyle=cols[i%5]; ctx.globalAlpha=0.5;
      ctx.fillRect(WALL+rng()*(W-2*WALL),WALL+rng()*(H-2*WALL),5,3); }
    ctx.globalAlpha=1;
  } else if(th.pat==='ice'){
    ctx.strokeStyle='rgba(200,240,255,.4)'; ctx.lineWidth=2;
    for(i=0;i<14;i++){ x=WALL+rng()*(W-2*WALL); y=WALL+rng()*(H-2*WALL);
      ctx.beginPath(); ctx.moveTo(x,y);
      for(var s=0;s<4;s++){ x+=(rng()-0.5)*90; y+=(rng()-0.5)*60; ctx.lineTo(x,y); } ctx.stroke(); }
    ctx.fillStyle='rgba(190,230,255,.14)';
    ctx.beginPath(); ctx.ellipse(W/2,H/2,240,150,0,0,7); ctx.fill();
  } else if(th.pat==='straw'){
    ctx.strokeStyle='rgba(230,190,90,.4)'; ctx.lineWidth=2;
    for(i=0;i<80;i++){ x=WALL+rng()*(W-2*WALL); y=WALL+rng()*(H-2*WALL);
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+14-rng()*28,y+2-rng()*4); ctx.stroke(); }
  }
  /* gothic arched windows with moon + snow on the north wall (outdoor themes) */
  if(th.id==='snijeg'||th.id==='suma'||th.id==='ledena'||th.id==='svijece'){
    [170,550].forEach(function(wx){
      ctx.fillStyle='#0d1b33'; ctx.beginPath();
      ctx.moveTo(wx-30,WALL+44); ctx.lineTo(wx-30,WALL+8);
      ctx.quadraticCurveTo(wx,WALL-16,wx+30,WALL+8); ctx.lineTo(wx+30,WALL+44);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle='#d4af37'; ctx.lineWidth=2.5; ctx.stroke();
      ctx.fillStyle='#f4f1e8'; ctx.beginPath(); ctx.arc(wx+12,WALL+12,7,0,7); ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.9)';
      for(var s2=0;s2<8;s2++)ctx.fillRect(wx-24+((s2*37+Math.floor(performance.now()/90))%48),WALL+2+((s2*23)%38),2,2);
      ctx.strokeStyle='rgba(212,175,55,.7)'; ctx.lineWidth=1.6;
      ctx.beginPath(); ctx.moveTo(wx,WALL-4); ctx.lineTo(wx,WALL+44);
      ctx.moveTo(wx-30,WALL+22); ctx.lineTo(wx+30,WALL+22); ctx.stroke();
    });
  }
  /* icicles under the north wall for cold themes */
  if(th.id==='snijeg'||th.id==='ledena'){
    ctx.fillStyle='rgba(205,240,255,.85)';
    for(i=0;i<22;i++){ x=WALL+14+i*((W-2*WALL-28)/21); var len=8+((i*37)%14);
      ctx.beginPath(); ctx.moveTo(x-3,WALL); ctx.lineTo(x+3,WALL); ctx.lineTo(x,WALL+len);
      ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
  /* garland of coloured bulbs along the north wall, hue order per theme */
  var bulbCols=['#e8322a','#ffd94d','#53b5f9','#75f94c','#ff9ec6'];
  var shift=XTHEMES.indexOf(th);
  ctx.strokeStyle='rgba(30,90,45,.9)'; ctx.lineWidth=2.5;
  ctx.beginPath();
  for(i=0;i<=40;i++){ x=WALL+8+i*((W-2*WALL-16)/40);
    y=WALL+7+Math.sin(i/40*Math.PI*4)*5;
    if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }
  ctx.stroke();
  for(i=0;i<20;i++){ x=WALL+22+i*((W-2*WALL-44)/19);
    y=WALL+9+Math.sin((i+0.5)/20*Math.PI*4)*5;
    var tw=0.65+0.35*Math.sin(performance.now()/260+i*1.7+shift);
    ctx.save(); ctx.globalAlpha=tw; ctx.fillStyle=bulbCols[(i+shift)%5];
    ctx.shadowColor=bulbCols[(i+shift)%5]; ctx.shadowBlur=9;
    ctx.beginPath(); ctx.arc(x,y+4,3.4,0,7); ctx.fill(); ctx.restore(); }
}
function xDrawProps(){
  roomProps.forEach(function(p){
    if(p.kind!=='xmas')return;
    var im=XIMG.prop[p.spr]; if(!xOk(im))return;
    var w=im.naturalWidth*1.55, h=im.naturalHeight*1.55;
    if(p.spr==='bina'||p.spr==='zrtvenik'){ w=im.naturalWidth*1.25; h=im.naturalHeight*1.25; }
    if(p.spr==='cookies'||p.spr==='cake'||p.spr==='soup'||p.spr==='candy'){ w=h=40; }
    ctx.save(); ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='rgba(0,0,0,.32)';
    ctx.beginPath(); ctx.ellipse(p.x,p.y+h*0.34,w*0.36,6,0,0,7); ctx.fill();
    var sway=(typeof ANIM_REDUCED!=='undefined'&&ANIM_REDUCED)?0:Math.sin(performance.now()/620+p.x)*((p.spr==='tree'||p.spr==='bina')?1.6:0.6);
    ctx.drawImage(im,p.x-w/2+sway,p.y-h*0.72,w,h);
    ctx.restore();
    if(typeof animEnv==='function'){
      if(/fire|kamin|pec|stove|stednjak|lonac/.test(p.spr)){ animEnv(0,p.x,p.y-h*0.28,44,9,p.x); animEnv(4,p.x+8,p.y-h*0.72,30,3,p.y); }
      else if(/candle|svijec/.test(p.spr))animEnv(1,p.x,p.y-h*0.2,40,7,p.x);
      else if(/tree|bor|stablo|bina|zrtvenik/.test(p.spr)){
        animEnv(6,p.x-w*0.28,p.y-h*0.62,22,6,p.x); animEnv(6,p.x+w*0.3,p.y-h*0.4,18,7,p.y); }
    }
  });
}

/* later-defined functions: wrap once every script has loaded (after v39) */
document.addEventListener('DOMContentLoaded',function(){
  var _mods=computeTearMods;
  computeTearMods=function(){
    var m=_mods();
    if(has('zamrznutaSarma')){ m.slow=true; if(m.kind==='tear')m.kind='ice'; }
    if(CHAR==='bozicni'&&m.kind==='tear'){ m.kind='dim'; m.sizeMul=Math.max(m.sizeMul,1.3); } /* dim iz cigarete */
    if(has('bozicnaRakija'))m.wobble=true;
    if(has('sobovskiRogovi'))m.sizeMul=Math.max(m.sizeMul,1.15);
    return m;
  };
  var _mk=mkBullet;
  mkBullet=function(owner,x,y,ang,st,dmg,child){
    var b=_mk(owner,x,y,ang,st,dmg,child);
    if(owner===player&&has('eksplozivniPoklon')&&Math.random()<0.25)b.explode=true;
    if(owner===player&&CHAR==='bozicni'&&b.kind==='dim'){
      b.dim=true; b.dimT=0;
      var sp=(Math.random()-0.5)*0.09, ca=Math.cos(sp), sa=Math.sin(sp);
      var vx=b.vx*ca-b.vy*sa, vy=b.vx*sa+b.vy*ca; b.vx=vx; b.vy=vy; /* slight cloud spread, range unchanged */
    }
    return b;
  };
  var _dmgE=damageEnemy;
  damageEnemy=function(e,dmg,ang,b){
    _dmgE(e,dmg,ang,b);
    if(has('dedasCigara')&&Math.random()<0.25)e.poisonT=Math.max(e.poisonT||0,2);
    if(has('zamrznutaSarma')&&Math.random()<0.18){
      e.slowT=Math.max(e.slowT||0,2.5); e.stunT=Math.max(e.stunT||0,0.6);
      burst(e.x,e.y,'#aee9ff',8); addText(e.x,e.y-e.r-18,'❄','#aee9ff',15);
    }
    if(has('kafanskaKrigla')&&Math.random()<0.3){
      e.slowT=Math.max(e.slowT||0,1.4);
      pools.push({x:e.x,y:e.y+e.r*0.5,r:24,t:2.2,col:'#c98a3a'});
      burst(e.x,e.y,'#f4e8c8',7);
    }
  };
  var _spawn=spawnRoom;
  spawnRoom=function(c,r){
    _spawn(c,r);
    if(isXmasFloor()){
      var d=roomDef(c,r);
      xDressRoom(c,r); /* 8 themes: layout + enemy mix + room tag */
      if(d&&d.t==='boss'){
        roomProps.push({kind:'xmas',spr:'bina',x:W/2,y:104,r:0,seed:0});
        roomProps.push({kind:'table',x:190,y:430,r:36},{kind:'table',x:530,y:430,r:36});
      }
      if(d&&d.t==='boss'&&boss&&boss.kind==='dedaMraz'&&!boss.phaseSet){
        boss.phaseSet=true; boss.phase=1; boss.atkCd=2.0; boss.state='idle';
        boss.x=W/2; boss.y=190;
      }
      if(d&&d.t==='treasure'&&Math.random()<0.9)
        addText(W/2,H/2-120,'🎁 BOŽIĆNO BLAGO 🎁','#ffd94d',16);
    }
  };
  var _drawRoom=drawRoom;
  drawRoom=function(){
    if(isXmasFloor()||christmasMode){
      var d=roomDef(room.c,room.r);
      var kind=d&&XIMG.room[d.t]?d.t:'combat';
      var im=XIMG.room[kind];
      if(xOk(im)){
        ctx.fillStyle='#140808'; ctx.fillRect(-20,-20,W+40,H+40);
        ctx.save(); ctx.imageSmoothingEnabled=false;
        ctx.drawImage(im,0,0,W,H);
        ctx.restore();
        xDrawFloor(room.c,room.r);
        /* wreath doors on real exits */
        var nb=neighbors(room.c,room.r), locked=player?roomLocked():false;
        var doorIm=XIMG.door[locked?'shut':'open'];
        if(xOk(doorIm)){
          var xd=ANIM_DOOR.xmas; if(!xd||xd.room!==room.c+','+room.r)xd=ANIM_DOOR.xmas={room:room.c+','+room.r,locked:locked,t0:performance.now()-999};
          if(xd.locked!==locked){ xd.locked=locked; xd.t0=performance.now(); }
          var xa=ANIM_REDUCED?1:Math.min(1,(performance.now()-xd.t0)/380), xo=locked?1-xa:xa;
          ctx.save(); ctx.imageSmoothingEnabled=false; ctx.globalAlpha=0.35+0.65*xo;
          var ds=64*(0.82+0.18*xo);
          if(nb.n)ctx.drawImage(doorIm,W/2-ds/2,-6-(1-xo)*10,ds,ds);
          if(nb.s)ctx.drawImage(doorIm,W/2-ds/2,H-58+(1-xo)*10,ds,ds);
          if(nb.w)ctx.drawImage(doorIm,-6-(1-xo)*10,H/2-ds/2,ds,ds);
          if(nb.e)ctx.drawImage(doorIm,W-58+(1-xo)*10,H/2-ds/2,ds,ds);
          ctx.restore();
          if(!ANIM_REDUCED&&typeof animEnv==='function')for(var sn=0;sn<12;sn++){
            var sx3=WALL+((sn*89+performance.now()*0.018*(1+sn%3))%(W-2*WALL));
            var sy3=WALL+((sn*67+performance.now()*0.03*(1+sn%4))%(H-2*WALL));
            animEnv(3,sx3,sy3+14,15+(sn%3)*4,4,sn); }
        } else {
          drawDoor('n',nb.n,locked); drawDoor('s',nb.s,locked);
          drawDoor('w',nb.w,locked); drawDoor('e',nb.e,locked);
        }
        return;
      }
    }
    _drawRoom();
  };
  var _drawProps=drawProps;
  drawProps=function(){ _drawProps(); if(isXmasFloor()||christmasMode)xDrawProps(); };
  var _drawPlayer=drawPlayer;
  drawPlayer=function(){
    _drawPlayer();
    if(CHAR!=='bozicni'||!player)return;
    var frame=null;
    /* the sheet already turns, shoots and flashes; only hold the gift or the mug above his head */
    if(pickupPoseT>0)frame=XIMG.gift;
    else if(specialPoseT>0)frame=XIMG.mug;
    if(frame&&xOk(frame)){
      var s=stats().scale,k=1.5*s;
      ctx.save(); ctx.imageSmoothingEnabled=false;
      ctx.drawImage(frame,player.x-16*s,player.y+27*s-45*k-30*s,32*s,32*s);
      ctx.restore();
    }
  };
  var _drawBoss34=drawBoss34;
  drawBoss34=function(b,R){
    if(b.kind==='dedaMraz'&&typeof animImg==='function'&&animImg('boss_dedaMraz'))return _drawBoss34(b,R);
    if(b.kind==='dedaMraz'){
      var name=b.dead?'death':b.flash>0?'hurt':
        (b.state==='summonWind'||b.state==='giftWind'||b.state==='slamWind')?'prep':
        (b.state==='slamAir')?'attack':
        (Math.floor(runTime*3)%2?'move1':'move0');
      var im=XIMG.deda[name];
      if(xOk(im)){
        var k=R/27;
        ctx.save(); ctx.imageSmoothingEnabled=false;
        if(b.dirX<0)ctx.scale(-1,1);
        if(b.flash>0)ctx.filter='brightness(2.4) saturate(.4)';
        ctx.drawImage(im,-44*k,R*0.9-72*k,88*k,76*k);
        ctx.restore();
        return true;
      }
    }
    return _drawBoss34(b,R);
  };
  if(typeof TEAR_KIND_COLORS!=='undefined')TEAR_KIND_COLORS.dim='#b8b8c2';
  var _drawBullet=drawBullet;
  drawBullet=function(b){
    if(b.kind==='dim'){
      var age=b.dimT||0, grow=1+Math.min(0.9,age*1.6);
      var fi=Math.min(3,Math.floor(age*5)), im=XIMG.fx['smoke_puff'+fi];
      var size=(b.vr||b.r)*3.4*grow;
      var fade=b.maxTravel?clamp(1-((b.traveled||0)/b.maxTravel-0.75)*3,0.25,1):1;
      ctx.save(); ctx.imageSmoothingEnabled=false; ctx.globalAlpha=0.92*fade;
      if(xOk(im))ctx.drawImage(im,b.x-size/2,b.y-size/2+Math.sin(runTime*6+b.seed)*2,size,size);
      else { ctx.fillStyle='rgba(190,190,200,.85)'; ctx.beginPath(); ctx.arc(b.x,b.y,(b.vr||b.r)*grow,0,7); ctx.fill(); }
      ctx.restore();
      return;
    }
    _drawBullet(b);
  };
  var _collect=collectPedestal;
  collectPedestal=function(pd){ pickupPoseT=0.9; if(player)player.animPickupUntil=performance.now()+900; xmasBurst(pd.x,pd.y-14,10); _collect(pd); };
  var _active=useActive;
  useActive=function(){ specialPoseT=0.8; _active(); };
  var _update=update;
  update=function(dt){
    if(state==='playing'&&player){
      pickupPoseT=Math.max(0,pickupPoseT-dt);
      specialPoseT=Math.max(0,specialPoseT-dt);
      goreCd-=dt; pecatCd-=dt;
      updateXmasEnemies(dt);
      /* sobovski rogovi: gore on contact while moving */
      if(has('sobovskiRogovi')&&goreCd<=0){
        var moving=(keys['w']||keys['s']||keys['a']||keys['d']||Math.abs(joyVec.x)>0.12||Math.abs(joyVec.y)>0.12);
        if(moving)enemies.forEach(function(e){
          if(goreCd<=0&&dist(e.x,e.y,player.x,player.y)<e.r+playerR()+8){
            goreCd=0.8; damageEnemy(e,3.5,Math.atan2(e.y-player.y,e.x-player.x));
            addText(e.x,e.y-e.r-20,'🦌 GORE!','#ffb199',14); SFX.slam();
          }
        });
      }
      /* cigarette smoke */
      smokeT-=dt;
      if((CHAR==='bozicni'||has('dedasCigara'))&&smokeT<=0){
        smokeT=0.28;
        parts.push({x:player.x+16,y:player.y-34,vx:6,vy:-26,life:0.9,t:0,color:'rgba(200,204,214,.8)',r:3});
      }
      /* dim iz cigarete: puffs expand and leave a smoke trail */
      bullets.forEach(function(b){
        if(!b.dim)return;
        b.dimT=(b.dimT||0)+dt;
        if(Math.random()<dt*22)parts.push({x:b.x+(Math.random()-0.5)*10,y:b.y+(Math.random()-0.5)*8,
          vx:-b.vx*0.06,vy:-18-Math.random()*14,life:0.8,t:0,color:'rgba(196,196,206,.75)',r:3.5+b.dimT*3});
      });
      /* floor-wide snow handled by v39 drawSnow39 via christmasMode */
      if(isXmasFloor()&&!christmasMode)christmasMode='floor';
    }
    _update(dt);
  };
});
