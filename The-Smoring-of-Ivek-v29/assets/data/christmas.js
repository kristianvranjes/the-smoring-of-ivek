"use strict";
/* ============ CHRISTMAS UPDATE — full spec expansion ============
   On top of v39 (Bozicni Ivek, Deda Mraz 3 phases, sobovi, kafana arena,
   8 items, instant button): Floor 16 BOZICNA KAFANA with combat / treasure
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

/* ---- Floor 16: BOZICNA KAFANA ---- */
FLOORS.push({name:'FLOOR 16',title:'🎄 BOŽIĆNA KAFANA 🎄',wall:'#5a2d20',wall2:'#7a3a28',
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
    if(!christmasDone&&christmasMode!=='instant'&&floorIdx===14){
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
    if(idx===15)showRoomTag('🎄 FLOOR 16 — BOŽIĆNA KAFANA 🎄');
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
      /* kafana dressing: tables as cover in combat/boss, bar in shop */
      if(d&&(d.t==='combat'||d.t==='boss'||d.t==='challenge')){
        [[168,150],[552,150],[168,420],[552,420]].forEach(function(t){
          if(!roomProps.some(function(p){return p.kind==='table'&&Math.abs(p.x-t[0])<4&&Math.abs(p.y-t[1])<4;}))
            roomProps.push({kind:'table',x:t[0],y:t[1],r:42});
        });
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
      var kind=christmasMode==='instant'?'boss':(d&&XIMG.room[d.t]?d.t:'combat');
      var im=XIMG.room[kind];
      if(xOk(im)){
        ctx.fillStyle='#140808'; ctx.fillRect(-20,-20,W+40,H+40);
        ctx.save(); ctx.imageSmoothingEnabled=false;
        ctx.drawImage(im,0,0,W,H);
        ctx.restore();
        /* wreath doors on real exits */
        var nb=neighbors(room.c,room.r), locked=player?roomLocked():false;
        var doorIm=XIMG.door[locked?'shut':'open'];
        if(xOk(doorIm)){
          ctx.save(); ctx.imageSmoothingEnabled=false;
          if(nb.n)ctx.drawImage(doorIm,W/2-32,-6,64,64);
          if(nb.s)ctx.drawImage(doorIm,W/2-32,H-58,64,64);
          if(nb.w)ctx.drawImage(doorIm,-6,H/2-32,64,64);
          if(nb.e)ctx.drawImage(doorIm,W-58,H/2-32,64,64);
          ctx.restore();
        } else {
          drawDoor('n',nb.n,locked); drawDoor('s',nb.s,locked);
          drawDoor('w',nb.w,locked); drawDoor('e',nb.e,locked);
        }
        return;
      }
    }
    _drawRoom();
  };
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
  collectPedestal=function(pd){ pickupPoseT=0.9; xmasBurst(pd.x,pd.y-14,10); _collect(pd); };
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
