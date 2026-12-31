import {CareerProfile,CareerOrganization,CareerMembership,CareerCohort} from '../models/Career.js';
import {SkillEvidence} from '../models/SkillEvidence.js';
import {AssessmentAttempt} from '../models/AssessmentAttempt.js';
import {User} from '../models/User.js';
import {problem,skillKey,verifiedSkills} from './passportService.js';
import {report} from './assessmentService.js';
export const idOf=x=>String(x?._id||x||'');
export const same=(x,y)=>idOf(x)===idOf(y);
export const validId=x=>typeof x==='string'&&/^[a-f0-9]{24}$/i.test(x);
export function id(x){if(!validId(x))throw problem('Invalid identifier.');return x}
export function txt(v,label,min=1,max=160){if(typeof v!=='string'||v.trim().length<min||v.trim().length>max)throw problem(label+' must be '+min+'–'+max+' characters.');return v.trim()}
export function texts(v,label,max=20){if(!Array.isArray(v)||v.length>max)throw problem(label+' must have at most '+max+' items.');return [...new Map(v.map(x=>{const s=txt(x,label,1,80);return [skillKey(s),s]})).values()]}
export function https(v,label='Link'){if(v===''||v==null)return '';const s=txt(v,label,8,500);try{const u=new URL(s);if(u.protocol!=='https:'||u.username||u.password||!u.hostname)throw Error();return u.toString()}catch{throw problem(label+' must be an HTTPS URL without embedded credentials.')}}
export function future(v,label,maxDays=365){const d=new Date(v);if(typeof v!=='string'||!Number.isFinite(+d)||+d<Date.now()+60000||+d>Date.now()+maxDays*86400000)throw problem(label+' must be a future date within '+maxDays+' days.');return d}
export const evt=(actor,action,note='')=>({actor,action,note,at:new Date()});
export function verifiedEmail(user){if(!user.isEmailVerified)throw problem('Verify your email before using this action.',403)}
export async function approvedOrg(user){verifiedEmail(user);const org=await CareerOrganization.findOne({owner:user._id,role:user.role,status:'approved'});if(!org)throw problem('Organization approval is required. Open Organization verification in your career workspace.',403);if(user.role==='university'&&(!user.universityId||!same(org.institution,user.universityId)))throw problem('Institution binding required.',403);return org}
export async function getProfile(owner){return await CareerProfile.findOneAndUpdate({owner},{$setOnInsert:{owner}},{upsert:true,new:true,setDefaultsOnInsert:true})}
export function profileView(p){return {skills:p.skills||[],interests:p.interests||[],workMode:p.workMode||'any',location:p.location||'',experience:p.experience||'',discoverable:!!p.discoverable,campusConsent:!!p.campusConsent,bookmarks:(p.bookmarks||[]).map(idOf),goals:(p.goals||[]).map(g=>({id:idOf(g),title:g.title,done:g.done,due:g.due})),aiPlan:p.aiPlan||null}}
export async function approvedEvidence(ownerIds){const rows=await SkillEvidence.find({owner:{$in:ownerIds},status:'approved'}).select('owner skill skillKey status reviewedAt');return rows}
export async function skillsFor(owner){return verifiedSkills(await approvedEvidence([owner])).map(s=>s.name)}
export function matchOpportunity(job,verified=[],self=[],prefs={}){
 const vk=new Set(verified.map(skillKey)),sk=new Set(self.map(skillKey)),required=[...new Map((job.requiredSkills||[]).filter(s=>typeof s==='string'&&s.trim()).map(s=>[skillKey(s),s])).values()];
 const matchedVerified=required.filter(s=>vk.has(skillKey(s))),matchedSelf=required.filter(s=>!vk.has(skillKey(s))&&sk.has(skillKey(s))),missing=required.filter(s=>!vk.has(skillKey(s))&&!sk.has(skillKey(s)));
 const mode=String(job.location||'').toLowerCase(),modeMatch=prefs.workMode==='any'||!prefs.workMode?null:prefs.workMode==='remote'?mode.includes('remote'):prefs.workMode==='hybrid'?mode.includes('hybrid'):!mode.includes('remote')&&!mode.includes('hybrid');
 const interestMatch=(prefs.interests||[]).some(x=>[job.domain,job.title,job.type].some(y=>typeof y==='string'&&skillKey(y).includes(skillKey(x))));
 // Score is student-facing skill coverage only, no name, school, geography, demographics or background.
 const score=required.length?Math.round((matchedVerified.length+matchedSelf.length*.6)/required.length*100):null;
 const locationMatch=prefs.location?.trim()?skillKey(job.location||'').includes(skillKey(prefs.location)):null;
 return {score,locationMatch,matchedVerified,matchedSelf,missing,requiredCount:required.length,modeMatch,interestMatch,verifiedRequirementMet:!job.verifiedOnly||required.length>0&&matchedVerified.length===required.length};
}
export function appView(a,{student=false,company=false}={}){
 const j=a.opportunityId?._id?a.opportunityId:null;
 return {id:idOf(a),opportunityId:idOf(a.opportunityId),title:j?.title||'Opportunity',companyName:j?.companyName||'',status:a.status,createdAt:a.createdAt,updatedAt:a.updatedAt,nextStep:a.nextStep||'',history:(a.history||[]).map(h=>({action:h.action,note:h.note,at:h.at})),interviews:(a.interviews||[]).map(i=>({id:idOf(i),date:i.date,method:i.method,details:i.details,status:i.status,studentResponse:i.studentResponse||'',feedback:i.feedback||'',rubric:i.rubric||[]})),...(student?{coverNote:a.coverNote||'',resumeLink:a.resumeLink||'',matchScore:a.matchBasis==='career-v1'?a.matchScore:null}:{}),...(company?{studentId:idOf(a.studentId),studentName:a.studentName||'',coverNote:a.coverNote||'',resumeLink:a.resumeLink||'',email:a.consentAt?a.email:'',sharedSkills:a.consentAt?a.sharedSkills||[]:[],consentAt:a.consentAt||null}:{})};
}
export const transitions={'Submitted':['Under Review','Shortlisted','Rejected'],'Under Review':['Shortlisted','Interviewing','Rejected'],'Shortlisted':['Interviewing','Offer','Rejected'],'Interviewing':['Offer','Rejected'],'Offer':['Selected','Rejected'],'Selected':[],'Rejected':[],'Withdrawn':[]};
export async function assignmentView(a){return {id:idOf(a),title:a.title,description:a.description,category:a.category,difficulty:a.difficulty,due:a.due,status:a.status,attempt:a.attempt?idOf(a.attempt):null,reviewNote:a.reviewNote||'',submittedAt:a.submittedAt,reviewedAt:a.reviewedAt}}
export async function permittedCampusStudent(owner,student,cohort){
 const c=await CareerCohort.findOne({_id:cohort,owner:owner._id,institution:owner.universityId,active:true});
 const consent=await CareerProfile.exists({owner:student,campusConsent:true});
 const member=c&&consent&&await CareerMembership.exists({cohort:c._id,student,active:true});
 if(!member)throw problem('Student is not an actively consenting member of this cohort.',403);return c
}
export async function completedAssessment(student,idValue,category,difficulty){
 const a=await AssessmentAttempt.findOne({_id:id(idValue),owner:student,status:'completed',category,difficulty,mode:{$in:['practice','diagnostic']}});
 if(!a)throw problem('Select your own completed practice or diagnostic assessment matching the assignment.',400);
 return {id:idOf(a),category:a.category,difficulty:a.difficulty,mode:a.mode,finishedAt:a.finishedAt,objectiveScore:report(a).objectiveScore,pendingWritten:report(a).pendingSubjective};
}
