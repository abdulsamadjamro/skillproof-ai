import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 category:{type:String,required:true,index:true},difficulty:{type:String,required:true},
 format:{type:String,enum:['mcq','short','scenario','code','project'],required:true},
 prompt:{type:String,required:true,maxlength:1800},options:[String],correctIndex:{type:Number,default:-1},
 explanation:{type:String,maxlength:1500,default:''},rubric:[{_id:false,label:String,max:Number}],
 status:{type:String,enum:['draft','published','archived'],default:'draft',index:true},formalEligible:{type:Boolean,default:false},
 source:{type:String,enum:['admin','starter'],default:'admin'},starterId:{type:String},author:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}
},{timestamps:true});
schema.index({category:1,status:1,difficulty:1});
schema.index({starterId:1},{unique:true,sparse:true});
export const AssessmentQuestion=mongoose.model('AssessmentQuestion',schema);
