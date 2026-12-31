const {JSDOM,VirtualConsole}=require('jsdom');
const fs=require('node:fs'),assert=require('node:assert/strict');
const fixture={_id:'654321000000000000000001',name:'Test User',email:'qa@example.test',role:'student',isEmailVerified:true,profile:{verifiedSkills:[]},preferences:{}};
function wait(ms){return new Promise(r=>setTimeout(r,ms))}
async function open(hash,{demo=false,role=null,offline=false,loginRole=null}={}){
 const errors=[],requests=[];
 const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));vc.on('error',(...x)=>errors.push(x.join(' ')));
 const dom=new JSDOM('<!doctype html><html '+(demo?'data-sandbox="true"':'')+'><body><div id="root"></div></body></html>',{url:'http://localhost:5173/'+(demo?'demo.html':'index.html')+'#'+hash,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window;
 w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.scrollTo=()=>{};w.HTMLElement.prototype.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
 w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
 w.ResizeObserver=class {observe(){} unobserve(){} disconnect(){}};w.IntersectionObserver=class {observe(){} unobserve(){} disconnect(){}};
 w.fetch=async (url,opts={})=>{requests.push({url:String(url),method:opts.method,headers:opts.headers});if(offline)throw new Error('offline');const path=String(url).split('/api')[1];let data={};let status=200;
  if(path==='/auth/me'){if(!role){status=401;data={error:'Authentication required'};}else data={user:{...fixture,role}};}
  else if(path.startsWith('/opportunities')||path.startsWith('/applications')||path.includes('/history')||path.includes('/conversations'))data=[];
  else if(path==='/subscriptions/me')data={subscription:{aiCreditsBalance:15,status:'active',planId:'student_free'}};
  else if(path==='/university/dashboard')data={institution:{name:'Test University'},metrics:{enrolledStudentsCount:0},students:[]};
  else if(path==='/admin/overview')data={counts:{users:1}};
  else if(path==='/admin/users')data=[];
  else if(path==='/profiles/me'&&opts.method==='PATCH')data={user:{...fixture,profile:{...fixture.profile,...JSON.parse(opts.body).profile}}};
  else if(path==='/passport/me')data={name:fixture.name,title:'Student',targetRole:'Developer',verifiedSkills:[{name:'Python',evidenceCount:1,reviewedAt:'2026-12-25T00:00:00Z'}],counts:{total:1,pending:0},share:{enabled:false,allowed:true}};
  else if(path==='/passport/evidence')data=[];
  else if(path.startsWith('/passport/review'))data={records:[],page:1,total:0,pageSize:25};
  else if(path.startsWith('/passport/public/'))data={name:'Public Test User',title:'Student',targetRole:'Developer',verifiedSkills:[]};
  else if(path==='/auth/logout')data={loggedOut:true};
  else if(path==='/subscriptions/plans')data={plans:[]};
  else if(path.includes('/analytics/demand'))data={records:[]};
  else if(path==='/auth/login'){if(loginRole)data={token:'new-test-token',user:{...fixture,role:loginRole}};else{status=401;data={error:'Invalid email or password'};}}
  return {ok:status===200,status,json:async()=>status===200?{success:true,data}:{success:false,...data}};
 };
 if(role)w.sessionStorage.setItem('skillproof_workspace_session_v2','fixture-token');
 if(demo)w.localStorage.setItem('skillproof_jwt_token','old-token');
 w.eval(fs.readFileSync('bundles/'+(demo?'demo':'real')+'.js','utf8'));
 await wait(600);return {dom,w,errors,requests};
}
function assertText(w,pattern){assert.match(w.document.body.textContent,pattern)}
(async()=>{
 let p=await open('/admin');assertText(p.w,/Welcome back/);assert.equal(p.w.location.hash,'#/login');assert.equal(p.requests.length,0);p.dom.window.close();console.log('PASS: anonymous admin URL redirects to sign in without issuing privileged requests');
 p=await open('/login');p.w.document.querySelector('form').dispatchEvent(new p.w.Event('submit',{bubbles:true,cancelable:true}));await wait(250);assertText(p.w,/Invalid email or password/);assert.equal(p.w.sessionStorage.getItem('skillproof_workspace_session_v2'),null);assert.equal(p.w.location.hash,'#/login');p.dom.window.close();console.log('PASS: invalid login remains at real sign-in, without demo fallback');
 p=await open('/login',{loginRole:'student'});p.w.document.querySelector('form').dispatchEvent(new p.w.Event('submit',{bubbles:true,cancelable:true}));await wait(250);assertText(p.w,/Welcome, Test/);assert.equal(p.w.sessionStorage.getItem('skillproof_workspace_session_v2'),'new-test-token');p.dom.window.close();console.log('PASS: successful API sign-in stores session and opens role workspace');
 p=await open('/admin',{role:'student'});assertText(p.w,/Welcome, Test/);assert.equal(p.w.location.hash,'#/dashboard');assert.equal(p.requests.some(r=>r.url.includes('/admin/')),false);assert.equal(p.w.document.querySelectorAll('a[href="#/admin"]').length,0);assert.equal(p.errors.length,0,JSON.stringify(p.errors));p.dom.window.close();console.log('PASS: student identity restored; admin UI and API not entered');
 p=await open('/admin',{role:'admin'});assertText(p.w,/Administration/);assert.equal(p.requests.some(r=>r.url.includes('/admin/overview')),true);assert.equal(p.errors.length,0,JSON.stringify(p.errors));p.dom.window.close();console.log('PASS: authenticated admin sees account-specific administration');
 p=await open('/company',{role:'company'});assertText(p.w,/Connect with emerging talent/);const btn=[...p.w.document.querySelectorAll('button')].find(b=>b.textContent.includes('Sign out'));btn.click();await wait(250);assertText(p.w,/Welcome back/);assert.equal(p.w.sessionStorage.getItem('skillproof_workspace_session_v2'),null);p.dom.window.close();console.log('PASS: company view and sign-out clear the real session');
 p=await open('/dashboard',{role:'student',offline:true});assertText(p.w,/Connection unavailable/);assert.doesNotMatch(p.w.document.body.textContent,/Welcome, Test/);p.dom.window.close();console.log('PASS: unavailable backend does not silently authenticate or enter demo');
 p=await open('/dashboard',{demo:true,role:'admin'});assertText(p.w,/DEMO SANDBOX/);assert.equal(p.requests.length,0);assert.equal(p.w.sessionStorage.getItem('skillproof_workspace_session_v2'),'fixture-token');assert.equal(p.w.localStorage.getItem('skillproof_jwt_token'),'old-token');p.dom.window.close();console.log('PASS: independent demo state, existing real token untouched, zero backend requests');
 p=await open('/ai-mentor',{demo:true,role:'admin'});if(p.errors.length)console.log('Mentor DOM errors',p.errors);assertText(p.w,/DEMO SANDBOX/);assert.equal(p.requests.length,0);p.dom.window.close();console.log('PASS: demo mentor renders without backend requests');
 p=await open('/dashboard',{role:'student'});assert.equal(p.w.document.documentElement.dataset.spTheme,'light');p.w.document.querySelector('[aria-label="Pin AI mentor"]').click();await wait(50);assertText(p.w,/Favorites/);p.w.document.querySelector('[aria-label="Search workspace"]').click();await wait(50);assert.equal(p.w.document.querySelectorAll('[role="dialog"] a[href="#/admin"]').length,0);p.w.document.querySelector('[aria-label="Close search"]').click();await wait(50);p.w.document.querySelector('[aria-label="Switch to dark mode"]').click();await wait(50);assert.equal(p.w.document.documentElement.dataset.spTheme,'dark');p.dom.window.close();console.log('PASS: light default, favorites, role-safe search and dark toggle');
 p=await open('/onboarding',{role:'student'});assertText(p.w,/Make SkillProof yours/);const clickButton=async(t)=>{[...p.w.document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(t)).click();await wait(80)};await clickButton('Continue');assertText(p.w,/Target career role/);await clickButton('Continue');await clickButton('Save and continue');await wait(200);assert.equal(p.w.location.hash,'#/dashboard');assert(p.requests.some(r=>r.url.endsWith('/profiles/me')&&r.method==='PATCH'));p.dom.window.close();console.log('PASS: optional real onboarding saves through the existing profile endpoint');
 p=await open('/onboarding',{demo:true});await clickButton('Continue');await clickButton('Continue');await clickButton('Save and continue');await wait(200);assert.equal(p.w.location.hash,'#/dashboard');assert.equal(p.requests.length,0);assert(p.w.localStorage.getItem('px:demo-onboarding:student'));p.dom.window.close();console.log('PASS: demo onboarding stays browser-local without API requests');
 p=await open('/passport',{role:'student'});assertText(p.w,/SkillProof Passport/);assertText(p.w,/Python/);assertText(p.w,/Your Passport is private/);assert(p.requests.some(r=>r.url.endsWith('/passport/me')));assert.equal(p.w.document.querySelectorAll('a[href="#/verification-review"]').length,0);p.dom.window.close();console.log('PASS: student Passport reads verified records from real API and only shows allowed navigation');
 p=await open('/verification-review',{role:'student'});assert.equal(p.w.location.hash,'#/dashboard');assert(!p.requests.some(r=>r.url.includes('/passport/review')));p.dom.window.close();console.log('PASS: student cannot enter reviewer UI or request the review queue');
 p=await open('/verification-review',{role:'admin'});assertText(p.w,/Evidence verification/);assert(p.requests.some(r=>r.url.includes('/passport/review?')));p.dom.window.close();console.log('PASS: authorized admin sees review queue');
 p=await open('/passport/share/'+'a'.repeat(48));assertText(p.w,/Public Test User/);assert(p.requests.some(r=>r.url.includes('/passport/public/')&&!r.headers.Authorization));assert.equal(p.requests.some(r=>r.url.endsWith('/auth/me')),false);p.dom.window.close();console.log('PASS: public share route works without an account or authorization header');
 p=await open('/passport',{demo:true});assertText(p.w,/Fictional sandbox/);assertText(p.w,/Python programming/);assert.equal(p.requests.length,0);p.w.location.hash='#/verification-review';await wait(220);assertText(p.w,/Demo reviewer/);assert.equal(p.requests.length,0);p.dom.window.close();console.log('PASS: demo Passport and verification queue remain isolated from real API');
})().catch(e=>{console.error(e);process.exit(1)});
