"use strict";
/* ============ v35: 26 more items and 4 transformations ============
   Loaded right after v34.js, which calls the *35 hooks below. */
/* id: [name, colour, symbol, description, where (as in v34: t d a A), set] */
var ITEMDEF35={
  raznjici:['RAŽNJIĆI','#8a4c28','RŽ','TEARS go through enemies, one skewer for everybody. +DMG.','t','rostilj'],
  cvarci:['ČVARCI','#dea042','ČV','Every enemy you kill bursts into six flying cracklings.','t','rostilj'],
  kobasica:['SLAVONSKA KOBASICA','#b03828','KB','+1 heart and +DMG. Worn around the neck, like a medal.','t','rostilj'],
  mangal:['MANGAL','#302a36','MG','You carry the grill on your back: walking leaves a trail of burning coals.','t','rostilj'],
  turska:['TURSKA KAVA','#ce7a3c','TK','+fire rate and +speed. For the first 6 seconds in every room you shoot almost twice as fast.','t','birtija'],
  kokta:['KOKTA','#46221c','KO','Shaken, not stirred: while you attack, a ring of 8 tears sprays out every 2 seconds.','t','birtija'],
  medica:['MEDICA','#f4b028','MD','+1 SOUL heart. Enemies sometimes drop a heart when they die.','t','birtija'],
  pelinkovac:['PELINKOVAC','#305430','PL','Bitter: every empty red heart gives you +20% DMG.','d','birtija'],
  carape:['VUNENE ČARAPE','#f4eeda','VČ','+speed. Spikes, puddles and slippery floors can not touch your feet.','t','baka'],
  klupko:['KLUPKO VUNE','#ce486e','KV','FAMILIAR: a ball of yarn that bounces around the room and rolls over enemies.','t','baka'],
  kuhaca:['KUHAČA','#be864c','KU','Swings by itself at anyone who comes close and knocks shots out of the air.','t','baka'],
  pekmez:['PEKMEZ OD ŠLJIVA','#601e54','PK','TEARS: sticky. Some hits glue an enemy to the floor. +DMG.','t','baka'],
  zimnica:['ZIMNICA','#6e9830','ZI','A SOUL heart and a bomb or a key, now and on every new floor.','t','baka'],
  glog:['GLOGOV KOLAC','#966234','GL','Enemies with less than a fifth of their health die at once. +50% DMG to bosses below a quarter.','t','zduhac'],
  cesnjak:['VIJENAC ČEŠNJAKA','#f6f0e6','ČE','Evil keeps its distance: enemies near you are pushed away.','t','zduhac'],
  nazar:['NAZAR','#2854c8','NZ','The evil eye looks back: when you are hit, ten HOMING tears fly out.','t','zduhac'],
  perun:['PERUNOVA SJEKIRA','#c4c8d4','PS','TEARS sometimes call LIGHTNING that jumps between enemies. +DMG.','a','zduhac'],
  vila:['VILINA KRILA','#c4f0e8','VK','FLIGHT, and one hit in five passes right through you.','a','zduhac'],
  potkova:['POTKOVA','#c4c8d4','PO','+3 LUCK, and enemies drop KM more often.','t','zduhac'],
  gusle:['GUSLE','#be783c','GU','ACTIVE: ten verses. Every shot in the air vanishes and everybody falls asleep for 4 seconds.','A',''],
  krvavica:['KRVAVICA','#5a1420','KR','Blood sausage: every 15th enemy you kill heals half a heart.','d',''],
  dalekozor:['DALEKOZOR S TRIBINA','#302a36','DT','The view from the cheap seats: much longer RANGE and faster tears.','d',''],
  baklja:['BAKLJA S TRIBINA','#e0322c','BT','You light a flare at every door: enemies start each fight with a quarter of their health burned away.','d',''],
  tamjan:['TAMJAN','#c8a03c','TA','Holy smoke: every 5 seconds, when a shot comes close, all shots around you vanish.','a',''],
  svetaVodica:['SVETA VODICA','#60a8e0','SV','A full heal on every new floor.','a',''],
  crkvenoZvono:['CRKVENO ZVONO','#e6b43c','CZ','When you are hit the bell rings: every shot vanishes and enemies are stunned for 2.5 seconds.','a','']
};
ACT34.gusle=4;
Object.keys(ITEMDEF35).forEach(function(id){
  var d=ITEMDEF35[id], i=new Image(); ITEMS[id]={name:d[0],col:d[1],sym:d[2],desc:d[3]};
  (d[4]==='d'?DEVIL_POOL:d[4]==='a'?ANGEL_POOL:POOL).push(id);
  i.src='assets/items/'+id+'.png'; ITEMIMG32[id]=i;
});
FOOD_ITEMS.push('raznjici','cvarci','kobasica');
Object.assign(BONUS32,{raznjici:{dmg:0.5},kobasica:{dmg:0.4},turska:{fire:25,spd:10},kokta:{dmg:0.2},pelinkovac:{dmg:0.3},carape:{spd:20},pekmez:{dmg:0.4},glog:{dmg:0.3},perun:{dmg:0.5},vila:{spd:8},dalekozor:{range:180,shot:0.15}});

/* ============ TRANSFORMATIONS ============
   Three items of one set found in the same run change you for the rest of it, even if a die takes the items later. */
var SETS35={
  rostilj:['KRALJ ROŠTILJA','🔥','DMG x1.2, your tears set enemies on fire and three embers circle you.',['cevapi','pljeskavica','gigacevap','hotdog']],
  birtija:['STARI BIRTIJAŠ','🍺','One more tear per shot and +2 SOUL hearts. Whoever hits you starts a bar fight: everyone nearby is knocked out.',['rakija','rakija2','travarica','gemist','pivo']],
  baka:['BAKIN MILJENIK','🧣','+1 heart and a full heal. Every 4 seconds granny\'s giant slipper lands on the strongest enemy.',['papuca','deka','duplo','stolnjak']],
  zduhac:['ZDUHAĆ','⚡','The storm fighter: FLIGHT, DMG x1.2 and lightning that keeps striking your enemies.',['svijeca','macka','kisobran']]
};
var SETOF35={};
Object.keys(ITEMDEF35).forEach(function(id){ if(ITEMDEF35[id][5])SETS35[ITEMDEF35[id][5]][3].push(id); });
Object.keys(SETS35).forEach(function(k){ SETS35[k][3].forEach(function(id){ SETOF35[id]=k; ITEMS[id].desc+=' SET: '+SETS35[k][0]+'.'; }); });
function setCount35(k){ return SETS35[k][3].filter(has).length; }
function tf35(k){ return !!(player.tf&&player.tf[k]); }
function loadTf35(saved){ player.tf={}; Object.keys(SETS35).forEach(function(k){ if((saved&&saved[k]===true)||setCount35(k)>=3)player.tf[k]=true; }); }
function transform35(k){
  player.tf[k]=true;
  if(k==='baka'){ player.maxHp+=2; player.hp=player.maxHp; }
  if(k==='birtija'){ addHeart34('soul'); addHeart34('soul'); }
  SFX.transform(); shake=Math.max(shake,10); burst(player.x,player.y,'#ffd94d',50); rings.push({x:player.x,y:player.y,r:14,max:170,hitDone:true});
  addText(W/2,H/2-104,SETS35[k][1]+' TRANSFORMATION: '+SETS35[k][0]+'! '+SETS35[k][1],'#ffd94d',22); texts[texts.length-1].life=4;
}
function onItem35(id){
  if(id==='kobasica'){ player.maxHp+=2; player.hp+=2; }
  if(id==='medica')addHeart34('soul');
  if(id==='zimnica')jar35();
  if(id==='potkova')player.luck=(player.luck||0)+3;
  if(id==='klupko'){ yarn35.x=player.x; yarn35.y=player.y; }
  var k=SETOF35[id], n=k?setCount35(k):0; if(!k||tf35(k))return;
  if(n>=3)transform35(k); else addText(player.x,player.y-96,SETS35[k][1]+' '+SETS35[k][0]+' '+n+'/3','#ffe9a8',14);
}
function status35(){ return Object.keys(SETS35).filter(function(k){return tf35(k)||setCount35(k)===2;}).map(function(k){ return SETS35[k][1]+' '+SETS35[k][0]+(tf35(k)?'':' 2/3'); }); }
/* collection: every set with its pieces; pieces never seen stay silhouettes */
function setsHtml35(disc){
  return Object.keys(SETS35).map(function(k){ var s=SETS35[k];
    return '<div class="dexcell"><div style="font-weight:800;font-size:12px;color:#f3d27a">'+s[1]+' '+s[0]+'</div><div style="font-size:10px;font-weight:700;letter-spacing:.08em;color:#e8b64c">TRANSFORMATION • ANY 3 IN ONE RUN</div><div>'+
      s[3].map(function(id){ var ok=!!disc[id]||!!(player&&has(id)), n=ok?ITEMS[id].name:'Undiscovered item'; return '<img src="'+(FOODIMG[id]||ITEMIMG32[id]).src+'" alt="'+n+'" title="'+n+'" class="'+(ok?'':'sil')+'" style="width:26px;height:26px;image-rendering:pixelated"/>'; }).join('')+
      '</div><div style="font-size:11px;color:#e2d2b2;line-height:1.3">'+s[2]+'</div></div>'; }).join('');
}

/* ============ EFFECTS ============ */
function jar35(){ addHeart34('soul'); if(Math.random()<0.5)player.bombs++; else player.keys++; }
function mult35(){ /* on top of the soft cap, like mult34 */
  return {dmg:(has('pelinkovac')?1+0.2*Math.min(5,Math.floor((player.maxHp-player.hp)/2)):1)*(tf35('rostilj')?1.2:1)*(tf35('zduhac')?1.2:1),fire:has('turska')&&(player.room35||0)<6?0.6:1};
}
function mods35(m){ if(has('raznjici'))m.pierce=true; if(tf35('birtija'))m.count++; return m; }
function feet35(){ return canFly()||has('carape'); }
function foes35(){ return bossOk32()?enemies.concat([boss]):enemies.slice(); }
function strike35(e,dmg){ if(e===boss)damageBoss(dmg); else damageEnemy(e,dmg,0,null); }
var coals35=[], bolts35=[], stomp35=null, yarn35={x:0,y:0,vx:190,vy:150};
/* lightning from (x,y) through the nearest foes */
function lightning35(x,y,n,dmg,not){
  var left=foes35().filter(function(e){return e!==not;});
  while(n-->0&&left.length){
    left.sort(function(a,b){return dist(a.x,a.y,x,y)-dist(b.x,b.y,x,y);}); var e=left.shift(); if(dist(e.x,e.y,x,y)>260+e.r)break;
    bolts35.push({x1:x,y1:y,x2:e.x,y2:e.y,t:0}); x=e.x; y=e.y; strike35(e,dmg);
  }
  SFX.beam();
}
function onHit35(e,b,dmg){ /* tears and beams only */
  if(!b||!has('perun')||Math.random()>0.12)return; lightning35(e.x,e.y,3,dmg*0.8,e);
}
function afterHit35(e,b){
  if(b&&has('pekmez')&&Math.random()<0.15){ e.stunT=Math.max(e.stunT||0,1.2); burst(e.x,e.y,'#601e54',6); }
  if(has('glog')&&e.hp>0&&e.hp<(e.maxHp||0)*0.2){ e.hp=0; addText(e.x,e.y-e.r-20,'STAKED!','#e0b080',14); }
}
function bossDmg35(d){ return has('glog')&&boss.hp<boss.maxHp*0.25?d*1.5:d; }
function onKill35(e){
  if(has('cvarci')&&bullets.length<150){ var st=stats(); for(var i=0;i<6;i++)bullets.push(mkBullet(player,e.x,e.y,i*1.047+0.3,st,st.dmg*0.4,true)); }
  if(e.noDrop)return;
  if(has('krvavica')&&(player.krvN=(player.krvN||0)+1)>=15){ player.krvN=0; if(player.hp<player.maxHp){ player.hp++; SFX.heart(); addText(player.x,player.y-52,'KRVAVICA: +½ HEART','#e0506a',14); } }
  if(has('medica')&&Math.random()<0.06)pickups.push({type:'heart',k:heartKind34(),x:e.x,y:e.y,t:0,drop:true});
  if(has('potkova')&&Math.random()<0.25)pickups.push({type:'coin',val:1,x:e.x,y:e.y,t:0,drop:true});
}
function dodge35(){ if(!has('vila')||Math.random()>0.2)return false; player.invuln=0.7; addText(player.x,player.y-52,'RIGHT THROUGH YOU!','#c4f0e8',14); return true; }
function onHurt35(){
  if(has('nazar')){ var st=stats(); for(var i=0;i<10;i++){ var b=mkBullet(player,player.x,player.y,i*0.628,st,st.dmg,true); b.homing=true; bullets.push(b); } }
  if(has('crkvenoZvono')){ ebullets.length=0; enemies.forEach(function(e){ e.stunT=Math.max(e.stunT||0,2.5); }); SFX.slam(); addText(player.x,player.y-88,'DONG!','#ffe08a',20); }
  if(tf35('birtija')){ rings.push({x:player.x,y:player.y,r:14,max:170,hitDone:true}); addText(player.x,player.y-70,'BAR FIGHT!','#e8c860',18); enemies.forEach(function(e){ if(dist(e.x,e.y,player.x,player.y)<180)e.stunT=2.2; }); }
}
function onRoom35(){ coals35=[]; bolts35=[]; stomp35=null; if(player){ player.room35=0; yarn35.x=player.x; yarn35.y=player.y; } }
function onFloor35(){ if(has('svetaVodica')&&player.hp<player.maxHp){ player.hp=player.maxHp; addText(W/2,H/2-130,'SVETA VODICA: FULL HEAL','#9fd4ff',14); }
  if(has('zimnica')){ jar35(); addText(W/2,H/2-112,'ZIMNICA: BAKA OPENED A NEW JAR','#c8e6a0',14); } }
function gusle35(){ ebullets.length=0; enemies.forEach(function(e){ e.stunT=4; }); if(bossOk32())damageBoss(25+floorIdx*7); rings.push({x:player.x,y:player.y,r:14,max:420,hitDone:true}); addText(player.x,player.y-60,'...AND THE TENTH VERSE!','#e8c37a',18); }
function every35(key,sec,dt){ player[key]=(player[key]||0)+dt; if(player[key]<sec)return false; player[key]=0; return true; }
function inRoom35(e){ e.x=clamp(e.x,WALL+e.r,W-WALL-e.r); e.y=clamp(e.y,WALL+e.r,H-WALL-e.r); }
function update35(dt,st){
  if(has('baklja')&&!player.room35)enemies.forEach(function(e){ e.hp=Math.min(e.hp,e.maxHp*0.75); burst(e.x,e.y,'#ff5a3c',6); }); /* first frame in a room */
  player.room35=(player.room35||0)+dt; var px=player.x, py=player.y, foes=foes35();
  coals35=coals35.filter(function(c){ c.t+=dt; hitArea34(c.x,c.y,15,st.dmg*1.2*dt); return c.t<2.5; });
  bolts35=bolts35.filter(function(b){ return (b.t+=dt)<0.22; });
  if(has('mangal')){ var last=coals35[coals35.length-1]; if(!last||dist(last.x,last.y,px,py+12)>24)coals35.push({x:px,y:py+12,t:0}); }
  if(has('kokta')&&player.firing&&every35('kokT',2,dt)){ for(var i=0;i<8;i++)bullets.push(mkBullet(player,px,py,(player.aimAng||0)+i*0.785,st,st.dmg*0.6,true)); burst(px,py,'#c8963c',10); }
  if(has('tamjan')){ player.tamT=(player.tamT||0)+dt; if(player.tamT>5&&ebullets.some(function(q){return dist(q.x,q.y,px,py)<80;})){ player.tamT=0; burst(px,py,'#e8e0c8',18);
    for(var q=ebullets.length-1;q>=0;q--)if(dist(ebullets[q].x,ebullets[q].y,px,py)<150)ebullets.splice(q,1); } }
  if(has('cesnjak'))enemies.forEach(function(e){ var d=dist(e.x,e.y,px,py); if(d>1&&d<100+e.r){ e.x+=(e.x-px)/d*70*dt; e.y+=(e.y-py)/d*70*dt; inRoom35(e); } });
  if(has('klupko')){ var y=yarn35; y.x+=y.vx*dt; y.y+=y.vy*dt;
    if(y.x<WALL+14){ y.x=WALL+14; y.vx=Math.abs(y.vx); } if(y.x>W-WALL-14){ y.x=W-WALL-14; y.vx=-Math.abs(y.vx); }
    if(y.y<WALL+14){ y.y=WALL+14; y.vy=Math.abs(y.vy); } if(y.y>H-WALL-14){ y.y=H-WALL-14; y.vy=-Math.abs(y.vy); }
    hitArea34(y.x,y.y,16,(st.dmg*2+floorIdx*0.5)*dt); }
  if(has('kuhaca')){ player.kuhT=(player.kuhT||0)+dt; if(player.kuhT>1&&foes.some(function(e){return dist(e.x,e.y,px,py)<74+e.r;})){ player.kuhT=0; SFX.swing();
    foes.forEach(function(e){ if(dist(e.x,e.y,px,py)<74+e.r){ strike35(e,st.dmg*1.3); if(e!==boss){ var a=Math.atan2(e.y-py,e.x-px); e.x+=Math.cos(a)*22; e.y+=Math.sin(a)*22; inRoom35(e); } } });
    for(var j=ebullets.length-1;j>=0;j--)if(dist(ebullets[j].x,ebullets[j].y,px,py)<74)ebullets.splice(j,1); } }
  if(tf35('rostilj'))for(var k=0;k<3;k++){ var em=ember35(k); hitArea34(em[0],em[1],14,st.dmg*2*dt); }
  if(tf35('zduhac')&&foes.length&&every35('stormT',2.4,dt)){ var f=foes[Math.floor(Math.random()*foes.length)]; bolts35.push({x1:f.x+40,y1:WALL,x2:f.x,y2:f.y,t:0}); strike35(f,st.dmg*1.6); lightning35(f.x,f.y,2,st.dmg*0.8,f); shake=Math.max(shake,3); }
  if(stomp35){ stomp35.t+=dt; if(!stomp35.hit&&stomp35.t>=0.55){ stomp35.hit=true; SFX.slam(); shake=Math.max(shake,9); foes.forEach(function(e){ if(dist(e.x,e.y,stomp35.x,stomp35.y)<52+e.r)strike35(e,st.dmg*4); }); } if(stomp35.t>0.9)stomp35=null; }
  else if(tf35('baka')&&foes.length&&every35('stompT',3.5,dt)){ var big=foes.reduce(function(a,b){return b.hp>a.hp?b:a;}); stomp35={x:big.x,y:big.y,t:0}; }
}
function ember35(k){ var a=runTime*2.6+k*2.094; return [player.x+Math.cos(a)*72,player.y-6+Math.sin(a)*58]; }
function fire35(x,y,r){ var f=1+Math.sin(runTime*17+x)*0.15; [['#d63a18',1],['#fa8c24',0.68],['#ffe278',0.36]].forEach(function(c){ ctx.fillStyle=c[0]; ctx.beginPath(); ctx.moveTo(x-r*c[1],y); ctx.quadraticCurveTo(x-r*c[1],y-r*c[1],x,y-r*2.1*c[1]*f); ctx.quadraticCurveTo(x+r*c[1],y-r*c[1],x+r*c[1],y); ctx.quadraticCurveTo(x,y+r*0.8*c[1],x-r*c[1],y); ctx.fill(); }); }
function drawUnder35(){
  coals35.forEach(function(c){ ctx.save(); ctx.globalAlpha=Math.min(1,(2.5-c.t)*1.4); ctx.fillStyle='#2a1a18'; ctx.beginPath(); ctx.ellipse(c.x,c.y,13,7,0,0,7); ctx.fill(); fire35(c.x,c.y+2,7); ctx.restore(); });
  if(stomp35){ ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(stomp35.x,stomp35.y+8,20+44*Math.min(1,stomp35.t/0.55),12+20*Math.min(1,stomp35.t/0.55),0,0,7); ctx.fill(); }
}
function drawOver35(){
  if(has('klupko'))drawFam34('klupko',yarn35.x,yarn35.y);
  if(tf35('rostilj'))for(var k=0;k<3;k++){ var em=ember35(k); fire35(em[0],em[1]+8,10); }
  if(has('kuhaca')&&player.kuhT<0.25&&v31Ok(ITEMIMG32.kuhaca)){ ctx.save(); ctx.translate(player.x,player.y-10); ctx.rotate(player.kuhT/0.25*6.28); ctx.imageSmoothingEnabled=false; ctx.drawImage(ITEMIMG32.kuhaca,18,-62,48,48); ctx.restore(); }
  if(stomp35&&ITEMIMG32.papuca.complete){ var h=stomp35.hit?0:(1-stomp35.t/0.55)*420; ctx.save(); ctx.imageSmoothingEnabled=false; ctx.drawImage(ITEMIMG32.papuca,stomp35.x-60,stomp35.y-84-h,120,120); ctx.restore(); }
  bolts35.forEach(function(b){ var q=[[b.x1,b.y1]]; for(var i=1;i<5;i++)q.push([b.x1+(b.x2-b.x1)*i/5+Math.sin(i*91+b.x2)*13,b.y1+(b.y2-b.y1)*i/5+Math.cos(i*57+b.y2)*13]); q.push([b.x2,b.y2]);
    ctx.save(); ctx.globalAlpha=1-b.t/0.24; ctx.lineJoin='round'; [['#3c64d8',9],['#ffe860',5],['#ffffff',2]].forEach(function(c){ ctx.strokeStyle=c[0]; ctx.lineWidth=c[1]; ctx.beginPath(); q.forEach(function(p,i){ if(i)ctx.lineTo(p[0],p[1]); else ctx.moveTo(p[0],p[1]); }); ctx.stroke(); }); ctx.restore(); });
}
