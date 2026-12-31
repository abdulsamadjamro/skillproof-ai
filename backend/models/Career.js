import mongoose from 'mongoose';
const {Schema}=mongoose, oid=Schema.Types.ObjectId, ref=(model)=>({type:oid,ref:model});
const history=new Schema({action:String,at:{type:Date,default:Date.now},actor:ref('User'),note:{type:String,maxlength:1000,default:''}},{_id:false});
const goal=new Schema({title:{type:String,required:true,maxlength:160},due:Date,done:{type:Boolean,default:false}});
const careerProfileSchema=new Schema({
 owner:{...ref('User'),required:true,unique:true},skills:[String],interests:[String],location:{type:String,default:''},workMode:{type:String,enum:['any','remote','onsite','hybrid'],default:'any'},experience:{type:String,maxlength:500,default:''},
 discoverable:{type:Boolean,default:false,index:true},campusConsent:{type:Boolean,default:false},bookmarks:[{type:oid,ref:'Opportunity'}],goals:[goal],aiPlan:{type:Schema.Types.Mixed,default:null}
},{timestamps:true});
export const CareerProfile=mongoose.model('CareerProfile',careerProfileSchema);
const orgSchema=new Schema({
 owner:{...ref('User'),required:true,unique:true},role:{type:String,enum:['company','university'],required:true},institution:ref('UniversityInstitution'),name:{type:String,required:true,maxlength:120},website:{type:String,maxlength:500},description:{type:String,maxlength:1000},
 status:{type:String,enum:['pending','approved','rejected','restricted'],default:'pending',index:true},reviewNote:{type:String,default:''},history:[history]
},{timestamps:true});
export const CareerOrganization=mongoose.model('CareerOrganization',orgSchema);
const reportSchema=new Schema({
 reporter:{...ref('User'),required:true,index:true},opportunity:{...ref('Opportunity')},organization:ref('User'),category:{type:String,enum:['scam','misleading','discrimination','privacy','other'],required:true},description:{type:String,required:true,maxlength:1500},status:{type:String,enum:['open','resolved','dismissed'],default:'open',index:true},resolution:String,history:[history]
},{timestamps:true});
export const CareerReport=mongoose.model('CareerReport',reportSchema);
const cohortSchema=new Schema({
 owner:{...ref('User'),required:true,index:true},institution:{...ref('UniversityInstitution'),required:true,index:true},name:{type:String,required:true,maxlength:100},department:{type:String,required:true,maxlength:100},batch:{type:String,required:true,maxlength:50},joinCode:{type:String,required:true,unique:true},active:{type:Boolean,default:true}
},{timestamps:true});
export const CareerCohort=mongoose.model('CareerCohort',cohortSchema);
const memberSchema=new Schema({student:{...ref('User'),required:true,index:true},cohort:{...ref('CareerCohort'),required:true,index:true},institution:{...ref('UniversityInstitution'),required:true,index:true},active:{type:Boolean,default:true},joinedAt:{type:Date,default:Date.now},leftAt:Date},{timestamps:true});
memberSchema.index({student:1,cohort:1},{unique:true});
memberSchema.index({student:1,institution:1,active:1},{unique:true,partialFilterExpression:{active:true}});
export const CareerMembership=mongoose.model('CareerMembership',memberSchema);
const assignmentSchema=new Schema({
 owner:{...ref('User'),required:true,index:true},student:{...ref('User'),required:true,index:true},cohort:ref('CareerCohort'),application:ref('Application'),title:{type:String,required:true,maxlength:120},category:{type:String,required:true},difficulty:{type:String,enum:['beginner','intermediate','advanced','expert','master'],required:true},due:Date,description:{type:String,maxlength:1000,default:''},
 status:{type:String,enum:['assigned','submitted','reviewed','cancelled'],default:'assigned',index:true},attempt:ref('AssessmentAttempt'),reviewNote:{type:String,default:''},submittedAt:Date,reviewedAt:Date,history:[history]
},{timestamps:true});
export const CareerAssignment=mongoose.model('CareerAssignment',assignmentSchema);
