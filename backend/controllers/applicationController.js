import {Application} from '../models/Application.js';
import {Opportunity} from '../models/Opportunity.js';
import {CareerProfile,CareerOrganization} from '../models/Career.js';
import {parsePagination} from '../utils/pagination.js';
import {sendSuccess,sendError} from '../utils/apiResponse.js';
import {approvedOrg,verifiedEmail,skillsFor,matchOpportunity,https,evt,transitions} from '../services/careerService.js';
import {problem,skillKey} from '../services/passportService.js';
export async function applyToOpportunity(req,res,next){try{
 verifiedEmail(req.user);const {opportunityId,coverNote='',resumeLink='',consent}=req.body;
 if(consent!==true)throw problem('Confirm sharing your application, contact email and verified skill summary with this employer.');
 const opp=await Opportunity.findById(opportunityId);
 if(!opp||opp.status!=='open'||!await CareerOrganization.exists({owner:opp.companyId,role:'company',status:'approved'}))throw problem('This opportunity is unavailable or its employer is not approved.',404);
 if(await Application.exists({studentId:req.user._id,opportunityId:opp._id}))throw problem('You have already applied to this opportunity.',409);
 const verified=await skillsFor(req.user._id),p=await CareerProfile.findOne({owner:req.user._id}),match=matchOpportunity(opp,verified,p?.skills||[],p||{});
 if(!match.verifiedRequirementMet)throw problem('This listing requires reviewer-approved evidence for every listed skill. Open your SkillProof Passport or choose another listing.',409);
 const a=await Application.create({studentId:req.user._id,studentName:req.user.name,email:req.user.email,opportunityId:opp._id,companyId:opp.companyId,universityId:req.user.universityId||null,resumeLink:https(resumeLink,'Resume link'),coverNote,matchScore:match.score,matchBasis:'career-v1',consentAt:new Date(),sharedSkills:verified,status:'Submitted',nextStep:'Awaiting employer review',history:[evt(req.user._id,'Submitted','Student consented to application sharing')]});
 return sendSuccess(res,201,a,'Application submitted successfully.');
}catch(e){if(e.code===11000)return sendError(res,409,'You have already applied to this opportunity.');next(e)}}
export async function listApplications(req,res,next){try{
 const {page,limit,skip}=parsePagination(req.query),{status,opportunityId}=req.query,filter={};
 if(req.user.role==='student')filter.studentId=req.user._id;
 else if(req.user.role==='company'){await approvedOrg(req.user);filter.companyId=req.user._id;filter.consentAt={$ne:null}}
 else if(req.user.role!=='admin')throw problem('Unauthorized role.',403);
 if(status&&status!=='All')filter.status=status;if(opportunityId)filter.opportunityId=opportunityId;
 const [items,total]=await Promise.all([Application.find(filter).populate('opportunityId','title companyName type stipend location').sort({createdAt:-1}).skip(skip).limit(limit),Application.countDocuments(filter)]);
 const data=await Promise.all(items.map(async a=>{const x=a.toObject();if(x.matchBasis!=='career-v1'||req.user.role!=='student')delete x.matchScore;
 if(req.user.role==='company'){if(a.status==='Withdrawn'){delete x.studentId;delete x.email;delete x.coverNote;delete x.resumeLink;delete x.sharedSkills;delete x.interviews;x.history=(x.history||[]).map(h=>({action:h.action,at:h.at}));x.nextStep='Withdrawn';x.studentName='Withdrawn applicant'}else {const current=new Set((await skillsFor(a.studentId)).map(skillKey));x.sharedSkills=(x.sharedSkills||[]).filter(s=>current.has(skillKey(s)))}}return x}));
 return sendSuccess(res,200,data,'Applications fetched.',{page,limit,total,totalPages:Math.ceil(total/limit)||1});
}catch(e){next(e)}}
export async function updateApplicationStatus(req,res,next){try{
 const {status,nextStep}=req.body,a=await Application.findById(req.params.id);if(!a)throw problem('Application not found.',404);
 if(req.user.role==='student'){if(!a.studentId.equals(req.user._id))throw problem('You may only update your own applications.',403);if(status!=='Withdrawn'||['Withdrawn','Rejected','Selected'].includes(a.status))throw problem('Only active applications can be withdrawn.',409)}
 else if(req.user.role==='company'){await approvedOrg(req.user);if(!a.companyId.equals(req.user._id)||!a.consentAt)throw problem('You may only manage your own consenting applications.',403);if(!(transitions[a.status]||[]).includes(status))throw problem('This application stage transition is not allowed.',409)}
 else if(req.user.role==='admin'){if(!(transitions[a.status]||[]).includes(status))throw problem('This application stage transition is not allowed.',409)}
 else throw problem('Forbidden.',403);
 if(nextStep!==undefined&&(typeof nextStep!=='string'||nextStep.trim().length>1000))throw problem('Feedback must be at most 1,000 characters.');
 const label=nextStep?.trim()||status;
 const r=await Application.findOneAndUpdate({_id:a._id,status:a.status},{$set:{status,nextStep:label},$push:{history:evt(req.user._id,status,label)}},{new:true});
 if(!r)throw problem('Application stage changed. Refresh and retry.',409);
 if(status==='Withdrawn')await Application.updateOne({_id:a._id},{$set:{'interviews.$[i].status':'cancelled'}},{arrayFilters:[{'i.status':{$in:['invited','accepted']}}]});
 return sendSuccess(res,200,{id:String(r._id),status:r.status},'Application status updated.');
}catch(e){next(e)}}
export async function deleteApplication(req,res,next){try{
 const a=await Application.findById(req.params.id);if(!a)throw problem('Application not found.',404);
 if(req.user.role==='student'){req.body={status:'Withdrawn'};return updateApplicationStatus(req,res,next)}
 if(req.user.role!=='admin')throw problem('Forbidden.',403);
 await a.deleteOne();return sendSuccess(res,200,{deletedId:a._id},'Application removed by administrator.');
}catch(e){next(e)}}
