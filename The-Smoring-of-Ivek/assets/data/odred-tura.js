/* THE DESCENT squad mode: the reveal of a hero under the lid. Only the picture; who came is already saved by odred-ui.js.
   ODRED_SHOW({root, base, calm, list, tier(x)->1..5, color(tier), info(x)->html, done()}) returns {tap, skip, state}. */
(function(){
'use strict';
function R(a,b){ return a+Math.random()*(b-a); }
function out(p){ p=1-Math.min(1,Math.max(0,p)); return 1-p*p*p; }
function snd(f){ try{ f(); }catch(e){} }
function buzz(p){ try{ if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(p); }catch(e){} }
window.ODRED_SHOW=function(o){
  var mo=(window.SMORING_MASTERY&&SMORING_MASTERY.opts())||{};
  if(mo.lessShake&&!o.calm)o=Object.assign({},o,{calm:true}); /* manje tresenja: mirna tura */
  var el=document.createElement('div'),n=o.list.length; el.className='rvs'+(mo.bigText?' bigtext':'')+(o.calm?' calm':'');
  el.innerHTML='<canvas aria-hidden="true"></canvas><button type="button" class="tapz" data-a="rtap"></button>'+(n>1?'<span class="rvn"></span>':'')+'<div class="rvi" aria-live="polite"></div><p class="rvh"></p><button type="button" class="btn ghost rvk" data-a="rskip">Preskoči</button>';
  Array.prototype.forEach.call(o.root.children,function(c){ c.inert=true; }); o.root.appendChild(el);
  var q=function(s){ return el.querySelector(s); },cv=q('canvas'),x=cv.getContext('2d'),low=document.createElement('canvas'),b=low.getContext('2d'),info=q('.rvi'),hint=q('.rvh'),tapz=q('.tapz');
  var img={},left=0,W=0,H=0,Z=4,side=false,cx=0,ty=0;
  function load(k,src){ if(img[k])return; var i=img[k]=new Image(); left++; i.onload=i.onerror=function(){ left--; }; i.src=o.base+src+'.png'; }
  load('klos','odred/klos'); load('tray','odred/pladanj'); load('km','odred/i_km'); load('star','odred/i_zvijezda'); load('room','odred/bg_podrum'); o.list.forEach(function(r){ load(r.id,'odred/h_'+r.id); });
  var at=0,ph='in',t=0,T=1,lvl=0,shake=0,flash=0,pulse=0,parts=[],rings=[],spin=0,fast=1,told=false,next=0,rain=0,lid=null,white=null,last=0,over=false,born=performance.now();
  function ready(k){ return img[k]&&img[k].complete&&img[k].naturalWidth; }
  function size(){ var w=el.clientWidth,h=el.clientHeight; if(w===W&&h===H)return; W=cv.width=w; H=cv.height=h; side=h<520&&w>h; Z=Math.max(2,Math.floor(Math.min(w*(side?.5:1)/74,h*(side?.86:.5)/74))); cx=Math.round(side?w*.27:w/2); ty=Math.round(h*(side?.76:.5)); low.width=Math.ceil(w/Z); low.height=Math.ceil(h/Z); }
  function col(){ return o.color(Math.max(1,lvl)); }
  function go(p){ ph=p; t=0; }
  function p(x0,y0,vx,vy,g,life,c,s,pic){ if(parts.length<420)parts.push({x:x0,y:y0,vx:vx,vy:vy,g:g,l:life,m:life,c:c,s:s,pic:pic,r:R(0,6)}); }
  function boom(x0,y0,k,sp,c,pic){ for(var i=0;i<k;i++){ var a=R(0,6.283),v=sp*Math.sqrt(R(.08,1)); p(x0,y0,Math.cos(a)*v,Math.sin(a)*v-sp*.25,sp*1.1,R(500,1200),i%4?c:'#fff6d8',R(.6,1.7),pic&&i%3===0?pic:null); } }
  function start(){ T=o.tier(o.list[at]); lvl=0; parts=[]; rings=[]; lid=null; white=null; told=false; next=0; fast=1; flash=0; info.innerHTML=''; el.classList.remove('up'); if(n>1)q('.rvn').textContent=(at+1)+' / '+n; tapz.setAttribute('aria-label','Digni poklopac'); hint.textContent=''; if(o.calm)go('idle'); else go('in'); }
  function step(){ lvl++; pulse=1; shake=o.calm?0:2+lvl*1.6; rings.push({r:14,v:70+lvl*16,l:1,c:col()}); var i,a,d; for(i=0;i<10+lvl*5;i++){ a=R(0,6.283); d=R(40,75)*Z; p(cx+Math.cos(a)*d,ty-18*Z+Math.sin(a)*d,-Math.cos(a)*d*2.1,-Math.sin(a)*d*2.1,0,420,col(),R(.7,1.5)); }
    var f=150*Math.pow(1.335,lvl); snd(function(){ tone(f,f*1.5,.2,'square',.05+lvl*.008); tone(f*2,f*3,.22,'triangle',.05,.04); noiseBurst(.12,.04+lvl*.012,'lowpass',500+lvl*300,150); }); buzz(12+lvl*9); }
  function burst(){ lvl=T; go('up'); var c=col(); el.classList.add('up'); lid={x:0,y:-14,vx:(Math.random()<.5?-1:1)*R(75,100),vy:-150-T*22,a:0,va:R(4,8)*(Math.random()<.5?-1:1)};
    if(!o.calm){ flash=.55+T*.08; shake=4+T*4; for(var i=0;i<Math.min(T,4);i++)rings.push({r:6-i*9,v:120+T*26,l:1,c:i%2?'#fff6d8':c}); boom(cx,ty-20*Z,18+T*26,(48+T*20)*Z,c,T>3?'star':null); buzz(T>4?[60,40,60,40,220]:T>3?[40,30,120]:20+T*20); }
    snd(function(){ tone(130+T*8,34,.3+T*.09,'sine',.14+T*.025); noiseBurst(.12+T*.07,.05+T*.02,'lowpass',900+T*500,140); [[392,523],[392,523,659],[523,659,784,1046],[440,554,659,880,1109],[523,659,784,1046,1318,1568,2093]][T-1].forEach(function(f,i){ tone(f,f,T>4?.5:.2+T*.04,'triangle',.09,.06+i*(T>4?.1:.07)); if(T>3)tone(f/2,f/2,.35,'square',.03,.06+i*.1); }); if(T>4)[262,330,392,523].forEach(function(f){ tone(f,f,1.6,'triangle',.07,.85); }); }); }
  function tell(){ told=true; el.dataset.tier=T; el.classList.toggle('rare',T>=4);
    if(T>=4&&window.SMORING_MASTERY){ try{ SMORING_MASTERY.record('descent',T>4?15:8,o.list[at]&&o.list[at].id,'Tura: rijedak gost ispod poklopca'); }catch(e){} }
    info.innerHTML=o.info(o.list[at]); hint.textContent=at<n-1?'Dodirni za sljedeći poklopac':n>1?'Dodirni za cijeli pladanj':'Dodirni za povratak'; tapz.setAttribute('aria-label',at<n-1?'Sljedeći poklopac':'Dalje'); }
  function tap(){ if(over)return; if(ph==='idle'){ hint.textContent=''; if(o.calm){ burst(); tell(); } else go('charge'); } else if(ph==='charge'){ if(t>250||lvl>1)fast=2.4; } else if(ph==='up'&&told&&t>(o.calm?0:T>4?1500:650)){ if(at<n-1){ at++; start(); } else end(); } }
  function end(){ if(over)return; over=true; el.remove(); o.done(); }
  function skip(){ if(over)return; if(n>1||ph==='up')return end(); burst(); tell(); }
  function dur(){ return 330+lvl*38; }

  function tick(dt){ t+=dt; spin+=dt*(ph==='up'?.00016+T*.00004:.0001); pulse=Math.max(0,pulse-dt/320); shake*=Math.pow(.992,dt); if(shake<.3)shake=0; flash=Math.max(0,flash-dt/(260+T*50));
    if(ph==='in'){ if(left>0&&performance.now()-born<1500){ t=0; return; } if(t>=430){ go('idle'); shake=5; for(var i=0;i<14;i++)p(cx+R(-34,34)*Z,ty+5*Z,R(-26,26)*Z,R(-16,-3)*Z,30*Z,R(250,520),'#8a6a52',R(.7,1.6)); snd(function(){ SFX.slam(); tone(1400,1100,.12,'triangle',.05,.02); }); buzz(15); hint.textContent='Dodirni poklopac'; } }
    else if(ph==='charge'){ var d=dt*fast-dt; t+=d; if(!lvl||t>=dur()){ t=0; if(lvl<T)step(); else if(T>4){ go('dark'); parts=[]; rings=[]; snd(function(){ [0,.42].forEach(function(w){ tone(62,40,.2,'sine',.3,w); tone(54,34,.2,'sine',.24,w+.15); }); tone(90,900,.95,'sawtooth',.025); }); buzz([30,120,30,240,30,120,30]); } else burst(); } }
    else if(ph==='dark'){ if(t>=1000)burst(); }
    else if(ph==='up'){ if(!told&&t>(T>4?420:200))tell(); if(!o.calm){ if(Math.random()<dt*.0022)p(cx+R(-52,52)*Z,ty+R(-2,6)*Z,R(-4,4)*Z,R(-20,-9)*Z,0,R(700,1400),'#ffe9a8',R(.5,1)); if(T>2&&Math.random()<dt*.004*T)p(cx+R(-40,40)*Z,ty+R(-4,4)*Z,R(-3,3)*Z,R(-26,-10)*Z,0,R(700,1500),col(),R(.5,1.1)); if(T>3&&(next-=dt)<=0&&t>500){ next=R(420,800); var fx=R(.12,.88)*(side?W*.6:W),fy=R(.08,.34)*H; boom(fx,fy,22,34*Z,Math.random()<.4?'#fff6d8':col(),T>4?'star':null); rings.push({r:2,v:46,l:.7,c:col(),x:fx,y:fy}); }
        if(T>4&&t>300){ rain+=dt*.02; while(rain>1){ rain--; p(R(0,W),-10*Z,R(-4,4)*Z,R(20,50)*Z,46*Z,2600,col(),1,'km'); } } } }
    if(lid){ lid.x+=lid.vx*dt/1000; lid.y+=lid.vy*dt/1000; lid.vy+=420*dt/1000; lid.a+=lid.va*dt/1000; if(lid.y*Z>H)lid=null; }
    parts=parts.filter(function(a){ a.l-=dt; a.x+=a.vx*dt/1000; a.y+=a.vy*dt/1000; a.vy+=a.g*dt/1000; return a.l>0&&a.y<H+40; }); rings=rings.filter(function(a){ a.r+=a.v*dt/1000; a.l-=dt/620; return a.l>0; }); }

  function pic(im,sx,sw,sh,x0,y0,kx,ky,a){ x.save(); x.translate(Math.round(x0),Math.round(y0)); if(a)x.rotate(a); x.scale(kx*Z,ky*Z); x.drawImage(im,sx,0,sw,sh,-sw/2,-sh,sw,sh); x.restore(); }
  function back(){ var w=low.width,h=low.height,c=col(),gx=cx/Z,gy=ty/Z-22,i,a,k,up=ph==='up',big=Math.max(w,h); b.globalAlpha=1; b.fillStyle='#0d0407'; b.fillRect(0,0,w,h); if(ph==='dark')return;
    if(ready('room')){ var s=Math.max(w/320,(h*.62)/150); b.globalAlpha=up?.12:.34; b.imageSmoothingEnabled=false; b.drawImage(img.room,(w-320*s)/2,ty/Z-112*s,320*s,150*s); }
    b.fillStyle=c; if(up&&T>1){ k=8+T*2; var g=out(t/420); for(i=0;i<k;i++){ a=spin*6.283+i*6.283/k; b.globalAlpha=(i%2?.1:.2)+T*.018; b.beginPath(); b.moveTo(gx,gy); b.lineTo(gx+Math.cos(a)*big*g,gy+Math.sin(a)*big*g); b.lineTo(gx+Math.cos(a+3.1416/k)*big*g,gy+Math.sin(a+3.1416/k)*big*g); b.fill(); } }
    if(up&&T>4){ var pw=(26+Math.sin(t/170)*3)*out(t/260); b.globalAlpha=.3; b.fillRect(gx-pw,0,pw*2,ty/Z); b.fillStyle='#fff3c0'; b.globalAlpha=.4; b.fillRect(gx-pw*.55,0,pw*1.1,ty/Z); b.fillStyle=c; }
    k=up?1.15:.55+lvl*.09+pulse*.25; for(i=3;i>0;i--){ b.globalAlpha=lvl||up?.13+i*.012:.07; b.beginPath(); b.arc(gx,gy,(12+i*11)*k,0,6.3); b.fill(); }
    rings.forEach(function(r){ if(r.r<1)return; b.globalAlpha=Math.max(0,r.l)*.9; b.strokeStyle=r.c; b.lineWidth=1+3*r.l; b.beginPath(); b.arc(r.x===undefined?gx:r.x/Z,r.y===undefined?gy:r.y/Z,r.r,0,6.3); b.stroke(); });
    /* the bar the tray stands on */
    var by=Math.round(ty/Z)+6; b.globalAlpha=1; b.fillStyle='#140607'; b.fillRect(0,by,w,h); b.fillStyle='#5d3426'; b.fillRect(0,by+1,w,4); b.fillStyle='#7d4a34'; b.fillRect(0,by+1,w,1); b.fillStyle='#200c0f'; b.fillRect(0,by+6,w,h); b.fillStyle='#180809'; for(i=(gx%22)-22;i<w;i+=22)b.fillRect(Math.round(i),by+6,1,h); if(lvl||up){ b.globalAlpha=up?.1+T*.014:.08; b.fillStyle=c; b.fillRect(0,by+1,w,h); } }
  function bits(far){ parts.forEach(function(q){ if(!q.pic===far)return; var a=Math.min(1,q.l/260),s=q.s*Z; x.globalAlpha=a; if(q.pic&&ready(q.pic)){ var i=img[q.pic],w=q.pic==='km'?Math.max(.15,Math.abs(Math.cos(q.r+q.l/130))):1,d=(q.pic==='km'?9:7)*Z; x.drawImage(i,Math.round(q.x-d*w/2),Math.round(q.y-d/2),Math.round(d*w),d); } else { x.fillStyle=q.c; x.fillRect(Math.round(q.x-s/2),Math.round(q.y-s/2),Math.ceil(s),Math.ceil(s)); } }); x.globalAlpha=1; }
  function draw(){ back(); x.setTransform(1,0,0,1,0,0); x.imageSmoothingEnabled=false; x.globalAlpha=1; x.fillStyle='#0d0407'; x.fillRect(0,0,W,H); if(shake)x.translate(R(-shake,shake),R(-shake,shake)); x.drawImage(low,0,0,low.width*Z,low.height*Z);
    var dx=ph==='in'?(1-out(t/430))*W*.9:0,h=o.list[at],c=col();
    bits(true); /* coins and stars fall behind the hero */
    if(ph==='up'&&ready(h.id)){ var im=img[h.id],fw=im.naturalWidth/3,fh=im.naturalHeight,s=o.calm?1:t<110?t/110*1.4:1.4-.4*out((t-110)/230),bob=o.calm||t<700?0:Math.round(Math.abs(Math.sin(t/330))*2)*Z*(T>3?1.4:.7),fr=T>2&&t>340&&t<900?2:(o.calm?0:Math.floor(t/430)%2); if(!white){ white=document.createElement('canvas'); white.width=im.naturalWidth; white.height=fh; var wx=white.getContext('2d'); wx.drawImage(im,0,0); wx.globalCompositeOperation='source-in'; wx.fillStyle='#fffbe8'; wx.fillRect(0,0,white.width,fh); }
      pic(im,fr*fw,fw,fh,cx,ty+Z-bob,s,s); var wa=o.calm?0:1-(t-(T>4?420:170))/300; if(wa>0){ x.globalAlpha=Math.min(1,wa); pic(white,fr*fw,fw,fh,cx,ty+Z-bob,s,s); x.globalAlpha=1; } }
    if(ph!=='dark'&&ready('tray'))pic(img.tray,0,72,12,cx+dx,ty+12*Z,1,1);
    if(ready('klos')){ if(lid&&ph==='up')pic(img.klos,0,56,36,cx+lid.x*Z,ty+(lid.y+14)*Z,1,1,lid.a);
      else if(ph!=='up'){ var j=0,a=0,sq=0; if(ph==='charge'&&lvl){ var u=Math.min(1,t/(dur()*.62)); j=Math.sin(u*3.1416)*(3+lvl*2.6); a=Math.sin(u*9.4)*(.03+lvl*.022)*(lvl%2?1:-1); sq=u>=1?0:Math.sin(u*3.1416)*.05; } else if(ph==='idle'&&!o.calm){ var v=t%1500; if(v>1050){ a=Math.sin((v-1050)/450*18.8)*.045; j=Math.abs(Math.sin((v-1050)/450*9.4))*1.5; } } else if(ph==='dark'){ j=1+t/1000*3; a=Math.sin(t/22)*.03*(t/1000); }
        if(ph==='dark'||lvl){ /* light leaking out under the rim */ x.fillStyle=ph==='dark'?'#fff3c0':c; x.globalAlpha=ph==='dark'?.5+t/2000:.85; var lw=(ph==='dark'?10+t/1000*44:20+lvl*7)*Z,lh=(j+2)*Z; x.fillRect(Math.round(cx-lw/2),Math.round(ty+Z-lh),Math.round(lw),Math.round(lh)); x.globalAlpha=.25; x.fillRect(Math.round(cx-lw*.7),Math.round(ty+Z-lh*.6),Math.round(lw*1.4),Math.round(lh*.6)); x.globalAlpha=1; }
        if(ph==='dark')x.globalAlpha=.35; pic(img.klos,0,56,36,cx+dx,ty-(j-1)*Z,1-sq,1+sq,a); x.globalAlpha=1; } }
    bits(false);
    if((ph==='idle'||ph==='charge')&&ready('star')){ for(var i=0;i<5;i++){ var on=i<lvl,d=Math.round((on&&i===lvl-1?9+pulse*8:9)*Z/ (Z>4?1.25:1)); x.globalAlpha=on?1:.16; var gap=12*Z/(Z>4?1.25:1); x.drawImage(img.star,Math.round(cx+(i-2)*gap-d/2),Math.round((side?Z*8:ty+27*Z)-d/2),d,d); } x.globalAlpha=1; }
    if(flash>0){ x.setTransform(1,0,0,1,0,0); x.globalAlpha=Math.min(.9,flash); x.fillStyle=T>3?'#fff6d8':c; x.fillRect(0,0,W,H); x.globalAlpha=1; } }
  function loop(now){ if(over||!el.isConnected||o.root.style.display==='none')return; requestAnimationFrame(loop); try{ var dt=Math.min(50,last?now-last:16); last=now; size(); tick(dt); draw(); }catch(e){} }
  var firstTura=false;
  try{ var st={}; try{ st=JSON.parse(localStorage.getItem('smoring-stats')||'{}')||{}; }catch(e){}
    firstTura=!st.turaSeen; st.turaSeen=(st.turaSeen||0)+1; st.turaReveals=(st.turaReveals||0)+n;
    localStorage.setItem('smoring-stats',JSON.stringify(st)); }catch(e){}
  start(); if(o.calm)hint.textContent='Dodirni poklopac';
  if(firstTura)hint.textContent='Prva tura: dodirni poklopac i drži — zvijezde kažu koliko je gost rijedak.'; tapz.focus({preventScroll:true}); requestAnimationFrame(loop);
  return {tap:tap,skip:skip,state:function(){ return {at:at,ph:ph,lvl:lvl,told:told,n:n}; }};
};
})();
