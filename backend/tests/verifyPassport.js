// Isolated verification of the actual Express routes. With --mongo, run the same
// scenarios against a disposable MongoMemoryServer (never a configured user DB).
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import {createApp} from '../server.js';
import {User} from '../models/User.js';
import {SkillEvidence} from '../models/SkillEvidence.js';
import {PassportShare} from '../models/PassportShare.js';
import {signToken} from '../utils/jwt.js';
import {normalizeEvidence,verifiedSkills} from '../services/passportService.js';

const realMongo=process.argv.includes('--mongo');
let mongo,server;
const oid=()=>new mongoose.Types.ObjectId();
const students=[
  new User({_id:oid(),name:'Passport Test Student',email:'proof-student@example.test',passwordHash:'not-real',role:'student',isEmailVerified:true,profile:{verifiedSkills:[{name:'Legacy only',verified:true}]}}),
  new User({_id:oid(),name:'Other Student',email:'other@example.test',passwordHash:'not-real',role:'student',isEmailVerified:true}),
  new User({_id:oid(),name:'Unverified Student',email:'unverified@example.test',passwordHash:'not-real',role:'student',isEmailVerified:false}),
  new User({_id:oid(),name:'Admin Reviewer',email:'review@example.test',passwordHash:'not-real',role:'admin',isEmailVerified:true}),
  new User({_id:oid(),name:'University Account',email:'university@example.test',passwordHash:'not-real',role:'university',isEmailVerified:true}),
  new User({_id:oid(),name:'Company Account',email:'company@example.test',passwordHash:'not-real',role:'company',isEmailVerified:true}),
];
const [student,other,unverified,admin,university,company]=students;
const token=u=>signToken(u);
const modelRestore=[];
function stub(obj,key,value){const old=obj[key];modelRestore.push(()=>obj[key]=old);obj[key]=value;}
function fixtureModels(){
  const evidence=[],shares=[],same=(a,b)=>String(a)===String(b);
  function matches(obj,q){return Object.entries(q).every(([k,v])=>v&&typeof v==='object'&&'$ne'in v?!same(obj[k],v.$ne):same(obj[k],v))}
  function selectRecords(rows,one=false){
    let arr=Array.isArray(rows)?rows:[rows].filter(Boolean),populateOwner=false,skip=0,limit=Infinity;
    const q={select(){return q},sort(order){const [key,dir]=Object.entries(order)[0];arr=arr.slice().sort((a,b)=>new Date(a[key]).getTime()>new Date(b[key]).getTime()?dir:-dir);return q},skip(n){skip=n;return q},limit(n){limit=n;return q},populate(){populateOwner=true;return q},then(resolve,reject){try{let results=arr.slice(skip,skip+limit).map(r=>{if(!populateOwner)return r;const owner=students.find(u=>same(u._id,r.owner));return {...r.toObject?.()||r,owner:owner?{_id:owner._id,name:owner.name}:r.owner}});return Promise.resolve(one?results[0]||null:results).then(resolve,reject)}catch(e){return Promise.reject(e).then(resolve,reject)}}};
    return q;
  }
  stub(User,'findById',async id=>students.find(u=>same(u._id,id))||null);
  stub(User.prototype,'save',async function(){return this});
  stub(SkillEvidence,'create',async fields=>{let e=new SkillEvidence(fields);const error=e.validateSync();if(error)throw error;e.createdAt=new Date();e.updatedAt=new Date();evidence.push(e);return e});
  stub(SkillEvidence,'find',q=>selectRecords(evidence.filter(r=>matches(r,q))));
  stub(SkillEvidence,'findOne',q=>selectRecords(evidence.find(r=>matches(r,q)),true));
  stub(SkillEvidence,'countDocuments',async q=>evidence.filter(r=>matches(r,q)).length);
  stub(SkillEvidence,'findOneAndUpdate',(query,update)=>{const row=evidence.find(r=>matches(r,query));if(row){row.set(update.$set);if(update.$push?.history)row.history.push(update.$push.history);row.updatedAt=new Date();const e=row.validateSync();if(e)throw e}return selectRecords(row,true)});
  stub(PassportShare,'findOne',q=>selectRecords(shares.find(r=>matches(r,q)),true));
  stub(PassportShare,'findOneAndUpdate',(query,update,opts={})=>{let row=shares.find(r=>matches(r,query));if(!row&&opts.upsert){row=new PassportShare({...query,...update.$set});shares.push(row)}else if(row)row.set(update.$set);if(row){const e=row.validateSync();if(e)throw e}return selectRecords(row,true)});
}
async function setup(){
  if(realMongo){
    const {MongoMemoryServer}=await import('mongodb-memory-server');
    mongo=await MongoMemoryServer.create({instance:{args:['--nounixsocket']}});
    await mongoose.connect(mongo.getUri());
    await Promise.all([SkillEvidence.init(),PassportShare.init(),User.init()]);
    for(const u of students)await u.save();
  }else fixtureModels();
  server=http.createServer(createApp());
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
}
async function call(path,{user,method='GET',body}={}){
  const headers={};if(user)headers.Authorization='Bearer '+token(user);
  if(body!==undefined&&!(body instanceof FormData)){headers['Content-Type']='application/json';body=JSON.stringify(body)}
  const r=await fetch('http://127.0.0.1:'+server.address().port+'/api'+path,{method,headers,body});
  const mime=r.headers.get('content-type')||'';
  return {status:r.status,headers:r.headers,data:mime.includes('json')?await r.json():Buffer.from(await r.arrayBuffer())};
}
const evidence={skill:'Python',type:'project',title:'Project portfolio',description:'A sample project showing original data analysis work.',url:'https://example.com/project'};
const submit=(u,fields=evidence)=>call('/passport/evidence',{user:u,method:'POST',body:fields});
const review=(id,decision,note='Checked original evidence.',user=admin)=>call('/passport/review/'+id,{user,method:'PATCH',body:{decision,note}});
const share=(action,user=student)=>call('/passport/share',{user,method:'PATCH',body:{action}});
const pub=t=>call('/passport/public/'+t);
const verify=(r,status)=>{assert.equal(r.status,status,JSON.stringify(r.data));return r.data.data};
try{
 await setup();
 assert.throws(()=>normalizeEvidence({...evidence,url:'javascript:alert(1)'}));
 assert.throws(()=>normalizeEvidence({...evidence,url:'https://user:pw@example.com/'}));
 assert.throws(()=>normalizeEvidence({...evidence,url:''}));
 assert.throws(()=>normalizeEvidence({...evidence,url:''},{buffer:Buffer.from('malicious txt'),mimetype:'application/pdf',originalname:'evil.pdf'}));
 assert.equal(verifiedSkills([{skill:'Python',skillKey:'python',status:'approved',reviewedAt:new Date()},{skill:'python',skillKey:'python',status:'approved',reviewedAt:new Date()},{skill:'Java',status:'pending'}]).length,1);
 console.log('PASS: input validation, signature mismatch rejection, normalized verified-skill grouping');
 verify(await call('/passport/me'),401);
 verify(await call('/passport/me',{user:company}),403);
 verify(await submit(unverified),403);
 verify(await share('enable',unverified),403);
 const initial=verify(await call('/passport/me',{user:student}),200);
 assert.equal(initial.share.enabled,false);assert.equal(initial.verifiedSkills.length,0,'legacy unreviewed flags must not enter passport');
 console.log('PASS: role restrictions, verified-email gate, private default, no legacy false verification');
 const first=verify(await submit(student,{...evidence,status:'approved',owner:other._id,reviewedBy:admin._id}),201);
 assert.equal(first.status,'pending');assert.equal(first.history.length,1);assert(!JSON.stringify(first).includes(String(admin._id)));
 const second=verify(await submit(student,{...evidence,skill:' PYTHON  ',title:'Second portfolio'}),201);
 verify(await review(first.id,'approved','Checked material.',student),403);
 verify(await review(first.id,'approved','Checked material.',university),403);
 verify(await review(first.id,'approved','x'),400);
 verify(await call('/passport/review',{user:company}),403);
 const others=verify(await call('/passport/evidence',{user:other}),200);assert.equal(others.length,0);
 verify(await call('/passport/evidence/'+first.id+'/withdraw',{user:other,method:'PATCH'}),404);
 const queue=verify(await call('/passport/review?status=pending',{user:admin}),200);assert.equal(queue.total,2);assert.equal(queue.records[0].owner.name,student.name);
 console.log('PASS: forged status/owner ignored, owner isolation, reviewer-only queue and reason validation');
 const f=new FormData();for(const [k,v] of Object.entries({...evidence,skill:'SQL',url:''}))f.append(k,v);const file=Buffer.from('%PDF-1.4\n% Regression test\n');f.append('file',new Blob([file],{type:'application/pdf'}),'private document.pdf');
 const uploaded=verify(await call('/passport/evidence',{user:student,method:'POST',body:f}),201);assert(uploaded.file.name==='private_document.pdf');assert(!uploaded.file.data);
 const ownFile=await call('/passport/evidence/'+uploaded.id+'/file',{user:student});assert.equal(ownFile.status,200);assert.deepEqual(ownFile.data,file);assert.match(ownFile.headers.get('content-disposition'),/attachment/);assert.equal(ownFile.headers.get('x-content-type-options'),'nosniff');
 assert.equal((await call('/passport/evidence/'+uploaded.id+'/file',{user:other})).status,404);
 assert.equal((await call('/passport/evidence/'+uploaded.id+'/file',{user:admin})).status,200);
 assert.equal((await call('/passport/evidence/'+uploaded.id+'/file',{user:company})).status,403);
 assert.equal((await call('/passport/evidence/'+uploaded.id+'/file')).status,401);
 const bad=new FormData();for(const [k,v] of Object.entries({...evidence,url:''}))bad.append(k,v);bad.append('file',new Blob(['not actual PDF data'],{type:'application/pdf'}),'bad.pdf');verify(await call('/passport/evidence',{user:student,method:'POST',body:bad}),400);
 console.log('PASS: authenticated upload/download, file bytes excluded from JSON, attachment access control');
 const before=verify(await call('/passport/me',{user:student}),200);assert.equal(before.verifiedSkills.length,0);assert.equal(before.counts.pending,3);
 verify(await review(first.id,'approved'),200);
 verify(await review(first.id,'approved'),409);
 verify(await review(second.id,'approved'),200);
 verify(await review(uploaded.id,'rejected','Cannot confirm the evidence.'),200);
 const approved=verify(await call('/passport/me',{user:student}),200);assert.equal(approved.verifiedSkills.length,1);assert.equal(approved.verifiedSkills[0].evidenceCount,2);assert.equal(approved.counts.rejected,1);
 const publicShare=verify(await share('enable'),200);assert.match(publicShare.token,/^[a-f0-9]{48}$/);
 const publicResult=await pub(publicShare.token);const publicData=verify(publicResult,200);assert.equal(publicResult.headers.get('cache-control'),'no-store');assert.equal(publicData.name,student.name);assert.deepEqual(Object.keys(publicData).sort(),['name','targetRole','title','verifiedSkills']);assert.equal(publicData.verifiedSkills.length,1);assert(!JSON.stringify(publicData).includes(student.email));assert(!JSON.stringify(publicData).includes('private_document'));assert(!JSON.stringify(publicData).includes('example.com/project'));assert(!JSON.stringify(publicData).includes('reviewNote'));
 console.log('PASS: state transition, duplicate review prevention, approved-only public record and private-field redaction');
 verify(await review(first.id,'revoked','Evidence withdrawn by issuer.'),200);assert.equal(verify(await pub(publicShare.token),200).verifiedSkills[0].evidenceCount,1);
 verify(await review(second.id,'revoked','Could not confirm remaining proof.'),200);assert.equal(verify(await pub(publicShare.token),200).verifiedSkills.length,0);
 const rotate=verify(await share('rotate'),200);assert.notEqual(rotate.token,publicShare.token);verify(await pub(publicShare.token),404);verify(await pub(rotate.token),200);
 verify(await share('disable'),200);verify(await pub(rotate.token),404);
 const enabled=verify(await share('enable'),200);
 verify(await call('/profiles/me',{user:student,method:'PATCH',body:{preferences:{publicProofProfile:false}}}),200);
 verify(await pub(enabled.token),404);verify(await share('enable'),403);
 verify(await call('/profiles/me',{user:student,method:'PATCH',body:{preferences:{publicProofProfile:true}}}),200);
 verify(await pub(enabled.token),404);
 const withdrawal=verify(await submit(student,{...evidence,skill:'Design'}),201);
 verify(await call('/passport/evidence/'+withdrawal.id+'/withdraw',{user:student,method:'PATCH'}),200);
 verify(await review(withdrawal.id,'approved'),409);
 console.log('PASS: revocation reflected live, link rotation/disable, privacy preference invalidation and irreversible withdrawal');
 console.log('ALL PHASE 3A PASSPORT CHECKS PASSED ('+(realMongo?'DISPOSABLE MONGODB':'HTTP WITH MONGOOSE DOCUMENT FIXTURES')+')');
}catch(e){console.error(e);process.exitCode=1}
finally{if(server)await new Promise(r=>server.close(r));for(const restore of modelRestore.reverse())restore();if(realMongo){await mongoose.disconnect();if(mongo)await mongo.stop()}}
