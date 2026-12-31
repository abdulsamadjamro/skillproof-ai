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
 async function clickText(t){await ev('[...document.querySelectorAll(".lr-page button")].find(b=>b.textContent.includes('+JSON.stringify(t)+')).click()');await wait(200)}
 async function fill(sel,val){await ev('(()=>{const el=document.querySelector('+JSON.stringify(sel)+');const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),"value").set;setter.call(el,'+JSON.stringify(val)+');el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))})()');await wait(60)}
 await c('Page.enable');await c('Runtime.enable');await c('Network.enable');await c('Emulation.setDeviceMetricsOverride',{width:1440,height:1300,deviceScaleFactor:1,mobile:false});
 const expect=async(s,label=s)=>until('document.querySelector(".lr-page")?.innerText.includes('+JSON.stringify(s)+')',label);
 const field=async(label,value)=>{const marker='field-'+label.replace(/[^a-z]/gi,'');await ev('[...document.querySelectorAll(".lr-field")].find(x=>x.innerText.includes('+JSON.stringify(label)+')).querySelector("input,textarea,select").id='+JSON.stringify(marker));await fill('#'+marker,value)};
 const checkFirst=async()=>{await ev('document.querySelector(".lr-page .lr-consent input:not(:checked)").click()');await wait(100)};
 const pickTab=async(s)=>{await ev('[...document.querySelectorAll(".lr-tabs button")].find(b=>b.textContent.trim()==='+JSON.stringify(s)+').click()');await wait(250)};
 await go('index.html#/');await setSession(signToken(student),'/learning');await expect('Build skills that move');await shot('SkillProof_Phase3D_Learning.png');
 await field('Career or learning goal','Build Python skills');await clickText('Update learning plan');await expect('Learning workspace updated');
 await pickTab('Academy');await expect('Python for practical problems');await shot('SkillProof_Phase3D_Academy.png');
 await ev('[...document.querySelectorAll(".lr-course")].find(x=>x.innerText.includes("Python for practical problems")).querySelector(".sp-btn").click()');await expect('Enroll in course');await clickText('Enroll in course');await expect('Check answer');
 await ev('document.querySelectorAll(".lr-answer")[0].click()');await clickText('Check answer');await expect('Review the lesson, then try another answer.');
 await ev('document.querySelectorAll(".lr-answer")[1].click()');await clickText('Check answer');await expect('Correct!');await shot('SkillProof_Phase3D_Lesson.png');await clickText('Next lesson');await expect('Collections and automation');
 await ev('document.querySelectorAll(".lr-answer")[1].click()');await clickText('Check answer');await expect('Course completed');
 assert((await LearningProgress.findOne({owner:student._id})).data.enrollments[0].completedAt);
 await clickText('Add study plan');await expect('Learning workspace updated');await pickTab('Study planner');await expect('Study: Variables and decisions');await field('New task','QA revision task');await clickText('Add task');await expect('QA revision task');await field('Log completed study minutes', '25');await clickText('Log study session');await expect('Learning workspace updated');await shot('SkillProof_Phase3D_Planner.png');
 await pickTab('Skill labs');await expect('Expense summary utility');await field('Project work and test notes','Synthetic code review with valid inputs and test cases.');await field('HTTPS project link','https://example.com/project');await checkFirst();await clickText('Submit project for review');await expect('Pending');await shot('SkillProof_Phase3D_Labs.png');
 await setSession(signToken(admin),'/learning-admin');await expect('Academy management');await clickText('Project review');await expect('Synthetic code review');await field('Review reason / feedback','Synthetic admin reviewed the practical work.');await clickText('Reviewed');await expect('Review saved');await shot('SkillProof_Phase3D_Admin.png');
 await setSession(signToken(student),'/learning');await expect('Build skills');await pickTab('Skill labs');await expect('Submit Passport evidence');await ev('[...document.querySelectorAll(".lr-record .lr-consent input")][0].click()');await clickText('Submit Passport evidence');await expect('View submitted evidence');assert.equal(await SkillEvidence.countDocuments({owner:student._id,learningLabId:{$exists:true},status:'pending'}),1);
 console.log('PASS actual browser: learning path settings, academy enrollment, incorrect and correct answers, course completion, study schedule/task/session, project submission, admin review and pending Passport evidence');
 await pickTab('Library');await expect('My private collection');await field('Resource title','Browser QA private notes');await field('Text or document notes','Synthetic document notes for local testing.');await clickText('Save resource');await expect('Browser QA private notes');await shot('SkillProof_Phase3D_Library.png');
 await pickTab('AI tutor');await expect('Your AI learning companion');await expect('AI provider unavailable');await shot('SkillProof_Phase3D_Tutor.png');
 await pickTab('Community');await field('Public alias (not your account name)','Browser Learner');await checkFirst(); // first unchecked may be join consent, so set leaderboard explicitly instead
 await ev('[...document.querySelectorAll(".lr-consent")].find(x=>x.innerText.includes("Opt in to display")).querySelector("input").checked||[...document.querySelectorAll(".lr-consent")].find(x=>x.innerText.includes("Opt in to display")).querySelector("input").click()');await clickText('Save community preferences');await expect('Learning workspace updated');
 await ev('[...document.querySelectorAll(".lr-consent")].find(x=>x.innerText.includes("Share my chosen")).querySelector("input").checked||[...document.querySelectorAll(".lr-consent")].find(x=>x.innerText.includes("Share my chosen")).querySelector("input").click()');await clickText('Join circle');await expect('Leave circle');await field('Post topic','Synthetic collaboration');await field('Message','A local browser QA project discussion.');await ev('[...document.querySelectorAll(".lr-consent")].find(x=>x.innerText.includes("Share this message")).querySelector("input").checked||[...document.querySelectorAll(".lr-consent")].find(x=>x.innerText.includes("Share this message")).querySelector("input").click()');await clickText('Publish post');await expect('Synthetic collaboration');await shot('SkillProof_Phase3D_Community.png');
 await pickTab('Mentorship');await expect('Taylor QA');await clickText('Request session');await field('Topic','Practice Python');const local=new Date(Date.now()+86400000),when=new Date(local.getTime()-local.getTimezoneOffset()*60000).toISOString().slice(0,16);await field('Proposed time',when);await field('Message','Synthetic session request');await ev('[...document.querySelectorAll(".lr-consent")].find(x=>x.innerText.includes("Share topic")).querySelector("input").click()');await clickText('Send request');await expect('Practice Python');
 await setSession(signToken(mentor),'/learning');await expect('Build skills');await pickTab('Mentorship');await expect('Incoming request');await clickText('Accept');await expect('Accepted');assert.equal((await LearningSession.findOne({student:student._id})).status,'accepted');
 console.log('PASS actual browser: private resource save, tutor unavailable state, explicit community alias and opt-in, group posting, mentoring request and participant acceptance');
 const prior=requests.filter(x=>x.includes('/api/')).length;
 await go('demo.html#/learning');await expect('Build skills');await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await wait(400);assert(await ev('document.documentElement.scrollWidth<=innerWidth+2'),'mobile overview overflow');await shot('SkillProof_Phase3D_Mobile.png');
 await pickTab('Academy');await expect('Python for practical problems');assert(await ev('document.documentElement.scrollWidth<=innerWidth+2'),'mobile academy overflow');await ev('document.querySelector(".lr-course .sp-btn").click()');await expect('Enroll in course');await clickText('Enroll in course');await expect('Check answer');await ev('document.querySelectorAll(".lr-answer")[1].click()');await clickText('Check answer');await expect('Correct!');
 await go('demo.html#/learning-admin');await expect('Academy management');await go('demo.html#/learning-campus');await expect('Training recommendations');await go('demo.html#/learning-employer');await expect('Training recommendations');assert.equal(requests.filter(x=>x.includes('/api/')).length,prior);assert.deepEqual(errors,[]);
 console.log('PASS mobile demo layout, course practice, all four learning role routes, zero API traffic and no uncaught JS exceptions');
}finally{ws?.close();chrome?.kill();if(api)await new Promise(r=>api.close(r));if(server.listening)await new Promise(r=>server.close(r));await mongoose.disconnect();if(mongo)await mongo.stop()}
