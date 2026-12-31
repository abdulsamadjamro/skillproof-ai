import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import {MongoMemoryServer} from 'mongodb-memory-server';
import {createApp} from '../server.js';
import {User} from '../models/User.js';
import {Subscription} from '../models/Subscription.js';
import {AssessmentAttempt} from '../models/AssessmentAttempt.js';
import {AssessmentQuestion} from '../models/AssessmentQuestion.js';
import {SkillEvidence} from '../models/SkillEvidence.js';
import {PassportShare} from '../models/PassportShare.js';
import {signToken} from '../utils/jwt.js';
import {ENV} from '../config/env.js';
let mongo,server,fake,student,admin,other,pending,requests=0,providerReply={};
const say=s=>console.log('PASS: '+s);
const listen=server=>new Promise(r=>server.listen(0,'127.0.0.1',r));
async function api(path,user=student,method='GET',body){const r=await fetch('http://127.0.0.1:'+server.address().port+'/api'+path,{method,headers:{...(user?{Authorization:'Bearer '+signToken(user)}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});const j=await r.json();requests++;return{status:r.status,...j}}
const verify=(r,status)=>{assert.equal(r.status,status,JSON.stringify(r));return r.data};
const assessment=(path,user=student,method='GET',body)=>api('/assessment'+path,user,method,body);
const start=(settings,user=student)=>assessment('/attempts',user,'POST',{category:'programming',mode:'practice',difficulty:'beginner',source:'bank',...settings});
const url=id=>'/attempts/'+id;
const credits=async()=> (await Subscription.findOne({userId:student._id})).aiCreditsBalance;
const hidden=a=>{assert(!('pool'in a));assert(!('questions'in a));assert(!('correctIndex'in (a.currentQuestion||{})));assert(!('explanation'in(a.currentQuestion||{})));assert(!('answers'in a))};
const settings={mode:'formal',difficulty:'intermediate'};
const answer=async(a)=>{const db=await AssessmentAttempt.findById(a.id),q=db.questions[a.currentIndex],response=q.format==='mcq'?String(q.correctIndex):'A clear written answer with examples, reasoning and a practical test.';return {index:a.currentIndex,response}};
async function finish(a){while(a.status==='in_progress'){hidden(a);const body=await answer(a);a=verify(await assessment(url(a.id)+'/answer',student,'POST',body),200)}return a}
try{
 ENV.aiApiKey='';mongo=await MongoMemoryServer.create({instance:{args:['--nounixsocket']}});await mongoose.connect(mongo.getUri());
 await Promise.all([User,Subscription,AssessmentAttempt,AssessmentQuestion,SkillEvidence,PassportShare].map(m=>m.init()));
 async function user(name,role,ver=true){return User.create({name,email:name.toLowerCase().replaceAll(' ','-')+'@example.test',passwordHash:'test-only',role,isEmailVerified:ver})}
 [student,admin,other,pending]=await Promise.all([user('Test Student','student'),user('Test Admin','admin'),user('Other Student','student'),user('Pending Student','student',false)]);
 await Subscription.create({userId:student._id,aiCreditsBalance:5});
 server=http.createServer(createApp());await listen(server);
 verify(await assessment('/catalog',null),401);verify(await assessment('/catalog',admin),403);verify(await assessment('/admin/bank',student),403);
 const c=verify(await assessment('/catalog'),200);assert.equal(c.categories.length,6);assert(c.categories.every(x=>x.practiceCount===9&&x.formalLevels.length===0));
 verify(await start(settings),409);verify(await start(settings,pending),403);verify(await start({source:'ai',aiConsent:true}),503);assert.equal(await credits(),5);
 say('Access control, all six disciplines, formal bank gate, verified-email gate, unavailable AI does not charge');
 let a=verify(await start({}),201);hidden(a);assert.equal(a.targetCount,6);verify(await start({}),409);verify(await assessment(url(a.id),other),404);verify(await assessment(url(a.id)+'/answer',student,'POST',{index:1,response:'0'}),409);
 const first=await answer(a);verify(await assessment(url(a.id)+'/draft',student,'PATCH',first),200);assert.equal(verify(await assessment(url(a.id)),200).draft,first.response);
 verify(await assessment(url(a.id)+'/answer',student,'POST',{index:0,response:'999'}),400);
 const concurrent=await Promise.all([assessment(url(a.id)+'/answer',student,'POST',first),assessment(url(a.id)+'/answer',student,'POST',first)]);assert.deepEqual(concurrent.map(r=>r.status).sort(),[200,409]);
 a=concurrent.find(r=>r.status===200).data;assert.equal(a.currentIndex,1);assert.equal(a.currentQuestion.difficulty,'intermediate');hidden(a);
 a=await finish(a);assert.equal(a.status,'completed');assert.equal(a.report.objectiveScore,100);assert(a.report.pendingSubjective>=1);assert.equal(a.report.score,null);assert.equal(new Set(a.results.map(x=>x.question.id)).size,6);assert(a.results.some(x=>x.correctIndex!==null));verify(await assessment(url(a.id)+'/credential',student,'POST',{}),409);
 verify(await assessment(url(a.id)+'/ai-feedback',student,'POST',{consent:true}),503);assert.equal(await credits(),5);
 const practice=a;
 say('Server snapshots, draft persistence, answer-key privacy, owner isolation, adaptive progression, concurrency lock, practice-only result');
 let exp=verify(await start({mode:'diagnostic',difficulty:'intermediate'}),201);await AssessmentAttempt.updateOne({_id:exp.id},{$set:{deadlineAt:new Date(Date.now()-1000)}});assert.equal(verify(await assessment(url(exp.id)),200).status,'expired');verify(await assessment(url(exp.id)+'/answer',student,'POST',{index:0,response:'0'}),409);
 exp=verify(await start({}),201);assert.equal(verify(await assessment(url(exp.id)+'/abandon',student,'POST',{}),200).status,'abandoned');
 say('Server-enforced expiration, resume/abandon and active-attempt release');
 verify(await assessment('/admin/bank/import',admin,'POST',{category:'programming'}),200);verify(await assessment('/admin/bank/import',admin,'POST',{category:'programming'}),200);
 const drafts=verify(await assessment('/admin/bank?category=programming',admin),200).records;assert.equal(drafts.length,9);assert(drafts.every(q=>q.status==='draft'));
 verify(await assessment('/admin/bank/'+drafts[0].id+'/status',admin,'PATCH',{action:'publish',formalEligible:true,reviewConfirmed:true}),400);
 const authorQuestions=[
 {format:'mcq',prompt:'QA-only private question: which action preserves input data?',options:['Copy before changing','Delete input','Ignore input','Overwrite input'],correctIndex:0,explanation:'A copy preserves the original.'},
 {format:'mcq',prompt:'QA-only private question: what should an API validate first?',options:['Font size','Request inputs','Wallpaper','Keyboard layout'],correctIndex:1,explanation:'Validate request inputs before processing.'},
 {format:'code',prompt:'QA-only private question: describe and test a function that detects duplicate strings.',options:[],correctIndex:-1,explanation:'Use a set and test empty, repeated, and distinct input.'}];
 for(const q of authorQuestions){const draft=verify(await assessment('/admin/bank',admin,'POST',{category:'programming',difficulty:'intermediate',...q}),201);verify(await assessment('/admin/bank/'+draft.id+'/status',admin,'PATCH',{action:'publish',formalEligible:true}),400);verify(await assessment('/admin/bank/'+draft.id+'/status',admin,'PATCH',{action:'publish',formalEligible:true,reviewConfirmed:true}),200);verify(await assessment('/admin/bank/'+draft.id,admin,'PATCH',{category:'programming',difficulty:'intermediate',...q}),409)}
 assert.deepEqual(verify(await assessment('/catalog'),200).categories[0].formalLevels,['intermediate']);let p=verify(await start({difficulty:'intermediate'}),201);assert(!(await AssessmentAttempt.findById(p.id)).pool.some(q=>q.prompt.includes('QA-only private')));verify(await assessment(url(p.id)+'/abandon',student,'POST',{}),200);
 a=verify(await start(settings),201);hidden(a);assert.equal(a.targetCount,3);verify(await assessment(url(a.id)+'/flag',student,'POST',{type:'tab_hidden'}),200);a=await finish(a);assert.equal(a.reviewStatus,'pending');assert(a.results.every(x=>x.question.difficulty==='intermediate'&&!('correctIndex'in x)&&!('explanation'in x)));assert.equal(a.flagCount,1);verify(await assessment(url(a.id)+'/credential',student,'POST',{}),409);
 const queue=verify(await assessment('/admin/review?status=pending',admin),200).records;assert.equal(queue.length,1);assert.equal(queue[0].flags.length,1);assert(queue[0].results.some(x=>Number.isInteger(x.correctIndex)));
 const grades=queue[0].results.flatMap((x,i)=>x.method==='ungraded'?[{index:i,criteria:x.question.rubric.map(r=>({label:r.label,score:r.max}))}]:[]);
 verify(await assessment('/admin/review/'+a.id,admin,'POST',{grades:[],note:'Test review'}),400);
 verify(await assessment('/admin/review/'+a.id,admin,'POST',{grades:grades.map(g=>({...g,criteria:g.criteria.map(r=>({...r,score:100}))})),note:'Test review'}),400);
 const reviewed=verify(await assessment('/admin/review/'+a.id,admin,'POST',{grades,note:'Test rubric review finalized.'}),200);assert.equal(reviewed.report.score,100);assert.equal(reviewed.report.passed,true);
 verify(await assessment('/admin/review/'+a.id,admin,'POST',{grades,note:'Duplicate review'}),409);const ev=verify(await assessment(url(a.id)+'/credential',student,'POST',{}),201);assert.equal(ev.status,'pending');assert.equal(ev.source,'assessment');assert.equal(ev.assessmentAttemptId,a.id);
 assert.equal(verify(await assessment(url(a.id)+'/credential',student,'POST',{}),200).id,ev.id);
 assert.equal(verify(await api('/passport/me'),200).verifiedSkills.length,0);
 verify(await api('/passport/review/'+ev.id,admin,'PATCH',{decision:'approved',note:'Reviewed linked formal assessment.'}),200);
 assert.equal(verify(await api('/passport/me'),200).verifiedSkills.length,1);
 verify(await start(settings),429);
 say('Private reviewed formal question bank, no leakage into practice, integrity signals, fixed difficulty, rubric bounds, reviewer-only formal pass, idempotent pending evidence and separate Passport approval, cooldown');
 fake=http.createServer(async(req,res)=>{for await(const _ of req){};res.setHeader('Content-Type','application/json');res.end(JSON.stringify({choices:[{message:{content:JSON.stringify(providerReply)}}]}))});await listen(fake);
 Object.assign(ENV,{aiProvider:'openai-compatible',aiBaseUrl:'http://127.0.0.1:'+fake.address().port,aiModel:'local-mock',aiApiKey:'local-test-fake-key'});
 verify(await start({source:'ai',aiConsent:false}),400);verify(await start({source:'ai',aiConsent:true}),502);assert.equal(await credits(),5);
 providerReply={questions:Array.from({length:6},(_,i)=>({format:'mcq',prompt:'Mock-only practice question number '+(i+1)+'?',options:['First','Second','Third','Fourth'],correctIndex:0,explanation:'Mock response; not real AI content.'}))};
 let ai=verify(await start({source:'ai',aiConsent:true}),201);assert.equal(await credits(),4);hidden(ai);ai=await finish(ai);assert.equal(ai.report.score,100);
 providerReply={invalid:true};verify(await assessment(url(practice.id)+'/ai-feedback',student,'POST',{consent:true}),502);assert.equal(await credits(),4);
 providerReply={summary:'Mock rubric summary.',strengths:['Good objective score.'],improvements:['Practice testing.'],evaluations:practice.results.flatMap((x,i)=>x.method==='ungraded'?[{index:i,criteria:x.question.rubric.map(r=>({label:r.label,score:r.max})),feedback:'Mock evaluation only.'}]:[])};
 const feedback=verify(await assessment(url(practice.id)+'/ai-feedback',student,'POST',{consent:true}),200);assert.equal(feedback.aiFeedback.state,'completed');assert.equal(feedback.aiFeedback.estimatedScore,100);assert.equal(feedback.report.score,null);assert.equal(await credits(),3);verify(await assessment(url(practice.id)+'/ai-feedback',student,'POST',{consent:true}),409);verify(await assessment(url(practice.id)+'/credential',student,'POST',{}),409);
 say('Mock provider integration, explicit AI consent, generation, validated feedback, credit debit/refund and no AI-issued formal credential');
 console.log('ALL PHASE 3B ASSESSMENT CHECKS PASSED ('+requests+' HTTP requests, disposable MongoDB, local mock AI provider)');
}catch(e){console.error(e);process.exitCode=1}finally{if(fake)await new Promise(r=>fake.close(r));if(server)await new Promise(r=>server.close(r));await mongoose.disconnect();if(mongo)await mongo.stop()}
