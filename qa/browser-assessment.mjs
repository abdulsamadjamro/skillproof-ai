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
const {AssessmentAttempt}=await import('../backend/models/AssessmentAttempt.js');
const {AssessmentQuestion}=await import('../backend/models/AssessmentQuestion.js');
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
 await Promise.all([User.init(),SkillEvidence.init(),PassportShare.init(),AssessmentAttempt.init(),AssessmentQuestion.init()]);
 const student=await User.create({name:'Alex Morgan',email:'browser-student@example.test',passwordHash:'synthetic-test',role:'student',isEmailVerified:true,profile:{title:'Software Engineering Student',targetRole:'Full-Stack Developer'}});
 const admin=await User.create({name:'Demo Test Reviewer',email:'browser-reviewer@example.test',passwordHash:'synthetic-test',role:'admin',isEmailVerified:true});
 api=createServer(createApp());
 await new Promise(r=>api.listen(5000,'127.0.0.1',r));await new Promise(r=>server.listen(5198,'127.0.0.1',r));
 chrome=spawn(chromePath,['--headless','--no-sandbox','--disable-dev-shm-usage','--no-zygote','--disable-gpu','--remote-debugging-port=9223','--user-data-dir='+await mkdtemp(join(tmpdir(),'skillproof-phase3-chrome-')),'about:blank'],{stdio:'ignore'});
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
 await go('index.html#/');await setSession(signToken(student),'/assessments');
 await until('document.body.innerText.includes("Assessment Center") && !document.querySelector(".as-config .sp-btn").disabled','real assessment center');await shot('SkillProof_Phase3B_Center.png');
 await clickText('Start assessment');await until('!!document.querySelector(".as-question")','practice studio');await shot('SkillProof_Phase3B_Studio.png');
 let db=await AssessmentAttempt.findOne({owner:student._id,status:'in_progress'});assert(db);
 await ev('document.querySelectorAll(".as-option")[0].click()');await clickText('Save and leave');
 await until('document.body.innerText.includes("Resume your assessment")','draft saved center');
 await ev('document.querySelector(".as-resume a").click()');await until('!!document.querySelector(".as-option.selected")','draft resumed');
 await clickText('Focus mode');assert(await ev('document.documentElement.classList.contains("as-focus")'));await clickText('Exit focus');
 async function complete(){for(let i=0;i<8;i++){
   let active=await AssessmentAttempt.findOne({owner:student._id,status:'in_progress'});if(!active)break;
   await until('document.body.innerText.includes("Question '+(active.currentIndex+1)+' of '+active.targetCount+'")','question '+(active.currentIndex+1));
   let q=active.questions[active.currentIndex];if(q.format==='mcq')await ev('document.querySelectorAll(".as-option")['+q.correctIndex+'].click()');else await fill('textarea[aria-label="Written answer"]','A synthetic response explaining my approach, examples and tests.');
   await clickText(active.currentIndex+1===active.targetCount?'Finish assessment':'Lock answer & continue');
   await until('!!document.querySelector(".as-result") || document.body.innerText.includes("Question '+(active.currentIndex+2)+' of '+active.targetCount+'")','answer accepted');
 }}
 await complete();await until('document.body.innerText.includes("Assessment report")','practice result');await shot('SkillProof_Phase3B_Report.png');
 db=await AssessmentAttempt.findById(db._id);assert.equal(db.status,'completed');assert.equal(db.answers.length,6);assert(db.answers.some(x=>x.method==='ungraded'));
 const pdf=await c('Page.printToPDF',{printBackground:true,preferCSSPageSize:true});await writeFile('qa/browser-results/assessment-print-qa.pdf',Buffer.from(pdf.data,'base64'));
 console.log('PASS actual browser: real center, start, draft resume, focus mode, adaptive assessment completion, result and PDF');
 await setSession(signToken(admin),'/assessment-admin');await until('document.body.innerText.includes("Assessment management")','admin management');
 await clickText('Import starter drafts');await until('document.body.innerText.includes("Questions (9)")','import 9 draft questions');
 await shot('SkillProof_Phase3B_Admin.png');
 // Create private test-only questions via model fixture; publication via actual admin API tested separately.
 for(const q of [
 {format:'mcq',prompt:'Browser QA: which operation retains the original file?',options:['Create a copy','Delete','Overwrite','Discard'],correctIndex:0,explanation:'A copy keeps the original.'},
 {format:'mcq',prompt:'Browser QA: which validates software behavior?',options:['Automated tests','Guessing','Silence','A logo'],correctIndex:0,explanation:'Testing validates behavior.'},
 {format:'short',prompt:'Browser QA: describe a test plan for a small calculator.',options:[],correctIndex:-1,explanation:'Use representative and edge cases.',rubric:[{label:'Accuracy',max:40},{label:'Reasoning',max:35},{label:'Clarity',max:25}]}
 ])await AssessmentQuestion.create({...q,category:'programming',difficulty:'intermediate',status:'published',formalEligible:true,source:'admin',author:admin._id});
 await setSession(signToken(student),'/assessments');await until('!!document.querySelector(".as-mode-list")','student center');await clickText('Formal verification');
 await until('document.querySelector(".as-config select").value==="intermediate" && !document.querySelector(".as-config .sp-btn").disabled','formal available');
 await clickText('Start assessment');await until('!!document.querySelector(".as-question")','formal studio');await complete();await until('document.body.innerText.includes("Assessment report")','formal submitted');
 db=await AssessmentAttempt.findOne({owner:student._id,mode:'formal'});assert.equal(db.reviewStatus,'pending');
 await setSession(signToken(admin),'/assessment-admin');await until('document.body.innerText.includes("Assessment management")','review management');await clickText('Formal review queue');
 await until('!!document.querySelector(".as-admin-attempt")','formal queue');await shot('SkillProof_Phase3B_Review.png');
 const criteria=await ev('[...document.querySelectorAll(".as-rubric-inputs input")].map(e=>({sel:e.getAttribute("aria-label"),max:e.max}))');
 assert.equal(criteria.length,3);for(const x of criteria)await fill('input[aria-label="'+x.sel+'"]',x.max);
 await fill('.as-admin-attempt textarea','Synthetic QA reviewer independently scored the written answer.');
 await clickText('Finalize review');await until('document.body.innerText.includes("Formal review finalized")','review saved');
 db=await AssessmentAttempt.findById(db._id);assert.equal(db.reviewStatus,'reviewed');
 await setSession(signToken(student),'/assessment/'+db.id);await until('document.body.innerText.includes("Assessment report")','reviewed report');
 await clickText('Request Passport');await until('document.body.innerText.includes("Assessment evidence is pending")','credential pending');
 assert.equal(await SkillEvidence.countDocuments({owner:student._id,source:'assessment',status:'pending'}),1);
 console.log('PASS actual browser: new formal flow, admin queue, reviewer rubric, linked pending Passport evidence');
 const prior=requests.filter(s=>/\/api\//.test(s)).length;
 await go('demo.html#/assessments');await until('document.body.innerText.includes("Fictional sandbox")','isolated demo center');
 await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await wait(300);assert(await ev('document.documentElement.scrollWidth<=innerWidth+2'));await shot('SkillProof_Phase3B_Mobile.png');
 await clickText('Start assessment');await until('!!document.querySelector(".as-question")','demo studio');assert(await ev('document.documentElement.scrollWidth<=innerWidth+2'));await shot('SkillProof_Phase3B_Mobile_Studio.png');
 assert.equal(requests.filter(s=>/\/api\//.test(s)).length,prior);
 console.log('PASS actual browser: isolated mobile demo, no real API calls and no horizontal overflow');
 assert.deepEqual(errors,[]);console.log('PASS no browser JavaScript exceptions');
}finally{ws?.close();chrome?.kill();if(api)await new Promise(r=>api.close(r));if(server.listening)await new Promise(r=>server.close(r));await mongoose.disconnect();if(mongo)await mongo.stop()}
