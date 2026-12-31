import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdtemp} from 'node:fs/promises';
import {resolve,extname,join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
process.env.NODE_ENV='test';process.env.JWT_SECRET='phase3_browser_fixture_secret_not_for_deployment';process.env.CLIENT_URL='http://localhost:5198';
const require=createRequire(resolve('backend/package.json'));
const mongoose=require('mongoose');
const {MongoMemoryServer}=require('mongodb-memory-server');
const {createApp}=await import('../backend/server.js');
const {User}=await import('../backend/models/User.js');
const {SkillEvidence}=await import('../backend/models/SkillEvidence.js');
const {PassportShare}=await import('../backend/models/PassportShare.js');
const {signToken}=await import('../backend/utils/jwt.js');
const chromePath=process.env.CHROME_PATH;
if(!chromePath)throw new Error('Set CHROME_PATH to a local Chrome or Chromium executable.');
await mkdir('qa/browser-results',{recursive:true});
const root=resolve('dist');
const server=createServer(async(req,res)=>{try{let p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(p===root)p=root+'/index.html';let b=await readFile(p);res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.ico':'image/x-icon'}[extname(p)]||'application/octet-stream'});res.end(b)}catch{res.writeHead(404);res.end()}});
let mongo,api,chrome,ws;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
try{
 mongo=await MongoMemoryServer.create({instance:{args:['--nounixsocket']}});
 await mongoose.connect(mongo.getUri());
 await Promise.all([User.init(),SkillEvidence.init(),PassportShare.init()]);
 const student=await User.create({name:'Alex Morgan',email:'browser-student@example.test',passwordHash:'synthetic-test',role:'student',isEmailVerified:true,profile:{title:'Software Engineering Student',targetRole:'Full-Stack Developer'}});
 const admin=await User.create({name:'Demo Test Reviewer',email:'browser-reviewer@example.test',passwordHash:'synthetic-test',role:'admin',isEmailVerified:true});
 api=createServer(createApp());
 await new Promise(r=>api.listen(5000,'127.0.0.1',r));await new Promise(r=>server.listen(5198,'127.0.0.1',r));
 chrome=spawn(chromePath,['--headless','--no-zygote','--disable-gpu','--remote-debugging-port=9223','--user-data-dir='+await mkdtemp(join(tmpdir(),'skillproof-phase3-chrome-')),'about:blank'],{stdio:'ignore'});
 let target;
 for(let i=0;i<40;i++){try{target=(await (await fetch('http://127.0.0.1:9223/json/list')).json()).find(x=>x.type==='page');if(target)break}catch{}await wait(250)}
 assert(target,'Browser did not initialize');
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let next=0,pending=new Map(),errors=[],requests=[];
 ws.onmessage=e=>{const data=JSON.parse(e.data);if(data.id){const p=pending.get(data.id);if(p){pending.delete(data.id);data.error?p.reject(data.error):p.resolve(data.result)}}else if(data.method==='Runtime.exceptionThrown')errors.push(data.params.exceptionDetails.exception?.description||data.params.exceptionDetails.text);else if(data.method==='Network.requestWillBeSent')requests.push(data.params.request.url);else if(data.method==='Page.javascriptDialogOpening')c('Page.handleJavaScriptDialog',{accept:true})};
 function c(method,params={}){return new Promise((resolve,reject)=>{let id=++next;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))})}
 async function ev(expression){const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value}
 async function until(expression,label){for(let i=0;i<60;i++){if(await ev(expression))return;await wait(150)}throw Error('Timed out: '+label+'; '+(await ev('document.body?.innerText.slice(0,1600)')))}
 async function go(path){await c('Page.navigate',{url:'http://localhost:5198/'+path});await wait(600);await until('document.querySelector("#root")?.textContent.length>50',path)}
 async function shot(name){await wait(450);let r=await c('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile('qa/browser-results/'+name,Buffer.from(r.data,'base64'))}
 async function setSession(token,route){await ev('sessionStorage.setItem("skillproof_workspace_session_v2",'+JSON.stringify(token)+')');await c('Page.navigate',{url:'http://localhost:5198/index.html?qa='+Date.now()+'#'+route});await wait(650)}
 async function clickText(t){await ev('[...document.querySelectorAll("button")].find(b=>b.textContent.includes('+JSON.stringify(t)+')).click()');await wait(200)}
 async function fill(sel,val){await ev('(()=>{const el=document.querySelector('+JSON.stringify(sel)+');const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),"value").set;setter.call(el,'+JSON.stringify(val)+');el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))})()');await wait(60)}
 await c('Page.enable');await c('Runtime.enable');await c('Network.enable');await c('Emulation.setDeviceMetricsOverride',{width:1440,height:980,deviceScaleFactor:1,mobile:false});
 await go('index.html#/');await setSession(signToken(student),'/evidence');await until('document.body.innerText.includes("My evidence")','student evidence');
 // real authenticated UI creates a pending DB record
 await fill('input[placeholder="e.g. Python programming"]','Python programming');
 await fill('input[placeholder="e.g. Data analysis project"]','Analytics dashboard project');
 await fill('textarea[placeholder^="Explain your contribution"]','Built a fictional analysis dashboard using a sample dataset and documented the results.');
 await fill('input[placeholder^="https://github.com"]','https://example.com/project');
 await clickText('Submit for review');
 await until('document.body.innerText.includes("Analytics dashboard project") && document.body.innerText.includes("Pending review")','submitted evidence');
 assert.equal(await SkillEvidence.countDocuments({owner:student._id,status:'pending'}),1);
 await c('Emulation.setDeviceMetricsOverride',{width:1440,height:1120,deviceScaleFactor:1,mobile:false});await shot('SkillProof_Phase3A_Evidence.png');await c('Emulation.setDeviceMetricsOverride',{width:1440,height:980,deviceScaleFactor:1,mobile:false});
 console.log('PASS actual browser: student submits pending evidence to real MongoDB');
 await setSession(signToken(admin),'/verification-review');await until('document.body.innerText.includes("Analytics dashboard project")','reviewer queue');
 await shot('SkillProof_Phase3A_Review.png');
 await fill('textarea[placeholder^="Explain what you checked"]','Reviewed the fictional test project and its supporting documentation.');
 await clickText('Approve evidence');
 await until('document.body.innerText.includes("Review decision saved")','approval status');assert.equal(await SkillEvidence.countDocuments({owner:student._id,status:'approved'}),1);
 console.log('PASS actual browser: authorized admin review changes DB status');
 await setSession(signToken(student),'/passport');await until('document.body.innerText.includes("Python programming") && document.body.innerText.includes("Your Passport is private")','private passport');
 await shot('SkillProof_Phase3A_Passport.png');
 await clickText('Enable public link');
 await until(`!!document.querySelector('.proof-qr-wrap img[src^="data:image/png"]')`,'QR generated');
 const url=await ev(`document.querySelector('[aria-label="Public Passport URL"]').value`);
 console.log('PASS actual browser: share link and QR generated');
 // PDF proof export from Chromium print stylesheet, synthetic test record only.
 const pdf=await c('Page.printToPDF',{printBackground:true,preferCSSPageSize:true});
 await writeFile('qa/browser-results/print-qa.pdf',Buffer.from(pdf.data,'base64'));
 await ev('sessionStorage.removeItem("skillproof_workspace_session_v2")');await c('Page.navigate',{url});await until('document.body.innerText.includes("Public SkillProof Passport") && document.body.innerText.includes("Python programming")','public passport');
 assert(!await ev('document.body.innerText.includes("Analytics dashboard project")'));
 await shot('SkillProof_Phase3A_Public.png');
 console.log('PASS actual browser: anonymous public view omits private evidence details and PDF generated');
 await setSession(signToken(student),'/passport');await until('document.body.innerText.includes("Make private")','sharing control');await clickText('Make private');await until('document.body.innerText.includes("Your Passport is private")','share disabled');
 await ev('sessionStorage.removeItem("skillproof_workspace_session_v2")');await c('Page.navigate',{url});await until('document.body.innerText.includes("private, revoked or unavailable")','revoked public link');
 console.log('PASS actual browser: share revocation invalidates public URL');
 const prior=requests.filter(s=>/\/api\//.test(s)).length;
 await go('demo.html#/passport');await until('document.body.innerText.includes("Fictional sandbox")','demo passport');assert(await ev('document.body.innerText.includes("Python programming")'));
 await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await wait(300);await shot('SkillProof_Phase3A_Mobile.png');assert(await ev('document.documentElement.scrollWidth<=innerWidth+2'));
 await go('demo.html#/verification-review');await until('document.body.innerText.includes("Demo reviewer")','demo review');assert.equal(requests.filter(s=>/\/api\//.test(s)).length,prior);
 console.log('PASS mobile layout and isolated demo reviewer, no real API requests');
 assert.deepEqual(errors,[]);console.log('PASS no browser JavaScript exceptions');
}finally{ws?.close();chrome?.kill();if(api)await new Promise(r=>api.close(r));if(server.listening)await new Promise(r=>server.close(r));await mongoose.disconnect();if(mongo)await mongo.stop()}
