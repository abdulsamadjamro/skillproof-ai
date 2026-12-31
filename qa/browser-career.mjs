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
 await Promise.all([User.init(),SkillEvidence.init(),PassportShare.init(),AssessmentAttempt.init(),AssessmentQuestion.init(),...([CareerProfile,CareerOrganization,CareerReport,CareerCohort,CareerMembership,CareerAssignment,Application,Opportunity,UniversityInstitution].map(x=>x.init()))]);
 const student=await User.create({name:'Alex Morgan',email:'browser-student@example.test',passwordHash:'synthetic-test',role:'student',isEmailVerified:true,profile:{title:'Software Engineering Student',targetRole:'Full-Stack Developer'}});
 const admin=await User.create({name:'Demo Test Reviewer',email:'browser-reviewer@example.test',passwordHash:'synthetic-test',role:'admin',isEmailVerified:true});
 const company=await User.create({name:'QA Employer',email:'browser-employer@example.test',passwordHash:'synthetic-test',role:'company',isEmailVerified:true});
 const uni=await User.create({name:'QA Campus Admin',email:'browser-campus@example.test',passwordHash:'synthetic-test',role:'university',isEmailVerified:true});
 const inst=await UniversityInstitution.create({name:'QA University',domain:'browser-campus.example.test',adminUserId:uni._id});uni.universityId=inst._id;await uni.save();
 await CareerOrganization.create({owner:uni._id,role:'university',institution:inst._id,name:'QA University',website:'https://example.com',description:'Fictional test campus.',status:'approved',history:[]});
 await SkillEvidence.create({owner:student._id,skill:'Python',skillKey:'python',type:'project',title:'Synthetic project evidence',description:'Synthetic local browser test only.',url:'https://example.com',status:'approved',history:[]});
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
 await c('Page.enable');await c('Runtime.enable');await c('Network.enable');await c('Emulation.setDeviceMetricsOverride',{width:1440,height:1300,deviceScaleFactor:1,mobile:false});
 await go('index.html#/');await setSession(signToken(company),'/recruitment');await until('document.body.innerText.includes("Organization verification")','company verification form');
 await fill('.cr-form input[required]:not([type=url])','Northstar QA Studio');await fill('.cr-form input[type=url]','https://example.com');await fill('.cr-form textarea','Synthetic browser test organization information.');
 await clickText('Submit for review');await until('document.body.innerText.includes("Waiting for an authorized admin")','org pending');
 await setSession(signToken(admin),'/trust-center');await until('document.body.innerText.includes("Northstar QA Studio")','admin org review');
 await ev('[...document.querySelectorAll(".cr-job-grid article")].find(x=>x.innerText.includes("Northstar QA Studio")).querySelector("textarea").setAttribute("id","org-note")');
 await fill('#org-note','Synthetic browser reviewer approved the test organization.');await clickText('Approve organization');await until('document.body.innerText.includes("Organization moderation saved")','org approved');await shot('SkillProof_Phase3C_Trust.png');
 await setSession(signToken(company),'/recruitment');await until('document.body.innerText.includes("Open opportunities")','approved recruitment');
 await clickText('Listings');await until('document.body.innerText.includes("Publish an opportunity")','listing form');
 await fill('.cr-form input[required]','Data analyst QA internship');await fill('.cr-form textarea','A synthetic opportunity to practice data analysis and explain results.');await ev('[...document.querySelectorAll(".cr-form label")].find(x=>x.innerText.includes("Required skills")).querySelector("input").id="job-skills"');await fill('#job-skills','Python, Excel, SQL');
 await clickText('Publish listing');await until('document.body.innerText.includes("Opportunity created successfully")','listing created');
 const job=await Opportunity.findOne({companyId:company._id});assert(job);
 await setSession(signToken(student),'/career');await until('document.body.innerText.includes("Data analyst QA internship")','student discovery');
 await clickText('Preferences & privacy');await until('document.body.innerText.includes("Career preferences")','preferences');
 await ev('[...document.querySelectorAll(".cr-field")].find(x=>x.innerText.includes("Self-reported skills")).querySelector("input").id="skills"');await fill('#skills','Excel, SQL');
 await ev('document.querySelectorAll(".cr-consent input")[0].click()');await clickText('Save preferences');await until('document.body.innerText.includes("Career preferences saved")','preferences saved');
 await clickText('Discover');await until('document.body.innerText.includes("73%")','exact match score');
 await shot('SkillProof_Phase3C_Career.png');await ev(`document.querySelector('[aria-label="Save opportunity"]')?.click()`);await until(`document.querySelector('[aria-label="Remove bookmark"]')!==null`,'bookmark');
 await clickText('Apply now');await until('document.body.innerText.includes("Submit application")','consent form');await ev('document.querySelector(".cr-job .cr-consent input").click()');await clickText('Submit application');await until('document.body.innerText.includes("Already applied")','application submitted');
 await clickText('Career roadmap');await until('document.body.innerText.includes("Your milestones")','roadmap');await shot('SkillProof_Phase3C_Roadmap.png');
 await ev('[...document.querySelectorAll(".cr-field")].find(x=>x.innerText.includes("New personal milestone")).querySelector("input").id="goal-input"');await fill('#goal-input','Complete QA portfolio');await clickText('Add milestone');await until('document.body.innerText.includes("Complete QA portfolio")','goal saved');
 await setSession(signToken(company),'/recruitment');await until('document.body.innerText.includes("Data analyst QA internship")','employer application');await shot('SkillProof_Phase3C_Recruitment.png');
 await ev('[...document.querySelectorAll(".cr-field")].find(x=>x.innerText.includes("Human-controlled next stage")).querySelector("select").id="stage-select"');await fill('#stage-select','Shortlisted');await clickText('Update stage');await until('document.body.innerText.includes("Application status updated")','shortlisted');
 await clickText('Talent discovery');await clickText('Search consenting talent');await until('document.body.innerText.includes("Opted into discovery")','consenting candidate visible');
 await shot('SkillProof_Phase3C_Talent.png');
 await clickText('Pipeline');await until('document.body.innerText.includes("Schedule an interview")','interview form');await ev('[...document.querySelectorAll("summary")].find(x=>x.textContent.includes("Schedule an interview")).click()');
 const local=new Date(Date.now()+86400000),dt=new Date(local.getTime()-local.getTimezoneOffset()*60000).toISOString().slice(0,16);
 await fill('input[type=datetime-local]',dt);await fill('.cr-subform details textarea','Synthetic browser QA video meeting instructions.');await clickText('Send interview invitation');await until('document.body.innerText.includes("Interview invitation sent")','interview invited');
 await setSession(signToken(student),'/career');await until('document.body.innerText.includes("Career intelligence")','student workspace');await clickText('My applications');await clickText('View timeline & interviews');await clickText('Accept');await until('document.body.innerText.includes("Interview response saved")','interview accepted');
 assert.equal((await Application.findOne({studentId:student._id})).interviews[0].status,'accepted');
 console.log('PASS actual browser: organization request and admin approval, employer listing, student match preferences, bookmarking, consent application, goals, applicant stage and interview invitation/acceptance');
 await setSession(signToken(uni),'/campus');await until('document.body.innerText.includes("Create a cohort")','campus cohort form');
 const fld=async(label,value)=>{const selector='qa-'+label.replace(/[^a-z]/gi,'');await ev('[...document.querySelectorAll(".cr-field")].find(x=>x.innerText.includes('+JSON.stringify(label)+')).querySelector("input").id='+JSON.stringify(selector));await fill('#'+selector,value)};
 await fld('Cohort name','Computing cohort QA');await fld('Department','Computing');await fld('Batch / semester','2026');await clickText('Create cohort');await until('document.body.innerText.includes("Cohort created")','cohort created');
 const cohort=await CareerCohort.findOne({owner:uni._id});assert(cohort);
 await setSession(signToken(student),'/career');await until('document.body.innerText.includes("Career intelligence")','student role');await clickText('Campus & assignments');await fld('Cohort invitation code',cohort.joinCode);await ev('document.querySelector(".cr-consent input").click()');await clickText('Join cohort');await until('document.body.innerText.includes("Computing cohort QA")','joined');
 await setSession(signToken(uni),'/campus');await until('document.body.innerText.includes("Computing cohort QA")','campus visible');await shot('SkillProof_Phase3C_Campus.png');
 await clickText('Student progress');await until('document.body.innerText.includes("Alex Morgan")','student membership');await shot('SkillProof_Phase3C_Campus_Students.png');
 await clickText('Assignments');await until('document.body.innerText.includes("Assign skill assessment")','university assignment');await fill('.cr-form select[required]',String(cohort._id));await fld('Assignment title','QA Python practice');await clickText('Create assignment');await until('document.body.innerText.includes("Assessment assignment created")','assignment made');
 // Actual completed assessment fixture with a summary only. Assessment completion itself covered by Phase 3B.
 const attempt=await AssessmentAttempt.create({owner:student._id,category:'programming',difficulty:'beginner',currentDifficulty:'beginner',mode:'practice',source:'bank',status:'completed',startedAt:new Date(),deadlineAt:new Date(),finishedAt:new Date(),targetCount:1,currentIndex:0,questions:[{prompt:'Synthetic question',correctIndex:0}],answers:[{response:'0',method:'objective',score:100}]});
 await setSession(signToken(student),'/career');await until('document.body.innerText.includes("Career intelligence")','student career');await clickText('Campus & assignments');await until('document.body.innerText.includes("QA Python practice")','assignment on student');
 await ev('[...document.querySelectorAll(".cr-field")].find(x=>x.innerText.includes("Completed matching assessment")).querySelector("select").id="qa-attempt"');await fill('#qa-attempt',String(attempt._id));
 await ev('[...document.querySelectorAll(".cr-consent")].find(x=>x.innerText.includes("Share only")).querySelector("input").click()');await clickText('Share assessment result');await until('document.body.innerText.includes("Assessment summary shared")','assignment submitted');
 await setSession(signToken(uni),'/campus');await until('document.body.innerText.includes("Campus intelligence")','campus role');await clickText('Assignments');await until('document.body.innerText.includes("Student shared objective score: 100%")','summary scoped');await shot('SkillProof_Phase3C_Assignments.png');
 await fill('.cr-stack article textarea','Reviewed synthetic objective result.');await clickText('Save feedback');await until('document.body.innerText.includes("Assignment updated")','review feedback saved');
 console.log('PASS actual browser: university cohort creation, explicit invitation join, scoped student analytics, assignment creation, completed assessment summary and feedback');
 const prior=requests.filter(s=>s.includes('/api/')).length;
 await go('demo.html#/career');await until('document.body.innerText.includes("Junior Data Analyst Internship")','demo career');await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await wait(400);assert(await ev('document.documentElement.scrollWidth<=innerWidth+2'));await shot('SkillProof_Phase3C_Mobile.png');
 await clickText('Career roadmap');await until('document.body.innerText.includes("Your milestones")','demo roadmap');
 await go('demo.html#/recruitment');await until('document.body.innerText.includes("Recruitment workspace")','demo recruitment');assert(await ev('document.documentElement.scrollWidth<=innerWidth+2'));
 await go('demo.html#/campus');await until('document.body.innerText.includes("Campus intelligence")','demo campus');assert(await ev('document.documentElement.scrollWidth<=innerWidth+2'));
 await go('demo.html#/trust-center');await until('document.body.innerText.includes("Trust & moderation")','demo admin');assert.equal(requests.filter(s=>s.includes('/api/')).length,prior);
 console.log('PASS mobile demo role routes, independent local data and no real API traffic');
 assert.deepEqual(errors,[]);console.log('PASS no uncaught browser JavaScript exceptions');
}finally{ws?.close();chrome?.kill();if(api)await new Promise(r=>api.close(r));if(server.listening)await new Promise(r=>server.close(r));await mongoose.disconnect();if(mongo)await mongo.stop()}
