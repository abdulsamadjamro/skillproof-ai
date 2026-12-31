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
const {CareerProfile,CareerOrganization,CareerReport,CareerCohort,CareerMembership,CareerAssignment}=await import('../backend/models/Career.js');
const {Application}=await import('../backend/models/Application.js');
const {Opportunity}=await import('../backend/models/Opportunity.js');
const {UniversityInstitution}=await import('../backend/models/UniversityInstitution.js');
const {PassportShare}=await import('../backend/models/PassportShare.js');
const {signToken}=await import('../backend/utils/jwt.js');
const {LearningProgress,LearningContent,LearningMentor,LearningSession,LearningPost,LearningReport,LearningReferral}=await import('../backend/models/Learning.js');
const M=await import('../backend/models/Connect.js');
const O=await import('../backend/models/Ops.js');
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
 await Promise.all([LearningProgress.init(),LearningContent.init(),LearningMentor.init(),LearningSession.init(),LearningPost.init(),LearningReport.init(),LearningReferral.init(),User.init(),SkillEvidence.init(),PassportShare.init(),AssessmentAttempt.init(),AssessmentQuestion.init(),...([CareerProfile,CareerOrganization,CareerReport,CareerCohort,CareerMembership,CareerAssignment,Application,Opportunity,UniversityInstitution].map(x=>x.init()))]);
 const student=await User.create({name:'Alex Morgan',email:'browser-student@example.test',passwordHash:'synthetic-test',role:'student',isEmailVerified:true,profile:{title:'Software Engineering Student',targetRole:'Full-Stack Developer'}});
 const mentor=await User.create({name:'QA Mentor',email:'browser-mentor@example.test',passwordHash:'synthetic-test',role:'student',isEmailVerified:true});
 const admin=await User.create({name:'Demo Test Reviewer',email:'browser-reviewer@example.test',passwordHash:'synthetic-test',role:'admin',isEmailVerified:true});
 const company=await User.create({name:'QA Employer',email:'browser-employer@example.test',passwordHash:'synthetic-test',role:'company',isEmailVerified:true});
 const uni=await User.create({name:'QA Campus Admin',email:'browser-campus@example.test',passwordHash:'synthetic-test',role:'university',isEmailVerified:true});
 const inst=await UniversityInstitution.create({name:'QA University',domain:'browser-campus.example.test',adminUserId:uni._id});uni.universityId=inst._id;await uni.save();
 await CareerOrganization.create({owner:uni._id,role:'university',institution:inst._id,name:'QA University',website:'https://example.com',description:'Fictional test campus.',status:'approved',history:[]});
 await LearningMentor.create({owner:mentor._id,alias:'Taylor QA',skills:['Python'],bio:'Synthetic mentor for browser testing.',status:'approved'});
 await SkillEvidence.create({owner:student._id,skill:'Python',skillKey:'python',type:'project',title:'Synthetic project evidence',description:'Synthetic local browser test only.',url:'https://example.com',status:'approved',history:[]});
 await Promise.all([...Object.values(M),...Object.values(O)].filter(x=>x?.modelName).map(x=>x.init()));
 const profiles=await Promise.all([M.ConnectProfile.create({owner:student._id,data:{...M.defaultPreferences(),alias:'Alex Morgan',headline:'Software Engineering Student',bio:'Building useful software.',skills:['Python','React'],discoverable:true,shareVerified:true}}),M.ConnectProfile.create({owner:mentor._id,data:{...M.defaultPreferences(),alias:'Taylor QA',headline:'Project mentor',skills:['Python','JavaScript'],discoverable:true}})]);
 api=createServer(createApp());
 await new Promise(r=>api.listen(5000,r));await new Promise(r=>server.listen(5198,'127.0.0.1',r));
 chrome=spawn(chromePath,['--no-proxy-server','--headless','--no-sandbox','--disable-dev-shm-usage','--no-zygote','--disable-gpu','--remote-debugging-port=9223','--user-data-dir='+await mkdtemp(join(tmpdir(),'skillproof-phase3-chrome-')),'about:blank'],{stdio:'ignore'});
 let target;
 for(let i=0;i<40;i++){try{target=(await (await fetch('http://127.0.0.1:9223/json/list')).json()).find(x=>x.type==='page');if(target)break}catch{}await wait(250)}
 assert(target,'Browser did not initialize');
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let next=0,pending=new Map(),errors=[],requests=[];
 ws.onmessage=e=>{const data=JSON.parse(e.data);if(data.id){const p=pending.get(data.id);if(p){pending.delete(data.id);data.error?p.reject(data.error):p.resolve(data.result)}}else if(data.method==='Runtime.exceptionThrown')errors.push(data.params.exceptionDetails.exception?.description||data.params.exceptionDetails.text);else if(data.method==='Network.requestWillBeSent')requests.push(data.params.request.url);else if(data.method==='Page.javascriptDialogOpening')c('Page.handleJavaScriptDialog',{accept:true})};
 function c(method,params={}){return new Promise((resolve,reject)=>{let id=++next;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))})}
 async function ev(expression){const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value}
 async function until(expression,label){for(let i=0;i<60;i++){if(await ev(expression))return;await wait(150)}console.log('Recent requests',requests.slice(-18),'Errors',errors);throw Error('Timed out: '+label+'; '+(await ev('document.body?.innerText.slice(0,1600)')))}
 async function go(path){await c('Page.navigate',{url:'http://localhost:5198/'+path});await wait(600);await until('document.querySelector("#root")?.textContent.length>50',path)}
 async function shot(name){await wait(450);let r=await c('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile('qa/browser-results/'+name,Buffer.from(r.data,'base64'))}
 async function setSession(token,route){await ev('sessionStorage.setItem("skillproof_workspace_session_v2",'+JSON.stringify(token)+')');await c('Page.navigate',{url:'http://localhost:5198/index.html?qa='+Date.now()+'#'+route});await wait(650)}
 async function clickText(t){await ev('[...document.querySelectorAll(".op-page button")].find(b=>b.textContent.includes('+JSON.stringify(t)+')).click()');await wait(200)}
 async function fill(sel,val){await ev('(()=>{const el=document.querySelector('+JSON.stringify(sel)+');const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),"value").set;setter.call(el,'+JSON.stringify(val)+');el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))})()');await wait(60)}
 await c('Page.enable');await c('Runtime.enable');await c('Network.enable');await c('Emulation.setDeviceMetricsOverride',{width:1440,height:1300,deviceScaleFactor:1,mobile:false});
 const expect=async(s,label=s)=>until('document.querySelector(".op-page")?.innerText.includes('+JSON.stringify(s)+')',label);
 const field=async(label,value)=>{const expr='[...document.querySelectorAll(".op-field")].find(x=>x.querySelector("span")?.textContent.trim()==='+JSON.stringify(label)+')?.querySelector("input,textarea,select")';await until('!!('+expr+')','field '+label);const marker='field-'+label.replace(/[^a-z]/gi,'');await ev('('+expr+').id='+JSON.stringify(marker));await fill('#'+marker,value)};
 const checkFirst=async()=>{await ev('document.querySelector(".op-page .op-check input:not(:checked)").click()');await wait(100)};
 const pickTab=async(s)=>{await ev('[...document.querySelectorAll(".op-nav button")].find(b=>b.textContent.trim()==='+JSON.stringify(s)+').click()');await wait(250)};


 const tab=async(s)=>{await ev('[...document.querySelectorAll(".op-nav button")].find(b=>b.textContent.trim()==='+JSON.stringify(s)+').click()');await wait(250)};
 const exact=async(t)=>{await until('[...document.querySelectorAll(".op-page button")].some(b=>b.textContent.trim()==='+JSON.stringify(t)+'&&!b.disabled)',t);await ev('[...document.querySelectorAll(".op-page button")].find(b=>b.textContent.trim()==='+JSON.stringify(t)+'&&!b.disabled).click()');await wait(200)};
 const check=async(t)=>{await ev('(()=>{const x=[...document.querySelectorAll(".op-check")].find(b=>b.innerText.trim()==='+JSON.stringify(t)+').querySelector("input");x.click()})()');await wait(100)};
 await go('index.html#/');await setSession(signToken(admin),'/ops');await expect('Total accounts');await shot('SkillProof_Phase3F_Command.png');
 await exact('Customize widgets');await expect('Visible dashboard widgets');await exact('Customize widgets');await tab('Analytics');await expect('New registrations');await shot('SkillProof_Phase3F_Analytics.png');
 await tab('Users');await expect('Alex Morgan');await field('Search name or email','Alex Morgan');await exact('Search');await expect('Alex Morgan');await until('!document.querySelector(".op-scroll").innerText.includes("QA Mentor")','search filtered');await exact('Manage');await field('Reason','Browser QA sign-in lock request');await exact('Queue request');await expect('Request queued for root review');await shot('SkillProof_Phase3F_Users.png');
 await tab('Review queue');await expect('Browser QA sign-in lock request');await field('Review reason','Browser QA reviewed lock');await exact('Approve and apply');await expect('Review recorded');assert((await User.findById(student._id)).signInLocked);await shot('SkillProof_Phase3F_Review.png');
 console.log('PASS actual browser: command center widgets, analytics, user search, reviewed sign-in lock');
 await tab('Access control');await expect('Create custom role');await field('Role name','Browser reporting analyst');await check('overview');await check('analytics');await field('Reason','Browser QA role creation');await exact('Save role');await expect('Browser reporting analyst');await shot('SkillProof_Phase3F_Roles.png');
 const role=await O.OpsRole.findOne({name:'Browser reporting analyst'});await field('User ID',String(mentor._id));await field('Role',String(role._id));const date=new Date(Date.now()+86400000),local=new Date(+date-date.getTimezoneOffset()*60000).toISOString().slice(0,16);await field('Expires',local);await ev('(()=>{const el=[...document.querySelectorAll(".op-field")].filter(x=>x.innerText.trim()==="Reason").at(-1).querySelector("input");el.id="grant-reason"})()');await fill('#grant-reason','Browser QA limited role grant');await exact('Grant access');await expect('QA Mentor');
 await setSession(signToken(mentor),'/ops');await expect('Total accounts');assert(await ev('document.querySelector(".op-nav").innerText.includes("Analytics")&&!document.querySelector(".op-nav").innerText.includes("Access control")'));
 console.log('PASS actual browser: create role, temporary delegation and limited staff navigation');
 await setSession(signToken(admin),'/ops');await expect('Total accounts');await tab('Content studio');await expect('Create content draft');await field('Slug (lowercase)','browser-update');await field('Title','Browser QA release update');await field('Body (plain text)','Synthetic publication for the landing page.');await field('Reason','Browser QA content draft');await exact('Preview draft');await expect('Draft preview');await exact('Save draft');await expect('Publish the saved draft');await exact('Publish saved version');await expect('Saved.');await shot('SkillProof_Phase3F_Content.png');await go('index.html#/');await until('document.body.innerText.includes("Browser QA release update")','published landing content');
 await setSession(signToken(admin),'/ops');await expect('Total accounts');await tab('System controls');await expect('Platform controls');await check('Connect');await field('Reason','Browser QA disable Connect');await exact('Queue configuration review');await expect('Request queued');await tab('Review queue');await expect('Browser QA disable Connect');await field('Review reason','Browser QA reviewed feature switch');await exact('Approve and apply');await expect('Review recorded');assert.equal((await O.OpsConfig.findOne()).data.modules.connect,false);await tab('System controls');await expect('Platform controls');await shot('SkillProof_Phase3F_System.png');
 await tab('Data & reports');await expect('Create configuration snapshot');await field('Snapshot label','Browser QA configuration');await field('Reason','Browser QA backup');await exact('Create snapshot');await expect('Browser QA configuration');await shot('SkillProof_Phase3F_Data.png');
 console.log('PASS actual browser: draft preview/publication, live public content, reviewed module flag and snapshot creation');
 await tab('Security & audit');await expect('Administrative activity');await shot('SkillProof_Phase3F_Security.png');await tab('Billing');await expect('Plan and promotion builder');await shot('SkillProof_Phase3F_Billing.png');await tab('AI management');await expect('AI testing playground');await shot('SkillProof_Phase3F_AI.png');
 const prior=requests.filter(x=>x.includes('/api/')).length;await go('demo.html#/ops');await expect('Total accounts');await shot('SkillProof_Phase3F_Demo.png');await tab('Data & reports');await expect('Create configuration snapshot');await field('Snapshot label','Local demo QA');await field('Reason','Fictional snapshot integrity check');await exact('Create snapshot');await expect('Local demo QA');await exact('Verify and download');await until('document.querySelector(".op-record .op-pill.good")?.textContent.includes("Verified")','local snapshot checksum');await tab('Command center');await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await wait(350);await shot('SkillProof_Phase3F_Mobile.png');
 for(const t of ['Command center','Users','Analytics','Access control','Billing','AI management','Content studio','Security & audit','System controls','Data & reports','Review queue']){await tab(t);await expect(t);assert(await ev('document.documentElement.scrollWidth<=innerWidth+2'),'mobile overflow '+t)}
 await go('demo.html#/ops-privacy');await expect('Privacy & recovery requests');assert.equal(requests.filter(x=>x.includes('/api/')).length,prior);assert.deepEqual(errors,[]);console.log('PASS actual browser: mobile all 11 admin tabs and privacy route, zero demo API calls, no uncaught JS exceptions');
}finally{ws?.close();chrome?.kill();if(api)await new Promise(r=>api.close(r));if(server.listening)await new Promise(r=>server.close(r));await mongoose.disconnect();if(mongo)await mongo.stop()}
