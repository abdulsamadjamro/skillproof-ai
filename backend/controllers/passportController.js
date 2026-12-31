import mongoose from 'mongoose';
import {SkillEvidence,evidenceStatuses} from '../models/SkillEvidence.js';
import {PassportShare} from '../models/PassportShare.js';
import {User} from '../models/User.js';
import {sendSuccess,sendError} from '../utils/apiResponse.js';
import {normalizeEvidence,evidenceView,passportView,newShareToken,validShareToken,problem} from '../services/passportService.js';
const ownerId=req=>req.user._id;
const idOk=id=>mongoose.isValidObjectId(id)&&/^[a-fA-F0-9]{24}$/.test(id);
const secure=(req,res,next)=>{res.set('Cache-Control','no-store');next()};
export {secure};
export function requireVerified(req,res,next){if(!req.user.isEmailVerified)return sendError(res,403,'Verify your email before submitting evidence or managing public sharing.');next()}
export const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res)).catch(next);
export const getPassport=wrap(async(req,res)=>{
  const records=await SkillEvidence.find({owner:ownerId(req)}).sort({createdAt:-1}).select('-file.data');
  const share=await PassportShare.findOne({owner:ownerId(req)}).select('+token');
  return sendSuccess(res,200,passportView(req.user,records,share||null));
});
export const listEvidence=wrap(async(req,res)=>{
  const records=await SkillEvidence.find({owner:ownerId(req)}).sort({createdAt:-1}).select('-file.data');
  return sendSuccess(res,200,records.map(r=>evidenceView(r)));
});
export const submitEvidence=wrap(async(req,res)=>{
  // Bounded per-account MVP storage; the count check is not a transactional quota.
  if(await SkillEvidence.countDocuments({owner:ownerId(req)})>=50)throw problem('This account has reached the 50-evidence alpha limit.',409);
  const fields=normalizeEvidence(req.body,req.file);
  const r=await SkillEvidence.create({...fields,owner:ownerId(req),status:'pending',history:[{action:'submitted',at:new Date(),actor:ownerId(req)}]});
  return sendSuccess(res,201,evidenceView(r),'Evidence submitted for review.');
});
export const withdrawEvidence=wrap(async(req,res)=>{
  if(!idOk(req.params.id))throw problem('Invalid evidence identifier.');
  const r=await SkillEvidence.findOneAndUpdate({_id:req.params.id,owner:ownerId(req),status:'pending'},{$set:{status:'withdrawn'},$push:{history:{action:'withdrawn',at:new Date(),actor:ownerId(req)}}},{new:true,runValidators:true});
  if(!r)throw problem('Pending evidence not found or already reviewed.',404);
  return sendSuccess(res,200,evidenceView(r),'Evidence withdrawn.');
});
export const adminQueue=wrap(async(req,res)=>{
  const status=req.query.status||'pending';
  if(![...evidenceStatuses,'all'].includes(status))throw problem('Invalid review status.');
  const page=Number(req.query.page||1);
  if(!Number.isInteger(page)||page<1||page>1000)throw problem('Invalid page.');
  const filter=status==='all'?{}:{status};
  const [records,total]=await Promise.all([SkillEvidence.find(filter).select('-file.data').sort({createdAt:status==='pending'?1:-1}).skip((page-1)*25).limit(25).populate('owner','name'),SkillEvidence.countDocuments(filter)]);
  return sendSuccess(res,200,{records:records.map(r=>evidenceView(r,{reviewer:true})),page,total,pageSize:25});
});
export const reviewEvidence=wrap(async(req,res)=>{
  if(!idOk(req.params.id))throw problem('Invalid evidence identifier.');
  const {decision,note}=req.body||{};
  if(!['approved','rejected','revoked'].includes(decision))throw problem('Choose approve, reject or revoke.');
  if(typeof note!=='string'||note.trim().length<5||note.trim().length>1000)throw problem('A review reason of 5–1000 characters is required.');
  const at=new Date(),from=decision==='revoked'?'approved':'pending';
  // Atomic compare-and-set prevents concurrent double review and illegal transitions.
  const r=await SkillEvidence.findOneAndUpdate({_id:req.params.id,status:from,owner:{$ne:ownerId(req)}},{$set:{status:decision,reviewNote:note.trim(),reviewedAt:at,reviewedBy:ownerId(req)},$push:{history:{action:decision,at,actor:ownerId(req),note:note.trim()}}},{new:true,runValidators:true}).populate('owner','name');
  if(!r)throw problem('Evidence not found or its status changed. Refresh the queue.',409);
  return sendSuccess(res,200,evidenceView(r,{reviewer:true}),'Review decision saved.');
});
export const downloadEvidence=wrap(async(req,res)=>{
  if(!idOk(req.params.id))throw problem('Invalid evidence identifier.');
  const filter={_id:req.params.id,...(req.user.role==='admin'?{}:{owner:ownerId(req)})};
  const r=await SkillEvidence.findOne(filter).select('+file.data');
  if(!r?.file?.data)throw problem('Evidence attachment not found.',404);
  // Never render uploaded files inline or expose the file in a public passport.
  res.set('Content-Type','application/octet-stream');res.set('X-Content-Type-Options','nosniff');
  res.set('Content-Disposition','attachment; filename="'+String(r.file.name).replace(/[^a-zA-Z0-9._-]/g,'_')+'"');
  return res.send(Buffer.from(r.file.data));
});
export const configureShare=wrap(async(req,res)=>{
  const {action}=req.body||{};
  if(!['enable','disable','rotate'].includes(action))throw problem('Choose enable, disable or rotate.');
  if(action!=='disable'&&(!req.user.isEmailVerified||req.user.preferences?.publicProofProfile===false))throw problem('Verify email and enable public proof profile in Profile settings before sharing.',403);
  if(action==='disable'){
    await PassportShare.findOneAndUpdate({owner:ownerId(req)},{$set:{enabled:false,token:newShareToken()}});
    return sendSuccess(res,200,{enabled:false,token:null},'Public sharing disabled; old link invalidated.');
  }
  let share;
  if(action==='enable'){
    share=await PassportShare.findOne({owner:ownerId(req)}).select('+token');
    if(share?.enabled)return sendSuccess(res,200,{enabled:true,token:share.token},'Public sharing is enabled.');
  }
  share=await PassportShare.findOneAndUpdate({owner:ownerId(req)},{$set:{enabled:true,token:newShareToken()}},{upsert:true,new:true,runValidators:true}).select('+token');
  return sendSuccess(res,200,{enabled:true,token:share.token},'New public share link created.');
});
export const publicPassport=wrap(async(req,res)=>{
  if(!validShareToken(req.params.token))throw problem('Public passport not found.',404);
  const share=await PassportShare.findOne({token:req.params.token,enabled:true});
  if(!share)throw problem('Public passport not found.',404);
  const user=await User.findById(share.owner);
  if(!user||user.role!=='student'||!user.isEmailVerified||user.preferences?.publicProofProfile===false)throw problem('Public passport not found.',404);
  const records=await SkillEvidence.find({owner:share.owner,status:'approved'}).select('skill skillKey status reviewedAt').sort({reviewedAt:-1});
  return sendSuccess(res,200,passportView(user,records));
});
