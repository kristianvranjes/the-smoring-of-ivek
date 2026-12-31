"use strict";
/* ============ v39: CHRISTMAS UPDATE ============
   Bozicni Ivek (playable), Deda Mraz (3-phase final boss in the kafana
   arena), sobovi (reindeer chargers), gift projectiles/pickups and 8 new
   items. Art: alati-za-crtanje/art_christmas.py (isaac_style helpers).
   Additive only: existing floors, saves and gameplay are untouched.
   The menu button starts a short Christmas run on Floor 16, and in a full
   campaign he waits after Veliki Gazda on Floor 15, before the win. */

var CHRISTMAS39=['bozicnoPivo','poklonKafane','dedinaKapa','secernaTrska','zvoncic','rudolfovNos','vijenacSrece','vrecaPoklona'];
var ITEMDEF39={
  bozicnoPivo:['BOŽIĆNO PIVO','#c98a3a','BP','CHRISTMAS: +1 DMG, +speed. Warm, spiced, dangerous.'],
  poklonKafane:['POKLON IZ KAFANE','#3e8a4a','PK','CHRISTMAS: unwrap a random other Christmas item, free.'],
  dedinaKapa:['DEDINA KAPA','#c1272e','DK','CHRISTMAS: +1 MAX HEART, +speed. Smells of rakija and snow.'],
  secernaTrska:['ŠEĆERNA TRSKA','#e84a5a','ŠT','CHRISTMAS: faster tears, longer range. Minty.'],
  zvoncic:['ZVONČIĆ','#f0be38','ZV','CHRISTMAS: the bell charms every enemy in the room for 3s, again and again.'],
  rudolfovNos:['RUDOLFOV NOS','#e8322a','RN','CHRISTMAS: tears PIERCE, and sometimes FREEZE enemies solid.'],
  vijenacSrece:['VIJENAC SREĆE','#3e8a4a','VS','CHRISTMAS: +3 LUCK and cleared rooms pay out far more often.'],
  vrecaPoklona:['VREĆA POKLONA','#96302c','VP','CHRISTMAS: every fight room starts with 1-2 free pickups dropped from the sack.']
};
CHRISTMAS39.forEach(function(id){
  var d=ITEMDEF39[id]; ITEMS[id]={name:d[0],col:d[1],sym:d[2],desc:d[3]};
  POOL.push(id); /* treasure + shop pools, same caps/deal rules as the rest */
  var i=new Image(); i.src='assets/items/'+id+'.png'; ITEMIMG32[id]=i;
});
Object.assign(BONUS32,{
  bozicnoPivo:{dmg:1.0,spd:18}, dedinaKapa:{spd:18}, secernaTrska:{fire:55,shot:0.15}
});
BOSSINFO.dedaMraz={name:'DEDA MRAZ',hp:1700,r:70,drop:null,
  intro:'FINAL BOSS — CHRISTMAS UPDATE. The old man himself, furious, in his kafana. FAZA 1 — SOBOVI: waves of reindeer charge the room. FAZA 2 — POKLONI: exploding gifts rain on marked spots. FAZA 3 — SKOK: he leaps onto you again and again, faster and faster. Mind the shockwave gap!'};
if(typeof BOSS_SHORT!=='undefined')BOSS_SHORT.dedaMraz='DEDA MRAZ';
EN34.sob=[9,17,46,'rusher']; /* wander, telegraph (!), charge — same family as ovan */

var christmasMode=null;      /* null | 'floor' | 'campaign' */
var christmasDone=false;     /* Deda beaten this run: win may proceed */
var gifts39=[];              /* flying gift projectiles */
var snow39=[];
var bell39=0, vrecaSeen39={};
var GIFTIMG39={};
['red','blue','green','purple'].forEach(function(k){ var i=new Image(); i.src='assets/sprites/v39/gift_'+k+'.png'; GIFTIMG39[k]=i; });
var KAFANA39=new Image(); KAFANA39.src='assets/rooms/bg39_kafana.png';
var GIFT_COLS39=['red','blue','green','purple'];

function giftPickup39(x,y){
  pickups.push({type:'gift39',col:GIFT_COLS39[Math.floor(Math.random()*4)],x:x,y:y,t:Math.random()*6,drop:true});
}
function dropRandom39(x,y){
  var roll=Math.random();
  if(roll<0.4)pickups.push({type:'coin',val:Math.random()<0.3?5:3,x:x,y:y,t:0,drop:true});
  else if(roll<0.65)pickups.push({type:'heart',k:heartKind34(),x:x,y:y,t:0,drop:true});
  else if(roll<0.85)pickups.push({type:'key',x:x,y:y,t:0,drop:true});
  else pickups.push({type:'bomb',x:x,y:y,t:0,drop:true});
}

/* ---- arena entry ---- */
function setupArena39(hp){
  enemies=[]; ebullets=[]; bullets=[]; rings=[]; pools=[]; beams=[]; bossBeam=null;
  pedestals=[]; gifts39=[]; trapdoor=false;
  roomProps=roomProps.filter(function(p){return p.kind!=='table'&&p.kind!=='brazier';});
  [[168,150],[552,150],[168,420],[552,420]].forEach(function(t){
    roomProps.push({kind:'table',x:t[0],y:t[1],r:42});
  });
  roomProps.push({kind:'xmas',spr:'tree',x:110,y:285,r:24,seed:0},
    {kind:'xmas',spr:'bor0',x:612,y:285,r:24,seed:0},
    {kind:'brazier',x:110,y:150,r:16},{kind:'brazier',x:612,y:420,r:16});
  boss=makeBoss('dedaMraz'); boss.hp=hp; boss.maxHp=hp; boss.active=true;
  boss.x=W/2; boss.y=190; boss.phase=1; boss.atkCd=2.0; boss.state='idle';
  player.x=W/2; player.y=H-118; player.invuln=Math.max(player.invuln||0,1);
  bossSeen=true; state='bossintro'; introTimer=3.0;
  el('bossIntroName').innerHTML='<span class="red">DEDA MRAZ</span>';
  el('bossIntroText').textContent=BOSSINFO.dedaMraz.intro;
  if(typeof drawBossIntroArt==='function')drawBossIntroArt('dedaMraz');
  showOverlay('ovBoss'); SFX.roar(); shake=10;
  showRoomTag('🎄 DEDA MRAZ 🎄');
  updateBossBar(); updateHUD();
}
/* Menu button: a whole short run on Floor 16 (Christmas). You start without a build, so
   run37.xmas (kept in the saved run) makes everything there about as tough as Floor 2. */
var XMAS_HP=(1+RUN_BALANCE.enemyFloorHpGrowth)/(1+15*RUN_BALANCE.enemyFloorHpGrowth), XMAS_BOSS_HP=450, XMAS_ROOM=3;
function startChristmas39(){
  CHAR='bozicni'; applyCharPortrait();
  startGame(null,15); run37.xmas=true;
  ['bozicnoPivo','dedinaKapa','secernaTrska'].forEach(function(id){ applyItem(id,true); });
  player.maxHp+=2; player.hp=player.maxHp; renderItemBar(); updateHUD();
}
window.startChristmas39=startChristmas39;

/* ---- Deda Mraz AI: 3 phases by HP ---- */
function summonSob39(b,n){
  for(var i=0;i<n&&enemies.length<(run37.xmas?2:5);i++){
    var sx=clamp(b.x+(i%2?120:-120),WALL+40,W-WALL-40), sy=clamp(b.y+70,WALL+50,H-WALL-50);
    var e=makeEnemy('sob',sx,sy); e.noDrop=true; e.rest=0.7; enemies.push(e);
    burst(sx,sy,'#ffffff',10);
  }
  addText(b.x,b.y-b.r-22,'SOBOVI! 🦌','#ff9d8a',16); SFX.roar();
}
function throwGifts39(b,n){
  if(run37.xmas)n=Math.ceil(n*0.6);
  for(var i=0;i<n;i++){
    var tx=i===0?player.x:clamp(player.x+(Math.random()-0.5)*340,WALL+46,W-WALL-46);
    var ty=i===0?player.y:clamp(player.y+(Math.random()-0.5)*260,WALL+46,H-WALL-46);
    gifts39.push({x0:b.x,y0:b.y-b.r*0.4,x:tx,y:ty,t:0,dur:0.95,col:GIFT_COLS39[i%4]});
  }
  addText(b.x,b.y-b.r-22,'POKLONI! 🎁','#ffd94d',16); SFX.spit();
}
function updateDeda39(b,dt){
  b.flash=Math.max(0,b.flash-dt); b.trot+=dt*8; b.t-=dt; b.atkCd-=run37.xmas?dt*0.7:dt; /* longer breaks in the short run */
  if(b.poisonT===undefined)b.poisonT=0;
  var ang=Math.atan2(player.y-b.y,player.x-b.x), d=dist(b.x,b.y,player.x,player.y);
  b.dirX=player.x>=b.x?1:-1;
  var newPhase=b.hp>b.maxHp*0.66?1:(b.hp>b.maxHp*0.33?2:3);
  if(newPhase!==b.phase){
    b.phase=newPhase; b.state='idle'; b.atkCd=1.1; SFX.roar(); shake=Math.max(shake,12);
    burst(b.x,b.y,'#ffffff',30); burst(b.x,b.y,'#e8322a',18);
    rings.push({x:b.x,y:b.y,r:20,max:150,hitDone:false});
    addText(b.x,b.y-b.r-30,newPhase===2?'FAZA 2 — POKLONI! 🎁':'FAZA 3 — SKOK! 💥','#FFC400',20);
    if(newPhase===2)throwGifts39(b,4);
    if(newPhase===3){ b.state='slamWind'; b.t=0.65; }
    updateBossBar();
  }
  if(b.state==='idle'){
    var sp=b.phase===3?52:38;
    if(b.back39>0){ b.back39-=dt; sp=130; ang=Math.atan2(H/2-b.y,W/2-b.x); if(dist(b.x,b.y,W/2,H/2)<8)sp=0; } /* steps back after a touch, so nobody gets pinned to a wall */
    b.x+=Math.cos(ang)*sp*dt; b.y+=Math.sin(ang)*sp*dt;
    if(b.atkCd<=0){
      if(b.phase===1){ b.state='summonWind'; b.t=0.6; }
      else if(b.phase===2){
        if(Math.random()<0.72){ b.state='giftWind'; b.t=0.55; }
        else { b.state='summonWind'; b.t=0.6; }
      } else { b.state='slamWind'; b.t=Math.max(0.42,0.65-(b.slamN39||0)*0.03); }
    }
  }
  else if(b.state==='summonWind'){ b.x+=(Math.random()-0.5)*2;
    if(b.t<=0){ summonSob39(b,b.phase===1?3:2); b.state='idle'; b.atkCd=b.phase===1?3.4:2.8; } }
  else if(b.state==='giftWind'){ b.x+=(Math.random()-0.5)*2;
    if(b.t<=0){ throwGifts39(b,5); b.state='idle'; b.atkCd=2.6; } }
  else if(b.state==='slamWind'){
    b.slamX39=player.x; b.slamY39=player.y; /* telegraph tracks, locks late */
    if(b.t<=0){ b.state='slamAir'; b.t=0.5; b.jumpT=0; b.x0=b.x; b.y0=b.y; SFX.swing(); }
  }
  else if(b.state==='slamAir'){
    b.jumpT+=dt/0.5; var k=Math.min(1,b.jumpT);
    b.x=b.x0+(b.slamX39-b.x0)*k; b.y=b.y0+(b.slamY39-b.y0)*k;
    if(k>=1){
      b.slamN39=(b.slamN39||0)+1;
      shake=Math.max(shake,15); SFX.slam(); SFX.explode();
      burst(b.x,b.y,'#ffffff',26); burst(b.x,b.y,'#c9a15c',16);
      roomProps=roomProps.filter(function(p){return p.kind!=='isaac_rock'||dist(p.x,p.y,b.x,b.y)>100;}); /* the landing smashes coal */
      rings.push({x:b.x,y:b.y,r:24,max:225,hitDone:false}); /* fair ring: gap via openRing36 */
      b.back39=0.6;
      if(dist(player.x,player.y,b.x,b.y)<86&&!canFly())hurtPlayer(1);
      if(b.phase===3&&b.slamN39%3===0)throwGifts39(b,3);
      b.state='idle'; b.atkCd=Math.max(0.55,1.25-b.slamN39*0.07);
    }
  }
  b.x=clamp(b.x,WALL+b.r*0.7,W-WALL-b.r*0.7); b.y=clamp(b.y,WALL+b.r*0.7,H-WALL-b.r*0.7);
  if(b.state!=='slamAir'&&dist(b.x,b.y,player.x,player.y)<b.r*0.8+playerR()*0.85){ hurtPlayer(1); b.back39=1; }
}
function updateGifts39(dt){
  for(var i=gifts39.length-1;i>=0;i--){ var g=gifts39[i]; g.t+=dt;
    if(g.t>=g.dur){
      gifts39.splice(i,1);
      shake=Math.max(shake,7); SFX.explode();
      burst(g.x,g.y,'#ffd94d',18); burst(g.x,g.y,'#e8322a',12);
      rings.push({x:g.x,y:g.y,r:12,max:74,hitDone:true});
      if(dist(player.x,player.y,g.x,g.y)<64&&!canFly())hurtPlayer(1);
      var roll=Math.random();
      /* coal never lands next to the player and never piles up: it used to wall them into a corner */
      if(roll<0.3&&dist(player.x,player.y,g.x,g.y)>110&&roomProps.filter(function(p){return p.kind==='isaac_rock';}).length<3){ roomProps.push({kind:'isaac_rock',x:g.x,y:g.y,r:19,hp:3}); addText(g.x,g.y-34,'UGALJ! 🪨','#c9c0b0',13); }
      else if(roll>=0.3&&roll<0.5)giftPickup39(g.x,g.y);
    }
  }
}
function drawGifts39(){
  gifts39.forEach(function(g){
    var k=g.t/g.dur, x=g.x0+(g.x-g.x0)*k, y=g.y0+(g.y-g.y0)*k-Math.sin(k*Math.PI)*130;
    ctx.save();
    ctx.strokeStyle='rgba(255,60,40,.9)'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(g.x,g.y,30+Math.sin(performance.now()/70)*4,0,7); ctx.stroke();
    ctx.fillStyle='rgba(255,40,25,.18)'; ctx.beginPath(); ctx.arc(g.x,g.y,30,0,7); ctx.fill();
    ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(g.x,g.y+6,16,5,0,0,7); ctx.fill();
    var im=GIFTIMG39[g.col];
    ctx.translate(x,y); ctx.rotate(k*5.2); ctx.imageSmoothingEnabled=false;
    if(im&&im.complete&&im.naturalWidth>0)ctx.drawImage(im,-19,-19,38,38);
    else { ctx.fillStyle='#c1272e'; ctx.fillRect(-14,-14,28,28); }
    ctx.restore();
  });
  /* slam telegraph */
  var b=boss;
  if(b&&b.kind==='dedaMraz'&&(b.state==='slamWind'||b.state==='slamAir')){
    var tx=b.state==='slamWind'?player.x:b.slamX39, ty=b.state==='slamWind'?player.y:b.slamY39;
    ctx.save();
    ctx.fillStyle='rgba(255,30,20,.20)'; ctx.beginPath(); ctx.arc(tx,ty,52,0,7); ctx.fill();
    ctx.strokeStyle='rgba(255,40,25,.95)'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(tx,ty,52,0,7); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(tx,ty,44,0,7); ctx.stroke();
    ctx.restore();
  }
}
function drawSnow39(dt){
  if(!christmasMode)return;
  if(snow39.length<70&&Math.random()<0.6)
    snow39.push({x:Math.random()*W,y:-6,s:1.4+Math.random()*2.6,v:26+Math.random()*36,ph:Math.random()*6.28});
  ctx.save(); ctx.fillStyle='rgba(255,255,255,.85)';
  for(var i=snow39.length-1;i>=0;i--){ var s=snow39[i];
    s.y+=s.v*dt; s.x+=Math.sin(performance.now()/700+s.ph)*14*dt;
    if(s.y>H+6){ snow39.splice(i,1); continue; }
    ctx.beginPath(); ctx.arc(s.x,s.y,s.s,0,7); ctx.fill();
  }
  ctx.restore();
}

/* ---- hooks into existing systems (all additive) ---- */
(function(){
  var _stats=stats;
  stats=function(){
    var st=_stats();
    if(CHAR==='bozicni')st.dmg+=0.5; /* spec DMG 3.50 mapped onto game scale (Ivek 1.0, Pivek +0.5) */
    return st;
  };
  var _applyItem=applyItem;
  applyItem=function(id,silent){
    var had=has(id);
    _applyItem(id,silent);
    if(had||!has(id))return;
    if(id==='dedinaKapa'){ player.maxHp+=2; player.hp=Math.min(player.maxHp,player.hp+2); }
    if(id==='vijenacSrece')player.luck=(player.luck||0)+3;
    if(id==='zvoncic')bell39=0.1;
    if(id==='poklonKafane'){
      var rest=CHRISTMAS39.filter(function(x){return x!==id&&!has(x);});
      if(rest.length){
        var pick=rest[Math.floor(Math.random()*rest.length)];
        setTimeout(function(){ if(player&&state!=='menu'){ applyItem(pick); addText(player.x,player.y-84,'🎁 '+ITEMS[pick].name+'!','#ffd94d',15); } },650);
      } else { player.coins+=15; addText(player.x,player.y-70,'🎁 +15 KM!','#ffd94d',15); }
    }
  };
  var _onRoomCleared=onRoomCleared;
  onRoomCleared=function(){
    _onRoomCleared();
    if(CHAR==='bozicni'&&Math.random()<0.35){ /* Blagdanski duh */
      giftPickup39(player.x+(Math.random()-0.5)*70,player.y+34);
      addText(player.x,player.y-72,'🎄 BLAGDANSKI DUH!','#aef2b0',14);
    }
    if(has('vijenacSrece')&&Math.random()<0.45)dropRandom39(player.x+(Math.random()-0.5)*90,player.y+40);
  };
  var _startGame=startGame;
  startGame=function(seed,startFloor){
    christmasMode=null; christmasDone=false; gifts39=[]; snow39=[]; vrecaSeen39={}; bell39=0;
    _startGame(seed,startFloor);
  };
  var _winGame=winGame;
  winGame=function(){
    if(!christmasDone&&floorIdx>=14){
      /* campaign: Deda Mraz after Veliki Gazda, before the win */
      christmasMode='campaign';
      addText(W/2,H/2-110,'🎄 NEŠTO SE ČUJE IZ KAFANE… 🎄','#ffd94d',18);
      setupArena39(1700);
      return;
    }
    _winGame();
  };
})();

/* later-defined functions are wrapped once every script has loaded */
document.addEventListener('DOMContentLoaded',function(){
  if(typeof V31P!=='undefined'){
    var pi=new Image(); pi.src='assets/sprites/v39/p_bozicni.png'; V31P.bozicni=pi;
  }
  if(typeof V31ENEMY!=='undefined'){
    var si=new Image(); si.src='assets/sprites/v39/e_sob.png'; V31ENEMY.sob=si;
  }
  var _updateBoss=updateBoss;
  updateBoss=function(dt){
    if(boss&&boss.kind==='dedaMraz'){ updateDeda39(boss,dt); return; }
    _updateBoss(dt);
  };
  var _computeTearMods=computeTearMods;
  computeTearMods=function(){
    var m=_computeTearMods();
    if(has('rudolfovNos'))m.pierce=true;
    return m;
  };
  var _mkBullet=mkBullet;
  mkBullet=function(owner,x,y,ang,st,dmg,child){
    var b=_mkBullet(owner,x,y,ang,st,dmg,child);
    if(owner===player&&!child){
      var range=CHAR==='bozicni'?520:0; /* spec Range 6.50 */
      if(has('secernaTrska'))range=(range||560)+180;
      if(range)b.maxTravel=range;
    }
    return b;
  };
  var _damageEnemy=damageEnemy;
  damageEnemy=function(e,dmg,ang,b){
    _damageEnemy(e,dmg,ang,b);
    if(has('rudolfovNos')&&Math.random()<0.22){
      e.slowT=Math.max(e.slowT||0,2.5); e.stunT=Math.max(e.stunT||0,0.7);
      burst(e.x,e.y,'#aee9ff',8); addText(e.x,e.y-e.r-18,'❄','#aee9ff',15);
    }
  };
  var _makeEnemy=makeEnemy;
  makeEnemy=function(type,x,y){ var e=_makeEnemy(type,x,y); if(run37.xmas){ e.hp*=XMAS_HP; e.maxHp=e.hp; } return e; };
  var _makeBoss=makeBoss;
  makeBoss=function(kind){ var b=_makeBoss(kind); if(run37.xmas)b.hp=b.maxHp=XMAS_BOSS_HP; return b; };
  var _spawnRoom=spawnRoom;
  spawnRoom=function(c,r){
    var rd=roomDef(c,r); if(run37.xmas&&rd&&rd.e)rd.e=rd.e.slice(0,XMAS_ROOM);
    _spawnRoom(c,r);
    if(christmasMode){ /* keep the arena dressed on re-entry */
      roomProps=roomProps.filter(function(p){return p.kind!=='brazier';});
      [[168,150],[552,150],[168,420],[552,420]].forEach(function(t){
        if(!roomProps.some(function(p){return p.kind==='table'&&Math.abs(p.x-t[0])<4&&Math.abs(p.y-t[1])<4;}))
          roomProps.push({kind:'table',x:t[0],y:t[1],r:42});
      });
    }
    if(has('vrecaPoklona')){
      var d=roomDef(c,r), key=floorIdx+':'+c+','+r;
      if(d&&(d.t==='combat'||d.t==='boss')&&!vrecaSeen39[key]){
        vrecaSeen39[key]=true;
        var n=1+(Math.random()<0.5?1:0);
        for(var i=0;i<n;i++)dropRandom39(W/2+(i?70:-70),H/2+80);
        addText(W/2,H/2-90,'🎁 VREĆA POKLONA!','#ffd94d',15);
      }
    }
    if(has('zvoncic'))bell39=Math.min(bell39,0.4);
  };
  var _drawRoom=drawRoom;
  drawRoom=function(){
    if(christmasMode&&KAFANA39.complete&&KAFANA39.naturalWidth>0){
      ctx.fillStyle='#140808'; ctx.fillRect(-20,-20,W+40,H+40);
      ctx.save(); ctx.imageSmoothingEnabled=false;
      ctx.drawImage(KAFANA39,0,0,W,H);
      ctx.restore();
      return;
    }
    _drawRoom();
  };
  var _drawPickup=drawPickup;
  drawPickup=function(p){
    if(p.type==='gift39'){
      var bob=Math.sin(p.t*4)*3, im=GIFTIMG39[p.col];
      ctx.save(); ctx.imageSmoothingEnabled=false;
      ctx.fillStyle='rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(p.x,p.y+13,13,4,0,0,7); ctx.fill();
      if(im&&im.complete&&im.naturalWidth>0)ctx.drawImage(im,p.x-17,p.y-17+bob,34,34);
      ctx.restore();
      return;
    }
    _drawPickup(p);
  };
  var _update=update;
  update=function(dt){
    /* gift pickups collect into a random reward */
    if(player)for(var i=pickups.length-1;i>=0;i--){ var p=pickups[i];
      if(p.type==='gift39'&&dist(p.x,p.y,player.x,player.y)<playerR()+16){
        pickups.splice(i,1); SFX.chest(); burst(p.x,p.y,'#ffd94d',14);
        dropRandom39(player.x,player.y+30);
        addText(player.x,player.y-56,'🎁 POKLON!','#ffd94d',15);
      }
    }
    /* zvoncic: periodic charm — enemies stop and sway, no contact damage */
    if(has('zvoncic')&&enemies.length){
      bell39-=dt;
      if(bell39<=0){
        bell39=12; SFX.heart();
        enemies.forEach(function(e){ e.charm39=3; });
        addText(player.x,player.y-76,'🔔 ZVONČIĆ!','#ffd94d',15);
        rings.push({x:player.x,y:player.y,r:16,max:150,hitDone:true});
      }
    }
    enemies.forEach(function(e){
      if(e.charm39>0){ e.charm39-=dt; e.stunT=Math.max(e.stunT||0,0.12);
        if(Math.random()<dt*3)parts.push({x:e.x+(Math.random()-0.5)*24,y:e.y-e.r-6,vx:0,vy:-22,life:0.6,t:0,color:'#ff9ec6',r:3});
      }
    });
    var wasDeda=!!(christmasMode&&boss&&boss.kind==='dedaMraz'&&!boss.dead);
    _update(dt);
    if(state==='playing')updateGifts39(dt);
    if(wasDeda&&!boss&&!christmasDone){
      /* Deda down: skip the generic trapdoor/pedestal, go to the win */
      christmasDone=true; try{if(window.SMORING_STATS)SMORING_STATS.record('xmasWins');}catch(e){} trapdoor=false; pedestals=[]; gifts39=[];
      addText(W/2,H/2-100,'🎄 DEDA MRAZ JE PAO! SRETAN BOŽIĆ! 🎄','#aef2b0',19);
      burst(W/2,H/2,'#ffffff',40); burst(W/2,H/2,'#e8322a',26); burst(W/2,H/2,'#ffd94d',26);
      winTimer=1.6;
    }
  };
  var _render=render;
  var lastRender39=performance.now();
  render=function(){
    _render();
    var now=performance.now(), dt=Math.min(0.05,(now-lastRender39)/1000); lastRender39=now;
    if(christmasMode&&(state==='playing'||state==='bossintro'||state==='paused')){
      drawGifts39();
      drawSnow39(state==='playing'?dt:0);
    }
  };
  var btn=el('christmasBtn');
  if(btn)btn.addEventListener('click',startChristmas39);
  var card=el('charBozicni');
  if(card)card.addEventListener('click',function(){ pickChar('bozicni'); });
});
