import { spawn } from 'child_process'; import { tmpdir } from 'os'; import { mkdtempSync, writeFileSync } from 'fs';
// Anything that goes wrong on the page fails the test, even if no check was looking at it.
const bad=(...what)=>{console.log(...what);process.exitCode=1};
export const S=mkdtempSync(tmpdir()+'/kids-games-'); console.log('screenshots in',S); export const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
export async function open(port,w=1180,h=820){
 const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--no-first-run','--mute-audio',`--user-data-dir=${mkdtempSync(S+'/chrome-')}`,`--remote-debugging-port=${port}`,'about:blank'],{stdio:'ignore'});
 let tabs; for(let i=0;i<60&&!tabs;i++){await wait(250);tabs=await fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).catch(()=>null);}
 const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl); await new Promise(r=>{ws.onopen=r}); let id=0;const q=new Map();
 ws.onmessage=m=>{const d=JSON.parse(m.data); if(d.id)q.get(d.id)(d.result??d.error); if(d.method==='Runtime.exceptionThrown')bad('EXCEPTION',d.params.exceptionDetails.exception?.description); if(d.method==='Log.entryAdded'&&!/AudioContext/.test(d.params.entry.text))bad('LOG',d.params.entry.text)};
 const send=(method,params={})=>new Promise(r=>{q.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
 const run=async e=>{const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,userGesture:true}); if(r.exceptionDetails)bad('ERR',e.slice(0,80),r.exceptionDetails.exception?.description); return r.result?.value};
 await send('Page.enable');await send('Log.enable');await send('Runtime.enable'); await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
 const mouse=(type,x,y)=>send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
 const tap=async(x,y)=>{await mouse('mousePressed',x,y);await mouse('mouseReleased',x,y)};
 const click=async t=>{const p=await run(`(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&(b.textContent.includes(${JSON.stringify(t)})||b.ariaLabel===${JSON.stringify(t)})).at(-1); if(!b)return null; b.scrollIntoView({block:'nearest',inline:'nearest'}); const r=b.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]})()`); if(!p){bad('NO BUTTON',t,await run("document.body.innerText"));return false} await tap(...p); await wait(120); return true};
 const shot=async n=>{const r=await send('Page.captureScreenshot',{format:'jpeg',quality:70});writeFileSync(`${S}/${n}.jpg`,Buffer.from(r.data,'base64'))};
 // Waits for e to be true. Pass maybe when the test tries again after a miss.
 const until=async(e,ms=9000,maybe=false)=>{const t=Date.now();while(Date.now()-t<ms){const v=await run(e);if(v)return v;await wait(40)}maybe||bad('TIMEOUT',e);return null};
 return {send,run,tap,mouse,click,shot,until,go:async u=>{await send('Page.navigate',{url:'http://localhost:8123'+u});await wait(1100)},close:()=>{ws.close();chrome.kill()}};
}
export async function begin(b,url,name='Robin',isle='Pebble'){await b.go(url);await b.click('New island');await b.run(`document.querySelector('#me-name').value=${JSON.stringify(name)};document.querySelector('#isle-name').value=${JSON.stringify(isle)}`);return b}
