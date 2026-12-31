import mongoose from 'mongoose';

export const evidenceStatuses=['pending','approved','rejected','withdrawn','revoked'];
export const evidenceTypes=['project','certificate','repository','portfolio','other'];
const auditSchema=new mongoose.Schema({
  action:{type:String,required:true,enum:['submitted','approved','rejected','withdrawn','revoked']},
  at:{type:Date,required:true},
  actor:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  note:{type:String,maxlength:1000,default:''}
},{_id:false});
const evidenceSchema=new mongoose.Schema({
  owner:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
  skill:{type:String,required:true,maxlength:80,trim:true},
  skillKey:{type:String,required:true,maxlength:160,index:true},
  type:{type:String,required:true,enum:evidenceTypes},
  title:{type:String,required:true,maxlength:140,trim:true},
  description:{type:String,required:true,maxlength:2000,trim:true},
  url:{type:String,default:'',maxlength:1500},
  file:{name:{type:String,maxlength:120},mime:{type:String},size:{type:Number},data:{type:Buffer,select:false}},
  source:{type:String,enum:['manual','assessment'],default:'manual'},
  assessmentAttemptId:{type:mongoose.Schema.Types.ObjectId,ref:'AssessmentAttempt'},
  learningLabId:{type:String,unique:true,sparse:true},
  status:{type:String,enum:evidenceStatuses,default:'pending',index:true},
  reviewNote:{type:String,maxlength:1000,default:''},
  reviewedAt:{type:Date,default:null},
  reviewedBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null},
  history:{type:[auditSchema],default:[]}
},{timestamps:true});
evidenceSchema.index({owner:1,status:1,createdAt:-1});
evidenceSchema.index({assessmentAttemptId:1},{unique:true,sparse:true});
evidenceSchema.index({status:1,createdAt:1});
export const SkillEvidence=mongoose.model('SkillEvidence',evidenceSchema);
