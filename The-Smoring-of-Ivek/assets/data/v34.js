"use strict";
/* ============ v34: strong items, visible items, hearts, deals, paths, bosses, unlocks ============
   Loaded by index.html right after the v30-v33 block; art comes from alati-za-crtanje/art34.py and art_bosses34.py. */

/* ============ ITEMS ============ */
/* id: [name, colour, symbol, description, where: t treasure / d devil / a angel / A active item] */
var ITEMDEF34={
  sumpor:['SUMPORNA RAKIJA','#96101c','SU','BRIMSTONE: hold attack to charge, release a thick beam of blood. +DMG.','d'],
  licitar:['LICITARSKO SRCE','#da222a','LS','The sacred heart. DMG x1.9, big HOMING tears, +1 heart and a full heal. Fires a little slower.','a'],
  glavaKuce:['GLAVA KUĆE','#302a36','GK','The head of the household is always right: HOMING tears with a burning halo around each one. +DMG.','a'],
  carski:['CARSKI REZ','#e2b096','CR','TEARS: baby ćevapi. They chase enemies, crawl through them and keep biting.','t'],
  noz:['BAKIN NOŽ ZA PRŠUT','#e2e6f0','BN','No more tears. The knife cuts whatever it touches; hold attack and release to throw it.','d'],
  petarda:['DOKTOR PETARDA','#e0322c','DP','TEARS: firecrackers. Slow to throw, blow up on everything.','t'],
  kolut:['LASERSKI KOLUT','#ff4038','LK','TEARS: slow laser rings that go through enemies and keep burning them.','t'],
  oko:['TREĆE OKO SOKOLOVO','#823c96','OK','One huge tear at a time. DMG x1.8, slower fire rate.','t'],
  duplo:['BAKINE NAOČALE','#5aaadc','BN','You see everything twice: one extra tear per shot.','t'],
  mreza:['PAUK IZ PODRUMA','#302a36','PP','Four tears at once. Slower fire rate.','t'],
  kupus:['GLAVICA KUPUSA','#92c45a','GK','DMG x1.35. It simply is that good.','t'],
  vrganj:['ČAROBNI VRGANJ','#a85c30','ČV','ALL STATS UP. DMG x1.35, +1 heart, full heal, and you get bigger.','t'],
  muha:['BIJESNA MUHA','#302a36','BM','FAMILIAR: circles you, eats enemy shots and bites whoever comes close.','t'],
  stolnjak:['BAKIN SVETI STOLNJAK','#f0eee8','SS','Blocks the first hit in every room.','a'],
  necak:['NEĆAK IZ PAKLA','#9c3e48','NP','FAMILIAR: a little devil that shoots together with you.','d'],
  crniSomun:['CRNI SOMUN','#302a36','CS','+2 BLACK hearts and +DMG.','d'],
  kosa:['KOSA','#c4c8d4','KO','TEARS go through everything. DMG x1.2 and +DMG.','d'],
  burek3:['BUREK OD PREKJUČER','#aaa654','B3','TEARS: poisonous and explosive, with a lot more DMG. Slower fire rate.','t'],
  tromiSat:['TROMI SAT','#f0be38','TS','Enemies and bosses move slower, for the whole run.','t'],
  macka:['MAČJI ŽIVOT','#302a36','MŽ','One extra life: get up again with one heart.','t'],
  soja:['SOJINO MLIJEKO','#e2eed6','SM','A firehose of tiny weak tears.','t'],
  kocka6:['KOCKA ŠESTICA','#d42c2c','K6','ACTIVE: changes every item in the room into another one.','A'],
  kockaInf:['BESKONAČNA KOCKA','#4a3a96','K∞','ACTIVE: a different die after every use.','A'],
  crniBlok:['CRNI NOTES','#302a36','CN','ACTIVE: a lot of extra DMG for 25 seconds.','D'],
  racun:['RAČUN IZ KAFANE','#f0eee8','RK','ACTIVE: everyone in the room reads the bill and gets badly hurt.','A'],
  hitniBurek:['EMERGENCY BUREK','#dea042','EB','ACTIVE: heals one heart and knocks enemies back.','']
};
/* active items: rooms needed to recharge */
var ACT34={hitniBurek:4,kocka6:5,kockaInf:3,crniBlok:3,racun:4};
Object.keys(ITEMDEF34).forEach(function(id){
  var d=ITEMDEF34[id]; ITEMS[id]={name:d[0],col:d[1],sym:d[2],desc:d[3]};
  if(d[4]==='t'||d[4]==='A')POOL.push(id);
  if(d[4]==='d'||d[4]==='D')DEVIL_POOL.push(id);
  if(d[4]==='a')ANGEL_POOL.push(id);
});
/* every item now has its own icon */
Object.keys(ITEMS).forEach(function(id){ if(!FOODIMG[id]&&!ITEMIMG32[id]){ var i=new Image(); i.src='assets/items/'+id+'.png'; ITEMIMG32[id]=i; } });
Object.assign(BONUS32,{sumpor:{dmg:0.6},licitar:{dmg:0.5,shot:-0.15},glavaKuce:{dmg:0.5,shot:-0.1},carski:{dmg:0.3},noz:{dmg:0.3},petarda:{dmg:0.6},kolut:{dmg:0.2},
  oko:{dmg:0.4},kupus:{dmg:0.3},vrganj:{dmg:0.3,spd:12,fire:15},necak:{dmg:0.1},crniSomun:{dmg:0.6},kosa:{dmg:0.5},burek3:{dmg:1.2},soja:{dmg:0}});
/* multipliers go on top of the soft cap, like žanrovski; the total is limited so bosses stay fights */
var MUL34={licitar:[1.9,1.15],oko:[1.8,1.7],kupus:[1.35,1],vrganj:[1.35,1],kosa:[1.2,1],soja:[0.28,0.3],petarda:[1.3,2],mreza:[0.8,1.5],burek3:[1.15,1.7],carski:[1,1.4],kolut:[0.8,1.5]};
function mult34(){
  var d=1,f=1; for(var id in MUL34)if(has(id)){ d*=MUL34[id][0]; f*=MUL34[id][1]; }
  var x=mult35(); d*=x.dmg; f*=x.fire;
  return {dmg:Math.min(d,2),fire:Math.min(f,3),min:has('soja')?80:200};
}
var FORMS34=['petarda','carski','kolut']; /* items that change what a tear IS; first owned one gives the shape, effects add up */
function mods34(m){
  if(has('sumpor'))m.beam=true;
  m.count=Math.max(m.count,has('mreza')?4:1)+(has('duplo')?1:0);
  if(has('licitar')||has('glavaKuce')||has('carski'))m.homing=true;
  if(has('kosa')||has('carski')||has('kolut'))m.pierce=true;
  if(has('petarda')||has('burek3'))m.explode=true;
  if(has('burek3'))m.poison=true;
  m.sizeMul=Math.max(m.sizeMul,has('oko')?1.8:1,has('licitar')?1.3:1)*(has('soja')?0.6:1);
  var form=FORMS34.filter(has)[0];
  if(form)m.kind=form;
  else if(m.kind==='tear'||m.kind==='holy')m.kind=has('licitar')?'licitar':has('glavaKuce')?'glavaKuce':has('sumpor')?'sumpor':m.kind;
  return mods35(m);
}
var TEARCOL34={sumpor:'#c8141e',licitar:'#ff5a62',glavaKuce:'#fff2b8',petarda:'#e0322c',carski:'#8a4b1d',kolut:'#ff4038'};
/* shot fan for any number of tears */
function shotOffs34(n){ if(n===3)return [0,-0.17,0.17]; var o=[]; for(var i=0;i<n;i++)o.push((i-(n-1)/2)*0.13); return o.length>1?o:[0]; }
/* every tear after the first adds half a tear of damage, shared evenly by the whole fan */
function multiDmg34(n){ return (1+(n-1)*0.5)/n; }
/* extra behaviour of a fresh tear */
function dress34(b){
  if(has('carski')){ b.life34=2.6; b.tick34=0.3; b.vx*=0.55; b.vy*=0.55; }
  if(has('kolut')){ b.life34=Math.max(b.life34||0,2.2); b.tick34=0.25; b.r=Math.max(b.r,24); b.vr=b.r; b.vx*=0.6; b.vy*=0.6; }
  if(b.life34&&CHAR!=='garfield')b.maxTravel=0; /* these live by time instead of range */
  if(has('petarda')){ b.vx*=0.75; b.vy*=0.75; b.vr=Math.max(b.vr,13); }
  if(has('glavaKuce'))b.aura34=44;
  if(tf35('rostilj'))b.fdot=true;
  return b;
}
function drawBullet34(b){
  var k=b.kind; if(FORMS34.indexOf(k)<0&&!b.aura34)return false;
  ctx.save(); ctx.translate(b.x,b.y);
  if(b.aura34){ ctx.fillStyle='rgba(255,240,170,.20)'; ctx.beginPath(); ctx.arc(0,0,b.aura34,0,7); ctx.fill(); ctx.strokeStyle='rgba(255,236,150,.75)'; ctx.lineWidth=2; ctx.stroke(); }
  if(FORMS34.indexOf(k)<0){ ctx.restore(); return false; }
  ctx.strokeStyle='#160a0a'; ctx.lineWidth=2.5;
  if(k==='kolut'){ ctx.lineWidth=9; ctx.strokeStyle='rgba(110,8,16,.9)'; ctx.beginPath(); ctx.arc(0,0,b.r,0,7); ctx.stroke(); ctx.lineWidth=5; ctx.strokeStyle='#ff4038'; ctx.stroke(); ctx.lineWidth=2; ctx.strokeStyle='#ffd0c8'; ctx.stroke(); }
  else if(k==='petarda'){ ctx.rotate(runTime*9+b.seed); ctx.fillStyle='#e0322c'; ctx.fillRect(-6,-10,12,20); ctx.strokeRect(-6,-10,12,20); ctx.fillStyle='#f0be38'; ctx.fillRect(-6,-3,12,4); ctx.fillStyle=Math.floor(runTime*20)%2?'#fff2a0':'#ff9628'; ctx.fillRect(-2,-16,5,5); }
  else { var w=Math.sin(runTime*14+b.seed)*2; ctx.scale(b.vx<0?-1:1,1); ctx.fillStyle='#8a4b1d'; ctx.beginPath(); ctx.ellipse(0,w*0.4,13,8,0,0,7); ctx.fill(); ctx.stroke(); ctx.fillStyle='#160a0a'; ctx.fillRect(3,-4,4,5); ctx.fillRect(9,-4,3,5); ctx.fillStyle='#fff'; ctx.fillRect(3,-4,2,2); ctx.fillStyle='#c97a4a'; ctx.fillRect(-9,-4,5,2); }
  ctx.restore(); return true;
}
function hitArea34(x,y,r,dmg){ /* small repeated damage without knockback or numbers */
  enemies.forEach(function(e){ if(dist(e.x,e.y,x,y)<r+e.r){ e.hp-=dmg; e.flash=Math.max(e.flash||0,0.05); } });
  if(bossOk32()&&dist(boss.x,boss.y,x,y)<r+boss.r*0.8)damageBoss(dmg);
}
var fam34={x:0,y:0,cd:0,ang:0}, knife34={out:0,back:false,charge:0,tick:0};
function update34(dt,st){
  update35(dt,st);
  for(var i=bullets.length-1;i>=0;i--){ var b=bullets[i];
    if(b.life34!==undefined){ b.life34-=dt; if(b.life34<=0){ burst(b.x,b.y,tearColorOf(b),4); if(b.explode)explode(b.x,b.y,b.dmg); bullets.splice(i,1); continue; } }
    if(b.tick34){ b.tk34=(b.tk34||0)+dt; if(b.tk34>=b.tick34){ b.tk34=0; b.hitSet=null; } }
    if(b.aura34)hitArea34(b.x,b.y,b.aura34,st.dmg*1.6*dt);
  }
  if(has('muha')){ player.flyA=(player.flyA||0)+dt*3.4; var fx1=player.x+Math.cos(player.flyA)*56, fy1=player.y-8+Math.sin(player.flyA)*44; player.flyX=fx1; player.flyY=fy1;
    for(var j=ebullets.length-1;j>=0;j--)if(dist(ebullets[j].x,ebullets[j].y,fx1,fy1)<22){ burst(ebullets[j].x,ebullets[j].y,'#c8e0f0',3); ebullets.splice(j,1); }
    hitArea34(fx1,fy1,12,(1.5+floorIdx*0.5)*dt*2); }
  if(has('necak')){ if(dist(fam34.x,fam34.y,player.x,player.y)>300){ fam34.x=player.x; fam34.y=player.y; }
    follow(fam34,player.x+30,player.y-26,210,dt); fam34.cd-=dt;
    if(player.firing&&fam34.cd<=0){ fam34.cd=st.fireMs/1000; bullets.push(mkBullet(player,fam34.x,fam34.y,player.aimAng||0,st,st.dmg*0.6,true)); } }
}
/* the ham knife: held in front, or thrown and coming back */
function updateKnife34(dt,st,firing,ang,pr){
  var k=knife34, need=clamp(st.fireMs*1.45,250,900)/1000;
  if(k.out>0||k.back){ k.dist+=(k.back?-1:1)*620*dt; k.x=player.x+Math.cos(k.ang)*(pr+12+Math.max(0,k.dist)); k.y=player.y+Math.sin(k.ang)*(pr+12+Math.max(0,k.dist));
    if(!k.back&&(k.dist>=k.out||k.x<WALL||k.x>W-WALL||k.y<WALL||k.y>H-WALL))k.back=true;
    if(k.back&&k.dist<=0){ k.back=false; k.out=0; k.charge=0; }
  } else {
    k.ang=ang; k.x=player.x+Math.cos(ang)*(pr+16); k.y=player.y+Math.sin(ang)*(pr+16);
    if(firing)k.charge=Math.min(need,k.charge+dt);
    else if(k.charge>0){ if(k.charge>=need*0.35){ k.out=120+330*k.charge/need; k.dist=0; SFX.swing(); if(brim37()&&k.charge>=need*0.99)blade37={n:14,t:0,a:ang}; } k.charge=0; }
  }
  player.charge=k.charge; player.brimNeed=need; /* reuse the charge bar */
  k.tick-=dt; if(k.tick>0)return; k.tick=0.12;
  var d=st.dmg*(k.out>0||k.back?1.2:0.56), m=computeTearMods(), hit={poison:m.poison,slow:m.slow,fdot:false,crush:false,kind:'tear'}, any=false;
  enemies.forEach(function(e){ if(dist(e.x,e.y,k.x,k.y)<18+e.r){ damageEnemy(e,d,k.ang,hit); any=true; } });
  if(bossOk32()&&dist(boss.x,boss.y,k.x,k.y)<18+boss.r*0.85){ damageBoss(d); any=true; if(m.poison)boss.poisonT=2; }
  roomProps.slice().forEach(function(p){ if(isBreakable(p)&&dist(p.x,p.y,k.x,k.y)<16+p.r)shotProp(p); });
  if(any&&m.explode)explode(k.x,k.y,d);
}
function drawOver34(){
  drawOver35();
  if(has('noz')&&ITEMIMG32.noz.complete){ var k=knife34; if(k.x!==undefined){ ctx.save(); ctx.translate(k.x,k.y); ctx.rotate(k.ang+Math.PI/4); ctx.imageSmoothingEnabled=false; ctx.drawImage(ITEMIMG32.noz,-22,-22,44,44); ctx.restore(); } }
  if(has('muha')&&player.flyX!==undefined)drawFam34('muha',player.flyX,player.flyY);
  if(has('necak'))drawFam34('necak',fam34.x,fam34.y+Math.sin(runTime*4)*3);
}

/* ============ ITEMS ARE VISIBLE ============
   As in Isaac, each item owns a transparent costume layer. The newest few per body part (MAX34)
   are drawn on the character together. Layers have a slot (hat, eyes, neck, hand...); items that share a slot are
   shifted or stacked so that none of them is hidden. */
var COSTIMG34=new Image(); COSTIMG34.src='assets/sprites/v34/costumes34.png';
var CHEST34=[[0,0],[-7,1],[7,1],[-3,6],[4,6],[-11,3],[11,3],[0,-5],[-7,-5],[7,-5],[0,10],[-9,8],[9,8]];
var HANDS34=[[9,2],[-9,2],[15,-3],[-15,-3],[20,-11],[-20,-11],[13,-16],[-13,-16]];
var LAYER34={back:['tfb','back','backT'],body:['foot','shoulder','body','waist','neck','badge'],
  head:['tfh','tears2','tears','cheek','face','eyeC','nose','mouth','mouthL','eyeL','eyeR','glasses','mouthR','brow','browL','browR','leaf','horn2','ear','earL','earR','horn','hair','cat','hat','halo'],hand:['hand']};
/* how many costumes show at once per part of the body; the rest still work, they are just not drawn */
var AREA34={neck:'chest',badge:'chest',body:'chest',waist:'chest',shoulder:'back',backT:'back',leaf:'ear',horn2:'horn',earL:'ear',earR:'ear',brow:'eye',browL:'eye',browR:'eye',glasses:'eye',eyeL:'eye',eyeR:'eye',eyeC:'eye',tears:'face',tears2:'face',cheek:'face',nose:'face',mouth:'face',mouthL:'face',mouthR:'face'};
var MAX34={hat:2,chest:2,hand:2};
var SHIFT34={back:[0,-9],backT:[0,0],shoulder:[0,3],waist:[0,-4],foot:[0,0],mouth:[0,3],mouthL:[2,2],tears2:[4,4],earL:[-2,-9],earR:[3,9],hair:[0,0],halo:[0,-8]};
function costumes34(){
  var chest=0,hand=0,hat=0,n={},used={},out=[];
  Object.keys(player.owned).concat(Object.keys(player.tf||{}).map(function(k){return 'tf_'+k;})).reverse().filter(function(id){ /* only the newest few, or Ivek disappears under them */
    var c=COST34[id]; if(!c||c[1]==='orbit')return false; var s=AREA34[c[1]]||c[1]; used[s]=(used[s]||0)+1; return used[s]<=(MAX34[s]||1);
  }).reverse().forEach(function(id){
    var c=COST34[id];
    var s=c[1], x=0, y=0, i=n[s]=(n[s]===undefined?0:n[s]+1);
    if(s==='neck'||s==='badge'){ var q=CHEST34[chest++%CHEST34.length]; x=q[0]; y=q[1]; }
    else if(s==='hand'){ var h=HANDS34[hand++%HANDS34.length]; x=h[0]; y=h[1]; }
    else if(s==='hat'){ y=-hat; hat+=c[2]; }
    else if(SHIFT34[s]){ x=SHIFT34[s][0]*i; y=SHIFT34[s][1]*i; }
    out.push({id:id,row:c[0],slot:s,x:x,y:y});
  });
  out.forEach(function(o){ if(o.slot==='halo')o.y-=hat; }); /* halos float above the whole pile of hats */
  return out;
}
function drawCostumes34(list,layer,dir,k,bob){ /* dir: 0 down, 1 right, 2 up, 3 left */
  if(!v31Ok(COSTIMG34))return;
  LAYER34[layer].forEach(function(slot){ list.forEach(function(o){
    if(o.slot!==slot)return;
    var side=dir===1||dir===3; ctx.save(); if(dir===3)ctx.scale(-1,1);
    ctx.drawImage(COSTIMG34,(side?1:dir===2?2:0)*64,o.row*64,64,64,(-32+o.x*(side&&slot!=='hand'?0.5:1))*k,(-61+o.y)*k+bob,64*k,64*k); ctx.restore();
  }); });
}
function drawFam34(id,x,y){ if(!v31Ok(COSTIMG34))return; ctx.save(); ctx.imageSmoothingEnabled=false; ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x,y+20,9,3,0,0,7); ctx.fill(); ctx.drawImage(COSTIMG34,12,COST34[id][0]*64+16,40,40,x-45,y-45,90,90); ctx.restore(); }
/* eaten food hangs on a garland across the belly, one bead per food, the last eight */
function drawBeads34(k){
  Object.keys(player.foodsEaten||{}).slice(-8).forEach(function(id,i){ var x=(-7+(i%8)*2)*k, y=(-13+Math.floor(i/8)*2.4+Math.sin((i%8)/7*Math.PI)*2)*k;
    ctx.fillStyle='#160a0a'; ctx.fillRect(x-0.4*k,y-0.4*k,2.3*k,2.3*k); ctx.fillStyle=FOODCOL34[id]||'#c97a2e'; ctx.fillRect(x,y,1.5*k,1.5*k); });
}

/* ============ ACTIVE ITEM SLOT ============ */
var DICE34=['D6','D20','D1','D8','D4'];
function equipAct34(id,quiet,cd){
  var old=player.act||'hitniBurek';
  player.act=id; ACTIVE_ROOMS=ACT34[id]; if(!quiet){
    pickups.push({type:'act',id:old,cd:player.activeCd,x:clamp(player.x,WALL+30,W-WALL-30),y:clamp(player.y+34,WALL+30,H-WALL-30),t:0,wait:true}); /* the old one stays on the floor, as u žanru */
    player.activeCd=cd||0; SFX.item(); showItemToast(ITEMS[id],id); try{SaveSys.recordItem(id);}catch(e){} }
  var ic=el('activeIcon'); if(ic){ ic.src='assets/items/'+id+'.png'; ic.alt=ITEMS[id].name+' — active item'; }
  var nm=document.querySelector('#activePanel .aname'); if(nm)nm.innerHTML='<span class="akey">Q</span>'+ITEMS[id].name+(id==='kockaInf'?' — '+(player.die||'D6'):'');
}
function rerollRoom34(){ /* D6 */
  var n=0, key=floorIdx+':'+room.c+','+room.r;
  pedestals.forEach(function(p){
    if(p.item.indexOf('__')===0)return;
    var id=p.deal?dealPick34(p.deal==='heart'?DEVIL_POOL:ANGEL_POOL,1,pedestals.map(function(q){return q.item;}))[0]:nextPoolItem(); if(!id)return;
    p.item=id; n++; burst(p.x,p.y-20,'#ff5a5a',14);
    if(p.deal)p.priceAmt=dealPrice34(id); else roomItemAssign[p.ak||key+(p.bossDrop?':boss':'')]=id;
  });
  return n;
}
function useDie34(d){
  if(d==='D6')return rerollRoom34()>0;
  if(d==='D20'){ var a=pickups.filter(function(p){return p.type!=='food'&&p.type!=='act'&&p.type!=='trk';}); a.forEach(function(p){ p.type=['coin','heart','key','bomb'][Math.floor(Math.random()*4)]; p.val=p.type==='coin'&&Math.random()<0.3?5:1; p.k=p.type==='heart'?heartKind34():undefined; burst(p.x,p.y,'#8cf0ff',6); }); return a.length>0; }
  if(d==='D1'){ var o=pickups.filter(function(p){return p.type!=='food'&&p.type!=='act';}); if(!o.length)return false; var q=o[Math.floor(Math.random()*o.length)]; pickups.push(Object.assign({},q,{x:clamp(q.x+26,WALL+16,W-WALL-16)})); return true; }
  if(d==='D8'){ player.tempDmg=0.4+Math.random()*1.6; player.tempDmgT=40; player.tempSpd=Math.random()*40; player.tempSpdT=40; player.tempFire=Math.random()*70; player.tempFireT=40; return true; }
  /* D4: every passive becomes another one */
  var ids=Object.keys(player.owned); if(!ids.length)return false;
  player.owned={}; ids.forEach(function(old){ var id=nextPoolItem(); while(id&&ACT34[id])id=nextPoolItem(); if(id)applyItem(id,true); else player.owned[old]=true; }); renderItemBar(); return true;
}
/* returns false for the classic burek, which keeps its old code */
function useAct34(){
  var id=player.act||'hitniBurek'; if(id==='hitniBurek')return false;
  var ok=true, st=stats();
  if(id==='kocka6')ok=useDie34('D6');
  if(id==='kockaInf'){ var d=player.die||'D6'; ok=useDie34(d); if(ok){ addText(player.x,player.y-60,d+'!','#8cf0ff',20); player.die=DICE34[Math.floor(Math.random()*DICE34.length)]; equipAct34(id,true); } }
  if(id==='gusle')gusle35();
  if(id==='crniBlok'){ player.tempDmg=3; player.tempDmgT=25; addText(player.x,player.y-60,'+DMG!','#ff5a5a',20); }
  if(id==='racun'){ enemies.slice().forEach(function(e){ damageEnemy(e,12+floorIdx*6,0,null); }); if(bossOk32())damageBoss(40+floorIdx*9); shake=14; addText(player.x,player.y-60,'THE BILL, PLEASE!','#fff6dd',20); }
  if(!ok){ addTextOnce(player.x,player.y-60,'NOTHING TO CHANGE HERE','#c9c0b0',14); return true; }
  player.activeCd=ACTIVE_ROOMS; SFX.item(); burst(player.x,player.y,'#8cf0ff',18); updateHUD(); return true;
}

/* ============ HEARTS ============
   Red containers stay in maxHp/hp. player.xh holds soul/black/bone hearts in pickup order, lost from the
   right first; an eternal half heart guards the red ones; gold hearts pay out when a heart breaks. */
var HEART34={}; ['red','soul','black','eternal','gold','bone'].forEach(function(k){ var i=new Image(); i.src='assets/sprites/v34/heart_'+k+'.png'; HEART34[k]=i; });
var HEARTTXT34={soul:['+SOUL HEART','#8cc4ff'],black:['+BLACK HEART','#c0a8d8'],eternal:['ETERNAL HEART','#ffffff'],gold:['+GOLD HEART','#ffd94d'],bone:['+BONE HEART','#efe4c8']};
function heartSlots34(){ return player.maxHp/2+player.xh.length; }
function heartKind34(){ var r=Math.random(); return r<0.70?'red':r<0.83?'soul':r<0.89?'black':r<0.93?'gold':r<0.97?'eternal':'bone'; }
function hearts34(){ return player.hp+player.xh.reduce(function(s,h){return s+h.v+(h.k==='bone'&&!h.v?1:0);},0); }
function canHeart34(k){
  if(!k||k==='red')return player.hp<player.maxHp||player.xh.some(function(h){return h.k==='bone'&&h.v<2;});
  if(k==='gold')return player.gold<heartSlots34();
  if(k==='eternal')return player.eternal===0||heartSlots34()<12;
  return heartSlots34()<12||(k!=='bone'&&player.xh.some(function(h){return h.k!=='bone'&&h.v===1;}));
}
function addHeart34(k){
  if(!canHeart34(k))return false;
  if(!k||k==='red'){ var left=2, r=Math.min(left,player.maxHp-player.hp); player.hp+=r; left-=r; player.xh.forEach(function(h){ if(h.k==='bone'){ var a=Math.min(left,2-h.v); h.v+=a; left-=a; } }); return true; }
  if(k==='gold'){ player.gold++; return true; }
  if(k==='eternal'){ if(player.eternal){ player.eternal=0; player.maxHp+=2; player.hp=Math.min(player.maxHp,player.hp+2); } else player.eternal=1; return true; }
  if(k==='bone'){ player.xh.push({k:'bone',v:0}); return true; }
  var half=player.xh.filter(function(h){return h.k!=='bone'&&h.v===1;})[0], n=2; if(half){ half.v=2; n=1; }
  if(heartSlots34()<12)player.xh.push({k:k,v:n}); return true;
}
function loseHearts34(dmg,self){
  while(dmg-->0){
    var h=player.xh[player.xh.length-1], broke=false;
    if(h){ if(h.v>0){ h.v--; if(!h.v&&h.k!=='bone')broke=true; } else broke=true;
      if(broke){ player.xh.pop(); if(h.k==='black')blackBlast34(); } }
    else if(player.eternal){ player.eternal=0; }
    else { player.hp--; if(player.hp%2===0)broke=true; if(!self){ player.redF=true; player.redB=true; } }
    if(broke&&player.gold>0){ player.gold--; for(var i=0;i<5;i++)pickups.push({type:'coin',val:1,x:player.x+(Math.random()-0.5)*70,y:player.y+(Math.random()-0.5)*60,t:0,drop:true}); enemies.forEach(function(e){ if(dist(e.x,e.y,player.x,player.y)<130)e.stunT=2.5; }); burst(player.x,player.y,'#ffd94d',24); }
  }
  player.hp=Math.max(0,player.hp);
}
function blackBlast34(){ shake=Math.max(shake,14); burst(player.x,player.y,'#7a4ab0',40); rings.push({x:player.x,y:player.y,r:20,max:330,hitDone:true}); enemies.slice().forEach(function(e){ damageEnemy(e,10+floorIdx*5,Math.atan2(e.y-player.y,e.x-player.x),null); }); if(bossOk32())damageBoss(24+floorIdx*6); }
/* true when he is really dead; an extra life gets used up here */
function dead34(){
  if(hearts34()>0)return false;
  if(player.lives34>0){ player.lives34--; player.maxHp=Math.max(2,player.maxHp); player.hp=2; player.invuln=3; burst(player.x,player.y,'#ffffff',40); SFX.heart(); addText(player.x,player.y-70,'NINE LIVES! EIGHT TO GO...','#fff6dd',18); return false; }
  return true;
}
function newRunHearts34(p){ p.xh=[]; p.eternal=0; p.gold=0; p.lives34=0; p.redF=false; p.redB=false; p.act='hitniBurek'; p.die='D6'; p.mantle34=false; p.tf={}; knife34.out=0; knife34.back=false; knife34.charge=0; return p; }
function block34(){ if(!has('stolnjak')||!player.mantle34)return false; player.mantle34=false; player.invuln=1.2; SFX.buy(); addText(player.x,player.y-52,'THE TABLECLOTH TOOK IT!','#ffffff',15); burst(player.x,player.y,'#ffffff',14); return true; }
function heartsHtml34(){
  function one(k,f,cls){ return '<span class="heart '+(cls||'')+'"><img class="hbase" src="assets/sprites/v34/heart_'+(k==='bone'?'bone':'red')+'.png" alt=""'+(k==='bone'?' style="filter:none"':'')+'/><span class="fill" style="width:'+f*50+'%"><img src="assets/sprites/v34/heart_'+(k==='bone'?'red':k)+'.png" alt=""/></span></span>'; }
  var all=[]; for(var i=0;i<player.maxHp/2;i++)all.push(['red',clamp(player.hp-i*2,0,2)]);
  if(player.eternal)all.push(['eternal',1]);
  player.xh.forEach(function(h){all.push([h.k,h.v]);});
  return all.map(function(a,i){ return one(a[0],a[1],i>=all.length-player.gold?'gold34':''); }).join('');
}
function onItem34(id){
  if(id==='licitar'||id==='vrganj'){ player.maxHp+=2; player.hp=player.maxHp; }
  if(id==='crniSomun'){ addHeart34('black'); addHeart34('black'); }
  if(id==='macka')player.lives34++;
  if(id==='stolnjak')player.mantle34=true;
  if(id==='necak'){ fam34.x=player.x; fam34.y=player.y; }
  onItem35(id);
  if(Object.keys(player.owned).length>=10)ach34('stol');
}
function onRoom34(d){ if(!player)return; onRoom35(); player.mantle34=has('stolnjak'); if(knife34.out>0||knife34.back)knife34.charge=0; knife34.out=0; knife34.back=false; if(d.t==='boss')player.redB=false;
  if(curFloor().alt==='hell'&&d.t==='combat')[[.2,.24],[.8,.76],[.22,.78]].forEach(function(q){ pools.push({x:fx(q[0]),y:fy(q[1]),r:30,t:1e9,col:'#e8501e'}); }); }
function onFloor34(){ onFloor35(); player.redF=false; player.redB=false; if(player.eternal){ player.eternal=0; player.maxHp+=2; player.hp=Math.min(player.maxHp,player.hp+2); addText(W/2,H/2-90,'ETERNAL HEART: +1 HEART CONTAINER','#ffffff',15); } }

/* ============ DEVIL AND ANGEL ROOMS, ISAAC RULES ============
   Chance: 1% +25% (no red damage in the boss fight) +45% (none on the whole floor), cut to 25% / 50% when a
   door already opened one / two floors ago. The first door is always the devil's. After that it can be the
   angel's, as long as nothing was ever bought from the devil. */
function dealChances34(){
  if(!player||floorIdx===0)return {devil:0,angel:0};
  var luck=player.luck||0, p=0.01+(player.redB?0:0.25)+(player.redF?0:0.45)+(dealState.devilBonus||0)+luck*0.02;
  var gap=dealState.last===undefined?99:floorIdx-dealState.last; p*=gap<2?0.25:gap===2?0.5:1; p=clamp(p,0,1);
  var a=(dealState.last!==undefined&&!dealState.devilTaken)?1-0.5*(1-Math.min(0.9,(dealState.angelBonus||0)+luck*0.03)):0;
  return {devil:p*(1-a),angel:p*a};
}
function rollDeal34(){ var c=dealChances34(), r=Math.random(), t=r<c.devil?'devil':r<c.devil+c.angel?'angel':null; if(t)dealState.last=floorIdx; return t; }
var COST2_34={matijaCard:1,sumpor:1,noz:1,necak:1}; /* the best deals cost two hearts */
function dealPrice34(id){ return COST2_34[id]?2:1; }
function dealPick34(pool,n,not){ return shuffle(pool.filter(function(id){return !has(id)&&player.act!==id&&!locked34(id)&&(!not||not.indexOf(id)<0);})).slice(0,n); }
function dealPay34(n,dry){ /* pays n containers, or soul hearts when there are none; false when he cannot */
  var souls=player.xh.filter(function(h){return h.k!=='bone';}).length, red=Math.min(n,player.maxHp/2), soul=player.maxHp===0?3:(n-red)*2;
  if(souls<soul||(red*2>=player.maxHp&&player.xh.length-soul<=0))return false; /* never sells the last heart */
  if(dry)return true;
  player.maxHp-=red*2; player.hp=Math.min(player.hp,player.maxHp);
  for(var i=player.xh.length-1;i>=0&&soul>0;i--)if(player.xh[i].k!=='bone'){ player.xh.splice(i,1); soul--; }
  return true;
}
function dealLabel34(pd){ return pd.deal!=='heart'?'FREE — PICK ONE':player.maxHp===0?'3 SOUL HEARTS':pd.priceAmt+' ♥ CONTAINER'+(pd.priceAmt>1?'S':''); }
function buildDeal34(kind){
  var devil=kind==='deal_devil', ids=dealPick34(devil?DEVIL_POOL:ANGEL_POOL,devil?3:2);
  if(devil)roomProps.push({kind:'brazier',x:W/2-170,y:128,r:16},{kind:'brazier',x:W/2+170,y:128,r:16});
  ids.forEach(function(id,i){ pedestals.push({item:id,x:W/2+(i-(ids.length-1)/2)*170,y:H/2+30,price:0,t:0,deal:devil?'heart':'free',priceAmt:devil?dealPrice34(id):0,holdT:0}); });
}
function takeDeal34(pd,i){
  if(pd.deal==='heart'){ if(!dealPay34(pd.priceAmt)){ addTextOnce(pd.x,pd.y-46,'NOT ENOUGH HEARTS','#E93323',14); pd.holdT=0; return; } dealState.devilTaken=true; pedestals.splice(i,1); }
  else { dealState.angelTaken=true; pedestals=pedestals.filter(function(q){return !q.deal;}); } /* one free gift, the rest vanish */
  collectPedestal(pd); check34();
}

/* ============ PATHS ============
   Every chapter ends with a fixed main boss (floors 6, 9, 12, 15); the floors between them have a random boss
   from their own pool. After floors 1, 3, 6, 9 and 12 a second way down opens. */
var FIXED34={5:'pecenje',8:'pasuljFilip',11:'kafanaKing',14:'velikiGazda'};
var MAIN34=[{from:0,pool:['burek','jogurt','cevap','sarmaBoss','krofna','ajvar']},{from:6,pool:['plenkovic','milanovic','inspektor']},{from:9,pool:['savaSom','queueWarden','tramvaj']},{from:12,pool:['mostGuardian','pobednik','zmajLj']}];
var HP34=[210,280,340,400,560,850,1000,1100,1450,1250,1500,1750,1900,2150,2500];
var FORKS34={0:['sewer'],2:['box'],5:['house'],8:['space'],11:['cath','hell']};
var PATHS34={
  sewer:{span:[1,2],label:'KANALIZACIJA',cost:['keys',1,'1 KEY'],bosses:['stakor','masnoca'],title:['THE SEWER','THE SEWER, DEEPER'],wall:'#3a604a',wall2:'#4c7a5e',fa:'#243c2e',fb:'#182a20',
    text:['You pry the grate open and climb down. Everything the city flushed is down here, and it has teeth.','The water is higher and the smell has a crown on.'],
    names:'DRAIN 1,OVERFLOW,GREASE TRAP,RUSTY PIPE,THE BEND,RAT NEST,SLUDGE HALL,OLD PUMP,WET STAIRS,THE FILTER,DARK CANAL,LOST SLIPPER',tier:{easy:['zohar','v27_rat','zaba'],mid:['mutljag','boca','rusalka'],hard:['krokodil','kuga']}},
  box:{span:[3,4],label:'KUTIJA',cost:['bombs',1,'1 BOMB'],bosses:['kutijas','lutka'],title:['THE BOX','THE BOTTOM OF THE BOX'],wall:'#96704a',wall2:'#b48a5e',fa:'#6e5234',fb:'#523c26',
    text:['A cardboard box, much bigger on the inside. Somebody packed it in anger.','THIS SIDE UP, says the wall. The arrow points at you.'],
    names:'FRAGILE,THIS SIDE UP,BUBBLE WRAP,LOST TOYS,TAPE GUN,FALSE BOTTOM,RETURNS DESK,OLD LETTERS,WINTER CLOTHES,CABLES (MISC),PACKING ROOM,THE FLAP',tier:{easy:['stiropor','zohar','domovoj'],mid:['lutak','lubenica','boca'],hard:['skare','ovan']}},
  house:{span:[6,7],label:'BAKINA KUĆA',cost:['hp',1,'1 ♥ CONTAINER'],bosses:['bakaBoss','televizor'],title:["GRANNY'S HOUSE",'THE GOOD LIVING ROOM'],wall:'#804e4a',wall2:'#9a625c',fa:'#54302e',fb:'#3e2220',
    text:['It smells of soup and mothballs. The clock is loud. She already knows you came in with your shoes on.','Nobody is allowed in this room. The TV is on anyway.'],
    names:'HALLWAY,SHOES OFF,PANTRY,THE GOOD PLATES,SPARE BEDROOM,LACE ROOM,UNDER THE BED,ATTIC STAIRS,PHONE CORNER,WINTER GARDEN,THE FREEZER,SEWING ROOM',tier:{easy:['prasina','domovoj','stiropor'],mid:['papucica','vjestica','lutak'],hard:['usisavac','krampus']}},
  space:{span:[9,10],label:'SVEMIR',cost:['coins',10,'10 KM'],bosses:['mjesec','letecaPeka'],title:['SPACE','FURTHER INTO SPACE'],wall:'#3a326e',wall2:'#4c4490',fa:'#1c1838',fb:'#120e28',
    text:['The bus driver said last stop. He did not say where. There is no air here, only Balkan radio.','Earth is a small blue ćevap behind you.'],
    names:'LAUNCH PAD,ORBIT 1,ORBIT 2,DEAD SATELLITE,DARK SIDE,CRATER,AIRLOCK,STAR KITCHEN,NEBULA,RADIO SILENCE,COMET TAIL,THE VOID,GRAVITY WELL,SIGNAL LOST',tier:{easy:['meteor','stiropor','drekavac'],mid:['marsovac','rusalka'],hard:['satelit','kamenjak']}},
  cath:{span:[12,13,14],label:'KATEDRALA',cost:null,bosses:['andeo','zvono'],last:'arkandeo',title:['THE CATHEDRAL','THE BELL TOWER','THE HIGH ALTAR'],wall:'#b2aa96',wall2:'#ccc4ae',fa:'#8a8472',fb:'#6e6a5c',
    text:['A beam of light lifts you up. It is quiet, clean and somehow worse.','Every bell in the country rings at once.','The last door is open. He has been told about you.'],
    names:'NAVE,SIDE CHAPEL,CANDLE ROW,CONFESSIONAL,ORGAN LOFT,CRYPT STAIRS,STAINED GLASS,SACRISTY,CLOISTER,BELL ROPE,RELIC ROOM,CHOIR,PILGRIMS HALL,WHITE CORRIDOR,HOLY WATER',tier:{easy:['golub','prasina'],mid:['svijecnjak','vjestica'],hard:['kip','kamenjak']}},
  hell:{span:[12,13,14],label:'PAKAO',cost:null,bosses:['kotao','kerber'],last:'vrag',title:['HELL','DEEPER HELL',"THE DEVIL'S TABLE"],wall:'#841e1a',wall2:'#a02c24',fa:'#3e100e',fb:'#2a0a0a',
    text:['It is warm. The queue is long and nobody has the right form.','The floor cracks when you walk. Something with three heads is hungry.','A table for two. He has already ordered for you.'],
    names:'WAITING ROOM,THE GRILL,ASH PIT,BONE STORE,BOILER,LAVA LEAK,FORK ROOM,CHAINS,SMOKE HALL,THE LONG QUEUE,COAL CHUTE,SCREAM CLOSET,RED CORRIDOR,LOST SOULS,LAST SUPPER',tier:{easy:['vrazic','drekavac'],mid:['kost','vukodlak'],hard:['plamenko','krampus','kotlic']}}
};
/* floor texts that used to promise one particular boss */
var TEXT34={0:'Blood-red basement. The lads from the photos are down here, and they are NOT happy. Something big breathes at the far end.',1:'Everything is gold. Something furious sloshes in the dark.',2:'Neon, petrol fumes and JNA uniforme. Somebody large is idling by the pumps.',3:'Flour in the air, trays of burek everywhere. Something rolls in the oven hall.',
  4:'Village square, laundry lines, and something sweet and sticky that is not friendly.',6:'Mist, old oaks and every creature from the stories. In the clearing, somebody is waiting for you.',7:'Red carpet, a big armchair, wine and smoke. The owner is not pleased to see you.',9:'The Sava has swallowed the ruins. Shallow water slows your steps, currents push you sideways, and something circles below.',
  12:'You beat the King and the road keeps going. Mist over the Neretva, the old bridge of Mostar under a green moon.',13:'Belgrade. The fortress above two rivers, cannons in the fog. Whoever holds it does not lose. Usually.'};
var BASEF34=FLOORS.map(function(F,i){ return Object.assign({},F,TEXT34[i]?{text:TEXT34[i]}:null); });
var route34=[];
function bossOrder34(pool,salt){ return gShuffle(mulberry32((runSeed^Math.imul(salt+11,2654435761))>>>0),pool.slice()); }
function buildRoute34(route){
  route34=(route||[]).filter(function(k){return Object.keys(PATHS34).indexOf(k)>=0;});
  for(var i=0;i<BASEF34.length;i++){ var part=MAIN34.filter(function(m){return m.from<=i;}).pop(); FLOORS[i]=Object.assign({},BASEF34[i],{alt:null,salt:0,boss:FIXED34[i]||bossOrder34(part.pool,part.from)[i-part.from]}); }
  route34.forEach(function(key,n){ var P=PATHS34[key], ord=bossOrder34(P.bosses,40+Object.keys(PATHS34).indexOf(key));
    P.span.forEach(function(i,j){ Object.assign(FLOORS[i],{alt:key,salt:Math.imul(Object.keys(PATHS34).indexOf(key)+1,40503),title:P.title[j],text:P.text[j],wall:P.wall,wall2:P.wall2,fa:P.fa,fb:P.fb,boss:ord[j]||P.last,tier:P.tier,names:P.names.split(',')}); }); });
  FLOORS.forEach(function(F,i){ var G=GEN_SPECIAL[i], nm=BOSSINFO[F.boss].name; F.special=Object.assign({},G,{boss:nm},F.alt?{start:F.names[0],treasure:'★ TREASURE ROOM',secret:'? SECRET ROOM'}:null); });
}
function exits34(){ /* ways down from this boss room */
  var f=FORKS34[floorIdx]||[]; if(floorIdx>=14)f=[];
  return [{x:W/2,key:null,img:'main',label:floorIdx>=14?'THE END':FLOORS[floorIdx+1].alt?FLOORS[floorIdx+1].title:BASEF34[floorIdx+1].title}].concat(f.map(function(k,i){ return {x:f.length===1?W/2+165:W/2+(i?190:-190),key:k,img:k,label:PATHS34[k].label,cost:PATHS34[k].cost}; }));
}
function takeExit34(e){
  var c=e.cost;
  if(c){ var ok=c[0]==='hp'?dealPay34(1,true):player[c[0]]>=c[1]; if(!ok){ addTextOnce(e.x,H/2-56,'COSTS '+c[2],'#E93323',15); return false; } if(c[0]==='hp')dealPay34(1); else player[c[0]]-=c[1]; }
  if(e.key)applyGeneratedFloors(runSeed,route34.concat(e.key)); /* same seed, so finished floors stay the same */
  return true;
}
var TRAP34={}; ['main'].concat(Object.keys(PATHS34)).forEach(function(k){ var i=new Image(); i.src='assets/sprites/v34/trap_'+k+'.png'; TRAP34[k]=i; });
function drawExits34(){
  exits34().forEach(function(e){ var im=TRAP34[e.img]; ctx.save(); ctx.imageSmoothingEnabled=false; if(v31Ok(im))ctx.drawImage(im,e.x-40,H/2-40,80,80); drawLid38(e); ctx.textAlign='center'; ctx.font='14px "Luckiest Guy",sans-serif'; ctx.lineWidth=4; ctx.strokeStyle='#160a0a'; ctx.fillStyle=e.key?'#ffd94d':'#75F94C';
    ctx.strokeText('▼ '+e.label,e.x,H/2-48); ctx.fillText('▼ '+e.label,e.x,H/2-48); if(e.cost){ ctx.font='700 12px "Space Grotesk",sans-serif'; ctx.strokeText('COSTS '+e.cost[2],e.x,H/2+56); ctx.fillStyle='#fff'; ctx.fillText('COSTS '+e.cost[2],e.x,H/2+56); } ctx.restore(); });
}
function bossDrop34(key,kind){ return roomItemAssign[key+':boss']||(BOSSINFO[kind].drop&&!has(BOSSINFO[kind].drop)?BOSSINFO[kind].drop:assignedItem(key+':boss')); }
var END34={cath:'THE ARCHANGEL FORGIVES YOUR CHOLESTEROL!',hell:'EVEN THE DEVIL ASKED FOR THE RECIPE!'};

/* ============ PATH ENEMIES ============ */
/* type: [hp, radius, speed, behaviour] */
var EN34={zohar:[3,14,92,'charger'],mutljag:[8,18,38,'trail'],krokodil:[12,20,36,'rusher'],stiropor:[5,16,0,'hopper'],lutak:[7,16,44,'shooter'],skare:[9,16,190,'bouncer'],
  prasina:[4,14,50,'ghost'],papucica:[6,15,150,'bouncer'],usisavac:[14,20,26,'sucker'],marsovac:[6,15,0,'blink'],meteor:[7,16,118,'bouncer'],satelit:[11,17,120,'orbit'],
  golub:[4,14,98,'charger'],svijecnjak:[7,15,30,'shooter'],kip:[14,19,150,'statue'],vrazic:[5,14,0,'blink'],kost:[8,16,46,'shooter'],plamenko:[10,17,66,'trail']};
var BEH34={trail:1,bouncer:1,sucker:1,blink:1,orbit:1,statue:1};
Object.keys(EN34).forEach(function(n){ V31ENEMY[n]=v31Img('e_'+n); });
Object.assign(ONE_PER_ROOM,{usisavac:true,satelit:true});
function updateEnemy34(e,dt,ang,d,slow){
  if(mini37(e,dt,ang,d,slow))return;
  var sp=e.speed*slow, i;
  if(e.beh==='trail'){ e.x+=Math.cos(ang)*sp*dt; e.y+=Math.sin(ang)*sp*dt; e.shootCd-=dt; if(e.shootCd<=0){ e.shootCd=1.1; pools.push({x:e.x,y:e.y+e.r*0.6,r:20,t:2.6,col:e.type==='plamenko'?'#ff7a28':'#6a8444'}); } }
  else if(e.beh==='bouncer'){ if(e.bx===undefined){ var a=Math.PI/4+Math.floor(Math.random()*4)*Math.PI/2; e.bx=Math.cos(a); e.by=Math.sin(a); }
    e.x+=e.bx*sp*dt; e.y+=e.by*sp*dt; if(e.x<=WALL+e.r+1)e.bx=Math.abs(e.bx); if(e.x>=W-WALL-e.r-1)e.bx=-Math.abs(e.bx); if(e.y<=WALL+e.r+1)e.by=Math.abs(e.by); if(e.y>=H-WALL-e.r-1)e.by=-Math.abs(e.by); }
  else if(e.beh==='sucker'){ e.x+=Math.cos(ang)*sp*dt; e.y+=Math.sin(ang)*sp*dt; e.shootCd-=dt*slow;
    if(e.shootCd<1.4&&e.shootCd>0&&d<330){ var pull=d>60?95:0; player.x-=Math.cos(ang)*pull*dt; player.y-=Math.sin(ang)*pull*dt; if(Math.random()<dt*20)parts.push({x:player.x+(Math.random()-0.5)*40,y:player.y+(Math.random()-0.5)*40,vx:-Math.cos(ang)*160,vy:-Math.sin(ang)*160,life:0.5,t:0,color:'#c9c0b0',r:2}); }
    if(e.shootCd<=0){ e.shootCd=4; for(i=-2;i<=2;i++)enemyShot(e,ang+i*0.3,190,'stone'); SFX.spit(); } }
  else if(e.beh==='blink'){ e.shootCd-=dt*slow; if(e.shootCd<=0){ e.shootCd=2.3; burst(e.x,e.y,'#a0ffa0',10); var s=freeAway34(110,230); e.x=s.x; e.y=s.y; burst(e.x,e.y,'#a0ffa0',10); e.aim=0.45; } if(e.aim>0){ e.aim-=dt*slow; if(e.aim<=0){ enemyShot(e,ang,215,'grease'); if(floorIdx>=9){ enemyShot(e,ang+0.25,215,'grease'); enemyShot(e,ang-0.25,215,'grease'); } SFX.spit(); } } }
  else if(e.beh==='orbit'){ e.oa=e.oa===undefined?Math.atan2(e.y-player.y,e.x-player.x):e.oa+0.8*dt*slow; var tx=player.x+Math.cos(e.oa)*175, ty=player.y+Math.sin(e.oa)*150, a2=Math.atan2(ty-e.y,tx-e.x), s2=Math.min(sp*dt,dist(tx,ty,e.x,e.y)); e.x+=Math.cos(a2)*s2; e.y+=Math.sin(a2)*s2; e.shootCd-=dt*slow; if(e.shootCd<=0){ e.shootCd=2.8; for(i=0;i<6;i++)enemyShot(e,i*Math.PI/3+e.oa,165,'bubble'); SFX.spit(); } }
  else if(e.beh==='statue'){ /* only moves while you are not aiming at it */
    var look=Math.abs(angDiff(player.aimAng||0,ang+Math.PI))<0.7; e.still=look; if(!look){ e.x+=Math.cos(ang)*sp*0.62*dt; e.y+=Math.sin(ang)*sp*0.62*dt; } }
}
function freeAway34(min,max){ for(var t=0;t<30;t++){ var a=Math.random()*6.283, r=min+Math.random()*(max-min), x=player.x+Math.cos(a)*r, y=player.y+Math.sin(a)*r; if(x>WALL+30&&x<W-WALL-30&&y>WALL+30&&y<H-WALL-30&&!propAt(x,y,22))return {x:x,y:y}; } return wallSpot34(); }
/* a free spot along the walls, away from the player; in a tight room the farthest one found */
function wallSpot34(){ var m=WALL+36, best=null, bd=-1; for(var t=0;t<40;t++){ var s=Math.floor(Math.random()*4), x=s===0?m:s===1?W-m:m+Math.random()*(W-2*m), y=s===2?m:s===3?H-m:s<2?m+Math.random()*(H-2*m):m;
    if(propAt(x,y,22))continue; var d=dist(x,y,player.x,player.y); if(d>=220)return {x:x,y:y}; if(d>bd){ bd=d; best={x:x,y:y}; } } return best||{x:m,y:m}; }

/* ============ BOSSES: every boss has its own list of moves ============
   [move, options]; the third and later moves unlock in phase 2. */
var BM34={
  burek:{sp:58,kind:'grease',mv:[['roll',{t:2.4,sp:330,trail:'#8a5a24'}],['ring',{n:10}],['roll',{t:3.2,sp:350,trail:'#8a5a24'}],['fan',{n:5}]]},
  jogurt:{sp:40,kind:'jogurt',mv:[['pools',{n:4,col:'#f4f1e8'}],['beam',{}],['spiral',{arms:2}],['split',{n:2}]]},
  cevap:{sp:46,kind:'bone',col:'#8a4b1d',mv:[['charge',{n:1}],['wall',{rows:2,side:1}],['summon',{who:['zohar','drekavac'],say:'BABY ĆEVAPI!'}],['charge',{n:3}]]},
  sarmaBoss:{sp:50,kind:'grease',col:'#5da544',mv:[['orbit',{n:7}],['roll',{t:2.2,sp:290}],['orbit',{n:11}],['spiral',{arms:3}]]},
  krofna:{sp:44,kind:'jogurt',col:'#f08cb0',mv:[['slam',{n:8,pool:'#f08cb0'}],['roll',{t:2.6,sp:350,trail:'#f08cb0'}],['slam',{n:12,hops:3,pool:'#f08cb0'}],['fan',{n:7}]]},
  ajvar:{sp:16,kind:'grease',mv:[['lob',{n:5,col:'#e8501e'}],['fan',{n:3,volleys:3}],['lob',{n:9,shape:'ring',col:'#e8501e'}],['pools',{n:6,col:'#e8501e'}]]},
  pecenje:{sp:52,kind:'grease',mv:[['charge',{n:3}],['slam',{n:10,pool:'#c97a2e'}],['charge',{n:4}],['ring',{n:14,volleys:2}],['summon',{who:['drekavac'],say:'WHO TOUCHED THE ROAST?!'}]]},
  inspektor:{sp:48,kind:'bubble',mv:[['fan',{n:5,volleys:3}],['lob',{n:6,shape:'line',col:'#8ce0f0'}],['blink',{n:10}],['wall',{rows:3}]]},
  tramvaj:{sp:30,kind:'note',col:'#ffb432',mv:[['charge',{n:2,sp:500}],['wall',{rows:3,side:1}],['charge',{n:4,sp:530}],['ring',{n:16,volleys:2}]]},
  zmajLj:{sp:44,kind:'grease',mv:[['beam',{}],['slam',{n:10}],['fan',{n:9,volleys:2}],['lob',{n:8,shape:'cross',col:'#e8501e'}]]},
  stakor:{sp:62,kind:'bone',mv:[['summon',{who:['v27_rat','zohar'],say:'RATS! RATS! RATS!'}],['charge',{n:2}],['fan',{n:5,volleys:2}],['charge',{n:4}]]},
  masnoca:{sp:22,kind:'jogurt',col:'#d6cea0',mv:[['split',{n:1}],['suck',{}],['pools',{n:6,col:'#b8b06a'}],['split',{n:3}]]},
  kutijas:{sp:50,kind:'bone',col:'#c2945e',mv:[['slam',{n:8,hops:2}],['summon',{who:['stiropor'],say:'BUBBLE WRAP!'}],['blink',{n:12}],['slam',{n:12,hops:4}]]},
  lutka:{sp:0,kind:'note',col:'#f0be38',mv:[['blink',{n:8}],['homing',{n:3}],['spiral',{arms:3}],['blink',{n:14}]]},
  bakaBoss:{sp:56,kind:'stone',col:'#ce9a5c',mv:[['fan',{n:3,volleys:4}],['homing',{n:4,say:'EAT SOMETHING!'}],['slam',{n:12}],['summon',{who:['papucica'],say:'SHOES OFF!'}]]},
  televizor:{sp:14,kind:'bubble',col:'#c8e6ea',mv:[['wall',{rows:3}],['beam',{}],['spiral',{arms:4}],['wall',{rows:4,side:1}]]},
  mjesec:{sp:36,kind:'note',col:'#f0c460',mv:[['orbit',{n:9}],['lob',{n:7,shape:'ring',col:'#b4a0ff'}],['homing',{n:5}],['orbit',{n:14}]]},
  letecaPeka:{sp:70,kind:'grease',mv:[['beam',{}],['summon',{who:['marsovac'],say:'TAKE ME TO YOUR LEADER'}],['blink',{n:12}],['suck',{}],['ring',{n:18,volleys:2}]]},
  andeo:{sp:40,kind:'jogurt',col:'#a0dcff',mv:[['lob',{n:9,shape:'cross',col:'#fff2b8'}],['fan',{n:7,volleys:2}],['blink',{n:14}],['wall',{rows:3}]]},
  zvono:{sp:26,kind:'note',mv:[['ring',{n:16,volleys:3}],['slam',{n:12}],['ring',{n:22,volleys:4}],['homing',{n:5}]]},
  arkandeo:{sp:50,kind:'jogurt',col:'#fff2b8',mv:[['lob',{n:11,shape:'cross',col:'#fff2b8'}],['orbit',{n:12}],['beam',{}],['spiral',{arms:5}],['charge',{n:4,sp:500}],['summon',{who:['golub'],say:'SING!'}]]},
  kotao:{sp:12,kind:'soup',mv:[['lob',{n:8,col:'#e8501e'}],['spiral',{arms:3}],['summon',{who:['plamenko'],say:'IT BOILS OVER!'}],['split',{n:3}]]},
  kerber:{sp:74,kind:'grease',mv:[['fan',{n:9}],['charge',{n:3,sp:480}],['fan',{n:9,volleys:3}],['charge',{n:5,sp:500}]]},
  vrag:{sp:54,kind:'grease',mv:[['beam',{}],['blink',{n:16}],['pools',{n:8,col:'#e8501e'}],['summon',{who:['vrazic'],say:'GUESTS!'}],['spiral',{arms:5}],['charge',{n:4,sp:500}]]}
};
function shot34(b,a,s,o){ var D=BM34[b.kind], q=Object.assign({x:b.x+Math.cos(a)*b.r*0.6,y:b.y+Math.sin(a)*b.r*0.4,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:7,dmg:1,kind:D.kind,col:D.col},o||{}); ebullets.push(q); return q; }
function aim34(b){ return Math.atan2(player.y-b.y,player.x-b.x); }
function mark34(x,y,col){ filipHazards.push({x:clamp(x,WALL+24,W-WALL-24),y:clamp(y,WALL+24,H-WALL-24),t:0.95,phase:'warn',pt:0,col:col}); }
/* w: warning time, ws: warning state (drives the "!" art), go: start, run: true when finished */
var MV34={
  charge:{w:0.6,ws:'chargeWind',go:function(b,o){ b.m={a:b.aimA,t:0.6,n:o.n||1}; SFX.roar(); },run:function(b,dt,o){ var m=b.m;
    if(m.rest>0){ m.rest-=dt; if(m.rest>0.34)b.aimA=m.a=aim34(b); if(m.rest<=0){ m.t=0.6; SFX.swing(); } return false; }
    b.state='charge'; b.x+=Math.cos(m.a)*(o.sp||440)*dt; b.y+=Math.sin(m.a)*(o.sp||440)*dt; m.t-=dt;
    if(m.t<=0||edge34(b)){ shake=Math.max(shake,8); SFX.slam(); if(--m.n<=0){ rings.push({x:b.x,y:b.y,r:20,max:130,hitDone:false}); b.stun=0.9; return true; } m.rest=0.6; b.state='chargeWind'; } return false; }},
  roll:{w:0.55,ws:'chargeWind',go:function(b,o){ var a=b.aimA; b.m={x:Math.cos(a),y:Math.sin(a),t:o.t,p:0}; if(Math.abs(b.m.x)<0.35)b.m.x=0.35; if(Math.abs(b.m.y)<0.35)b.m.y=0.35; SFX.roar(); },run:function(b,dt,o){ var m=b.m; b.state='charge'; b.x+=m.x*o.sp*dt; b.y+=m.y*o.sp*dt; m.t-=dt; m.p-=dt;
    if(b.x<WALL+b.r&&m.x<0||b.x>W-WALL-b.r&&m.x>0){ m.x*=-1; shake=Math.max(shake,5); SFX.slam(); } if(b.y<WALL+b.r&&m.y<0||b.y>H-WALL-b.r&&m.y>0){ m.y*=-1; shake=Math.max(shake,5); SFX.slam(); }
    if(o.trail&&m.p<=0){ m.p=0.32; pools.push({x:b.x,y:b.y+b.r*0.5,r:22,t:3,col:o.trail}); } if(m.t<=0){ b.stun=0.8; return true; } return false; }},
  slam:{w:0.5,ws:'slamWind',go:function(b,o){ b.m={x:player.x,y:player.y,x0:b.x,y0:b.y,n:o.hops||1}; b.jumpT=0; },run:function(b,dt,o){ var m=b.m; b.state='leapAir'; b.jumpT+=dt/0.62; var k=Math.min(1,b.jumpT); b.x=m.x0+(m.x-m.x0)*k; b.y=m.y0+(m.y-m.y0)*k;
    if(k>=1){ shake=Math.max(shake,12); SFX.slam(); rings.push({x:b.x,y:b.y,r:18,max:120,hitDone:false}); ring34(b,o.n,190,0); if(o.pool)pools.push({x:b.x,y:b.y+b.r*0.4,r:40,t:4,col:o.pool}); if(--m.n<=0){ b.stun=0.5; return true; } m.x0=b.x; m.y0=b.y; m.x=player.x; m.y=player.y; b.jumpT=0; } return false; }},
  fan:{w:0.4,go:function(b,o){ b.m={n:o.volleys||1,t:0}; },run:function(b,dt,o){ var m=b.m; m.t-=dt; if(m.t<=0){ m.t=0.38; var a=aim34(b); for(var i=0;i<o.n;i++)shot34(b,a+(i-(o.n-1)/2)*0.2,240); SFX.spit(); if(--m.n<=0)return true; } return false; }},
  ring:{w:0.45,go:function(b,o){ b.m={n:o.volleys||1,t:0,k:0}; },run:function(b,dt,o){ var m=b.m; m.t-=dt; if(m.t<=0){ m.t=0.55; ring34(b,o.n,185,(m.k++%2)*Math.PI/o.n); SFX.spit(); if(--m.n<=0)return true; } return false; }},
  spiral:{w:0.5,go:function(b,o){ b.m={t:2.1,s:0,a:Math.random()*6}; },run:function(b,dt,o){ var m=b.m; m.t-=dt; m.s-=dt; m.a+=1.7*dt; if(m.s<=0){ m.s=0.15; for(var i=0;i<o.arms;i++)shot34(b,m.a+i*6.283/o.arms,175); } return m.t<=0; }},
  lob:{w:0.45,go:function(b,o){ var n=o.n,i; for(i=0;i<n;i++){ var k=i-(n-1)/2;
    if(o.shape==='ring')mark34(player.x+Math.cos(i/n*6.283)*120,player.y+Math.sin(i/n*6.283)*105,o.col);
    else if(o.shape==='line')mark34(player.x+Math.cos(aim34(b))*k*62,player.y+Math.sin(aim34(b))*k*62,o.col);
    else if(o.shape==='cross')mark34(player.x+(i%2?0:k*46),player.y+(i%2?k*40:0),o.col);
    else mark34(i?player.x+(Math.random()-0.5)*330:player.x,i?player.y+(Math.random()-0.5)*260:player.y,o.col); } SFX.spit(); b.m={t:0.5}; },run:function(b,dt){ b.m.t-=dt; return b.m.t<=0; }},
  pools:{w:0.4,go:function(b,o){ for(var i=0;i<o.n;i++){ var s=freeAway34(80,300); mark34(s.x,s.y,o.col); pools.push({x:s.x,y:s.y,r:32,t:6,wait:1,col:o.col}); } SFX.splash(); b.m={t:0.4}; },run:function(b,dt){ b.m.t-=dt; return b.m.t<=0; }},
  beam:{w:1.45,ws:'brimWind',go:function(b){ b.m={t:1.05}; SFX.slam(); shake=Math.max(shake,5); },run:function(b,dt){ b.state='brimFire'; b.m.t-=dt; b.brimAng+=clamp(angDiff(aim34(b),b.brimAng),-0.2*dt,0.2*dt); var x2=b.x+Math.cos(b.brimAng)*900, y2=b.y+Math.sin(b.brimAng)*900;
    bossBeam={x1:b.x,y1:b.y,x2:x2,y2:y2,w:36,kind:'fire',t:runTime,hostile:true}; if(segDist(player.x,player.y,b.x,b.y,x2,y2)<18+playerR()*0.7)hurtPlayer(1); if(b.m.t<=0){ bossBeam=null; return true; } return false; }},
  wall:{w:0.45,go:function(b,o){ b.m={n:o.rows,t:0.5,left:player.x>W/2,gap:reach36(o.side?player.y:player.x,o.side?H:W,110)}; },run:function(b,dt,o){ var m=b.m; m.t-=dt; if(m.t<=0){ if(m.n<=0)return true; var side=o.side, len=side?H:W, gap=m.gap, left=m.left; m.gap=reach36(gap,len,120); m.t=m.n>1?1.2:2; /* the last row leaves the room before the next attack */ for(var p=WALL+14;p<len-WALL-8;p+=30)if(Math.abs(p-gap)>62)shot34(b,0,0,side?{x:left?WALL+4:W-WALL-4,y:p,vx:left?185:-185,vy:0}:{x:p,y:WALL+4,vx:0,vy:175}); SFX.spit(); m.n--; } return false; }},
  summon:{w:0.6,go:function(b,o){ b.m={t:0.3}; for(var i=0;i<2&&enemies.length<4;i++){ var e=makeEnemy(o.who[i%o.who.length],b.x+(i?70:-70),b.y+30); e.noDrop=true; enemies.push(e); } addText(b.x,b.y-b.r-20,o.say,'#FFC400',14); SFX.roar(); },run:function(b,dt){ b.m.t-=dt; return b.m.t<=0; }},
  blink:{w:0.45,go:function(b,o){ burst(b.x,b.y,'#ffffff',26); var s=freeAway34(170,300); b.x=s.x; b.y=s.y; burst(b.x,b.y,'#ffffff',26); SFX.portal(); b.m={t:0.5}; },run:function(b,dt,o){ b.m.t-=dt; if(b.m.t<=0){ ring34(b,o.n,190,Math.random()); SFX.spit(); return true; } return false; }},
  homing:{w:0.5,go:function(b,o){ if(o.say)addText(b.x,b.y-b.r-20,o.say,'#FFC400',14); for(var i=0;i<o.n;i++)shot34(b,aim34(b)+(i-(o.n-1)/2)*0.7,150,{home:2.6,r:9}); SFX.spit(); b.m={t:0.5}; },run:function(b,dt){ b.m.t-=dt; return b.m.t<=0; }},
  split:{w:0.5,go:function(b,o){ for(var i=0;i<o.n;i++)shot34(b,aim34(b)+(i-(o.n-1)/2)*0.5,170,{r:15,boom:0.9}); SFX.spit(); b.m={t:0.5}; },run:function(b,dt){ b.m.t-=dt; return b.m.t<=0; }},
  suck:{w:0.4,go:function(b){ b.m={t:1.7}; SFX.roar(); addText(b.x,b.y-b.r-20,'IT PULLS YOU IN!','#ffb199',14); },run:function(b,dt){ var a=aim34(b); player.x-=Math.cos(a)*115*dt; player.y-=Math.sin(a)*115*dt; b.m.t-=dt; if(b.m.t<=0){ ring34(b,14,200,0); return true; } return false; }},
  orbit:{w:0.4,go:function(b,o){ for(var i=0;i<o.n;i++)shot34(b,0,0,{orb:i/o.n*6.283,rad:b.r+22,hold:1.5,r:9}); b.m={t:1.7}; },run:function(b,dt){ var a=aim34(b); b.x+=Math.cos(a)*70*dt; b.y+=Math.sin(a)*70*dt; b.m.t-=dt; return b.m.t<=0; }}
};
function ring34(b,n,s,off){ for(var i=0;i<n;i++)shot34(b,i/n*6.283+off,s); }
function edge34(b){ return b.x<WALL+b.r+2||b.x>W-WALL-b.r-2||b.y<WALL+b.r+2||b.y>H-WALL-b.r-2; }
function updateBoss34(b,dt,ang,d){
  var D=BM34[b.kind]; if(!D)return;
  if(b.stun>0){ b.stun-=dt; b.state='stunned'; if(b.stun<=0)b.state='idle'; }
  else if(!b.mv||!MV34[b.mv[0]]){ /* walking, picking the next move */
    b.state='idle'; bossBeam=null; b.x+=Math.cos(ang)*D.sp*dt; b.y+=Math.sin(ang)*D.sp*dt;
    if(b.atkCd<=0){ var open=D.mv.slice(0,b.phase>1?D.mv.length:2), pick; do{ pick=open[Math.floor(Math.random()*open.length)]; }while(open.length>1&&pick===b.lastMv); b.lastMv=pick; b.mv=pick; b.t=MV34[pick[0]].w*(b.phase>2?0.8:1); b.on=false; b.brimAng=ang; b.state=MV34[pick[0]].ws||'wind'; }
  } else { var M=MV34[b.mv[0]], o=b.mv[1];
    if(!b.on){ b.state=M.ws||'wind'; if(b.aimA===undefined||b.t>0.35)b.aimA=ang; if(b.mv[0]==='beam'&&b.t>BRIM_LOCK)b.brimAng+=clamp(angDiff(ang,b.brimAng),-1.1*dt,1.1*dt); else b.x+=(Math.random()-0.5)*2;
      if(b.t<=0){ b.on=true; b.state='attack'; M.go(b,o); } }
    else { if(b.state!=='charge'&&b.state!=='chargeWind')b.state='attack'; if(M.run(b,dt,o)){ b.mv=null; b.atkCd=Math.max(0.55,1.5-0.25*b.phase-floorIdx*0.03); } }
  }
  b.x=clamp(b.x,WALL+b.r*0.7,W-WALL-b.r*0.7); b.y=clamp(b.y,WALL+b.r*0.7,H-WALL-b.r*0.7);
  if(b.state!=='leapAir'&&dist(b.x,b.y,player.x,player.y)<b.r*0.8+playerR()*0.85)hurtPlayer(b.kind==='pecenje'?2:1);
}
/* special boss shots; true removes the shot */
function shotLogic34(q,dt){
  if(q.home>0){ q.home-=dt; var c=Math.atan2(q.vy,q.vx), s=Math.sqrt(q.vx*q.vx+q.vy*q.vy); c+=clamp(angDiff(Math.atan2(player.y-q.y,player.x-q.x),c),-1.9*dt,1.9*dt); q.vx=Math.cos(c)*s; q.vy=Math.sin(c)*s; }
  if(q.boom!==undefined){ q.boom-=dt; if(q.boom<0.4)q.r=15+Math.sin(q.boom*45)*3; /* pulses before it bursts */ if(q.boom<=0){ for(var i=0;i<8;i++)ebullets.push({x:q.x,y:q.y,vx:Math.cos(i*0.785)*145,vy:Math.sin(i*0.785)*145,r:6,dmg:1,kind:q.kind,col:q.col}); burst(q.x,q.y,q.col||'#c8141e',10); return true; } }
  if(q.orb!==undefined){ if(!boss||boss.dead)return true; q.hold-=dt; q.orb+=2.6*dt; q.x=clamp(boss.x+Math.cos(q.orb)*q.rad,WALL,W-WALL); q.y=clamp(boss.y+Math.sin(q.orb)*q.rad,WALL,H-WALL); if(q.hold<=0){ q.vx=Math.cos(q.orb)*210; q.vy=Math.sin(q.orb)*210; delete q.orb; } }
  return false;
}
function drawShot34(b){ if(!b.col)return false; ctx.save(); ctx.fillStyle=b.col; ctx.strokeStyle='#160a0a'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(b.x,b.y,b.r+1,0,7); ctx.fill(); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.8)'; ctx.fillRect(b.x-b.r*0.5,b.y-b.r*0.55,3,3); ctx.restore(); return true; }
/* new bosses: [name, radius, intro] */
var BOSSDEF34={
  inspektor:['SANITARNI INSPEKTOR',58,'He found a hair in the soup. Yours. He sprays, he teleports, he writes it all down.'],
  tramvaj:['NOĆNI TRAMVAJ',60,'The night tram. It does not stop for anyone, and it is late.'],
  zmajLj:['ZMAJ S MOSTA',62,'He came down from his bridge for a change of air. The air is now on fire.'],
  stakor:['KRALJ ŠTAKORA',54,'Three rats, one crown, no plan. They always bring friends.'],
  masnoca:['MASNA SANTA',58,'Everything ever poured down the sink, finally angry about it. It pulls you in and it splits.'],
  kutijas:['KUTIJAŠ',54,'The box is the monster. It hops, it slams, it is not recyclable.'],
  lutka:['LUTKA IZ KUTIJE',52,'Turn the handle. Go on. She is never where you left her.'],
  bakaBoss:['BAKA S OKLAGIJOM',58,'You did not finish your plate. The slippers find you on their own.'],
  televizor:['STARI TELEVIZOR',60,'Two channels, both of them hostile. Find the gap in the static.'],
  mjesec:['MJESEC KIFLA',58,'A crescent roll the size of a moon. Its crumbs orbit, and then they do not.'],
  letecaPeka:['LETEĆA PEKA',60,'Nobody believed the village when they saw it over the field. Lamb was missing the next day.'],
  andeo:['KAMENI ANĐEO',60,'Carved to watch over the dead. You are in the way.'],
  zvono:['VELIKO ZVONO',60,'It rings for you. Rings upon rings, count the gaps.'],
  arkandeo:['ARKANĐEO',64,'FINAL BOSS OF THE CATHEDRAL. He holds the list of everything you ate. It is a long list and he reads fast.'],
  kotao:['PAKLENI KOTAO',60,'Always on, always boiling over. Watch the floor.'],
  kerber:['TORNJAK KERBER',60,'Three heads, one good boy, zero good intentions.'],
  vrag:['VRAG OSOBNO',66,'FINAL BOSS OF HELL. He has kept a chair for you. The bill is already on the table.']
};
Object.keys(BOSSDEF34).forEach(function(k){ var d=BOSSDEF34[k]; BOSSINFO[k]={name:d[0],hp:600,r:d[1],drop:null,intro:d[2]}; });
Object.keys(BOSSINFO).forEach(function(k){ var B=BOSSINFO[k]; if(k!=='pasuljFilip'&&k!=='kafanaKing')B.name=B.name.replace(/ — FLOOR \d+ BOSS$/,''); B.intro=B.intro.replace(/^FLOOR 1[0134] BOSS\. /,'').replace(/ \(v26:[^)]*\)/,''); });

/* ============ ACHIEVEMENTS AND UNLOCKS ============ */
/* id: [name, how, item it unlocks, test on the save slot (null = given by an event)] */
function beat34(){ var a=arguments; return function(s){ for(var i=0;i<a.length;i++)if(s.bossesBeaten[a[i]])return true; return false; }; }
var ACH34={
  zalogaj:['PRVI ZALOGAJ','Beat any boss','kocka6',function(s){return Object.keys(s.bossesBeaten).length>0;}],
  rep:['OD NJUŠKE DO REPA','Beat Bero Bumbar Deluxe','vrganj',beat34('pecenje')],
  porcija:['DVIJE PORCIJE','Beat Pasulj Filip','licitar',beat34('pasuljFilip')],
  fajront:['FAJRONT','Beat the Kafana King','noz',beat34('kafanaKing')],
  odvod:['NIZ ODVOD','Beat a boss in the sewer','burek3',beat34('stakor','masnoca')],
  lomljivo:['LOMLJIVO','Beat a boss in the box','carski',beat34('kutijas','lutka')],
  baka:['KOD BAKE','Beat a boss in granny\'s house','tromiSat',beat34('bakaBoss','televizor')],
  svemir:['OVO NIJE PEKA','Beat a boss in space','kolut',beat34('mjesec','letecaPeka')],
  oltar:['VISOKI OLTAR','Beat the Archangel','glavaKuce',beat34('arkandeo')],
  pakao:['GOST IZ PAKLA','Beat the Devil himself','necak',beat34('vrag')],
  gazda:['ČELO STOLA','Beat Veliki Gazda','kockaInf',beat34('velikiGazda')],
  cisto:['BEZ OGREBOTINE','Beat a boss without losing a red heart','stolnjak',null],
  potpis:['POTPISANO','Enter Matija\'s Formal','crniBlok',function(s){return !!s.dealsSeen.devil;}],
  blagoslov:['BLAGOSLOVLJEN','Enter Jesus\'s Love','muha',function(s){return !!s.dealsSeen.angel;}],
  stol:['ŠVEDSKI STOL','Hold 10 items in one run','duplo',null],
  put:['SLJEDEĆI PUT','Die 5 times','macka',function(s){return s.stats.deaths>=5;}],
  kasa:['PUNA KASA','Earn 500 KM in total','racun',function(s){return s.stats.totalCoins>=500;}]
};
var LOCK34={}; Object.keys(ACH34).forEach(function(k){ LOCK34[ACH34[k][2]]=k; });
function locked34(id){ return !!LOCK34[id]&&!SaveSys.slot().ach[LOCK34[id]]; }
function ach34(k,quiet){
  var s=SaveSys.slot(); if(s.ach[k])return; s.ach[k]=true; s.created=true; SaveSys.persist();
  if(!quiet){ var a=ACH34[k]; addText(W/2,H/2-130,'★ '+a[0]+' ★ UNLOCKED: '+ITEMS[a[2]].name,'#ffd94d',16); texts[texts.length-1].life=3.5; SFX.secret(); }
}
function check34(quiet){ var s=SaveSys.slot(); Object.keys(ACH34).forEach(function(k){ if(ACH34[k][3]&&ACH34[k][3](s))ach34(k,quiet); }); }
function openAch34(){
  /* stari achievement look: siroke tamne kartice, zlatni okvir,
     ikona lijevo, progress bar i "Osvojeno" — kao POSTIGNUCA panel */
  check34(true); var s=SaveSys.slot(), n=0, h='';
  Object.keys(ACH34).forEach(function(k){ var a=ACH34[k], ok=!!s.ach[k]; if(ok)n++;
    h+='<div class="achOldCard'+(ok?' on':' locked')+'">'
      +'<img src="assets/items/'+a[2]+'.png" alt="'+(ok?ITEMS[a[2]].name:'Zaključan predmet')+'" class="'+(ok?'':'sil')+'"/>'
      +'<div class="achOldBody"><div class="achOldName">'+(ok?'':'🔒 ')+a[0]+'</div>'
      +'<div class="achOldDesc">'+a[1]+(ok?' · '+ITEMS[a[2]].name:'')+'</div>'
      +'<div class="achOldBar" role="progressbar" aria-valuemin="0" aria-valuemax="1" aria-valuenow="'+(ok?1:0)+'" aria-label="'+a[0]+' napredak"><i style="width:'+(ok?100:0)+'%"></i></div>'
      +'<div class="achOldProg">'+(ok?'✔ Osvojeno · 1 / 1':'Zaključano · 0 / 1')+'</div></div></div>'; });
  el('achGrid').innerHTML=h; el('achCount').textContent='🏆 '+n+' / '+Object.keys(ACH34).length+' osvojeno — svako dodaje predmet u igru'; showOverlay('ovAch');
}
function unlockedPool34(){ return POOL.filter(function(id){return !locked34(id);}); }

/* new pictures for old master-sheet sprites */
var MST34={pickup_coin:'coin',pickup_coins:'coin5',pickup_key:'key',pickup_bomb:'bomb',heart_red:'heart_red',pedestal:'pedestal',pedestal_glow:'pedestal_glow',chest_brown:'chest_brown',chest_gold:'chest_gold',fx_tear2:'tear',fx_fireball:'blood'};
var CHEST34IMG={}; ['brown','gold','rare'].forEach(function(k){ ['','_open'].forEach(function(o){ var i=new Image(); i.src='assets/sprites/v34/chest_'+k+o+'.png'; CHEST34IMG[k+o]=i; }); });
function drawChest34(ch){ var im=CHEST34IMG[(ch.type==='gold'?'gold':ch.type==='rare'?'rare':'brown')+(ch.opened?'_open':'')]; if(!v31Ok(im))return false; ctx.save(); ctx.imageSmoothingEnabled=false; ctx.fillStyle='rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(ch.x,ch.y+17,26,6,0,0,7); ctx.fill(); ctx.drawImage(im,ch.x-30,ch.y-28,60,48); ctx.restore(); return true; }
applyGeneratedFloors(runSeed); /* the menu preview was built before this file loaded */
