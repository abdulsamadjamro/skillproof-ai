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
const I=await import('../backend/models/Intelligence.js');
const {Subscription}=await import('../backend/models/Subscription.js');
const {ENV}=await import('../backend/config/env.js');
const O=await import('../backend/models/Ops.js');
const P=await import('../backend/models/Platform.js');
const {totp}=await import('../backend/services/platformSecurity.js');
const bcrypt=require('bcryptjs');
process.env.PLATFORM_MFA_KEY='33'.repeat(32);
process.env.PLATFORM_WEBHOOK_SECRET='synthetic-browser-webhook-fixture-key';
const password='Synthetic-browser-Password-2026';
const chromePath=process.env.CHROME_PATH;
if(!chromePath)throw new Error('Set CHROME_PATH to a local Chrome or Chromium executable.');
await mkdir('qa/browser-results',{recursive:true});
const root=resolve('dist');
const server=createServer(async(req,res)=>{try{let p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(p===root)p=root+'/index.html';let b=await readFile(p);res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.ico':'image/x-icon','.png':'image/png','.webmanifest':'application/manifest+json'}[extname(p)]||'application/octet-stream'});res.end(b)}catch{res.writeHead(404);res.end()}});
let mongo,api,chrome,ws,fake;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
try{
 mongo=await MongoMemoryServer.create({instance:{args:['--nounixsocket']}});
 await mongoose.connect(mongo.getUri());
 await Promise.all([LearningProgress.init(),LearningContent.init(),LearningMentor.init(),LearningSession.init(),LearningPost.init(),LearningReport.init(),LearningReferral.init(),User.init(),SkillEvidence.init(),PassportShare.init(),AssessmentAttempt.init(),AssessmentQuestion.init(),...([CareerProfile,CareerOrganization,CareerReport,CareerCohort,CareerMembership,CareerAssignment,Application,Opportunity,UniversityInstitution].map(x=>x.init()))]);
 const student=await User.create({name:'Alex Morgan',email:'browser-student@example.test',passwordHash:await bcrypt.hash(password,10),role:'student',isEmailVerified:true,profile:{title:'Software Engineering Student',targetRole:'Full-Stack Developer'}});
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
 await Promise.all([Subscription.init(),...Object.values(I).filter(x=>x?.modelName).map(x=>x.init()),...Object.values(P).filter(x=>x?.modelName).map(x=>x.init())]);await CareerOrganization.create({owner:company._id,role:'company',name:'Browser QA employer',status:'approved'});await Subscription.create({userId:student._id,aiCreditsBalance:40});
 fake=createServer(async(req,res)=>{let body='';for await(const c of req)body+=c;const input=JSON.parse(JSON.parse(body).messages[1].content);res.setHeader('Content-Type','application/json');res.end(JSON.stringify({choices:[{message:{content:JSON.stringify({result:'Synthetic browser QA draft. '+(input.request||input.task||'Review the plan.'),citations:(input.sources||[]).slice(0,1).map(x=>x.id)})}}],usage:{prompt_tokens:20,completion_tokens:10}}))});await new Promise(r=>fake.listen(0,'127.0.0.1',r));Object.assign(ENV,{aiProvider:'openai-compatible',aiBaseUrl:'http://127.0.0.1:'+fake.address().port,aiModel:'browser-mock',aiApiKey:'fixture-key'});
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
 async function clickText(t){await ev('[...document.querySelectorAll(".ph-page button")].find(b=>b.textContent.includes('+JSON.stringify(t)+')).click()');await wait(200)}
 async function fill(sel,val){await ev('(()=>{const el=document.querySelector('+JSON.stringify(sel)+');const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),"value").set;setter.call(el,'+JSON.stringify(val)+');el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))})()');await wait(60)}
 await c('Page.enable');await c('Runtime.enable');await c('Network.enable');await c('Emulation.setDeviceMetricsOverride',{width:1440,height:1300,deviceScaleFactor:1,mobile:false});
 const expect=async(s,label=s)=>until('document.querySelector(".ph-page")?.innerText.includes('+JSON.stringify(s)+')',label);
 const field=async(label,value)=>{const expr='[...document.querySelectorAll(".ph-field")].find(x=>x.querySelector("span")?.textContent.trim()==='+JSON.stringify(label)+')?.querySelector("input,textarea,select")';await until('!!('+expr+')','field '+label);const marker='field-'+label.replace(/[^a-z]/gi,'');await ev('('+expr+').id='+JSON.stringify(marker));await fill('#'+marker,value)};
 const checkFirst=async()=>{await ev('document.querySelector(".ph-page .ph-check input:not(:checked)").click()');await wait(100)};
 const pickTab=async(s)=>{await ev('[...document.querySelectorAll(".ph-tabs button")].find(b=>b.textContent.trim()==='+JSON.stringify(s)+').click()');await wait(250)};


 const tab=async(s)=>{await ev('[...document.querySelectorAll(".ph-tabs button")].find(b=>b.textContent.trim()==='+JSON.stringify(s)+').click()');await wait(250)};
 const exact=async(t)=>{await until('[...document.querySelectorAll(".ph-page button")].some(b=>b.textContent.trim()==='+JSON.stringify(t)+'&&!b.disabled)',t);await ev('[...document.querySelectorAll(".ph-page button")].find(b=>b.textContent.trim()==='+JSON.stringify(t)+'&&!b.disabled).click()');await wait(200)};
 const check=async(t)=>{await ev('(()=>{const x=[...document.querySelectorAll(".ph-check")].find(b=>b.innerText.trim()==='+JSON.stringify(t)+').querySelector("input");x.click()})()');await wait(100)};


 await go('index.html#/');await setSession(signToken(student),'/platform');await expect('Your platform. Your control.');
 await check('identity');await check('I approve recording these requested connector permissions');await exact('Save connection plan');await expect('Permission plan saved');await exact('Run sandbox test');await expect('sandbox-tested');await shot('SkillProof_Phase3H_Integrations.png');
 await tab('Security');await field('Current password',password);await exact('Start authenticator setup');await expect('Manual setup key');const secret=await ev('document.querySelector(".ph-secret code").innerText');await field('Authenticator or recovery code',totp(secret));await exact('Enable 2FA');await expect('Recovery codes — save securely');const recovery=await ev('document.querySelector(".ph-codes code").innerText');await exact('Hide codes');await expect('Enabled');assert((await User.findById(student._id)).mfaEnabled);await shot('SkillProof_Phase3H_Security.png');
 await tab('Sandbox billing');await field('Sandbox price','student_pro-monthly');await exact('Calculate quote');await expect('proposed credits');await check('I understand this is a test order only and no payment will be taken');await exact('Create sandbox order');await expect('Confirm sandbox payment');await exact('Confirm sandbox payment');await expect('sandbox-paid');await exact('View receipt');await expect('SANDBOX RECEIPT');await shot('SkillProof_Phase3H_Billing.png');assert.equal((await Subscription.findOne({userId:student._id})).aiCreditsBalance,40);
 await tab('Data & recovery');await field('Draft title','Browser private draft');await field('Draft body','Synthetic private fixture note.');await exact('Save private draft');await expect('Browser private draft');await field('Backup label','Browser encrypted backup');await field('Backup passphrase (12+ characters)','synthetic-passphrase-only');await check('I approve creating this private encrypted backup');await exact('Create encrypted backup');await expect('Browser encrypted backup');await exact('Authenticate & preview backup');await expect('private-drafts-and-preferences');await exact('Delete draft');await expect('Saved.');await exact('Authenticate & preview backup');await expect('Browser private draft — new');await exact('Restore selected module');await expect('Browser private draft');await shot('SkillProof_Phase3H_Data.png');
 console.log('PASS browser: real connector sandbox, actual TOTP enrollment and rotated session, test checkout without live credits, encrypted backup and restored draft');
 // Actual sign-in after MFA using fixture recovery code.
 await go('index.html#/login');await fill('input[type=email]',student.email);await fill('input[type=password]',password);await fill('input[autocomplete="one-time-code"]',recovery);await ev('[...document.querySelectorAll("button")].find(b=>b.textContent.trim()==="Sign in").click()');await until('location.hash.includes("/dashboard")','authenticated recovery-code sign-in');
 await setSession(signToken(company),'/platform?tab=enterprise');await expect('Your organization workspaces');await field('Workspace name','Browser Organization');await field('Workspace slug','browser-organization');await exact('Create workspace');await expect('Organization settings');await field('Departments (comma separated)','Engineering, Design');await exact('Save organization settings');await expect('2 departments');await field('Resource title','Browser handbook');await field('Resource body','Synthetic private organizational handbook.');await field('Resource department','Engineering');await exact('Save resource draft');await expect('Browser handbook');await exact('Publish resource');await expect('Engineering · published');await field('Announcement title','Browser organization launch');await field('Announcement text','Synthetic internal announcement.');await exact('Publish announcement');await expect('Browser organization launch');await shot('SkillProof_Phase3H_Enterprise.png');
 await tab('Notifications');await field('Reminder title','Browser reminder');await field('Reminder text','Synthetic reminder.');await exact('Save reminder');await expect('Browser reminder');await exact('Mark read');await expect('Read · in-app');await shot('SkillProof_Phase3H_Notifications.png');
 await tab('Accessibility');await field('Language','ur');await exact('ترتیبات محفوظ کریں');await until('document.querySelector(".ph-page").dir==="rtl"','RTL hub');await shot('SkillProof_Phase3H_Localization.png');await field('Language','en');await exact('Save settings');await until('document.querySelector(".ph-page").dir==="ltr"','English restored');
 await tab('Mobile & offline');await field('Offline draft title','Browser offline fixture');await field('Offline draft text','Synthetic non-sensitive note.');await check('Save this non-sensitive draft locally on this device');await exact('Save offline draft');await exact('Sync draft now');await expect('Draft synchronized and local copy cleared.');
 await check('I approve local static app-shell caching on this device');await exact('Enable offline shell');await expect('Static offline shell registered');await until('!!navigator.serviceWorker.controller','service worker controls page');assert(await ev('caches.keys().then(async keys=>{const key=keys.find(x=>x.startsWith("skillproof-static-"));if(!key)return false;const entries=await (await caches.open(key)).keys();return entries.some(r=>r.url.endsWith("/offline.html"))&&entries.every(r=>!r.url.includes("/api/")&&!r.headers.has("authorization"))})'));await shot('SkillProof_Phase3H_MobileShell.png');await exact('Disable offline shell');await expect('Static offline shell disabled');
 await tab('System health');await expect('reachable');await field('Job name','Browser digest');await exact('Queue job');await expect('Browser digest');await exact('Run when due');await expect('completed');await shot('SkillProof_Phase3H_Health.png');
 await tab('Launch readiness');await check('persistent database');await field('Target environment','staging');await exact('Save launch checklist');await expect('Checklist saved');await exact('Validate environment');await expect('Configuration presence only');await shot('SkillProof_Phase3H_Launch.png');
 console.log('PASS browser: verified organization create and publish, notifications, RTL locale preference, offline draft sync and actual service-worker static-cache isolation, controlled jobs and readiness');
 await setSession(signToken(admin),'/platform?tab=performance');await expect('Actual API process measurements');await shot('SkillProof_Phase3H_AdminHealth.png');
 const prior=requests.filter(x=>x.includes('/api/')).length;await go('demo.html#/platform');await expect('Fictional local demo');await check('identity');await check('I approve recording these requested connector permissions');await exact('Save connection plan');await exact('Run sandbox test');await expect('sandbox-tested');await shot('SkillProof_Phase3H_Demo.png');
 await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await wait(350);await shot('SkillProof_Phase3H_Mobile.png');
 for(const t of ['Integrations','Security','Sandbox billing','Enterprise','Notifications','Accessibility','Mobile & offline','Data & recovery','System health','Launch readiness']){await tab(t);await wait(250);assert(await ev('document.documentElement.scrollWidth<=innerWidth+2'),'mobile overflow '+t)}assert.equal(requests.filter(x=>x.includes('/api/')).length,prior);assert.deepEqual(errors,[]);console.log('PASS browser: all ten mobile demo tabs, isolated fictional activity, zero demo API requests, no uncaught JS exceptions');
}finally{ws?.close();chrome?.kill();if(fake)await new Promise(r=>fake.close(r));if(api)await new Promise(r=>api.close(r));if(server.listening)await new Promise(r=>server.close(r));await mongoose.disconnect();if(mongo)await mongo.stop()}
