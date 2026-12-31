import {ENV} from '../config/env.js';
const target=process.argv.find(x=>x.startsWith('--target='))?.split('=')[1]||'development';
if(!['development','staging','production'].includes(target)){console.error('Use --target=development|staging|production');process.exit(2)}
const strict=target!=='development',checks=[];
const add=(name,ok,required)=>checks.push({name,ok:!!ok,required});
add('JWT secret is non-placeholder and at least 32 characters',ENV.jwtSecret.length>=32&&!ENV.jwtSecret.startsWith('REPLACE_WITH_'),true);
add('Persistent MongoDB connection configured',/^mongodb(\+srv)?:\/\//.test(ENV.mongoUri)&&!ENV.useInMemoryDb,strict);
add('HTTPS frontend origin',ENV.clientUrl.startsWith('https://'),target==='production');
add('Dedicated 32-byte MFA hex key',/^[a-f0-9]{64}$/i.test(process.env.PLATFORM_MFA_KEY||'')&&process.env.PLATFORM_MFA_KEY!==ENV.jwtSecret,strict);
add('Inbound sandbox signing secret',String(process.env.PLATFORM_WEBHOOK_SECRET||'').length>=32,false);
add('Live payment gateway stays disabled in Alpha',!ENV.paymentGatewayEnabled,true);
add('Demo database seeding disabled',process.env.SEED_DEMO_DATA!=='true',strict);
add('Node version 20 or later',Number(process.versions.node.split('.')[0])>=20,true);
for(const c of checks)console.log((c.ok?'PASS':c.required?'BLOCK':'REVIEW')+': '+c.name);
const failed=checks.filter(x=>x.required&&!x.ok).length;
console.log(target+' preflight: '+failed+' required configuration blocker(s). Presence checks only; not production certification. No secrets printed.');
process.exitCode=failed?1:0;
