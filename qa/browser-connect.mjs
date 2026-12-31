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
 await Promise.all(Object.values(M).filter(x=>x?.modelName).map(x=>x.init()));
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
 async function clickText(t){await ev('[...document.querySelectorAll(".cx-page button")].find(b=>b.textContent.includes('+JSON.stringify(t)+')).click()');await wait(200)}
 async function fill(sel,val){await ev('(()=>{const el=document.querySelector('+JSON.stringify(sel)+');const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),"value").set;setter.call(el,'+JSON.stringify(val)+');el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))})()');await wait(60)}
 await c('Page.enable');await c('Runtime.enable');await c('Network.enable');await c('Emulation.setDeviceMetricsOverride',{width:1440,height:1300,deviceScaleFactor:1,mobile:false});
 const expect=async(s,label=s)=>until('document.querySelector(".cx-page")?.innerText.includes('+JSON.stringify(s)+')',label);
 const field=async(label,value)=>{await until('[...document.querySelectorAll(".cx-field")].some(x=>x.innerText.includes('+JSON.stringify(label)+')&&x.querySelector("input,textarea,select"))','field '+label);const marker='field-'+label.replace(/[^a-z]/gi,'');await ev('[...document.querySelectorAll(".cx-field")].find(x=>x.innerText.includes('+JSON.stringify(label)+')).querySelector("input,textarea,select").id='+JSON.stringify(marker));await fill('#'+marker,value)};
 const checkFirst=async()=>{await ev('document.querySelector(".cx-page .cx-consent input:not(:checked)").click()');await wait(100)};
 const pickTab=async(s)=>{await ev('[...document.querySelectorAll(".cx-tabs button")].find(b=>b.textContent.trim()==='+JSON.stringify(s)+').click()');await wait(250)};

 const consent=async(label)=>{await ev('(()=>{const x=[...document.querySelectorAll(".cx-consent")].find(b=>b.innerText.includes('+JSON.stringify(label)+')).querySelector("input");if(!x.checked)x.click()})()');await wait(100)};
 await go('index.html#/');await setSession(signToken(student),'/connect-network');await expect('Taylor QA');await shot('SkillProof_Phase3E_Network.png');
 await ev('[...document.querySelectorAll(".cx-person button")].find(b=>b.textContent.trim()==="Connect").click()');await consent('request a mutual connection');await clickText('Send connection request');await expect('Cancel request');
 await setSession(signToken(mentor),'/connect-network');await expect('Alex Morgan');await pickTab('Connections');await clickText('Review request');await consent('Accept a mutual connection');await clickText('Accept connection');await expect('Remove connection');
 await clickText('Message');await expect('Start the conversation');await field('Message','Browser QA: ready to collaborate on the Python project.');await clickText('Send');await expect('Browser QA: ready to collaborate');await shot('SkillProof_Phase3E_Messages.png');
 await setSession(signToken(student),'/connect-messages');await expect('Taylor QA');await ev('document.querySelector(".cx-thread").click()');await until('document.querySelector(".cx-messages")?.innerText.includes("Browser QA: ready to collaborate")','message delivered');await field('Message','Absolutely! I will create a project board.');await clickText('Send');await until('document.querySelector(".cx-messages")?.innerText.includes("Absolutely! I will create a project board.")','reply sent');await shot('SkillProof_Phase3E_Inbox.png');
 console.log('PASS actual browser: discovery, mutual consent, direct conversation, send and receipt');
 await setSession(signToken(student),'/connect-teams');await expect('Create a team');await field('Project title','Python automation project');await field('Description','Create a practical automation workflow and document our tests.');await clickText('Create project team');await expect('Kanban board');await field('Task title','Draft the project plan');await field('Assignee',String(student._id));await field('Description','Outline milestones and testing.');await clickText('Create task');await expect('Draft the project plan');await field('Move task','doing');await until('document.querySelector(".cx-column.doing").innerText.includes("Draft the project plan")','task transition');await shot('SkillProof_Phase3E_Project.png');
 await pickTab('Members');await field('Invite an accepted connection',String(mentor._id));await clickText('Invite member');await expect('Invited');
 await setSession(signToken(mentor),'/connect-teams');await expect('Python automation project');await clickText('Accept invitation');await expect('Open project board');
 console.log('PASS actual browser: team creation, task status, invitation and acceptance');
 await setSession(signToken(student),'/connect-events');await expect('Schedule an event');await field('Title','Python project kickoff');await field('Description','Discuss project scope and milestones.');const local=t=>{const d=new Date(Date.now()+t*3600000);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};await field('Start',local(3));await field('End',local(4));await field('External HTTPS meeting link','https://example.com/meeting');await field('Agenda','Planning, milestones and questions');await consent('Taylor QA');await consent('Share event details');await clickText('Schedule event');await expect('Python project kickoff');await shot('SkillProof_Phase3E_Events.png');
 await setSession(signToken(mentor),'/connect-events');await expect('Python project kickoff');assert(!(await ev('document.querySelector(".cx-page").innerText.includes("Open external meeting link")')));await clickText('Accept / register');await expect('Open external meeting link');
 await setSession(signToken(mentor),'/connect-calendar');await expect('Python project kickoff');await shot('SkillProof_Phase3E_Calendar.png');await setSession(signToken(mentor),'/notifications');await expect('Your updates');await shot('SkillProof_Phase3E_Notifications.png');
 console.log('PASS actual browser: event scheduling, invitation, link access, integrated calendar and notifications');
 await setSession(signToken(student),'/connect-support');await expect('Create a support request');await field('Ticket title','Browser QA support request');await field('Details','Synthetic request testing the support workflow.');await clickText('Submit ticket');await expect('Browser QA support request');
 await setSession(signToken(admin),'/connect-admin');await expect('Browser QA support request');await clickText('View ticket');await field('Reply','Thanks for the synthetic test report.');await clickText('Send reply');await expect('Thanks for the synthetic test report.');await field('Status','resolved');await clickText('Update ticket status');await expect('Resolved');await shot('SkillProof_Phase3E_Admin.png');
 await setSession(signToken(student),'/connect-support');await expect('Browser QA support request');await clickText('View ticket');await expect('Thanks for the synthetic test report.');await shot('SkillProof_Phase3E_Support.png');
 await setSession(signToken(student),'/connect-portfolio');await expect('Personal information');await field('Display name or alias','Alex Morgan');await field('Headline','Software engineering & automation');await field('Professional bio','A synthetic portfolio for browser testing.');await clickText('Save portfolio');await shot('SkillProof_Phase3E_Portfolio.png');
 console.log('PASS actual browser: support creation, staff reply, resolution and portfolio editing');
 const prior=requests.filter(x=>x.includes('/api/')).length;await go('demo.html#/connect-network');await expect('Fictional local sandbox');await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 for(const route of ['network','messages','teams','events','calendar','ai','portfolio','support','safety','admin']){await go('demo.html#/connect-'+route);await expect('SKILLPROOF CONNECT');assert(await ev('document.documentElement.scrollWidth<=innerWidth+2'),'mobile overflow '+route);if(route==='network')await shot('SkillProof_Phase3E_Mobile.png')}
 await go('demo.html#/notifications');await expect('Your updates');assert.equal(requests.filter(x=>x.includes('/api/')).length,prior);assert.deepEqual(errors,[]);console.log('PASS mobile demo on all 11 Connect routes, zero API traffic, no uncaught JS exceptions');
}finally{ws?.close();chrome?.kill();if(api)await new Promise(r=>api.close(r));if(server.listening)await new Promise(r=>server.close(r));await mongoose.disconnect();if(mongo)await mongo.stop()}
