import { randomBytes } from 'node:crypto';
import { evidenceTypes } from '../models/SkillEvidence.js';
export const newShareToken=()=>randomBytes(24).toString('hex');
export const validShareToken=value=>typeof value==='string'&&/^[a-f0-9]{48}$/.test(value);
export const skillKey=value=>value.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
export function problem(message,statusCode=400){return Object.assign(new Error(message),{statusCode})}
function str(v,name,min,max){if(typeof v!=='string'||v.trim().length<min||v.trim().length>max)throw problem(name+' must be '+min+'–'+max+' characters.');return v.trim()}
export function normalizeEvidence(body={},file){
  const skill=str(body.skill,'Skill',2,80),key=skillKey(skill);
  if(key.length>160)throw problem('Skill name is too long after normalization.');
  const title=str(body.title,'Title',3,140),description=str(body.description,'Description',10,2000);
  if(!evidenceTypes.includes(body.type))throw problem('Choose a valid evidence type.');
  let url='';
  if(body.url!==undefined&&body.url!==''){
    const raw=str(body.url,'Evidence link',8,1500);let parsed;
    try{parsed=new URL(raw)}catch{throw problem('Enter a valid HTTPS evidence link.')}
    if(parsed.protocol!=='https:'||parsed.username||parsed.password||!parsed.hostname)throw problem('Only HTTPS links without embedded credentials are allowed.');
    url=parsed.toString();
    if(url.length>1500)throw problem('Evidence link is too long.');
  }
  let attachment;
  if(file){
    const b=file.buffer,limit=5*1024*1024;
    if(!Buffer.isBuffer(b)||b.length<8||b.length>limit)throw problem('File must be nonempty and at most 5 MB.');
    const isPdf=b.subarray(0,5).toString()==='%PDF-',isPng=b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),isJpg=b[0]===255&&b[1]===216&&b[2]===255;
    const mime=isPdf?'application/pdf':isPng?'image/png':isJpg?'image/jpeg':'';
    if(!mime||file.mimetype!==mime)throw problem('Upload a valid PDF, PNG or JPEG file.');
    const ext=isPdf?'pdf':isPng?'png':'jpg';
    const clean=String(file.originalname||'evidence').split(/[\\/]/).pop().replace(/\.[^.]*$/,'').replace(/[^a-zA-Z0-9._-]/g,'_').slice(0,100)||'evidence';
    attachment={name:clean+'.'+ext,mime,size:b.length,data:b};
  }
  if(!url&&!attachment)throw problem('Provide an HTTPS evidence link or upload an evidence file.');
  return {skill,skillKey:key,type:body.type,title,description,url,...(attachment?{file:attachment}:{})};
}
export function evidenceView(record,{reviewer=false}={}){
  const r=record.toObject?record.toObject():record;
  const out={id:String(r._id),source:r.source||'manual',...(r.source==='assessment'&&r.assessmentAttemptId?{assessmentAttemptId:String(r.assessmentAttemptId)}:{}),skill:r.skill,type:r.type,title:r.title,description:r.description,url:r.url||'',status:r.status,reviewNote:r.reviewNote||'',createdAt:r.createdAt,updatedAt:r.updatedAt,reviewedAt:r.reviewedAt||null,file:r.file?.size?{name:r.file.name,mime:r.file.mime,size:r.file.size}:null,history:(r.history||[]).map(h=>({action:h.action,at:h.at,note:h.note||''}))};
  if(reviewer){out.owner={id:String(r.owner?._id||r.owner),name:r.owner?.name||'Student'};out.history=(r.history||[]).map(h=>({action:h.action,at:h.at,note:h.note||'',actor:String(h.actor)}));}
  return out;
}
export function verifiedSkills(records){
  const byKey=new Map();
  for(const r of records){
    if(r.status!=='approved')continue;
    const key=r.skillKey||skillKey(r.skill),item=byKey.get(key);
    if(item){item.evidenceCount++;if(new Date(r.reviewedAt)>new Date(item.reviewedAt))item.reviewedAt=r.reviewedAt;}
    else byKey.set(key,{name:r.skill,evidenceCount:1,reviewedAt:r.reviewedAt,verification:'Platform reviewer approved'});
  }
  return [...byKey.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
export function passportView(user,records,share){
  return {name:user.name,title:user.profile?.title||'',targetRole:user.profile?.targetRole||'',verifiedSkills:verifiedSkills(records),...(share!==undefined?{share:{enabled:!!(share?.enabled&&user.isEmailVerified&&user.preferences?.publicProofProfile!==false),token:share?.enabled&&user.isEmailVerified&&user.preferences?.publicProofProfile!==false?share.token:null,allowed:!!user.isEmailVerified&&user.preferences?.publicProofProfile!==false},counts:{total:records.length,pending:records.filter(r=>r.status==='pending').length,approved:records.filter(r=>r.status==='approved').length,rejected:records.filter(r=>r.status==='rejected').length,revoked:records.filter(r=>r.status==='revoked').length}}:{})};
}
