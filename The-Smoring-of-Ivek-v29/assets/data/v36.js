"use strict";
/* ============ v36: fair boss patterns and the item info panel ============ */
/* Every ring that can hurt has an opening close to the player; rings from one spot share it. */
var RINGGAP36=0.42;
function openRing36(rg){
  if(rg.hitDone||rg.gap!==undefined)return;
  var twin=rings.filter(function(q){return q.gap!==undefined&&Math.abs(q.x-rg.x)+Math.abs(q.y-rg.y)<4;})[0];
  rg.gap=twin?twin.gap:Math.atan2(player.y-rg.y,player.x-rg.x)+(Math.random()<0.5?-1:1)*(dist(rg.x,rg.y,player.x,player.y)<140?0.2:0.25+Math.random()*0.35); /* no time to walk when it starts this close */
}
function ringGap36(rg,a,pad){ return rg.gap!==undefined&&Math.abs(angDiff(a,rg.gap))<RINGGAP36+(pad||0); }
function ringArc36(rg){ ctx.beginPath(); if(rg.gap===undefined)ctx.arc(rg.x,rg.y,rg.r,0,7); else ctx.arc(rg.x,rg.y,rg.r,rg.gap+RINGGAP36,rg.gap-RINGGAP36+Math.PI*2); }
/* a place for the next opening of a bullet wall that can be reached on foot */
function reach36(from,len,far){ return clamp(from+(Math.random()*2-1)*far,WALL+85,len-WALL-85); }
/* warnings on the floor: where a charge will go, where the wall is open */
function drawWarn36(){
  if(!boss||boss.dead)return; var b=boss, o=b.mv&&b.mv[1];
  if(b.state==='chargeWind'&&BM34[b.kind]&&b.aimA!==undefined){ ctx.save(); ctx.globalAlpha=0.35+0.2*Math.sin(runTime*24); ctx.strokeStyle='#ff5a3c'; ctx.lineWidth=10; ctx.lineCap='round'; ctx.setLineDash([22,20]); ctx.beginPath(); ctx.moveTo(b.x,b.y); ctx.lineTo(b.x+Math.cos(b.aimA)*330,b.y+Math.sin(b.aimA)*330); ctx.stroke(); ctx.restore(); }
  if(b.mv&&b.mv[0]==='wall'&&b.m&&b.on&&b.m.gap!==undefined&&b.m.n>0){ var side=o.side, g=b.m.gap, x=side?(b.m.left?WALL+16:W-WALL-16):g, y=side?g:WALL+16, k=6+Math.sin(runTime*10)*3;
    ctx.save(); ctx.translate(x,y); if(side)ctx.rotate(b.m.left?-Math.PI/2:Math.PI/2); ctx.fillStyle='#8cff6e'; ctx.strokeStyle='#160a0a'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-15,-8+k); ctx.lineTo(15,-8+k); ctx.lineTo(0,12+k); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); }
}

/* ============ WHAT DOES THIS ITEM DO? ============
   Panel under the map for the nearest thing on a pedestal (or an item on the floor), before it is taken. */
var infoKey36='';
function nearest36(){
  var best=null, bd=1e9;
  pedestals.concat(pickups.filter(function(p){return p.type==='act'||p.type==='food'||slot37(p);})).concat(mach37).forEach(function(p){ var d=dist(p.x,p.y,player.x,player.y); if(d<bd){ bd=d; best=p; } });
  return best;
}
/* what the numbers would become; the item is put on and taken off again */
function delta36(id){
  if(ACT34[id]||has(id))return [];
  var a=stats(), b; player.owned[id]=true; try{ b=stats(); }finally{ delete player.owned[id]; }
  return [['DMG',a.dmg,b.dmg],['SPEED',a.speed/145,b.speed/145],['TEARS',a.tears,b.tears],['SHOT',a.shotMul,b.shotMul]].filter(function(r){return Math.abs(r[2]-r[1])>=0.01;});
}
function info36(){
  var box=el('itemInfo'), p=state==='playing'&&player?nearest36():null;
  var id=p&&(p.type==='act'?p.id:p.item), food=p&&(p.type==='food'||id==='__food')?p.food:null;
  var c=p?info37(p):null; if(c){ var ck=c.name+c.desc; if(infoKey36===ck)return; infoKey36=ck; box.classList.add('show'); box.innerHTML=(c.src?'<img src="'+c.src+'" alt=""/>':'')+'<b>'+c.name+'</b><p>'+c.desc+'</p>'+(c.tail?'<div>'+c.tail+'</div>':''); return; }
  var key=p?[id,food,itemCount(),player.act,player.hp,Math.round((player.room35||0)<6?0:1)].join():''; if(key===infoKey36)return; infoKey36=key;
  box.classList.toggle('show',!!p); if(!p)return;
  var it=food?FOODS[food]:ITEMS[id], src=food?'assets/foods34/'+food+'.png':it?(FOODIMG[id]||ITEMIMG32[id]).src:'', simple={__heart:['HEART','Heals one red heart.'],__key:['KEY','Opens locked doors and golden chests.'],__bomb:['BOMB','Breaks rocks and secret walls.']}[id];
  if(!it){ if(!simple){ box.classList.remove('show'); return; } it={name:simple[0],desc:simple[1]}; }
  var set=!food&&SETOF35[id], n=set?setCount35(set):0, h=(src?'<img src="'+src+'" alt=""/>':'')+'<b>'+it.name+'</b><p>'+it.desc.replace(/ SET: [^.]*\.$/,'')+'</p>';
  if(!food&&ITEMS[id])h+=delta36(id).map(function(r){ var up=r[2]>r[1]; return '<div class="'+(up?'up':'dn')+'">'+r[0]+' '+r[1].toFixed(2)+' → '+r[2].toFixed(2)+(up?' ▲':' ▼')+'</div>'; }).join('');
  if(ACT34[id])h+='<div>Q • recharges in '+ACT34[id]+' rooms</div>';
  if(set)h+='<div class="set">'+SETS35[set][1]+' '+SETS35[set][0]+' '+(tf35(set)?'✓':n+'/3 → '+(n+1)+'/3')+'</div>';
  box.innerHTML=h;
}
