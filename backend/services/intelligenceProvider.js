import {ENV} from '../config/env.js';
import {getActiveAIProviderConfig} from '../config/aiProviders.js';
import {IntelligencePolicy,IntelligenceQuota,IntelligenceUsage,defaultIntelligencePolicy,AI_MODES,PROVIDER_IDS} from '../models/Intelligence.js';
import {Subscription} from '../models/Subscription.js';
import {config,problem,choice} from './opsService.js';
const specs={
 openai:{prefix:'OPENAI',base:'https://api.openai.com/v1',protocol:'compatible'},
 gemini:{prefix:'GEMINI',base:'https://generativelanguage.googleapis.com/v1beta',protocol:'gemini'},
 deepseek:{prefix:'DEEPSEEK',base:'https://api.deepseek.com/v1',protocol:'compatible'},
 groq:{prefix:'GROQ',base:'https://api.groq.com/openai/v1',protocol:'compatible'},
 'claude-bridge':{prefix:'CLAUDE_BRIDGE',protocol:'compatible'},
 ollama:{prefix:'OLLAMA',base:'http://127.0.0.1:11434/v1',protocol:'compatible'}
};
function configured(id,mode='balanced'){
 if(id==='default'){const p=getActiveAIProviderConfig();return {id,protocol:p.providerId==='gemini'?'gemini':'compatible',model:p.model,base:p.baseUrl,key:ENV.aiApiKey,ready:p.hasApiKey}}
 const s=specs[id];if(!s)return null;
 const prefix='INTEL_'+s.prefix,base=process.env[prefix+'_BASE_URL']||s.base||'',key=process.env[prefix+'_API_KEY']||'',model=process.env[prefix+'_'+mode.toUpperCase()+'_MODEL']||process.env[prefix+'_MODEL']||'';
 const ready=!!(base&&model&&(key||(id==='ollama'&&process.env.INTEL_OLLAMA_ENABLED==='true')));
 return {id,protocol:s.protocol,base,key,model,ready};
}
export async function policy(){return (await IntelligencePolicy.findOne({key:'platform'}))?.data||defaultIntelligencePolicy()}
export function providers(p,mode='balanced'){return PROVIDER_IDS.map(id=>{const c=configured(id,mode);return {id,name:({default:"Default provider",openai:"OpenAI",gemini:"Gemini",deepseek:"DeepSeek",groq:"Groq","claude-bridge":"Claude-compatible bridge",ollama:"Ollama"})[id],model:c.model||null,protocol:c.protocol,configured:c.ready,enabled:p.enabled.includes(id)}})}
export function resolveProviders(p,b={}){
 const mode=choice(b.mode||'balanced',AI_MODES,'model mode'),available=PROVIDER_IDS.filter(id=>p.enabled.includes(id)&&configured(id,mode).ready),chosen=b.provider||'auto';
 if(chosen!=='auto')choice(chosen,PROVIDER_IDS,'provider');
 const first=chosen==='auto'?available[0]:chosen;if(!first||!available.includes(first))throw problem('The selected AI provider is not enabled or configured. Configure server environment variables or use the isolated demo.',503);
 return {mode,list:[first,...(b.fallback===true?available.filter(x=>x!==first).slice(0,1):[])]};
}
export async function guardAI(req){if((await config()).data.ai.intelligence===false)throw problem('AI intelligence generation is disabled by the administrator.',503);if(!req.user.isEmailVerified)throw problem('Verify email before using AI intelligence.',403)}
const num=v=>Number.isFinite(v)&&v>=0?Math.floor(v):null;
async function call(c,{system,input,mode}){
 const base=c.base.replace(/\/$/,''),max=mode==='fast'?600:mode==='deep'?1800:1100;
 let endpoint,headers={'Content-Type':'application/json'},body;
 try{const u=new URL(base);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.search||u.hash)throw Error();}catch{throw problem('Invalid server-side provider configuration.',503)}
 if(c.protocol==='gemini'){endpoint=base+'/models/'+encodeURIComponent(c.model)+':generateContent';headers['x-goog-api-key']=c.key;body={systemInstruction:{parts:[{text:system}]},contents:[{role:'user',parts:[{text:input}]}],generationConfig:{temperature:.3,maxOutputTokens:max,responseMimeType:'application/json'}}}
 else{endpoint=base+'/chat/completions';if(c.key)headers.Authorization='Bearer '+c.key;body={model:c.model,messages:[{role:'system',content:system},{role:'user',content:input}],temperature:.3,max_tokens:max,...(c.id==='default'?{response_format:{type:'json_object'}}:{})}}
 let r;try{r=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(25000)})}catch{const e=problem('AI connection failed or timed out.',503);e.retryable=true;throw e}
 if(!r.ok){const e=problem(r.status===429?'AI provider rate limit reached.':'AI provider rejected or failed the request.',r.status===429?429:r.status>=500?502:503);e.retryable=r.status===429||r.status>=500;throw e}
 let data;try{const reader=r.body.getReader(),chunks=[];let size=0;for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>1000000){await reader.cancel();throw Error()}chunks.push(Buffer.from(value))}data=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{throw problem('Invalid provider response.',502)}
 const content=c.protocol==='gemini'?data?.candidates?.[0]?.content?.parts?.map(x=>x.text||'').join(''):data?.choices?.[0]?.message?.content;
 if(typeof content!=='string')throw problem('Empty model response.',502);let out;
 try{out=JSON.parse(content.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,''));if(!out||typeof out.result!=='string'||!out.result.trim()||out.result.length>12000||!Array.isArray(out.citations)||out.citations.length>16||out.citations.some(v=>typeof v!=='string'))throw Error()}catch{throw problem('Provider returned an invalid structured answer. No answer saved.',502)}
 const usage=c.protocol==='gemini'?data.usageMetadata||{}:data.usage||{};
 return {result:out.result.trim(),citations:out.citations,inputTokens:num(usage.promptTokenCount??usage.prompt_tokens),outputTokens:num(usage.candidatesTokenCount??usage.completion_tokens)};
}
async function log(owner,feature,c,status,start,out,credits){try{await IntelligenceUsage.create({owner,feature,provider:c.id,model:c.model,status,credits,inputTokens:out?.inputTokens,outputTokens:out?.outputTokens,durationMs:Date.now()-start})}catch{/* no prompts, responses or secrets are ever logged */}}
export async function generate(req,{feature,input,system,options={},sourceIds=[]}){
 await guardAI(req);const p=await policy(),{mode,list}=resolveProviders(p,options),owner=req.user._id;
 if(options.consent!==true)throw problem('Explicit consent before sending selected context to the provider is required.');
 if(p.dailyLimit<=0)throw problem('Daily AI request limit reached.',429);
 const charge=await Subscription.findOneAndUpdate({userId:owner,status:{$in:['active','trial']},aiCreditsBalance:{$gte:1}},{$inc:{aiCreditsBalance:-1,aiCreditsUsedThisMonth:1,'usageThisMonth.intelligenceRequests':1}},{new:true});
 if(!charge)throw problem('No AI credits available or subscription inactive.',402);
 let success=false;
 try{const day=new Date().toISOString().slice(0,10);let last;for(const provider of list){
   try{await IntelligenceQuota.findOneAndUpdate({owner,day,count:{$lt:p.dailyLimit}},{$inc:{count:1},$setOnInsert:{expiresAt:new Date(Date.parse(day)+2*86400000)}},{upsert:true,new:true})}catch(e){if(e.code!==11000)throw e;const retry=await IntelligenceQuota.findOneAndUpdate({owner,day,count:{$lt:p.dailyLimit}},{$inc:{count:1}},{new:true});if(!retry)throw problem('Daily AI request limit reached.',429)}
   const c=configured(provider,mode),start=Date.now();
   try{const out=await call(c,{system,input,mode});const allowed=new Set(sourceIds);if(out.citations.some(x=>!allowed.has(x)))throw problem('Provider returned an unknown source reference.',502);await log(owner,feature,c,'success',start,out,1);success=true;return {...out,citations:[...new Set(out.citations)],provider:c.id,model:c.model,credits:1,mode}}
   catch(e){await log(owner,feature,c,'failed',start,null,0);last=e;if(!e.retryable||provider===list.at(-1))throw e}
  }throw last||problem('No available provider.',503)
 }finally{if(!success)await Subscription.updateOne({userId:owner},{$inc:{aiCreditsBalance:1,aiCreditsUsedThisMonth:-1,'usageThisMonth.intelligenceRequests':-1}})}
}
