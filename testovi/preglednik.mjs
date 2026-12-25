// Otvara igru u nevidljivom Edgeu i pokrece test. node testovi/preglednik.mjs testovi/<test>.js   (slike idu u testovi/izlaz)
import {spawn} from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {pathToFileURL,fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),script=path.resolve(process.argv[2]),page=path.join(here,'..','The-Smoring-of-Ivek-v29','index.html'),out=path.join(here,'izlaz'); fs.mkdirSync(out,{recursive:true}); const port=9300+Math.floor(Math.random()*600);
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'ivek-test-'));
const p=spawn(process.env.EDGE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--disable-gpu','--mute-audio','--no-first-run','--allow-file-access-from-files','--window-size=1280,900','--remote-debugging-port='+port,'--user-data-dir='+prof,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); let ws,id=0; const pend={},errors=[];
let code=0;
try{
 let t; for(let i=0;i<60&&!t;i++){ await sleep(200); try{ t=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page'); }catch{} }
 if(!t) throw Error('browser did not start');
 ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=m=>{const d=JSON.parse(m.data); if(d.id){pend[d.id]?.(d);delete pend[d.id];}
  else if(d.method==='Runtime.exceptionThrown')errors.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);
  else if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')errors.push('console: '+d.params.args.map(a=>a.value).join(' '));
  else if(d.method==='Log.entryAdded'&&d.params.entry.level==='error')errors.push('log: '+d.params.entry.text+' '+(d.params.entry.url||''));};
 const cmd=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
 const ev=async e=>{const r=await cmd('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true}); if(r.result?.exceptionDetails)throw Error('eval: '+(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text)+'\n in '+e.slice(0,200)); return r.result?.result?.value;};
 const shot=async(n,clip)=>{const r=await cmd('Page.captureScreenshot',{format:'png',...(clip?{clip:{...clip,scale:1}}:{})}); fs.writeFileSync(path.join(out,n),Buffer.from(r.result.data,'base64'));};
 await cmd('Runtime.enable'); await cmd('Log.enable'); await cmd('Page.enable');
 await cmd('Page.navigate',{url:process.env.PAGE||pathToFileURL(page).href}); for(let i=0;i<100;i++){ await sleep(200); if(await ev("document.readyState==='complete'&&typeof resumeSavedRun==='function'"))break; } await sleep(300);
 const AF=Object.getPrototypeOf(async function(){}).constructor;
 await new AF('ev','shot','sleep','errors','cmd',fs.readFileSync(script,'utf8'))(ev,shot,sleep,errors,cmd);
}catch(e){console.log('FAIL',e.message);code=1;}
console.log('page errors:',errors.length); [...new Set(errors)].slice(0,15).forEach(e=>console.log('  ',e));
try{ws?.close();}catch{} p.kill(); await sleep(400); try{fs.rmSync(prof,{recursive:true,force:true,maxRetries:5});}catch{}
process.exit(code||(errors.length?2:0));
