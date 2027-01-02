/* Otvaranje igre ne smije izbrisati spremljeni napredak. */
await ev(`localStorage.clear(); localStorage.setItem('smoringSaveV1_1',JSON.stringify({v:1,created:true,unlocks:{filip:true}})); localStorage.setItem('smoringOdredV1','{"v":1,"km":500}'); localStorage.setItem('smoringDex','{"burek":1}'); 0`);
for(let i=1;i<3;i++){ await cmd('Page.reload'); await sleep(2500);
 const s=JSON.parse(await ev(`JSON.stringify([(JSON.parse(localStorage.getItem('smoringSaveV1_1')||'{}').unlocks||{}).filip,(JSON.parse(localStorage.getItem('smoringOdredV1')||'{}')).km,localStorage.getItem('smoringDex'),!!localStorage.getItem('smoring-backup-v1')])`));
 const ok=s[0]===true&&s[1]===500&&!!s[2]&&s[3]; console.log(ok?'ok  ':'BAD ','napredak ostaje nakon otvaranja',i,JSON.stringify(s)); if(!ok)errors.push('izbrisan napredak'); }
