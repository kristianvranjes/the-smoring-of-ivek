/* All-phases polish (audit phases 2-4): deep HR/EN, zero-overlap UI,
   Utvrda atmosphere, accessibility, legacy alerts, mode cards, version.
   Preserves art/photos/names/VFX; only presentation + text. */
(function(){
'use strict';
var VERSION='v69-allphases';
function lang(){try{return localStorage.getItem('smoring-lang')==='hr'?'hr':'en';}catch(e){return 'en';}}
function toast(m){try{if(window.SMORING_CORE&&SMORING_CORE.toast)return SMORING_CORE.toast(m);}catch(e){}
 var d=document.createElement('div');d.className='smPhaseToast';d.textContent=m;document.body.appendChild(d);
 setTimeout(function(){d.classList.add('on');},10);setTimeout(function(){d.remove();},4200);}
/* legacy Descent alert() -> toast, never blocking */
window.alert=function(m){toast(String(m==null?'':m));};

/* ---------- deep i18n dictionary [hr,en] substring, longest first ---------- */
var PAIRS=[
['CHOOSE YOUR FIGHTER','ODABERI BORCA'],['SAVE FILES','SPREMLJENE IGRE'],['How to play','Kako igrati'],
['Odaberi lika','Choose character'],['Stvaralac likova','Character Maker'],['Majstorstvo','Mastery'],
['Zadaci','Quests'],['Odnosi','Relationships'],['Zbirka svega','Full Collection'],['Priča','Lore'],
['Tjedni','Weekly'],['Postignuća','Achievements'],['Statistika','Statistics'],['Postavke','Settings'],
['Likovi','Characters'],['Zbirka','Collection'],['Kako igrati','How to play'],['Zasluge','Credits'],
['Puni zaslon','Fullscreen'],['Mutatori','Mutators'],['Preživljavanje','Surviving'],['Silazak','Descent'],
['Božić','Christmas'],['Dnevna','Daily'],['IGRAJ','PLAY'],['NASTAVI','CONTINUE'],['NASTAVAK','POSTGAME'],
['SPREMI I IZAĐI','SAVE & QUIT'],['PONOVNO','RESTART'],['IZLAZ U MENI','QUIT TO MENU'],['NATRAG','BACK'],
['IZLAZ','EXIT'],['Izlaz','Quit'],['Zvuk','Sound'],['Jezik','Language'],
['Utvrda','Fortress'],['Odred','Squad'],['Tura','Pull'],['Pomoć','Help'],['Put','Journey'],
['Razgovaraj','Talk'],['Gradi ovdje','Build here'],['Uđi','Enter'],['Četvrti','Districts'],
['Kafanska ekipa','Kafana crew'],['Regruti','Recruits'],['Verzije Iveka','Ivek versions'],
['Napadač','Attacker'],['Štit','Shield'],['Podrška','Support'],['Ometač','Disruptor'],['Iscjelitelj','Healer'],
['živci','nerves'],['Živci','Nerves'],['snaga','power'],['Snaga','Power'],['štit','shield'],['Štit','Shield'],
['liječenje','healing'],['Liječenje','Healing'],['krvarenje','bleeding'],['otrov','poison'],
['Neprijatelj','Enemy'],['neprijatelji','enemies'],['Neprijatelji','Enemies'],['borba','battle'],['Borba','Battle'],
['pobjeda','victory'],['Pobjeda','Victory'],['poraz','defeat'],['Poraz','Defeat'],
['Kupi','Buy'],['Prodaj','Sell'],['Cijena','Price'],['cijena','price'],['zlato','gold'],['Zlato','Gold'],
['žetoni','tokens'],['Žetoni','Tokens'],['žeton','token'],['kovanice','coins'],['Kovanice','Coins'],
['Razina','Level'],['razina','level'],['Iskustvo','Experience'],['Predmet','Item'],['predmeti','items'],
['Oružje','Weapon'],['oružja','weapons'],['Val','Wave'],['valovi','waves'],['Kat','Floor'],['kat','floor'],
['Soba','Room'],['soba','room'],['Blago','Treasure'],['Trgovina','Shop'],['Tajna soba','Secret room'],
['Započni','Start'],['Započni igru','Start game'],['Odustani','Cancel'],['Potvrdi','Confirm'],
['Zatvori','Close'],['Otvori','Open'],['Spremi','Save'],['Učitaj','Load'],['Obriši','Delete'],
['Izvezi','Export'],['Uvezi','Import'],['Pauza','Pause'],['Nastavi','Resume'],['Kreni','Go'],
['Nemaš','You have no'],['Nemas','You have no'],['Treba','You need'],['aktivno','active'],['Aktivan','Active'],
['zaključano','locked'],['Zaključano','Locked'],['otključano','unlocked'],['dostupno','available'],
['Gradnja','Construction'],['Nadogradi','Upgrade'],['Nadogradnja','Upgrade'],['Zgrada','Building'],
['zgrade','buildings'],['Ekspedicija','Expedition'],['ekspedicije','expeditions'],['Poglavlje','Chapter'],
['poglavlja','chapters'],['Karta','Card'],['karte','cards'],['Sudar','Clash'],['sudari','clashes'],
['Ošamućen','Staggered'],['ošamućen','staggered'],['Ozljeda','Injury'],['ozljede','injuries'],
['Zdravlje','Health'],['život','health'],['Život','Health'],['šteta','damage'],['Šteta','Damage'],
['brzina','speed'],['Brzina','Speed'],['sreća','luck'],['Sreća','Luck'],['domet','range'],
['ljubimac','pet'],['Ljubimac','Pet'],['evolucija','evolution'],['Evolucija','Evolution'],
['spajanje','fusion'],['Spajanje','Fusion'],['prokletstvo','curse'],['blagoslov','blessing'],
['Dnevni izazov','Daily challenge'],['Tjedni mutator','Weekly mutator'],['Rekord','Best'],['rekord','best'],
['Ukupno','Total'],['ukupno','total'],['Vrijeme','Time'],['vrijeme','time'],['Smrti','Deaths'],
['Pobjede','Wins'],['Porazi','Losses'],['Igrano','Played'],['Odigraj','Play'],
['Upute','Instructions'],['Kontrole','Controls'],['Tipkovnica','Keyboard'],['Miš','Mouse'],
['Dodir','Touch'],['Upravljač','Controller'],['Glasnoća','Volume'],['Glazba','Music'],
['Smanjeno kretanje','Reduced motion'],['Intenzitet efekata','Effects intensity'],
['Novi','New'],['Nova','New'],['Novo','New'],['Stari','Old'],['Veliki','Big'],['Mali','Small'],
['Zlatni','Golden'],['Crveni','Red'],['Plavi','Blue'],['Zeleni','Green'],['Crni','Black'],
['hrana','food'],['Hrana','Food'],['piće','drink'],['kafana','kafana'],['Kafana','Kafana'],
['Priručnik','Handbook'],['Stari Descent','Legacy Descent'],['Bez fajronta','No Last Call'],
['Deda Mraz','Santa Claus'],['Božićni Ivek','Christmas Ivek'],['Veliki Gazda','Big Boss'],
['Sjeme','Seed'],['slučajno','random'],['prazno','empty'],['Instalirana app radi i offline','Installed app also works offline'],
['Sve faze','All phases'],['gradi','build'],['ekspedicije','expeditions'],['likovi','characters'],['novi lik','new character'],['pravila','rules'],['Sljedeće','Next'],['Preporučena','Recommended'],['tvoj odred','your squad'],['ispod kafane','under the kafana'],['Verzija','Version']
];
PAIRS.sort(function(a,b){return Math.max(b[0].length,b[1].length)-Math.max(a[0].length,a[1].length);});
var translating=false;
function translateText(t,en){
 var out=t;
 for(var i=0;i<PAIRS.length;i++){var from=en?PAIRS[i][0]:PAIRS[i][1],to=en?PAIRS[i][1]:PAIRS[i][0];
  if(from&&out.indexOf(from)>=0)out=out.split(from).join(to);}
 return out;
}
function translateTree(root){
 if(translating||!root)return;translating=true;
 try{var en=lang()==='en';
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
   var p=n.parentNode;if(!p)return NodeFilter.FILTER_REJECT;
   var tag=p.tagName;if(tag==='SCRIPT'||tag==='STYLE'||tag==='CANVAS'||tag==='TEXTAREA')return NodeFilter.FILTER_REJECT;
   if(p.closest&&p.closest('[data-no-i18n]'))return NodeFilter.FILTER_REJECT;
   return n.nodeValue&&n.nodeValue.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
  var nodes=[],n;while((n=walker.nextNode()))nodes.push(n);
  nodes.forEach(function(node){var v=translateText(node.nodeValue,en);if(v!==node.nodeValue)node.nodeValue=v;});
  root.querySelectorAll&&root.querySelectorAll('[title],[aria-label],[placeholder]').forEach(function(el){
   ['title','aria-label','placeholder'].forEach(function(a){var v=el.getAttribute(a);if(v){var nv=translateText(v,en);if(nv!==v)el.setAttribute(a,nv);}});});
 }catch(e){}translating=false;
}
var deb=null;
function scheduleTranslate(){clearTimeout(deb);deb=setTimeout(function(){translateTree(document.body);},120);}

/* ---------- zero-overlap + accessibility CSS ---------- */
var css=document.createElement('style');css.id='smPhasesCss';css.textContent=[
'*,*::before,*::after{box-sizing:border-box}',
'html,body{max-width:100vw;overflow-x:hidden}',
'body{padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}',
'button,.menubtn,.menuTile{max-width:100%;white-space:normal;overflow-wrap:anywhere;line-height:1.15}',
'button:focus-visible,[tabindex]:focus-visible{outline:3px solid #ffd76a;outline-offset:2px}',
'img,canvas{max-width:100%}',
'.menuPanel,.panel,.card,.modal,[class*="panel"],[class*="Panel"]{max-width:min(96vw,720px);max-height:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 16px);overflow:auto;overscroll-behavior:contain}',
'[class*="tooltip"],[class*="Tooltip"]{max-width:min(88vw,340px);overflow-wrap:anywhere;z-index:9999}',
'.smPhaseToast{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translate(-50%,16px);max-width:min(92vw,520px);background:#171019;color:#ffe9b8;border:1px solid #d4af37;border-radius:12px;padding:10px 14px;z-index:100000;opacity:0;transition:.25s;font:600 14px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 8px 30px #000a;pointer-events:none}',
'.smPhaseToast.on{opacity:1;transform:translate(-50%,0)}',
'#smVersionTag{position:fixed;right:calc(8px + env(safe-area-inset-right));bottom:calc(6px + env(safe-area-inset-bottom));z-index:40;color:#cbb27a88;font:11px system-ui,sans-serif;pointer-events:none}',
'#vilwrap{position:relative}',
'#smUtvrdaFx{position:absolute;pointer-events:none;z-index:3}','.menuModes button{font-size:clamp(11px,3.4vw,18px)!important}',
'@media (max-height:500px){.menuTile{min-height:44px}.menubtn{padding-top:6px;padding-bottom:6px}}',
'@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}',
'html.sm-cb-telegraph canvas{filter:saturate(1.15) contrast(1.08)}',
'#smPhaseSettings{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:8px}',
'#smPhaseSettings label{font-size:13px;color:#e8d9ae}'
].join('\n');document.head.appendChild(css);

/* ---------- Utvrda atmosphere overlay (old houses/chars untouched) ---------- */
function attachUtvrda(){
 var cv=document.getElementById('vilcv');if(!cv||document.getElementById('smUtvrdaFx'))return;
 var wrap=cv.parentNode;if(!wrap)return;wrap.style.position='relative';
 var fx=document.createElement('canvas');fx.id='smUtvrdaFx';fx.setAttribute('aria-hidden','true');wrap.appendChild(fx);
 var ctx=fx.getContext('2d'),t0=performance.now(),smoke=[];
 var lamps=[[.18,.22],[.5,.16],[.82,.24],[.3,.55],[.68,.52],[.5,.82],[.15,.8],[.86,.78]];
 function frame(now){
  if(!document.body.contains(fx))return;
  var r=cv.getBoundingClientRect(),wr=wrap.getBoundingClientRect();if(r.width<10){requestAnimationFrame(frame);return;}fx.style.left=(r.left-wr.left)+'px';fx.style.top=(r.top-wr.top)+'px';fx.style.width=r.width+'px';fx.style.height=r.height+'px';
  if(fx.width!==Math.round(r.width)||fx.height!==Math.round(r.height)){fx.width=Math.round(r.width);fx.height=Math.round(r.height);}
  var W=fx.width,H=fx.height,t=(now-t0)/1000;ctx.clearRect(0,0,W,H);
  /* warm lantern glows */
  lamps.forEach(function(L,i){var x=L[0]*W,y=L[1]*H,rad=Math.min(W,H)*(.13+.015*Math.sin(t*2.2+i*1.7));
   var g=ctx.createRadialGradient(x,y,2,x,y,rad);g.addColorStop(0,'rgba(255,190,90,.34)');g.addColorStop(.45,'rgba(255,150,60,.13)');g.addColorStop(1,'rgba(255,140,50,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,rad,0,6.29);ctx.fill();
   ctx.fillStyle='rgba(255,220,150,.95)';ctx.beginPath();ctx.arc(x,y,2.4,0,6.29);ctx.fill();});
  /* chimney smoke */
  if(smoke.length<36&&Math.random()<.25)smoke.push({x:W*(.25+Math.random()*.5),y:H*.3,r:3+Math.random()*5,vy:-.25-Math.random()*.3,vx:.08+Math.random()*.15,a:.20});
  smoke=smoke.filter(function(s){s.x+=s.vx;s.y+=s.vy;s.r+=.05;s.a*=.992;
   ctx.fillStyle='rgba(200,195,210,'+s.a.toFixed(3)+')';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.29);ctx.fill();return s.a>.015&&s.y>-20;});
  /* low fog + vignette */
  var fog=ctx.createLinearGradient(0,H*.62,0,H);fog.addColorStop(0,'rgba(170,180,220,0)');fog.addColorStop(1,'rgba(170,180,220,.13)');
  ctx.fillStyle=fog;ctx.fillRect(0,H*.62,W,H*.38);
  var vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.42,W/2,H/2,Math.max(W,H)*.72);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(5,3,12,.42)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}

/* ---------- mode-entry one-time cards (toast, non-blocking) ---------- */
var MODE_INFO={
 playBtn:['Campaign: 15 floors, pedestals, secrets. WASD/arrows + mouse, touch sticks on mobile.','Kampanja: 15 katova, postolja, tajne. WASD/strelice + miš, dodir na mobitelu.'],
 christmasBtn:['Christmas Floor 16: easier, Deda Mraz in 3 phases.','Božićni kat 16: lakše, Deda Mraz u 3 faze.'],
 descentBtn:['Descent: build Ivekova Utvrda, squad card battles, clashes and EGO.','Silazak: gradi Ivekovu Utvrdu, kartaške borbe odreda, sudari i EGO.'],
 survivingBtn:['Surviving: auto-attack horde, 50 waves, dash with Space/Shift.','Preživljavanje: automatska borba, 50 valova, dash Space/Shift.'],
 dailyBtn:['Daily: one seeded run per day.','Dnevna: jedan seeded run dnevno.']};
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('button');if(!b||!MODE_INFO[b.id])return;
 var key='smoring-mode-seen-'+b.id;try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1');}catch(err){}
 toast(MODE_INFO[b.id][lang()==='en'?0:1]);
},true);

/* ---------- accessibility settings in Settings panel ---------- */
function settings(){
 var panel=document.getElementById('menuPanel-postavke');if(!panel||document.getElementById('smPhaseSettings'))return;
 var en=lang()==='en',box=document.createElement('div');box.id='smPhaseSettings';box.className='wide';
 var fx=100,cb=false;try{fx=+localStorage.getItem('smoring-fx-intensity')||100;cb=localStorage.getItem('smoring-cb-telegraph')==='1';}catch(e){}
 box.innerHTML='<label>'+(en?'Effects intensity':'Intenzitet efekata')+' <input id="smFxRange" type="range" min="30" max="100" step="10" value="'+fx+'"></label>'+
  '<label><input id="smCbTg" type="checkbox" '+(cb?'checked':'')+'> '+(en?'High-contrast telegraphs':'Telegrafi visokog kontrasta')+'</label>';
 panel.appendChild(box);
 document.documentElement.classList.toggle('sm-cb-telegraph',cb);
 box.querySelector('#smFxRange').addEventListener('input',function(ev){
  try{localStorage.setItem('smoring-fx-intensity',ev.target.value);}catch(e){}
  window.SMORING_FX_INTENSITY=+ev.target.value/100;});
 box.querySelector('#smCbTg').addEventListener('change',function(ev){
  try{localStorage.setItem('smoring-cb-telegraph',ev.target.checked?'1':'0');}catch(e){}
  document.documentElement.classList.toggle('sm-cb-telegraph',ev.target.checked);});
 window.SMORING_FX_INTENSITY=fx/100;
}

/* ---------- version tag + update toast ---------- */
function version(){
 if(!document.getElementById('smVersionTag')){var v=document.createElement('div');v.id='smVersionTag';v.textContent=VERSION;document.body.appendChild(v);}
 try{if(localStorage.getItem('smoring-version-seen')!==VERSION){localStorage.setItem('smoring-version-seen',VERSION);
  setTimeout(function(){toast((lang()==='en'?'Updated to ':'Ažurirano na ')+VERSION);},900);}}catch(e){}
}

function init(){translateTree(document.body);attachUtvrda();settings();version();
 new MutationObserver(function(){scheduleTranslate();attachUtvrda();settings();})
  .observe(document.body,{childList:true,subtree:true});
 var lb=document.getElementById('menuLangBtn');
 if(lb&&!lb.dataset.phaseI18n){lb.dataset.phaseI18n='1';lb.addEventListener('click',function(){setTimeout(function(){translateTree(document.body);},60);});}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.SMORING_PHASES={version:VERSION,translate:translateTree,toast:toast};
})();
