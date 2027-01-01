"use strict";
/* ============ v37: cards, pills, trinkets, arcade, challenge room, mini-bosses,
   champions, bigger rooms, four synergies and the daily run ============ */
var IMG37={};
function img37(n){ var i=new Image(); i.src='assets/sprites/v37/'+n+'.png'; IMG37[n]=i; return i; }
function pick37(r,a){ return a[Math.floor(r()*a.length)]; }
function rng37(key,salt){ var h=runSeed^salt; for(var i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619); return mulberry32(h>>>0); } /* the same room gives the same result in every run with this seed */
function own37(o,k){ return typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k); }

/* ---- state of this run ---- */
function fresh37(){ return {pocket:null,trk:null,known:[],mach:{},reveal:-1,amnesia:-1,daily:''}; }
var run37=fresh37(), wave37=null, mach37=[], runs37=null, lemon37=null, blade37=null;
function trk37(id){ return run37.trk===id; }
function okPickup37(p){ return !!p&&(p.type==='card'?own37(CARDS37,p.id):p.type==='pill'?p.id>=0&&p.id<10&&p.id%1===0:p.type==='trk'&&own37(TRK37,p.id)); }
function slot37(p){ return p.type==='card'||p.type==='pill'||p.type==='trk'; }
function load37(s){ /* a save can come from a pasted code */
  var r=fresh37(); if(!s||typeof s!=='object')return r;
  if(okPickup37(s.pocket)&&s.pocket.type!=='trk')r.pocket={type:s.pocket.type,id:s.pocket.id}; if(own37(TRK37,s.trk))r.trk=s.trk;
  if(Array.isArray(s.known))r.known=s.known.filter(function(c){return c>=0&&c<10&&c%1===0;}); if(s.mach&&typeof s.mach==='object')r.mach=s.mach;
  if(typeof s.reveal==='number')r.reveal=s.reveal; if(typeof s.amnesia==='number')r.amnesia=s.amnesia; if(/^\d{4}-\d\d-\d\d$/.test(s.daily))r.daily=s.daily; r.xmas=s.xmas===true; return r;
}

/* ============ CARDS: poker deck, bela deck, the joker and the calendar card from the box ============ */
var CARDS37={
  pk2c:['TREF DVOJKA','Doubles your bombs.'], pk2d:['KARO DVOJKA','Doubles your KM.'], pk2s:['PIK DVOJKA','Doubles your keys.'], pk2h:['HERC DVOJKA','Doubles your red hearts.'],
  pkAc:['TREF AS','Every pickup in the room becomes a BOMB.'], pkAd:['KARO AS','Every pickup in the room becomes KM.'], pkAs:['PIK AS','Every pickup in the room becomes a KEY.'], pkAh:['HERC AS','Every pickup in the room becomes a HEART.'],
  royal:['ROYAL FLUSH','10 KM, 2 keys, 2 bombs and a soul heart.'],
  joker:['JOKER',"Takes you straight to MATIJA'S FORMAL or JESUS'S LOVE."],
  bDecko:['BELA: DEČKO ADUT','The strongest trump: a lot of extra DMG for 30 seconds.'], bDevet:['BELA: DEVETKA ADUT','Second strongest trump: much faster shots for 30 seconds.'],
  bBela:['BELA!','King and queen together: all red hearts back and one soul heart.'], bTerca:['TERCA','Three in a row: +10 KM.'], bKvarta:['KVARTA','Four in a row: 50 points straight into everybody in the room.'],
  bBelot:['BELOT!','Every enemy in the room is out. A boss loses a quarter of its health.'], bStih:['ŠTIH','Everything for sale in this room is half price. Nothing for sale: +4 KM.'], bAs:['AS ŽIR','Nothing can hurt you for 8 seconds.'],
  kal:['KALENDAR IZ ŠPILA','']
};
var RARE37={royal:0.4,joker:0.5,bBelot:0.35,kal:1.6};
/* the calendar card looks at the real date */
var DAYS37=[['SUNDAY LUNCH: all red hearts back.',function(){ player.hp=player.maxHp; }],['MONDAY: nobody feels like working, all enemies freeze.',function(){ foes35().forEach(function(e){e.stunT=6;}); }],
  ['TUESDAY: payday, +8 KM.',function(){ player.coins+=8; }],['WEDNESDAY: halfway there, faster shots for 30 seconds.',function(){ temp37('Fire',120); }],['THURSDAY: running late, +speed for 30 seconds.',function(){ temp37('Spd',55); }],
  ['FRIDAY: fish day, a soul heart.',function(){ addHeart34('soul'); }],['SATURDAY: market day, three pickups.',function(){ for(var i=0;i<3;i++)basic37(player.x-40+i*40,player.y+40); }]];
function holiday37(d){ var k=(d.getMonth()+1)+'-'+d.getDate(); return {'12-24':'BADNJAK','12-25':'BOŽIĆ','12-26':'SVETI STJEPAN','12-31':'STARA GODINA','1-1':'NOVA GODINA','1-6':'BADNJE VEČE','1-7':'BOŽIĆ (BY THE OLD CALENDAR)','2-14':'VALENTINOVO','5-1':'PRVI MAJ'}[k]; }
function calText37(d){ d=d||new Date(); var h=holiday37(d); return 'Look at the date! '+(h?h+': a present, one free item.':DAYS37[d.getDay()][0]); }
function temp37(what,n){ player['temp'+what]=n; player['temp'+what+'T']=30; }
function basic37(x,y){ var t=['coin','heart','key','bomb'][Math.floor(Math.random()*4)]; pickups.push({type:t,val:t==='coin'?3:1,k:t==='heart'?heartKind34():undefined,x:clamp(x,WALL+20,W-WALL-20),y:clamp(y,WALL+20,H-WALL-20),t:0,drop:true}); }
function useCard37(id){ /* a string back means: not used, and why */
  var ace={pkAc:'bomb',pkAd:'coin',pkAs:'key',pkAh:'heart'}[id];
  if(ace){ var a=pickups.filter(function(p){return ['coin','heart','key','bomb'].indexOf(p.type)>=0;}); if(!a.length)return 'NO PICKUPS HERE TO CHANGE'; a.forEach(function(p){ p.type=ace; p.val=1; p.k=ace==='heart'?'red':undefined; burst(p.x,p.y,'#fff6dd',6); }); return; }
  if(id==='pk2c')player.bombs=Math.max(2,player.bombs*2); if(id==='pk2d')player.coins=Math.max(2,Math.min(99,player.coins*2)); if(id==='pk2s')player.keys=Math.max(2,player.keys*2); if(id==='pk2h'){ if(player.hp>=player.maxHp)return 'RED HEARTS ARE FULL'; player.hp=Math.min(player.maxHp,player.hp*2); }
  if(id==='royal'){ player.coins+=10; player.keys+=2; player.bombs+=2; addHeart34('soul'); }
  if(id==='joker'){ if(bossOk32()||dealReturn)return 'NOT NOW'; enterDeal(Math.random()<0.5?'devil':'angel'); }
  if(id==='bDecko')temp37('Dmg',2.5); if(id==='bDevet')temp37('Fire',130); if(id==='bBela'){ player.hp=player.maxHp; addHeart34('soul'); } if(id==='bTerca')player.coins+=10;
  if(id==='bKvarta'||id==='bBelot'){ if(!foes35().length)return 'NOBODY TO PLAY AGAINST'; shake=14; foes35().forEach(function(e){ strike35(e,e===boss?(id==='bBelot'?boss.maxHp*0.25:50+floorIdx*6):id==='bBelot'?9999:12+floorIdx*7); }); }
  if(id==='bStih'){ var s=pedestals.filter(function(p){return p.price>1&&!p.deal;}); s.forEach(function(p){p.price=Math.ceil(p.price/2);}); if(!s.length)player.coins+=4; }
  if(id==='bAs')player.invuln=8;
  if(id==='kal'){ var d=new Date(); if(holiday37(d)){ var it=nextPoolItem(); if(it){ var at=freeSpot(); pedestals.push({item:it,x:at.x,y:at.y,price:0,t:0,tk:':gift'}); } } else DAYS37[d.getDay()][1](); }
}

/* ============ PILLS: the colour tells nothing until you swallow one ============ */
var PILLS37={
  hpUp:['DOMAĆI ŠPEK','+1 heart container.',function(){ player.maxHp+=2; player.hp+=2; }], hpDown:['TLAKOMJER','-1 heart container.',function(){ if(player.maxHp>2){ player.maxHp-=2; player.hp=Math.min(player.hp,player.maxHp); } }],
  spdUp:['CEDEVITA','+speed.',function(){ player.foodStats.spd+=12; }], spdDown:['POPODNEVNI DRIJEM','-speed.',function(){ player.foodStats.spd-=9; }],
  tearsUp:['TRI KAVE','Faster shots.',function(){ player.foodStats.fire+=45; }], tearsDown:['ČAJ OD KAMILICE','Slower shots.',function(){ player.foodStats.fire-=30; }],
  dmgUp:['ŽGANCI','+DMG.',function(){ player.foodStats.dmg+=0.6; }], luckUp:['STRIC NA POLOŽAJU','+luck.',function(){ player.luck=(player.luck||0)+1; }],
  full:['BAKINA JUHA','Full heal.',function(){ player.hp=player.maxHp; }], steel:['ŽELJEZO U KRVI','+2 soul hearts.',function(){ addHeart34('soul'); addHeart34('soul'); }],
  swap:['ZAMJENA','Bombs and keys swap places.',function(){ var b=player.bombs; player.bombs=player.keys; player.keys=b; }],
  runs:['PROLJEV OD PETARDI','You drop five lit bombs. RUN!',function(){ runs37={n:5,t:0}; }],
  see:['OČNE KAPI','The whole floor is on the map and the secret room is open.',function(){ run37.reveal=floorIdx; run37.amnesia=-1; if(curFloor().secretCell)secretOpen[floorIdx]=true; }],
  tele:['MORSKA BOLEST','Wake up in another room.',function(){ tele37(); }], para:['UKOČENI VRAT','You cannot move for 2 seconds.',function(){ player.stun37=2; }],
  amn:['ZABORAVKO','You forget the map of this floor.',function(){ run37.amnesia=floorIdx; run37.reveal=-1; }],
  lemon:['LIMUNADA','A big sour puddle that burns enemies.',function(){ lemon37={x:player.x,y:player.y,t:9,k:0}; SFX.splash(); }]
};
function pillKind37(c){ return gShuffle(mulberry32((runSeed^20817)>>>0),Object.keys(PILLS37))[c]; }
function tele37(){ if(bossOk32()||dealReturn){ addText(player.x,player.y-60,'NOTHING HAPPENS','#c9c0b0',15); return; }
  var F=curFloor(), k=Object.keys(F.rooms).filter(function(q){return F.rooms[q].t!=='boss'&&q!==room.c+','+room.r;}), p=k[Math.floor(Math.random()*k.length)].split(','); room={c:+p[0],r:+p[1]}; roomFade=1; spawnRoom(room.c,room.r); var at=freeSpot(); player.x=at.x; player.y=at.y; player.invuln=1; SFX.portal(); }

/* ============ TRINKETS: one at a time, always on ============ */
var TRK37={
  cep:['ČEP OD PIVA','DMG x1.12.'], karta:['TRAMVAJSKA KARTA','Speed x1.08.'], zvaka:['ŽVAKA','10% faster shots.'], krunica:['BAKINA KRUNICA','A soul heart on every new floor.'],
  magnetic:['MAGNET S MORA','Pickups fly to you.'], zub:['ZLATNI ZUB','A cleared room sometimes pays 2 KM.'], konac:['CRVENI KONAC','1 hit in 10 does nothing.'], razgled:['RAZGLEDNICA','Special rooms show on the map.'],
  spil:['ŠPIL KARATA','More cards and pills; 1 in 4 is not used up.'], cavao:['ZAHRĐALI ČAVAO','Golden chests open without a key.'], djetelina:['DJETELINA','Cleared rooms leave something more often.']
};
Object.keys(CARDS37).forEach(function(k){img37('c_'+k);}); Object.keys(TRK37).forEach(function(k){img37('t_'+k);}); for(var i37=0;i37<10;i37++)img37('p_'+i37); ['m_slot','m_klad','m_krv'].forEach(img37);
function icon37(p){ return IMG37[(p.type==='card'?'c_':p.type==='pill'?'p_':'t_')+p.id]; }
function name37(p){ /* [name, description] */
  if(p.type==='trk')return TRK37[p.id]; if(p.type==='card')return p.id==='kal'?[CARDS37.kal[0],calText37()]:CARDS37[p.id];
  return run37.known.indexOf(p.id)>=0?PILLS37[pillKind37(p.id)]:['NEPOZNATA TABLETA','From granny\'s drawer, no label. Swallow it to find out.'];
}
function rndPocket37(r){ r=r||Math.random; if(r()<0.4)return {type:'pill',id:Math.floor(r()*10)};
  var ks=Object.keys(CARDS37), sum=0, x; ks.forEach(function(k){sum+=RARE37[k]||1;}); x=r()*sum; for(var i=0;i<ks.length;i++){ x-=RARE37[ks[i]]||1; if(x<=0)return {type:'card',id:ks[i]}; } return {type:'card',id:'kal'}; }
function rndTrk37(r){ return {type:'trk',id:pick37(r||Math.random,Object.keys(TRK37).filter(function(k){return !trk37(k);}))}; }
function drop37(p,x,y,wait){ pickups.push({type:p.type,id:p.id,x:clamp(x,WALL+24,W-WALL-24),y:clamp(y,WALL+24,H-WALL-24),t:0,drop:true,wait:!!wait}); }
function take37(p){ var old=p.type==='trk'?(run37.trk?{type:'trk',id:run37.trk}:null):run37.pocket;
  if(p.type==='trk')run37.trk=p.id; else run37.pocket={type:p.type,id:p.id}; if(old)drop37(old,player.x,player.y+34,true);
  var n=name37(p); SFX.pickup(); addText(player.x,player.y-54,n[0],'#ffe9a8',15); }
function usePocket37(){
  if(state!=='playing'||!run37.pocket)return; var p=run37.pocket, n, no;
  if(p.type==='card'){ n=CARDS37[p.id]; run37.pocket=null; no=useCard37(p.id); if(no){ run37.pocket=p; addTextOnce(player.x,player.y-60,no,'#c9c0b0',14); return; } }
  else { run37.pocket=null; if(run37.known.indexOf(p.id)<0)run37.known.push(p.id); n=PILLS37[pillKind37(p.id)]; n[2](); }
  if(trk37('spil')&&!run37.pocket&&Math.random()<0.25){ run37.pocket=p; addText(player.x,player.y-90,'ONE MORE ROUND!','#75F94C',13); }
  SFX.item(); burst(player.x,player.y,'#fff6dd',18); addText(player.x,player.y-70,n[0],'#ffe9a8',19); updateHUD();
}
function hud37(){
  var b=el('pocket37'), p=run37.pocket, t=run37.trk, key=[p&&p.type+p.id,t,run37.known.length].join(); if(b.dataset.k===key)return; b.dataset.k=key;
  function im(q){ return '<img src="'+icon37(q).src+'" alt="'+name37(q)[0]+'"/>'; }
  b.innerHTML=(p?'<button type="button" id="pocketBtn" title="'+name37(p)[0]+'">'+im(p)+'<span class="akey">F</span></button>':'')+(t?'<span title="'+TRK37[t][0]+'">'+im({type:'trk',id:t})+'</span>':'');
  if(p)el('pocketBtn').addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); usePocket37(); });
}

/* ============ REWARDS ============ */
function reward37(roll){ var more=trk37('spil')?0.10:0, at=freeSpot();
  if(roll<0.48+more)drop37(rndPocket37(),at.x,at.y); else if(roll<0.52+more)drop37(rndTrk37(),at.x,at.y); }
function clear37(){ if(trk37('zub')&&Math.random()<0.3)pickups.push({type:'coin',val:2,x:player.x,y:player.y+30,t:0,drop:true}); }
function chest37(ch){ var r=Math.random(); if(r<0.18)drop37(rndPocket37(),ch.x-34,ch.y+34); else if(r<0.25)drop37(rndTrk37(),ch.x-34,ch.y+34); }
function floor37(){ if(trk37('krunica')&&addHeart34('soul'))addText(W/2,H/2-130,'BAKINA KRUNICA','#8cc4ff',14); }
function dodge37(){ if(!trk37('konac')||Math.random()>0.1)return false; player.invuln=0.8; addText(player.x,player.y-52,'CRVENI KONAC!','#ff8a7a',14); return true; }

/* ============ TREASURE, SHOP, ARCADE, CHALLENGE ============ */
function room37(d,key){
  wave37=null; mach37=[]; runs37=null; lemon37=null; blade37=null;
  if(d.t==='treasure'){ var two=rng37(key,4111)()<0.4;
    [':item',':item2'].forEach(function(tk,i){ if(i&&!two||takenPed[key+tk])return; var ak=key+(i?':2':''), it=assignedItem(ak); if(it)pedestals.push({item:it,x:W/2+(two?(i?85:-85):0),y:H/2-10,price:0,t:0,tk:tk,ak:ak}); }); }
  if(d.t==='shop'){ var r=rng37(key,929), sl=key+':p';
    if(r()<0.5&&!boughtShop[key+':4']){ var i2=assignedItem(key+':shop2'); if(i2)pedestals.push({item:i2,x:W/2-110,y:H/2+90,price:price32(18),shop:4,t:0,ak:key+':shop2'}); }
    if(!boughtShop[key+':5']){ if(!okPickup37(roomItemAssign[sl]))roomItemAssign[sl]=r()<0.25?rndTrk37(r):rndPocket37(r); var q=roomItemAssign[sl]; pedestals.push({item:'__p37',p:q,x:W/2+110,y:H/2+90,price:price32(q.type==='trk'?12:5),shop:5,t:0}); } }
  if(d.t==='challenge'&&!takenPed[key+':item']){ var ci=assignedItem(key); if(ci)pedestals.push({item:ci,x:W/2,y:H/2-10,price:0,t:0,ak:key,chal:true}); }
  if(d.t==='arcade'){ var ar=rng37(key,77), ks=['slot','klad'].concat(gShuffle(ar,['krv','prosjak']).slice(0,ar()<0.5?1:2));
    ks.forEach(function(k,i){ var s=run37.mach[key+':'+i]; if(!s||typeof s!=='object')s=run37.mach[key+':'+i]={}; if(!s.gone)mach37.push({kind:k,x:W/2+(i-(ks.length-1)/2)*150,y:H/2-70,s:s,cd:0,t:0}); }); }
  if(d.size==='L'){ var bw=W*0.38, bh=H*0.38, right=d.corner%2, low=d.corner>1; roomProps.push({kind:'block37',x:right?W-bw/2:bw/2,y:low?H-bh/2:bh/2,w:bw,h:bh,r:0}); }
}
/* ---- challenge: take the item, then survive three waves ---- */
function startChal37(){ wave37={n:0,t:0.9}; SFX.roar(); shake=10; addText(W/2,H/2-90,'THREE WAVES. GOOD LUCK!','#ff9d5c',20); }
function updateWave37(dt){
  if(!wave37||enemies.length)return;
  if(wave37.n>=3){ wave37=null; for(var i=0;i<5;i++)pickups.push({type:'coin',val:1,x:W/2+(i-2)*26,y:H/2+60,t:0,drop:true}); drop37(rndPocket37(),W/2,H/2+100); onRoomCleared(); return; }
  wave37.t-=dt; if(wave37.t>0)return; wave37.t=0.9; wave37.n++; addText(W/2,H/2-90,'WAVE '+wave37.n+' / 3','#ffd94d',18);
  enemyMix(Math.random,floorIdx,run37.xmas?1+wave37.n:Math.min(6,2+wave37.n+Math.floor(floorIdx/5))).forEach(function(t){ var s=freeAway34(170,320), e=makeEnemy(t,s.x,s.y); e.noDrop=true; e.stunT=1; burst(s.x,s.y,'#c9a6ff',12); enemies.push(e); });
}
/* ---- arcade: bump into a machine to play ---- */
var MACH37={slot:['APARAT','1 KM a pull. KM, hearts, keys, bombs, cards, or nothing. It can break.',1],klad:['KLADIONICA','Bet 5 KM on the evening match: 10 back, 25 if you guess the exact score, or nothing.',5],
  krv:['DAVANJE KRVI','Half a heart for 3 to 7 KM.',0],prosjak:['KUM PROSJAK','Give him 1 KM at a time. He remembers who was good to him.',1]};
function playMach37(m){
  var M=MACH37[m.kind], r=Math.random(), x=m.x+(Math.random()-0.5)*50, y=m.y+62; m.cd=0.8;
  if(player.coins<M[2]){ addTextOnce(m.x,m.y-60,'NEED '+M[2]+' KM','#E93323',14); return; }
  if(m.kind==='krv'){ if(hearts34()<=1){ addTextOnce(m.x,m.y-60,'YOU HAVE NONE TO SPARE','#E93323',14); return; } loseHearts34(1,true); player.hurtFlash=0.2; SFX.hurt(); pickups.push({type:'coin',val:3+Math.floor(r*5),x:x,y:y,t:0,drop:true}); if(Math.random()<0.05)m.s.broken=true; return; }
  player.coins-=M[2]; m.t=0.6; SFX.coin();
  if(m.kind==='klad'){ m.bet=1.2; return; }
  if(m.kind==='slot'){ m.spin=0.6; return; }
  m.s.paid=(m.s.paid||0)+1; if(r>0.3){ addText(m.x,m.y-50,pick37(Math.random,['HVALA, KUME!','BOG TI DAO!','JOŠ SAMO JEDNU...']),'#e8cf8a',12); return; }
  if(r<0.03+Math.min(0.09,m.s.paid*0.008)){ var it=nextPoolItem(); if(it){ pedestals.push({item:it,x:m.x,y:m.y,price:0,t:0,tk:':gift'}); m.s.gone=true; mach37.splice(mach37.indexOf(m),1); addText(m.x,m.y-60,'THIS IS FOR YOU, KUME!','#75F94C',16); return; } }
  if(r<0.14)drop37(r<0.10?rndPocket37():rndTrk37(),x,y); else basic37(x,y);
}
function updateMach37(dt){
  mach37.slice().forEach(function(m){ m.cd-=dt; m.t=Math.max(0,m.t-dt);
    if(m.spin>0){ m.spin-=dt; if(m.spin<=0){ var r=Math.random(), x=m.x+(Math.random()-0.5)*50, y=m.y+62; if(r<0.20)pickups.push({type:'coin',val:r<0.03?5:2,x:x,y:y,t:0,drop:true}); else if(r<0.41)basic37(x,y); else if(r<0.47)drop37(rndPocket37(),x,y); else if(r<0.475)drop37(rndTrk37(),x,y); else if(r<0.49){ m.s.broken=true; SFX.explode(); burst(m.x,m.y,'#ff7a3c',24); for(var i=0;i<4;i++)basic37(m.x-60+i*40,y); } else addText(m.x,m.y-56,'NOTHING','#c9c0b0',12); } }
    if(m.bet>0){ m.bet-=dt; if(m.bet<=0){ var q=Math.random()-(has('listic')?0.1:0), win=q<0.05?25:q<0.42?10:0; if(win){ player.coins+=win; SFX.buy(); addText(m.x,m.y-56,'LISTIĆ PROLAZI! +'+win+' KM','#75F94C',16); } else addText(m.x,m.y-56,'PAO JE PAR...','#ff9d8a',14); } }
    var d=dist(player.x,player.y,m.x,m.y+10), mn=30+playerR()*0.8; if(d<mn){ var a=Math.atan2(player.y-m.y-10,player.x-m.x); player.x=m.x+Math.cos(a)*mn; player.y=m.y+10+Math.sin(a)*mn; if(m.cd<=0&&!m.s.broken&&!(m.spin>0)&&!(m.bet>0))playMach37(m); } });
}
function drawMach37(){
  mach37.forEach(function(m){ var im=m.kind==='prosjak'?FRIENDIMG.prosjak:IMG37['m_'+m.kind], j=m.t>0?Math.sin(m.t*60)*2:0; ctx.save(); ctx.translate(m.x+j,m.y); ctx.imageSmoothingEnabled=false; ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0,36,32,7,0,0,7); ctx.fill();
    if(m.s.broken)ctx.globalAlpha=0.45; if(v31Ok(im)){ if(m.kind==='prosjak')v31Cell(im,0,0,-36,-44,1.7); else ctx.drawImage(im,-40,-50,80,87); } ctx.restore(); drawPlate(m.x,m.y+54,m.s.broken?'OUT OF ORDER':MACH37[m.kind][0]+(MACH37[m.kind][2]?' '+MACH37[m.kind][2]+' KM':'')); });
}

/* ============ MAP ============ */
function noMap37(){ return run37.amnesia===floorIdx; }
function onMap37(d){ return run37.reveal===floorIdx||(has('taxi')||trk37('razgled'))&&['treasure','shop','boss','arcade','challenge'].indexOf(d.t)>=0; }
function ped37(pd){ return pd.item==='__p37'?icon37(pd.p):null; }
/* for the side panel */
function info37(p){
  if(p.item==='__p37')p=p.p;
  if(p.kind&&MACH37[p.kind])return {src:p.kind==='prosjak'?'':IMG37['m_'+p.kind].src,name:MACH37[p.kind][0],desc:p.s.broken?'Out of order.':MACH37[p.kind][1]};
  if(slot37(p)){ var n=name37(p); return {src:icon37(p).src,name:n[0],desc:n[1],tail:p.type==='trk'?'Trinket • always on, one at a time':'F or tap its picture to use • one at a time'}; }
  return null;
}

/* ============ CHAMPIONS ============ */
/* colour: [tint, hp, speed, size] */
var ELITE37={crveni:['#e02020',2.2,1,1.15],zuti:['#ffd21e',1.2,1.45,1.05],plavi:['#2f7dff',1.5,1,1.12],zeleni:['#3fc02c',1.6,1,1.12],zlatni:['#ffb400',1.6,1.1,1.1],crni:['#241a30',1.7,1,1.15]};
function elite37(e){ if(e.beh==='mini'||floorIdx<1||Math.random()>0.06+floorIdx*0.007)return e; var k=pick37(Math.random,Object.keys(ELITE37)), E=ELITE37[k]; e.el=k; e.hp*=E[1]; e.speed*=E[2]; e.r*=E[3]; e.hp0=e.hp; return e; }
function onKill37(e){ var i;
  if(e.el==='plavi')for(i=0;i<6;i++)enemyShot(e,i*Math.PI/3,150,'bubble'); if(e.el==='zeleni')pools.push({x:e.x,y:e.y,r:34,t:4,wait:0.4,col:'#5fae3c'}); if(e.el==='crni')mark34(e.x,e.y,'#6a4a8a');
  if(e.el==='zlatni')for(i=0;i<4;i++)pickups.push({type:'coin',val:1,x:e.x+(i-1.5)*18,y:e.y,t:0,drop:true});
  if(e.el&&!e.noDrop&&Math.random()<0.35){ if(Math.random()<0.3)drop37(rndPocket37(),e.x,e.y); else basic37(e.x,e.y); }
  if(e.beh==='mini'){ shake=14; SFX.explode(); pickups.push({type:'coin',val:5,x:e.x-26,y:e.y,t:0,drop:true}); drop37(rndPocket37(),e.x+26,e.y); if(Math.random()<0.6)drop37(rndTrk37(),e.x,e.y+30); addText(e.x,e.y-50,MINI37[e.type]+' IS DOWN!','#FFC400',17); }
}
var EC37=document.createElement('canvas'); EC37.width=EC37.height=280; var EX37=EC37.getContext('2d');
function drawEnemy37(e){
  if(e.aimT>0){ ctx.save(); ctx.globalAlpha=0.5; ctx.strokeStyle='#ff5a3c'; ctx.lineWidth=8; ctx.setLineDash([18,16]); ctx.beginPath(); ctx.moveTo(e.x,e.y); ctx.lineTo(e.x+Math.cos(e.aimA)*230,e.y+Math.sin(e.aimA)*230); ctx.stroke(); ctx.restore(); }
  if(e.el){ var main=ctx; EX37.setTransform(1,0,0,1,0,0); EX37.globalCompositeOperation='source-over'; EX37.clearRect(0,0,280,280); EX37.translate(140-e.x,160-e.y);
    ctx=EX37; try{ drawEnemy(e); }finally{ ctx=main; }
    EX37.setTransform(1,0,0,1,0,0); EX37.globalCompositeOperation='source-atop'; EX37.globalAlpha=0.45; EX37.fillStyle=ELITE37[e.el][0]; EX37.fillRect(0,0,280,280); EX37.globalAlpha=1; ctx.drawImage(EC37,e.x-140,e.y-160); }
  else drawEnemy(e);
}

/* ============ MINI-BOSSES ============ */
Object.assign(EN34,{inkasator:[40,25,50,'mini'],susjed:[46,25,46,'mini'],teta:[38,25,0,'mini']}); BEH34.mini=1;
Object.keys(MINI37).forEach(function(n){ V31ENEMY[n]=v31Img('e_'+n); });
function mini37(e,dt,ang,d,slow){
  if(e.beh!=='mini')return false;
  var sp=e.speed*slow, i, more=floorIdx>=6?1:0; if(!e.hp0)e.hp0=e.hp; e.c=(e.c===undefined?1.4:e.c)-dt*slow;
  if(e.type==='inkasator'){ /* throws bills; whoever he touches pays */
    e.x+=Math.cos(ang)*sp*dt; e.y+=Math.sin(ang)*sp*dt; e.rob=(e.rob||0)-dt;
    if(d<e.r+playerR()+6&&e.rob<=0&&player.coins>0){ e.rob=2; var n=Math.min(3,player.coins); player.coins-=n; addText(player.x,player.y-66,'KAMATE! -'+n+' KM','#ff9d8a',14); }
    if(e.c<=0){ e.c=2.1; for(i=-1-more;i<=1+more;i++)enemyShot(e,ang+i*0.3,185,'jogurt'); SFX.spit(); addText(e.x,e.y-60,'RAČUN!','#fff6dd',12); } }
  if(e.type==='susjed'){ /* aims, drills straight ahead, shakes the room */
    if(e.dashT>0){ e.dashT-=dt; e.x+=Math.cos(e.aimA)*350*dt; e.y+=Math.sin(e.aimA)*350*dt; if(e.dashT<=0){ shake=Math.max(shake,7); SFX.slam(); for(i=0;i<6+more*2;i++)enemyShot(e,i*6.283/(6+more*2),150,'stone'); e.c=1.7; } }
    else if(e.aimT>0){ e.aimT-=dt; e.x+=(Math.random()-0.5)*2; if(e.aimT>0.3)e.aimA=ang; if(e.aimT<=0){ e.dashT=0.55; SFX.swing(); } }
    else { e.x+=Math.cos(ang)*sp*dt; e.y+=Math.sin(ang)*sp*dt; if(e.c<=0){ e.aimT=0.7; e.aimA=ang; addText(e.x,e.y-60,'BRRRRRR!','#ffb84d',13); SFX.roar(); } } }
  if(e.type==='teta'){ /* stamps the floor around you, then calls the next window */
    if(e.c<=0){ e.k=(e.k||0)+1; e.c=1.9; if(e.k%3===0){ burst(e.x,e.y,'#ffffff',16); var s=freeAway34(180,300); e.x=s.x; e.y=s.y; burst(e.x,e.y,'#ffffff',16); SFX.portal(); addText(e.x,e.y-60,'NEXT WINDOW!','#fff6dd',13); }
      else { mark34(player.x,player.y,'#c9a6d8'); for(i=0;i<1+more;i++)mark34(player.x+(Math.random()-0.5)*240,player.y+(Math.random()-0.5)*200,'#c9a6d8'); addText(e.x,e.y-60,'REJECTED!','#ff9d8a',13); } } }
  inRoom35(e); return true;
}

/* ============ SYNERGIES ============ */
SYNERGIES.push(['sumpor','noz','BLADE BRIMSTONE! A full throw sends a stream of knives.'],['jogurt','noz','BLADE BRIMSTONE! A full throw sends a stream of knives.'],['sumpor','petarda','THE BEAM EXPLODES!'],['jogurt','petarda','THE BEAM EXPLODES!'],['kolut','petarda','LASER RINGS SET OFF FIRECRACKERS!'],['krastavci','bijeliUmak','TZATZIKI! Poison and slow in one.']);
function brim37(){ return has('sumpor')||has('jogurt'); }
function hit37(e,b){ if(!b)return; if(has('krastavci')&&has('bijeliUmak')){ e.poisonT=2.5; e.slowT=2; } if(has('kolut')&&has('petarda')&&Math.random()<0.2)explode(e.x,e.y,b.dmg); }
function drawBullet37(b){ if(!b.blade)return false; ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(Math.atan2(b.vy,b.vx)+Math.PI/4); ctx.imageSmoothingEnabled=false; ctx.drawImage(ITEMIMG32.noz,-15,-15,30,30); ctx.restore(); return true; }

/* ============ EVERY FRAME ============ */
function update37(dt,st){
  updateWave37(dt); updateMach37(dt);
  if(runs37){ runs37.t-=dt; if(runs37.t<=0){ runs37.t=0.45; bombsPlaced.push({x:player.x,y:player.y,t:1.4,r:18}); SFX.bombPlace(); if(--runs37.n<=0)runs37=null; } }
  if(lemon37){ lemon37.t-=dt; lemon37.k-=dt; if(lemon37.k<=0){ lemon37.k=0.35; foes35().forEach(function(e){ if(dist(e.x,e.y,lemon37.x,lemon37.y)<120+e.r*0.5)strike35(e,st.dmg*0.6); }); } if(lemon37.t<=0)lemon37=null; }
  if(blade37){ blade37.t-=dt; if(blade37.t<=0){ blade37.t=0.045; var a=blade37.a+(Math.random()-0.5)*0.1, b=mkBullet(player,player.x+Math.cos(a)*24,player.y+Math.sin(a)*24,a,st,st.dmg*0.6,true); b.vx=Math.cos(a)*640; b.vy=Math.sin(a)*640; b.pierce=true; b.homing=false; b.maxTravel*=2; b.blade=true; bullets.push(b); if(--blade37.n<=0)blade37=null; } }
  if(player.brimT>0&&has('petarda')&&every35('boom37',0.16,dt)){ var L=60+Math.random()*320, x=player.x+Math.cos(player.brimAng)*L, y=player.y+Math.sin(player.brimAng)*L; if(x>WALL&&x<W-WALL&&y>WALL&&y<H-WALL){ explode(x,y,st.dmg*1.5); parts.push({x:x,y:y,vx:0,vy:0,life:0.3,t:0,color:'#ff7a3c',r:16}); } }
  roomProps.forEach(function(p){ if(p.kind!=='block37')return; enemies.concat(pickups).forEach(function(e){ /* nobody stands inside the missing corner of an L room */
    var r=e.r||12, ox=p.w/2+r-Math.abs(e.x-p.x), oy=p.h/2+r-Math.abs(e.y-p.y); if(ox<=0||oy<=0)return; if(ox<oy)e.x+=p.x>W/2?-ox:ox; else e.y+=p.y>H/2?-oy:oy; }); });
}
function drawUnder37(){ if(lemon37){ ctx.save(); ctx.globalAlpha=clamp(lemon37.t,0,0.7); ctx.fillStyle='#e8e03a'; ctx.beginPath(); ctx.ellipse(lemon37.x,lemon37.y,120,84,0,0,7); ctx.fill(); ctx.globalAlpha*=0.5; ctx.fillStyle='#fffbd0'; ctx.beginPath(); ctx.ellipse(lemon37.x-30,lemon37.y-20,40,18,0,0,7); ctx.fill(); ctx.restore(); } drawMach37(); }

/* ============ BIGGER ROOMS: the room grows, the view stays 720x540 and follows the player ============ */
var VW37=720, VH37=540, cam37={x:0,y:0}, SIZES37={velika:[1080,810],siroka:[1260,540],visoka:[720,945],L:[1080,810]};
function size37(d){ var s=(d&&SIZES37[d.size])||[VW37,VH37]; W=s[0]; H=s[1]; }
function camera37(){ var p=player||{x:W/2,y:H/2}; cam37.x=Math.round(clamp(p.x-VW37/2,0,W-VW37)); cam37.y=Math.round(clamp(p.y-VH37/2,0,H-VH37)); }
/* the painted room in pieces at its own scale: corners and doors keep their size, the middle repeats */
function strips37(n,base){ if(n<=base)return [[0,0,base]]; var h=base/2, out=[[0,0,h]], at=h; while(at<n-h-0.5){ var l=Math.min(h,n-h-at); out.push([at,base/4,l]); at+=l; } out.push([n-h,h,h]); return out; }
function drawBg37(bg){ var k=bg.naturalWidth/VW37, q=bg.naturalHeight/VH37; strips37(H,VH37).forEach(function(r){ strips37(W,VW37).forEach(function(c){ ctx.drawImage(bg,c[1]*k,r[1]*q,c[2]*k,r[2]*q,c[0],r[0],c[2],r[2]); }); }); }
function drawBlock37(p){ var F=curFloor(), x=p.x-p.w/2, y=p.y-p.h/2; ctx.fillStyle='#0d0607'; ctx.fillRect(x-4,y-4,p.w+8,p.h+8); ctx.fillStyle=F.wall; ctx.fillRect(x,y,p.w,p.h); ctx.fillStyle=F.wall2; ctx.fillRect(x,y,p.w,5); ctx.fillRect(x,y+p.h-14,p.w,4); ctx.fillStyle='#0d0607'; ctx.fillRect(x+30,y+30,p.w-60,p.h-60); }

/* ============ DAILY RUN ============ */
var pend37='';
function today37(){ var d=new Date(), t=function(n){return (n<10?'0':'')+n;}; return d.getFullYear()+'-'+t(d.getMonth()+1)+'-'+t(d.getDate()); }
function dailyScores37(){ try{ var o=JSON.parse(localStorage.getItem('smoringDaily')||'{}'); return o&&typeof o==='object'?o:{}; }catch(e){ return {}; } }
function startDaily37(){ var day=today37(), s=seedFromString('daily '+day); pend37=day; CHAR=['ivek','garfield','pivek','mafija'][s%4]; applyCharPortrait(); startGame(s,0); }
function begin37(){ run37=fresh37(); run37.daily=pend37; pend37=''; size37(null); }
function score37(win){ return floorIdx*1000+roomsCleared*100+itemCount()*50+(player.coinsEarned||0)*5+(win?10000:0); }
function endDaily37(win){
  ['overDaily','winDaily'].forEach(function(i){el(i).textContent='';}); if(!run37.daily)return;
  var o=dailyScores37(), s=score37(win), best=!(+o[run37.daily]>=s); if(best)o[run37.daily]=s; try{ localStorage.setItem('smoringDaily',JSON.stringify(o)); }catch(e){}
  if(win){try{if(window.SMORING_STATS)SMORING_STATS.record('dailyWins');}catch(e){}} el(win?'winDaily':'overDaily').textContent='DAILY RUN '+run37.daily+' • SCORE '+s+(best?' • NEW BEST!':' • BEST '+o[run37.daily]); paintDaily37();
}
function paintDaily37(){ var o=dailyScores37(), days=Object.keys(o).filter(function(d){return /^\d{4}-\d\d-\d\d$/.test(d);}).sort().reverse().slice(0,5); el('dailyLine').textContent=days.length?'DAILY BEST: '+days.map(function(d){return d.slice(8)+'.'+d.slice(5,7)+'. '+(+o[d]||0);}).join('  •  '):''; }
el('dailyBtn').addEventListener('click',function(){ ac(); startMusic(); startDaily37(); }); paintDaily37();
