import crypto from 'node:crypto';
import {promisify} from 'node:util';
import {PlatformDraft,PlatformPreference} from '../models/Platform.js';
import {defaultPreferences,topics,channels,currencies,tzs} from '../../shared/platformCatalog.js';
import {problem,text,choice,number} from './opsService.js';
import {hash} from './platformSecurity.js';
const scrypt=promisify(crypto.scrypt);
const lang=['en','ur','roman'];
export function cleanPreferences(input={},old=defaultPreferences()){
 if(!input||typeof input!=='object'||Array.isArray(input))throw problem('Invalid preference settings.');
 const d={...defaultPreferences(),...old,notifications:{...defaultPreferences().notifications,...old.notifications}};
 const options={language:lang,timezone:tzs,currency:currencies,fontScale:['normal','large','extra'],digest:['off','daily','weekly']};
 for(const [k,v] of Object.entries(input)){
  if(options[k])d[k]=choice(v,options[k],k);
  else if(['highContrast','reducedMotion','lowBandwidth','quiet','offlineEnabled'].includes(k)){if(typeof v!=='boolean')throw problem('Invalid '+k);d[k]=v}
  else if(k==='notifications'){if(!v||typeof v!=='object'||Array.isArray(v))throw problem('Invalid notification preferences');for(const [topic,on] of Object.entries(v)){if(!topics.includes(topic)||typeof on!=='boolean')throw problem('Invalid notification category');d.notifications[topic]=on}}
  else if(k==='channels'){if(!Array.isArray(v)||v.some(x=>!channels.includes(x))||new Set(v).size!==v.length)throw problem('Invalid delivery channels');d.channels=v}
  else throw problem('Unknown preference setting.');
 }return d
}
export async function pref(owner){return PlatformPreference.findOneAndUpdate({owner},{$setOnInsert:{owner}},{upsert:true,new:true,setDefaultsOnInsert:true})}
export function cleanDraft(b){if(!b||typeof b!=='object')throw problem('Invalid draft');const title=text(b.title,'draft title',2,120),body=text(b.body,'draft text',2,5000);return {title,body,hash:hash(title+'\0'+body)}}
export function parseImport(input,format='json'){
 if(typeof input!=='string'||input.length>130000)throw problem('Import requires text (max 130,000 characters).');
 let rows;
 if(format==='json'){try{rows=JSON.parse(input)}catch{throw problem('Invalid JSON. Use an array of title/body objects.')} }
 else if(format==='csv'){// quoted, comma-separated two-column CSV; no formula execution.
  rows=[];let row=[],cell='',quote=false;const s=input.replace(/^\ufeff/,'');
  const finish=()=>{row.push(cell);cell='';if(row.some(v=>v.trim()))rows.push(row);row=[]};
  for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(quote&&s[i+1]==='"'){cell+='"';i++}else if(quote||!cell)quote=!quote;else cell+=c}else if(c===','&&!quote){row.push(cell);cell=''}else if((c==='\n'||c==='\r')&&!quote){if(c==='\r'&&s[i+1]==='\n')i++;finish()}else cell+=c}if(quote)throw problem('Unclosed CSV quote.');finish();
  if(rows[0]?.map(v=>v.trim().toLowerCase()).join(',')==='title,body')rows.shift();if(rows.some(r=>r.length!==2))throw problem('CSV requires exactly title,body columns.');rows=rows.map(([title,body])=>({title,body}))
 }else throw problem('Unsupported import format.');
 if(!Array.isArray(rows)||rows.length<1||rows.length>25)throw problem('Import 1–25 private drafts per batch.');
 return rows.map(cleanDraft)
}
export async function previewDrafts(owner,rows){const existing=new Set((await PlatformDraft.find({owner}).select('hash').limit(50)).map(x=>x.hash)),seen=new Set();return rows.map(x=>{const duplicate=existing.has(x.hash)||seen.has(x.hash);seen.add(x.hash);return {...x,duplicate}})}
export async function mergeDrafts(owner,rows,source){const prev=await previewDrafts(owner,rows),existing=await PlatformDraft.countDocuments({owner}),fresh=prev.filter(x=>!x.duplicate);if(existing+fresh.length>50)throw problem('Private draft limit is 50; remove records first.',409);let inserted=0,skipped=rows.length-fresh.length;for(const {title,body,hash} of fresh){try{await PlatformDraft.create({owner,title,body,hash,source});inserted++}catch(e){if(e.code===11000)skipped++;else throw e}}return {inserted,skipped}}
function password(v){if(typeof v!=='string'||v.length<12||v.length>200)throw problem('Use a backup passphrase of 12–200 characters.');return v}
export async function encryptBackup(owner,payload,passphrase){
 const salt=crypto.randomBytes(16),iv=crypto.randomBytes(12),key=await scrypt(password(passphrase),salt,32),cipher=crypto.createCipheriv('aes-256-gcm',key,iv);
 cipher.setAAD(Buffer.from('skillproof-platform-backup-v1:'+owner));
 const data=Buffer.concat([cipher.update(JSON.stringify(payload),'utf8'),cipher.final()]);return {version:1,salt:salt.toString('hex'),iv:iv.toString('hex'),tag:cipher.getAuthTag().toString('hex'),data:data.toString('base64')}
}
export async function decryptBackup(owner,envelope,passphrase){
 const p=password(passphrase);try{if(!envelope||envelope.version!==1||!/^([a-f0-9]{32})$/i.test(envelope.salt)||!/^([a-f0-9]{24})$/i.test(envelope.iv)||!/^([a-f0-9]{32})$/i.test(envelope.tag)||typeof envelope.data!=='string'||envelope.data.length>900000)throw Error();
 const key=await scrypt(p,Buffer.from(envelope.salt,'hex'),32),dec=crypto.createDecipheriv('aes-256-gcm',key,Buffer.from(envelope.iv,'hex'));dec.setAAD(Buffer.from('skillproof-platform-backup-v1:'+owner));dec.setAuthTag(Buffer.from(envelope.tag,'hex'));const payload=JSON.parse(Buffer.concat([dec.update(Buffer.from(envelope.data,'base64')),dec.final()]).toString());if(payload.scope!=='private-drafts-and-preferences'||!Array.isArray(payload.drafts)||payload.drafts.length>50)throw Error();
 return {scope:payload.scope,drafts:payload.drafts.map(cleanDraft),preferences:cleanPreferences(payload.preferences)}
 }catch{throw problem('Backup authentication or validation failed. Check the passphrase and original account.',400)}
}
