/* SURVIVING IVEK: sva glazba i zvukovi nastaju u kodu, bez audio datoteka.
   SURVZVUK.sfx(ime,{v,r,x})  v glasnoca, r visina, x -1..1 lijevo/desno
   SURVZVUK.music(ime)        petlja s prijelazom; ''=tisina */
var SURVZVUK=(function(){
'use strict';
var SR=32000, PI2=Math.PI*2, bufs={}, songs={}, cur=null, curName='', want='', mGain=null, sGain=null, comp=null, master=null, vol={m:0.55,s:0.7}, live=0, last={}, seed=7;
/* mute se pamti i ovdje (rezerva uz meta.audio u surviving.js); setVol s glasnocem ga gasi,
   pa dva izvora nikad ne ostanu u sukobu */
var MUTE_KEY='smoring-surviving-zvuk', muted=false;
try{ var _mz=JSON.parse(localStorage.getItem(MUTE_KEY)||'null'); if(_mz)muted=!!_mz.muted; }catch(e){}
function saveMute(){ try{ localStorage.setItem(MUTE_KEY,JSON.stringify({muted:muted})); }catch(e){} }
function applyMute(){ if(master){ var c=ctx(); if(c)master.gain.setTargetAtTime(muted?0:0.92,c.currentTime,.015); } }
function setMuted(m){ m=!!m; if(m===muted){ applyMute(); return muted; } muted=m; saveMute(); applyMute(); return muted; }
function ctx(){ return typeof ac==='function'?ac():null; }
function N(){ seed=(seed*16807)%2147483647; return seed/1073741823.5-1; }
function cl(v,a,b){ return v<a?a:v>b?b:v; }

/* ---------- gradivni blokovi: f(t) -> uzorak ---------- */
function mk(dur,fn){ var n=Math.ceil(dur*SR),d=new Float32Array(n); for(var i=0;i<n;i++)d[i]=fn(i/SR,i); return d; }
function env(t,a,d){ return t<a?t/a:Math.exp(-(t-a)/d); }
function add(a,b,at,k){ var o=Math.round((at||0)*SR),n=Math.max(a.length,o+b.length),r=new Float32Array(n); r.set(a); for(var i=0;i<b.length;i++)r[o+i]+=b[i]*(k==null?1:k); return r; }
function mix(){ var r=new Float32Array(0); for(var i=0;i<arguments.length;i++)r=add(r,arguments[i][0],arguments[i][1],arguments[i][2]); return r; }
/* sum kroz rezonantni filtar cija se frekvencija mice; mode 0 niski, 1 pojasni, 2 visoki */
function noise(dur,f0,f1,q,mode,e){ var lo=0,bp=0; return mk(dur,function(t){ var f=2*Math.sin(Math.PI*Math.min(5000,f0*Math.pow(f1/f0,t/dur))/SR),x=N(),hi=x-lo-bp*q; bp+=f*hi; lo+=f*bp; return (mode===0?lo:mode===1?bp*q:hi)*e(t); }); }
/* ton koji klizi; harm = jacine harmonika */
function tone(dur,f0,f1,harm,e,vib){ var ph=0; return mk(dur,function(t){ ph+=PI2*f0*Math.pow(f1/f0,t/dur)*(vib?1+vib[1]*Math.sin(PI2*vib[0]*t):1)/SR; var s=0; for(var h=0;h<harm.length;h++)s+=harm[h]*Math.sin(ph*(h+1)); return s*e(t); }); }
function modal(dur,parts){ return mk(dur,function(t){ var s=0; for(var i=0;i<parts.length;i++)s+=parts[i][1]*Math.sin(PI2*parts[i][0]*t)*Math.exp(-t/parts[i][2]); return s*Math.min(1,t*900); }); }
/* trzana zica (Karplus-Strong) */
function pluck(f,dur,bright,decay){ var P=SR/f,n=Math.floor(P),fr=P-n,l=new Float32Array(n+1),p=0,y1=0,i; for(i=0;i<=n;i++){ y1+=(N()-y1)*bright; l[i]=y1; } var pr=0; return mk(dur,function(t){ var a=l[p],b=l[(p+1)%(n+1)],v=(a*(1-fr)+b*fr),o=v; l[p]=decay*(0.5*v+0.5*pr); pr=v; p=(p+1)%(n+1); return o*Math.min(1,(dur-t)*40); }); }
/* zivotinjsko grlo: impulsi kroz dva formanta */
function glas(dur,pitch,F1,F2,e,rough){ var ph=0,a1=0,b1=0,a2=0,b2=0; return mk(dur,function(t){ var u=t/dur; ph+=pitch(u)*(1+(rough||0)*N())/SR; var x=((ph%1)*-2+1)+0.12*N(); var f=2*Math.sin(Math.PI*F1(u)/SR),g=2*Math.sin(Math.PI*F2(u)/SR); var h=x-a1-0.22*b1; b1+=f*h; a1+=f*b1; h=x-a2-0.18*b2; b2+=g*h; a2+=g*b2; return (b1*0.5+b2*0.38)*e(t,u); }); }
function lin(){ var p=arguments; return function(u){ for(var i=2;i<p.length;i+=2)if(u<=p[i]){ var k=(u-p[i-2])/(p[i]-p[i-2]); return p[i-1]+(p[i+1]-p[i-1])*k; } return p[p.length-1]; }; }
function luk(a,b){ return function(t,u){ return Math.min(1,u/a)*Math.min(1,(1-u)/b); }; }
function E(a,d){ return function(t){ return env(t,a,d); }; }
var HARM=[1,.6,.42,.3,.2,.14,.1];

/* ---------- zvukovi: [recept, najmanji razmak u ms, jacina] ---------- */
var R={
  dim:[function(){ return mix([noise(.16,900,300,.9,0,E(.012,.05)),0,1.1],[tone(.09,240,120,[1],E(.004,.03)),0,.35]); },90,.34],
  noz:[function(){ return mix([noise(.17,2200,4600,.35,1,E(.03,.045)),0,1.5],[modal(.16,[[3100,.12,.03],[4720,.07,.02]]),.02]); },110,.34],
  rakija:[function(){ return noise(.26,500,1500,.4,1,function(t){return Math.sin(Math.PI*cl(t/.26,0,1))*(.6+.4*Math.sin(t*90));}); },140,.6],
  staklo:[function(){ var p=[],i; for(i=0;i<9;i++)p.push([1800+i*530+N()*200,.11,.03+Math.abs(N())*.07]); return mix([modal(.4,p),0],[noise(.12,5000,3000,.7,2,E(.001,.025)),0,.5],[noise(.7,300,900,.7,0,E(.09,.2)),.03,1.5]); },120,.55],
  lopta:[function(){ return mix([tone(.16,210,70,[1,.3],E(.002,.045)),0,1],[noise(.05,1800,700,.7,0,E(.001,.012)),0,.8]); },80,.55],
  zvono:[function(){ return mix([modal(1.1,[[1320,.3,.35],[1985,.2,.28],[2794,.16,.2],[3960,.1,.12]]),0],[noise(.22,4200,900,.4,1,function(t){return env(t,.002,.06)*(N()>.1?1:.1);}),0,1.4],[tone(.3,95,45,[1,.4],E(.004,.09)),.01,.6]); },160,.42],
  gusle:[function(){ return mk(.62,(function(){ var a=0,b=0,l=0; return function(t){ var f=196*(1+.012*Math.sin(t*38))*(t<.12?1+(.12-t)*.9:1); a+=f/SR; b+=f*1.498/SR; var x=((a%1)*2-1)+((b%1)*2-1)*.7+.25*N(); l+=(x-l)*.23; return l*Math.min(1,t/.04)*Math.min(1,(.62-t)/.3); }; })()); },260,.36],
  laser:[function(){ return mix([tone(.3,1500,260,[1,.5,.3,.2],E(.004,.1),[70,.05]),0,.6],[noise(.24,3000,600,.4,1,E(.002,.07)),0,.8]); },140,.36],
  papuca:[function(){ return noise(.42,700,1200,.35,1,function(t){return Math.pow(Math.abs(Math.sin(t*46)),2)*Math.min(1,t*30)*(1-t/.42);}); },160,.8],
  kuhaca:[function(){ return mix([noise(.16,600,1700,.4,1,E(.05,.04)),0,1.1],[modal(.14,[[410,.6,.03],[905,.4,.02],[1530,.2,.012]]),.07]); },150,.55],
  mreza:[function(){ return mix([noise(.3,1200,500,.6,1,function(t){return Math.sin(Math.PI*t/.3)*(.5+.5*Math.sin(t*210));}),0,1.2],[tone(.1,150,90,[1],E(.003,.03)),.2,.5]); },180,.6],
  petarda:[function(){ var a=new Float32Array(1); for(var i=0;i<5;i++)a=add(a,mix([noise(.09,3000,500,.7,0,E(.001,.018)),0,1.2],[tone(.1,170,60,[1],E(.001,.03)),0,.8]),i*.05+Math.abs(N())*.03,.75+N()*.2); return a; },180,.42],
  hit0:[function(){ return mix([noise(.07,1500,500,.8,0,E(.001,.016)),0,1.1],[tone(.08,190,90,[1,.3],E(.001,.024)),0,.8]); },45,.27],
  hit1:[function(){ return mix([noise(.06,2200,700,.8,0,E(.001,.013)),0,1],[tone(.07,240,110,[1,.3],E(.001,.02)),0,.7]); },45,.27],
  hit2:[function(){ return mix([noise(.08,1100,350,.8,0,E(.001,.02)),0,1.2],[tone(.09,150,75,[1,.3],E(.001,.028)),0,.9]); },45,.27],
  krit:[function(){ return mix([noise(.12,3800,900,.6,0,E(.001,.028)),0,1],[tone(.16,320,80,[1,.4,.2],E(.001,.045)),0,.9],[modal(.2,[[2350,.16,.05],[3520,.1,.035]]),.005]); },110,.42],
  smrt0:[function(){ return mix([tone(.2,330,70,[1,.4,.25],E(.003,.06)),0,.6],[noise(.16,900,250,.7,0,E(.004,.04)),.01,1.2]); },55,.3],
  smrt1:[function(){ return mix([tone(.18,260,55,[1,.5,.2],E(.003,.055)),0,.6],[noise(.2,700,180,.5,0,E(.006,.05)),.02,1.2]); },55,.3],
  smrt2:[function(){ return mix([tone(.15,420,95,[1,.3],E(.002,.045)),0,.55],[noise(.14,1300,300,.6,0,E(.003,.035)),.01,1.1]); },55,.3],
  elita:[function(){ return mix([tone(.45,190,42,[1,.5,.3],E(.004,.13)),0,.9],[noise(.5,1200,140,.5,0,E(.004,.12)),0,1.5]); },200,.5],
  boli:[function(){ return mix([tone(.22,170,60,[1,.5,.2],E(.002,.06)),0,1],[noise(.1,1400,400,.7,0,E(.001,.025)),0,1],[glas(.2,lin(0,210,1,130),lin(0,620,1,420),lin(0,1200,1,900),luk(.08,.5)),.01,.5]); },250,.6],
  stit:[function(){ return modal(.4,[[720,.4,.09],[1130,.3,.07],[1890,.2,.05],[2710,.12,.03]]); },150,.45],
  dash:[function(){ return noise(.24,350,2600,.45,1,function(t){return Math.sin(Math.PI*Math.pow(t/.24,.6));}); },200,.7],
  xp:[function(){ return pluck(880,.32,.55,.985); },45,.3],
  novcic:[function(){ return mix([modal(.3,[[2093,.3,.05],[3140,.18,.04]]),0],[modal(.4,[[2794,.34,.09],[4190,.16,.06]]),.055]); },70,.32],
  hrana:[function(){ var a=new Float32Array(1); for(var i=0;i<3;i++)a=add(a,noise(.08,1500-i*200,500,.6,0,E(.004,.02)),i*.09,1.2); return add(a,pluck(587,.5,.5,.99),.24,.6); },200,.5],
  level:[function(){ var a=new Float32Array(1); [293.7,370,440,587.3,740,880].forEach(function(f,i){ a=add(a,pluck(f,1.3-i*.06,.7,.995),i*.055,.5); }); return add(a,modal(.9,[[2349,.06,.25],[3520,.04,.2]]),.33); },300,.6],
  skrinja:[function(){ return mix([glas(.3,lin(0,70,1,150),lin(0,500,1,800),lin(0,1500,1,2100),luk(.2,.3),.5),0,.35],[modal(.12,[[230,.8,.03],[480,.4,.02]]),.28],[add(pluck(587,1,.6,.994),add(pluck(740,1,.6,.994),pluck(1175,1,.6,.994),.09),.09),.36,.5]); },300,.62],
  arkana:[function(){ return mix([tone(1.3,146.8,147.5,[.6,.3,.25,.1],function(t){return Math.sin(Math.PI*t/1.3);},[5,.006]),0,.5],[modal(1.4,[[1174,.12,.5],[1480,.1,.45],[1760,.08,.4],[2217,.07,.3]]),.25]); },400,.6],
  najava:[function(){ var a=new Float32Array(1); for(var i=0;i<9;i++)a=add(a,bub(1),i*(.13-i*.004),.25+i*.08); return add(a,glas(1.5,lin(0,52,.2,74,1,62),lin(0,240,1,330),lin(0,700,1,850),luk(.12,.45),.02),.95,1.1); },1500,.75],
  bossdolje:[function(){ return mix([glas(1.3,lin(0,130,.3,95,1,36),lin(0,700,1,240),lin(0,1500,1,600),luk(.03,.6),.05),0,1],[noise(1.4,900,70,.5,0,E(.01,.4)),.35,1.6],[bub(1),.8,1.1]); },800,.8],
  bomba:[function(){ return mix([tone(1,120,28,[1,.4],E(.003,.28)),0,1],[noise(1.3,2600,80,.5,0,E(.003,.28)),0,1.7]); },400,.75],
  slam:[function(){ return mix([tone(.5,110,34,[1,.4],E(.002,.14)),0,1],[noise(.45,900,120,.6,0,E(.003,.1)),0,1.2]); },180,.6],
  vatra:[function(){ return noise(1.5,380,1100,.5,0,function(t){return Math.min(1,t*9)*Math.min(1,(1.5-t)*2.4)*(.75+.25*Math.sin(t*61+Math.sin(t*23)*2));}); },500,.95],
  pije:[function(){ var a=new Float32Array(1); for(var i=0;i<4;i++)a=add(a,tone(.11,210+i*25,480+i*40,[1,.2],function(t){return Math.sin(Math.PI*t/.11);}),i*.17,.7); return a; },500,.55],
  juris:[function(){ return mix([noise(.5,250,1500,.4,1,luk2(.5)),0,1],[glas(.45,lin(0,80,.4,120,1,70),lin(0,420,1,560),lin(0,1000,1,900),luk(.1,.4),.08),0,.8]); },300,.5],
  pucanj:[function(){ return mix([tone(.2,520,170,[1,.5,.25],E(.003,.055)),0,.7],[noise(.1,1700,600,.6,1,E(.002,.03)),0,.8]); },220,.32],
  val:[function(){ return mix([bub(1),0,.8],[bub(1),.22,.8],[bub(0),.36,.7],[bub(1),.46,1]); },900,.55],
  klik:[function(){ return modal(.07,[[640,.6,.012],[1240,.3,.008]]); },40,.5],
  poraz:[function(){ var a=new Float32Array(1); [293.7,277.2,233.1,220,146.8].forEach(function(f,i){ a=add(a,add(pluck(f,1.9,.4,.997),pluck(f/2,1.9,.3,.998),.01,.8),i*.3,.6); }); return a; },900,.7],
  mjau:[function(){ return glas(.5,lin(0,520,.35,760,1,430),lin(0,500,.4,1050,1,520),lin(0,1500,.4,2100,1,1200),luk(.15,.4)); },500,.42],
  vau:[function(){ var v=glas(.15,lin(0,330,.3,420,1,190),lin(0,520,.4,900,1,450),lin(0,1200,1,1000),luk(.08,.5),.12); return mix([v,0,1.1],[v,.21,1]); },500,.5],
  hu:[function(){ var h=tone(.34,392,360,[1,.12],function(t){return Math.sin(Math.PI*t/.34);}); return mix([h,0,.5],[h,.42,.7]); },600,.5],
  grok:[function(){ var g=glas(.16,lin(0,95,1,70),lin(0,480,1,380),lin(0,1300,1,1000),luk(.15,.4),.6); return mix([g,0,1],[g,.2,.8]); },500,.6],
  koko:[function(){ var k=glas(.08,lin(0,480,1,390),lin(0,900,1,800),lin(0,1900,1,1700),luk(.1,.4),.05); return mix([k,0,.8],[k,.12,.8],[glas(.28,lin(0,500,.4,820,1,560),lin(0,1000,1,1200),lin(0,2100,1,2300),luk(.1,.4),.05),.25,1]); },700,.45],
  sss:[function(){ return noise(.5,3800,4800,.7,2,luk2(.5)); },500,.2],
  auu:[function(){ return tone(1.5,300,390,[1,.35,.12],function(t){return Math.min(1,t*5)*Math.min(1,(1.5-t)*1.6);},[4.5,.012]); },900,.4],
  kre:[function(){ return glas(.28,lin(0,900,.3,1150,1,700),lin(0,1500,1,1200),lin(0,2800,1,2300),luk(.05,.4),.35); },500,.4],
  mee:[function(){ return glas(.6,function(u){return 300*(1+.09*Math.sin(u*62));},lin(0,650,1,600),lin(0,1800,1,1600),luk(.08,.35),.04); },600,.5]
};
function luk2(d){ return function(t){ return Math.sin(Math.PI*cl(t/d,0,1)); }; }
/* tapan i darbuka */
function bub(big){ return big?mix([tone(.5,118,48,[1,.25],E(.002,.13)),0,1],[noise(.05,1400,400,.8,0,E(.001,.012)),0,.7]):mix([modal(.12,[[430,.5,.03],[910,.4,.02],[1500,.2,.012]]),0],[noise(.05,4000,2500,.6,1,E(.001,.012)),0,.9]); }

function toBuf(c,d,gain){ var b=c.createBuffer(1,d.length,SR),o=b.getChannelData(0),p=0,i; for(i=0;i<d.length;i++)p=Math.max(p,Math.abs(d[i])); p=p?gain/p:0; for(i=0;i<d.length;i++)o[i]=d[i]*p*Math.min(1,(d.length-i)/64); return b; }
/* lanac: glazba/zvukovi -> kompresor (limiter) -> master (mute) -> izlaz.
   Kompresor drzi hordu+glazbu od klipanja kad sve svira odjednom. */
function graph(c){ if(mGain)return;
  master=c.createGain(); master.gain.value=muted?0:0.92; master.connect(c.destination);
  comp=c.createDynamicsCompressor(); comp.threshold.value=-13; comp.knee.value=18; comp.ratio.value=8;
  comp.attack.value=.003; comp.release.value=.18; comp.connect(master);
  mGain=c.createGain(); sGain=c.createGain(); mGain.gain.value=vol.m*.6; sGain.gain.value=vol.s; mGain.connect(comp); sGain.connect(comp); }
/* veliki zvukovi kratko stisaju glazbu (ducking) da se cuju */
var duckT=null;
function duck(){ var c=ctx(); if(!c||!mGain)return; var t=c.currentTime;
  mGain.gain.cancelScheduledValues(t); mGain.gain.setTargetAtTime(vol.m*.6*.45,t,.02);
  if(duckT)clearTimeout(duckT);
  duckT=setTimeout(function(){ duckT=null; if(mGain&&ctx())mGain.gain.setTargetAtTime(vol.m*.6,ctx().currentTime,.25); },650); }
var VAZNI={bomba:1,bossdolje:1,najava:1,level:1,arkana:1,poraz:1,skrinja:1,elita:1,slam:1};
/* glazbeni zvukovi jedva mijenjaju visinu, udarci vise — horda ne zvuci kao stroj */
var CISTIJI={xp:1,novcic:1,level:1,klik:1,arkana:1,hrana:1,stit:1};
function sfx(name,o){ var d=R[name],c; if(!d||muted||!vol.s||!(c=ctx()))return; o=o||{}; var now=performance.now(); var grupa=name.replace(/\d$/,''); /* hit0-2 i smrt0-2 dijele razmak */
  if((last[grupa]&&now-last[grupa]<d[1])||live>=(VAZNI[name]?28:22))return; last[grupa]=now;
  try{ graph(c); if(VAZNI[name]&&(name==='bomba'||name==='bossdolje'||name==='najava'))duck();
    var b=bufs[name]||(bufs[name]=toBuf(c,d[0](),1)),s=c.createBufferSource(),g=c.createGain(); s.buffer=b;
    var raspon=o.cisto?0:(CISTIJI[name]?.015:.08);
    s.playbackRate.value=cl((o.r||1)*(1-raspon+Math.random()*raspon*2),.5,2);
    g.gain.value=d[2]*cl(o.v==null?1:o.v,0,1.5)*(.88+Math.random()*.12); s.connect(g);
    if(c.createStereoPanner){ var p=c.createStereoPanner(); p.pan.value=cl((o.x||0)+(o.x?(Math.random()-.5)*.08:0),-.75,.75); g.connect(p); p.connect(sGain); } else g.connect(sGain);
    live++; s.onended=function(){ live=Math.max(0,live-1); }; s.start(); }catch(e){} }

/* ---------- glazba: note -> OfflineAudioContext (izvan glavne niti) ---------- */
var NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function hz(n){ var m=/^([A-G])([#b]?)(\d)$/.exec(n); return 440*Math.pow(2,(NOTE[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+(m[3]-4)*12-9)/12); }
/* zapis: "D5:1 Eb5:1 -:2" (nota:trajanje), taktovi odvojeni s | */
function line(s){ var t=0,o=[]; s.split(/[\s|]+/).forEach(function(w){ if(!w)return; var p=w.split(':'),d=+p[1]; if(p[0]!=='-')o.push([t,p[0],d]); t+=d; }); o.len=t; return o; }
var CH={D:['D3','A3','D4','F#4'],Gm:['G2','G3','Bb3','D4'],Cm:['C3','G3','C4','Eb4'],Am:['A2','A3','C4','E4'],Dm:['D3','A3','D4','F4'],E:['E2','B3','E4','G#4'],G:['G2','B3','D4','G4'],C:['C3','G3','C4','E4'],F:['F2','A3','C4','F4']};
var SONG={
  /* 7/8 (3+2+2): brzo kolo za obicnu borbu */
  kolo:{unit:.172,bar:7,form:'ABCD',
    A:{ch:'D D Gm D Gm Gm Cm D',mel:'D5:1 Eb5:1 F#5:1 G5:1 F#5:1 Eb5:1 D5:1|F#5:3 G5:1 A5:1 G5:1 F#5:1|G5:1 A5:1 Bb5:1 A5:1 G5:1 F#5:1 G5:1|F#5:1 Eb5:1 D5:1 D5:2 A4:2|Eb5:1 F#5:1 G5:1 A5:2 G5:2|Bb5:2 A5:1 G5:2 F#5:2|Eb5:1 G5:1 F#5:1 Eb5:1 D5:1 C5:1 D5:1|D5:3 D5:2 A4:2'},
    B:{ch:'D D Gm D Gm Gm Cm D',as:'A',oct:1},
    C:{ch:'D D Gm D Cm Cm D D',mel:'A5:1.5 Bb5:.5 A5:1 G5:1 A5:1 Bb5:1 C6:1|A5:3 G5:1 F#5:1 G5:1 A5:1|Bb5:1.5 C6:.5 Bb5:1 A5:1 G5:1 F#5:1 G5:1|A5:3 D5:4|C6:1 Bb5:1 A5:1 Bb5:1 A5:1 G5:1 A5:1|G5:1 F#5:1 Eb5:1 F#5:2 G5:2|A5:1 G5:1 F#5:1 G5:1 F#5:1 Eb5:1 F#5:1|D5:5 -:2'},
    D:{ch:'D D D D Gm Cm D D',mel:'-:28|G4:1 A4:1 Bb4:1 A4:2 G4:2|Eb5:1 D5:1 C5:1 D5:2 Eb5:2|F#5:1 Eb5:1 D5:1 F#5:1 G5:1 A5:1 F#5:1|D5:3 -:4'},
    drum:{B:[0],b:[3,5],t:[1,2,4,6],h:[0,1,2,3,4,5,6]},comp:[2,4,6],bass:[[0,0,2.6],[3,1,1.7],[5,0,1.7]],lead:'klarinet',dbl:'harmonika'},
  /* 4/4 u molu: spora, zadimljena kafana za izbornik */
  sevdah:{unit:.36,bar:8,form:'AB',
    A:{ch:'Am Am Dm Am E E Am Am',mel:'E5:3 D5:1 C5:2 B4:2|A4:6 -:2|F5:3 E5:1 D5:2 C5:2|E5:6 -:2|G#5:2 F5:1 E5:1 D5:2 E5:2|B4:2 C5:1 D5:1 B4:2 G#4:2|A4:2 C5:2 E5:3 D5:1|A4:6 -:2'},
    B:{ch:'Dm G C F Dm E Am E',mel:'A5:3 G5:1 F5:2 D5:2|G5:3 F5:1 E5:1 D5:1 B4:2|E5:3 F5:1 G5:2 E5:2|F5:2 E5:1 D5:1 C5:2 A4:2|D5:2 F5:2 A5:2 F5:2|E5:2 G#5:2 B5:2 G#5:2|A5:4 E5:2 C5:2|B4:4 G#4:2 B4:2'},
    drum:{B:[0,5],b:[4],t:[3,7],h:[2,6]},arp:1,bass:[[0,0,3.5],[4,1,2.5],[7,0,.9]],lead:'klarinet',pad:1},
  /* 4/4 na 150: turbo-hidzaz za kasnu borbu i bossa */
  juris:{unit:.2,bar:8,form:'AAB',
    A:{ch:'E F E E Am E Dm E',mel:'E5:1 E5:1 F5:1 G#5:1 A5:1 G#5:1 F5:1 E5:1|F5:2 A5:1 G#5:1 F5:2 E5:1 F5:1|G#5:1 A5:1 B5:2 A5:1 G#5:1 F5:1 G#5:1|E5:6 -:2|B5:1 B5:1 C6:1 B5:1 A5:1 G#5:1 A5:2|A5:1 A5:1 B5:1 A5:1 G#5:1 F5:1 G#5:2|F5:1 G#5:1 A5:1 F5:1 D5:1 F5:1 E5:1 D5:1|E5:8'},
    B:{ch:'Am F E E Am Dm E E',mel:'E6:3 D6:1 C6:2 B5:2|C6:3 B5:1 A5:2 F5:2|B5:3 A5:1 G#5:2 F5:2|E5:4 G#5:2 B5:2|E6:3 D6:1 C6:2 B5:2|D6:2 C6:2 B5:2 A5:2|G#5:2 A5:2 B5:2 D6:2|E6:6 -:2'},
    drum:{B:[0,2,4,6],b:[2,6],t:[1,3,5,7,7.5],h:[1,3,5,7]},comp:[1,3,5,7],bass:[[0,0,.8],[1,0,.8],[3,0,.8],[4,1,.8],[5,0,.8],[7,2,.8]],lead:'zurna',dbl:'harmonika'}
};
/* uloga u igri -> pjesma (privremeno dok vlasnik ne odabere smjer) */
var ROLE={menu:'sevdah',stage1:'kolo',stage2:'juris',midboss:'juris',boss:'juris',spellcard:'juris',victory:'kolo'};
function render(name){
  if(songs[name])return songs[name];
  var G=SONG[name],u=G.unit,secs=[],L=0; G.form.split('').forEach(function(k){ secs.push([G[k],L]); L+=8*G.bar*u; });
  /* svaki takt slaze se zasebno pa zbraja: svi tonovi odjednom trajali bi minutu */
  var tail=1.6,OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,n=Math.round(L*SR),mixL=new Float32Array(n),mixR=new Float32Array(n),jobs=[],ir=null,DB=null,pl={};
  secs.forEach(function(sc){ var isti=jobs.filter(function(j){ return j[0]===sc[0]; }); if(isti.length)isti.forEach(function(j){ j[2].push(sc[1]); }); else for(var b=0;b<8;b++)jobs.push([sc[0],b,[sc[1]]]); }); /* ponovljeni dio slozi se jednom */
  function takt(S,bar,poc){
  var barT=G.bar*u,c=new OC(2,Math.ceil((barT+tail)*SR),SR);
  var out=c.createGain(),rev=c.createConvolver(),rg=c.createGain(),ch,i; if(!ir){ ir=c.createBuffer(2,SR*1.4,SR); for(ch=0;ch<2;ch++){ var q=ir.getChannelData(ch),lp=0; for(i=0;i<q.length;i++){ lp+=(N()-lp)*.45; q[i]=lp*Math.exp(-i/SR/.32)*(i<300?i/300:1); } } }
  rev.buffer=ir; rg.gain.value=.55; rev.connect(rg); rg.connect(out); out.connect(c.destination);
  function wave(h){ var r=new Float32Array(h.length+1),im=new Float32Array(h.length+1); h.forEach(function(v,k){ im[k+1]=v; }); return c.createPeriodicWave(r,im); }
  var W={harmonika:wave([1,.7,.75,.45,.38,.28,.22,.16,.12,.09]),klarinet:wave([1,.08,.62,.06,.34,.05,.2,.04,.1,.03,.05]),zurna:wave([.6,1,.85,.9,.6,.5,.4,.3,.22,.16,.12,.08]),bas:wave([1,.45,.2,.08])};
  function bus(pan,send){ var g=c.createGain(),d=g; if(c.createStereoPanner){ d=c.createStereoPanner(); d.pan.value=pan; g.connect(d); } d.connect(out); if(send){ var s=c.createGain(); s.gain.value=send; g.connect(s); s.connect(rev); } return g; }
  var Bl=bus(.12,.5),Bh=bus(-.22,.3),Bc=bus(.34,.22),Bb=bus(0,0),Bd=bus(0,.12),Bt=bus(-.3,.16);
  function osc(w,f,t,d,v,to,o){ o=o||{}; var g=c.createGain(),a=o.a||.02,r=o.r||.06; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+a); g.gain.setTargetAtTime(v*(o.s||.8),t+a,.12); g.gain.setTargetAtTime(0,t+Math.max(a,d-r),r/2); var dst=g; if(o.lp){ var fl=c.createBiquadFilter(); fl.type='lowpass'; fl.frequency.value=o.lp; fl.Q.value=.4; fl.connect(g); dst=fl; } g.connect(to);
    (o.det||[0]).forEach(function(dt){ var s=c.createOscillator(); s.setPeriodicWave(W[w]); s.frequency.setValueAtTime(f*(o.bend||1),t); if(o.bend)s.frequency.exponentialRampToValueAtTime(f,t+.05); s.detune.value=dt; if(o.vib&&d>.4){ var l=c.createOscillator(),lg=c.createGain(); l.frequency.value=5.4; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(o.vib,t+.35); l.connect(lg); lg.connect(s.detune); l.start(t); l.stop(t+d+.3); } s.connect(dst); s.start(t); s.stop(t+d+.4); }); }
  function smp(b,t,v,to,r){ var s=c.createBufferSource(),g=c.createGain(); s.buffer=b; s.playbackRate.value=r||1; g.gain.value=v; s.connect(g); g.connect(to); s.start(Math.max(0,t)); }
  function str(n,t,v,to){ var k=pl[n]||(pl[n]=toBuf(c,pluck(hz(n),1.1,.5,.994),1)); smp(k,t,v,to); }
  var D=DB||(DB={B:toBuf(c,bub(1),1),b:toBuf(c,mix([tone(.22,190,110,[1,.4],E(.002,.06)),0,1],[noise(.05,2200,900,.7,0,E(.001,.014)),0,.8]),1),t:toBuf(c,bub(0),1),h:toBuf(c,noise(.07,4800,4800,.8,2,E(.002,.016)),1)}),LV={B:.62,b:.4,t:.2,h:.07};
  var t0=0,src=S.as?G[S.as]:S,chs=S.ch.split(' ');
    line(src.mel).forEach(function(n,k,all){ if(n[0]<bar*G.bar||n[0]>=(bar+1)*G.bar)return; var t=(n[0]-bar*G.bar)*u,d=n[2]*u,f=hz(n[1]),pn=all[k-1],g=pn&&pn[0]+pn[2]===n[0]&&pn[1]!==n[1]?cl(hz(pn[1])/f,.94,1.06):0;
      var lead={klarinet:[.2,{lp:3000,vib:16,a:.025}],zurna:[.085,{lp:4200,vib:24,a:.012,s:.9}]}[G.lead]; lead[1].bend=g; osc(G.lead,f,t,d*.96,lead[0],Bl,lead[1]);
      if(n[2]>=2&&G.lead!=='zurna'){ osc(G.lead,f*1.122,t,.055,lead[0]*.6,Bl,{lp:3000,a:.008,r:.02}); }                         /* predudar */
      if(G.dbl&&(S.oct||S===G.C||G.lead==='zurna'))osc('harmonika',f/2,t,d*.9,.05,Bh,{lp:2600,det:[-9,0,8],a:.02}); });
    chs.forEach(function(cn,b){ if(b!==bar)return; var tb=0,C=CH[cn],fill=b===7;
      G.bass.forEach(function(x){ var n=C[0],f=hz(n)*(x[1]===1?.7492:x[1]===2?1.122:1); if(f<55)f*=2; osc('bas',f,tb+x[0]*u,x[2]*u,.3,Bb,{lp:620,a:.008,r:.05,s:.6}); });
      (G.comp||[]).forEach(function(x,k){ C.slice(1).forEach(function(n,j){ str(n,tb+x*u+j*.007,.15,Bc); osc('harmonika',hz(n),tb+x*u,u*.55,.022,Bh,{lp:2200,det:[-8,8],a:.012,r:.04}); }); });
      if(G.arp)[0,1,2,3,2,1,3,2].forEach(function(x,j){ str(C[x],tb+j*u,j?.2:.3,Bc); });
      if(G.pad)C.slice(1).forEach(function(n){ osc('harmonika',hz(n),tb,G.bar*u*.98,.026,Bh,{lp:1300,det:[-7,0,7],a:.25,r:.3,s:1}); });
      Object.keys(G.drum).forEach(function(k){ G.drum[k].forEach(function(x){ smp(D[k],tb+x*u,LV[k]*(x?.82:1)*(G.pad?.55:1),k==='B'||k==='b'?Bd:Bt,.97+Math.abs(N())*.06); }); });
      if(fill&&!G.pad)for(var r=0;r<4;r++)smp(D[r%2?'t':'b'],tb+(G.bar-2+r*.5)*u,.22+r*.06,Bd,1+r*.05); });
  return new Promise(function(ok,no){ c.oncomplete=function(e){ ok(e.renderedBuffer); }; var p=c.startRendering(); if(p&&p.catch)p.catch(no); }).then(function(b){
    /* rep odjeka preko kraja vraca se na pocetak pa se spoj petlje ne cuje */
    poc.forEach(function(p){ var o=Math.round((p+bar*barT)*SR); [mixL,mixR].forEach(function(m,k){ var d=b.getChannelData(k); for(var i=0;i<d.length;i++)m[(o+i)%n]+=d[i]; }); }); }); }
  function radnik(){ var j=jobs.shift(); return j?takt(j[0],j[1],j[2]).then(radnik):null; }
  return songs[name]=Promise.all([radnik(),radnik()]).then(function(){
    /* jednaka glasnoca svih pjesama */
    var o=ctx().createBuffer(2,n,SR),sq=0,k,i,v,d,m; for(i=0;i<n;i++)sq+=mixL[i]*mixL[i]+mixR[i]*mixR[i];
    var g=.15/Math.sqrt(sq/(2*n)),lim=.92; for(k=0;k<2;k++){ d=o.getChannelData(k); m=k?mixR:mixL; for(i=0;i<n;i++){ v=m[i]*g; d[i]=Math.abs(v)<.6?v:(v<0?-1:1)*(.6+(lim-.6)*Math.tanh((Math.abs(v)-.6)/(lim-.6))); } }
    return o; });
}
function fade(m,to,s){ var c=ctx(),t=c.currentTime; m.g.gain.cancelScheduledValues(t); m.g.gain.setValueAtTime(m.g.gain.value,t); m.g.gain.linearRampToValueAtTime(to,t+s); if(!to)m.s.stop(t+s+.05); }
function music(role){ if(muted)role=''; if(role===want)return; want=role; var c=ctx(); if(!c)return; graph(c); if(cur&&(!role||ROLE[role]!==curName)){ fade(cur,0,.7); cur=null; curName=''; }
  if(!role)return; var rate=role==='spellcard'?1.08:role==='midboss'?.96:1; if(cur){ cur.s.playbackRate.linearRampToValueAtTime(rate,c.currentTime+.6); return; }
  render(ROLE[role]).then(function(b){ if(want!==role||cur)return; var s=c.createBufferSource(),g=c.createGain(); s.buffer=b; s.loop=true; s.playbackRate.value=rate; g.gain.value=0; s.connect(g); g.connect(mGain); s.start(); cur={s:s,g:g}; curName=ROLE[role]; fade(cur,1,.8); }).catch(function(){}); }
/* zvukovi se izracunaju unaprijed, jedan po jedan, da prvi put ne zastane slika */
function pripremi(){ var c=ctx(),k=Object.keys(R); (function dalje(){ var n=k.shift(); if(!c)return; if(!n){ render('kolo').then(function(){ return render('juris'); }).catch(function(){}); return; } if(!bufs[n])bufs[n]=toBuf(c,R[n][0](),1); setTimeout(dalje,15); })(); }
function setVol(m,s){ m=cl(+m||0,0,1); s=cl(+s||0,0,1);
  /* surviving.js zove setVol(0,0) kad je mute i pravu glasnocu kad nije: to je istina o muteu */
  if((m>0||s>0)&&muted)setMuted(false);
  if(m===vol.m&&s===vol.s)return; vol.m=m; vol.s=s;
  if(mGain&&ctx()){ var t=ctx().currentTime; if(!duckT)mGain.gain.setTargetAtTime(m*.6,t,.04); sGain.gain.setTargetAtTime(s,t,.02); } }
return {sfx:sfx,music:music,pripremi:pripremi,setVol:setVol,setMuted:setMuted,isMuted:function(){ return muted; },toggleMute:function(){ return setMuted(!muted); },_t:{R:R,SONG:SONG,render:render,line:line,SR:SR,state:function(){ return {want:want,song:curName,live:live,vol:vol,muted:muted}; }}};
})();
