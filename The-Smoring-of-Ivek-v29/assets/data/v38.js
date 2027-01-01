"use strict";
/* ============ v38: a calm first second in every room, hatches that open late, one of two treasure items, the devil room ============ */
var IMG38={}; ['room','statue','gate','shut_main'].concat(Object.keys(PATHS34).map(function(k){return 'shut_'+k;})).forEach(function(n){ var i=new Image(); i.src='assets/sprites/v38/'+n+'.png'; IMG38[n]=i; });
var still38=0, hatchT38=0; /* seconds left: nobody moves; the ways out of a boss room stay shut */
function isTreas38(pd){ return pd.tk===':item'||pd.tk===':item2'; }
/* nobody waits right at the door you came through */
function space38(){ enemies.forEach(function(e){ if(dist(e.x,e.y,player.x,player.y)<130+e.r){ var s=freeAway34(170,300); e.x=s.x; e.y=s.y; } }); }
/* like u žanru: shut when you walk in, then they open, but never under your feet */
function hatch38(dt){
  if(hatchT38<=0)return;
  var on=exits34().some(function(e){return dist(player.x,player.y,e.x,H/2)<50;})||(dealPortals[floorIdx]&&dist(player.x,player.y,W/2,WALL+58)<50);
  if(hatchT38-dt<0.3&&on){ hatchT38=Math.max(hatchT38,0.3); return; }
  hatchT38-=dt; if(hatchT38<=0&&trapdoor)SFX.door();
}
function drawLid38(e){ var k=clamp(hatchT38/0.3,0,1), im=IMG38['shut_'+e.img]; if(k>0&&v31Ok(im))ctx.drawImage(im,0,0,44,8+Math.round(30*k),e.x-40,H/2-40,80,(8+Math.round(30*k))*80/44); }
function drawGate38(){ ctx.save(); ctx.imageSmoothingEnabled=false; var y=WALL+58; if(hatchT38>0)ctx.globalAlpha=0.45; if(v31Ok(IMG38.gate))ctx.drawImage(IMG38.gate,W/2-52,y-52,104,88); ctx.globalAlpha=1;
  if(hatchT38<=0)warmGlow(W/2,y,60,0.12+Math.sin(runTime*4)*0.05); ctx.restore(); drawPlate(W/2,y+46,"FORMALNI GOSPODIN"); }
function drawFormal38(){
  ctx.fillStyle='#140808'; ctx.fillRect(-20,-20,W+40,H+40); ctx.save(); ctx.imageSmoothingEnabled=false;
  if(v31Ok(IMG38.room))ctx.drawImage(IMG38.room,0,0,W,H);
  ctx.fillStyle='rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(W/2,186,72,11,0,0,7); ctx.fill();
  if(v31Ok(IMG38.statue))ctx.drawImage(IMG38.statue,W/2-72,22,144,168);
  var dr=V31DOOR.boss_open; if(v31Ok(dr)){ ctx.translate(W/2,H-WALL); ctx.rotate(Math.PI); ctx.drawImage(dr,-(DOORW+16)/2,-WALL-2,DOORW+16,WALL+4); } ctx.restore();
  ctx.save(); ctx.textAlign='center'; ctx.font='14px "Luckiest Guy",sans-serif'; ctx.lineWidth=4; ctx.strokeStyle='#160a0a'; ctx.fillStyle='#ffb09c';
  [["POWER, PAID IN HEARTS",190],["STAND ON AN OFFER TO PAY",W-190],["LEAVE",W/2]].forEach(function(t){ ctx.strokeText(t[0],t[1],H-WALL-14); ctx.fillText(t[0],t[1],H-WALL-14); }); ctx.restore();
}
