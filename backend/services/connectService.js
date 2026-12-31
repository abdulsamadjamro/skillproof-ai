import {ConnectProfile,ConnectConnection,ConnectThread,ConnectNotice,ConnectTeam,ConnectEvent,ConnectSession,defaultPreferences} from '../models/Connect.js';
import {CareerOrganization,CareerProfile,CareerAssignment,CareerCohort,CareerMembership} from '../models/Career.js';
import {Application} from '../models/Application.js';
import {LearningProgress,LearningSession} from '../models/Learning.js';
import {AssessmentAttempt} from '../models/AssessmentAttempt.js';
import {User} from '../models/User.js';
import {problem} from './passportService.js';
import {id,idOf,same,verifiedEmail,skillsFor} from './careerService.js';
export const now=()=>new Date(),ids=x=>x.map(idOf),pair=(a,b)=>[idOf(a),idOf(b)].sort().join(':'),exists=(arr,v)=>arr.some(x=>same(x,v)),member=(x,u)=>x.members.find(m=>same(m.user,u)),activeMembers=x=>x.members.filter(m=>m.status==='active'),isActive=(x,u)=>member(x,u)?.status==='active';
export async function profile(owner){return ConnectProfile.findOneAndUpdate({owner},{$setOnInsert:{owner,data:defaultPreferences()}},{upsert:true,new:true,setDefaultsOnInsert:true})}
export async function eligible(u,p){if(!u||!u.isEmailVerified||p?.restricted)return false;if(['company','university'].includes(u.role))return !!await CareerOrganization.exists({owner:u._id,role:u.role,status:'approved',...(u.role==='university'?{institution:u.universityId}: {})});return ['student','admin'].includes(u.role)}
export async function guard(u){verifiedEmail(u);const p=await profile(u._id);if(!await eligible(u,p))throw problem('Connect access requires a verified account, organization approval where applicable, and no active restriction.',403);return p}
export async function blocked(a,b){const rows=await ConnectProfile.find({owner:{$in:[a,b]}}).select('owner data.blocked');return rows.some(p=>exists(p.data.blocked||[],same(p.owner,a)?b:a))}
export async function allowPair(a,b,{connection=false,discoverable=false}={}){
 if(same(a,b))throw problem('Choose another account.');const u=await User.findById(b),p=await ConnectProfile.findOne({owner:b});
 if(!p||!await eligible(u,p)||await blocked(a,b)||discoverable&&!p.data.discoverable)throw problem('This participant is unavailable.',404);
 if(connection&&!await ConnectConnection.exists({pair:pair(a,b),status:'accepted'}))throw problem('An accepted connection is required.',403);
 return {u,p}
}
export async function person(owner,viewer,{includeSkills=false}={}){
 const p=await ConnectProfile.findOne({owner}),u=await User.findById(owner).select('role isEmailVerified');if(!p||!u||!await eligible(u,p)||viewer&&!same(owner,viewer)&&await blocked(owner,viewer))return null;
 return {id:idOf(owner),alias:p.data.alias||'Private member',headline:p.data.headline||'',bio:p.data.bio||'',role:u.role,skills:p.data.skills||[],verified:includeSkills&&p.data.shareVerified&&u.role==='student'?await skillsFor(owner):[],trust:['company','university'].includes(u.role)?'Platform-reviewed organization':u.role==='admin'?'Platform staff':'Email verified'};
}
export async function requireThread(user,key,{invite=false}={}){
 const t=await ConnectThread.findOne({_id:id(key),'members.user':user._id});if(!t)throw problem('Conversation not found.',404);
 const m=member(t,user._id);if(m?.status!=='active'&&!(invite&&m?.status==='invited'))throw problem('Conversation not found.',404);
 const others=activeMembers(t).filter(x=>!same(x.user,user._id));for(const x of others)await allowPair(user._id,x.user,{connection:t.kind==='direct'});
 return t;
}
export async function teamAccess(user,key,{pending=false}={}){
 const t=await ConnectTeam.findOne({_id:id(key),status:'active'});if(!t)throw problem('Team not found.',404);const m=member(t,user._id);
 if(!m||m.status!=='active'&&!(pending&&['invited','requested'].includes(m.status)))throw problem('Team not found.',404);
 for(const x of activeMembers(t).filter(x=>!same(x.user,user._id)))await allowPair(user._id,x.user);
 return t
}
export async function notice(owner,category,title,detail,path,key,priority='normal'){
 const p=await profile(owner);if(p.data.notifications[category]===false)return;
 await ConnectNotice.updateOne({owner,key},{$setOnInsert:{owner,key,category,title,detail,path,priority,status:'unread'}},{upsert:true}).catch(e=>{if(e.code!==11000)throw e})
}
export async function calendarRows(user){
 const u=user._id,out=[],push=(id,title,kind,start,end,path,extra={})=>{if(!start||!Number.isFinite(+new Date(start)))return;out.push({id,title,kind,start:new Date(start),end:end?new Date(end):new Date(+new Date(start)+30*60000),path,...extra})};
 const events=await ConnectEvent.find({status:'scheduled',$or:[{owner:u},{participants:{$elemMatch:{user:u,status:'accepted'}}}]}).sort({start:1}).limit(80);
 for(const e of events){if(!same(e.owner,u)&&await blocked(u,e.owner))continue;const p=await ConnectProfile.findOne({owner:e.owner});const ou=await User.findById(e.owner);if(!await eligible(ou,p))continue;push(idOf(e),e.title,e.kind,e.start,e.end,'/connect-events',{reminderMinutes:e.reminderMinutes||30});
 if(e.recurrence==='weekly')for(let i=1;i<=4;i++)push(idOf(e)+'-week-'+i,e.title,e.kind,+e.start+i*7*86400000,+e.end+i*7*86400000,'/connect-events',{reminderMinutes:e.reminderMinutes||30})}
 const teams=await ConnectTeam.find({status:'active',members:{$elemMatch:{user:u,status:'active'}}}).limit(40);for(const t of teams){try{await teamAccess(user,idOf(t))}catch{continue}for(const task of t.tasks)if(same(task.assignee,u)&&task.status!=='done'&&task.due)push(idOf(task),task.title,'team deadline',task.due,null,'/connect-teams');for(const m of t.milestones)if(!m.done)push(idOf(m),m.title,'milestone',m.due,null,'/connect-teams')}
 if(user.role==='student'||user.role==='company'){
 const apps=await Application.find({...(user.role==='student'?{studentId:u}:{companyId:u,consentAt:{$exists:true},status:{$in:['Submitted','Under Review','Shortlisted','Interviewing','Offer','Selected']}})}).populate('opportunityId','title').limit(80);
 for(const a of apps){if(a.status==='Withdrawn'||a.status==='Rejected')continue;if(user.role==='student'&&!await CareerOrganization.exists({owner:a.companyId,status:'approved'}))continue;
 for(const i of a.interviews||[])if(['invited','accepted'].includes(i.status))push(idOf(i),'Interview: '+(a.opportunityId?.title||'Application'),'interview',i.date,null,user.role==='student'?'/career':'/recruitment',{reminderMinutes:60})}}
 if(user.role==='student'){
 const p=await CareerProfile.findOne({owner:u});for(const g of p?.goals||[])if(!g.done&&g.due)push(idOf(g),g.title,'career goal',g.due,null,'/career');
 const attempts=await AssessmentAttempt.find({owner:u,status:'in_progress'}).select('category deadlineAt').limit(10);for(const a of attempts)push(idOf(a),'Assessment deadline: '+a.category,'assessment',a.deadlineAt,null,'/assessments');
 const assignments=await CareerAssignment.find({student:u,status:'assigned',due:{$ne:null}}).select('title due').limit(80);for(const a of assignments)push(idOf(a),a.title,'assessment assignment',a.due,null,'/career');
 const learning=await LearningProgress.findOne({owner:u});for(const t of learning?.data?.tasks||[])if(t.due&&!t.done)push(t.id,t.title,'learning task',t.due,null,'/learning');
 const sessions=await LearningSession.find({$or:[{student:u},{mentor:u}],status:{$in:['requested','accepted']}}).limit(60);for(const s of sessions)push(idOf(s),s.topic,'mentorship',s.date,null,'/learning');
 }
 return out.sort((a,b)=>+a.start-+b.start).slice(-250)
}
export function conflicts(rows){const future=rows.filter(x=>+x.end>Date.now()),pairs=[];for(let i=0;i<future.length;i++){const a=future[i];for(let j=i+1;j<future.length&&+future[j].start<+a.end;j++){const b=future[j];if(+b.end>+a.start)pairs.push({a:a.id,b:b.id,label:a.title+' overlaps '+b.title});if(pairs.length>=30)return pairs}}return pairs}
