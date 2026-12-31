import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../server.js';
import { User } from '../models/User.js';
import { Subscription } from '../models/Subscription.js';
import { signToken } from '../utils/jwt.js';
import { ENV } from '../config/env.js';

const student = new User({_id:'654321000000000000000001',name:'Local test student',email:'phase1@example.test',passwordHash:'not-a-real-credential',role:'student',isEmailVerified:true});
const token = signToken(student);
const findById = User.findById;
const findOne = Subscription.findOne;
let subscription;
User.findById = async id => String(id)===String(student._id)?student:null;
Subscription.findOne = async () => {
  subscription = new Subscription({userId:student._id,planId:'student_free',status:'active'});
  subscription.save = async () => subscription;
  return subscription;
};
const app = createApp();
const server = http.createServer(app);
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const base = 'http://127.0.0.1:'+server.address().port+'/api';
async function req(path,{method='GET',body,auth=false}={}) {
  const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined});
  return {status:r.status,body:await r.json()};
}
try {
  assert.equal((await req('/auth/me')).status,401);
  const me=await req('/auth/me',{auth:true});
  assert.equal(me.status,200);assert.equal(me.body.data.user.role,'student');assert.equal(me.body.data.user.passwordHash,undefined);
  assert.equal((await req('/admin/overview',{auth:true})).status,403);
  assert.equal((await req('/university/dashboard',{auth:true})).status,403);
  console.log('PASS: guest blocked, authenticated identity restored, wrong-role access rejected');
  assert.equal(ENV.aiApiKey,'');assert.notEqual(ENV.nodeEnv,'test');
  const ai=await req('/ai/mentor/chat',{auth:true,method:'POST',body:{message:'Test',personaId:'architect'}});
  assert.equal(ai.status,503);assert.match(ai.body.error,/Live AI is not configured/);
  console.log('PASS: real AI refuses simulated fallback when no provider is configured');
  assert.equal(ENV.paymentGatewayEnabled,true);
  const paid=await req('/subscriptions/select-plan',{auth:true,method:'POST',body:{planId:'student_pro'}});
  assert.equal(paid.status,200);assert.equal(paid.body.data.subscription.status,'pending_payment_gateway');
  assert.equal((await req('/subscriptions/select-plan',{auth:true,method:'POST',body:{planId:'company_pro'}})).status,403);
  assert.equal((await req('/payments/checkout',{auth:true,method:'POST',body:{planId:'student_pro'}})).status,503);
  assert.equal((await req('/payments/webhook/safepay',{method:'POST',body:{}})).status,401);
  const status = await req('/payments/status');
  assert.equal(status.body.data.operational,false);
  console.log('PASS: no paid activation before confirmation; wrong-role billing blocked; checkout/settlement disabled');
} finally {
  User.findById=findById;Subscription.findOne=findOne;
  await new Promise(resolve=>server.close(resolve));
}
