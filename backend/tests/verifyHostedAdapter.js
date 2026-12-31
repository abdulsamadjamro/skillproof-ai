import assert from 'node:assert/strict';
import http from 'node:http';
import {emailDeliveryConfigured,sendAccountEmail} from '../services/emailService.js';
import handler,{normalizeApiUrl} from '../../api/index.js';
assert.equal(normalizeApiUrl('/api/index?__sp_route=auth/me&test=1'),'/api/auth/me?test=1');
assert.equal(normalizeApiUrl('/api/auth/me?__sp_route=auth/login'),'/api/auth/me');
assert.equal(normalizeApiUrl('/api/index?__sp_route=https://example.test'),'/api/index');
const server=http.createServer(handler);
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try {
 const response=await fetch(`http://127.0.0.1:${server.address().port}/api/health`);
 assert.equal(response.status,503);assert.equal((await response.json()).success,false);
 assert.equal(response.headers.get('cache-control'),'no-store');
 assert.equal(emailDeliveryConfigured(),false);assert.equal(await sendAccountEmail({to:'test@example.test',token:'fixture',kind:'verify'}),false);
 const originalFetch=globalThis.fetch;
 process.env.RESEND_API_KEY='fixture-only';process.env.EMAIL_FROM='SkillProof <test@example.test>';
 globalThis.fetch=async(url,options)=>{assert.equal(url,'https://api.resend.com/emails');const b=JSON.parse(options.body);assert.deepEqual(b.to,['test@example.test']);assert.match(b.text,/fixture/);return {ok:true};};
 try {assert.equal(await sendAccountEmail({to:'test@example.test',token:'fixture',kind:'reset'}),true);}finally{globalThis.fetch=originalFetch;delete process.env.RESEND_API_KEY;delete process.env.EMAIL_FROM;}
 console.log('PASS: hosted API fails closed, cache disabled, transactional email disabled without credentials, mock send successful.');
}finally{await new Promise(resolve=>server.close(resolve))}
