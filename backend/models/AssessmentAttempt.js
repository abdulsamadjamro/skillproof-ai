import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 owner:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
 category:{type:String,required:true},difficulty:{type:String,required:true},currentDifficulty:{type:String,required:true},
 mode:{type:String,enum:['practice','diagnostic','formal'],required:true},
 source:{type:String,enum:['bank','ai'],default:'bank'},status:{type:String,enum:['in_progress','completed','expired','abandoned'],default:'in_progress'},
 startedAt:{type:Date,required:true},deadlineAt:{type:Date,required:true},finishedAt:Date,
 targetCount:{type:Number,required:true},currentIndex:{type:Number,default:0},
 // Server-side snapshots, including answer keys. Never serialize the raw document to a browser.
 pool:{type:[mongoose.Schema.Types.Mixed],default:[]},questions:{type:[mongoose.Schema.Types.Mixed],default:[]},
 answers:{type:[mongoose.Schema.Types.Mixed],default:[]},
 draft:{type:String,default:''},flags:{type:[mongoose.Schema.Types.Mixed],default:[]},
 reviewStatus:{type:String,enum:['not_required','pending','reviewed'],default:'not_required'},
 review:{type:mongoose.Schema.Types.Mixed,default:null},
 aiFeedback:{type:mongoose.Schema.Types.Mixed,default:null},
},{timestamps:true});
schema.index({owner:1,status:1},{unique:true,partialFilterExpression:{status:'in_progress'}});
schema.index({owner:1,category:1,mode:1,startedAt:-1});
export const AssessmentAttempt=mongoose.model('AssessmentAttempt',schema);
