import {categories,levels,starterQuestions,rubric} from '../../shared/assessmentBank.js';
import {randomInt,randomUUID} from 'node:crypto';
import {problem} from './passportService.js';
export {categories,levels,starterQuestions};
export const formats=['mcq','short','scenario','code','project'];
export const modes=['practice','diagnostic','formal'];
export const categoryOf=id=>categories.find(c=>c.id===id);
export function shuffle(values){const a=[...values];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const text=(v,min,max,label)=>{if(typeof v!=='string'||v.trim().length<min||v.trim().length>max)throw problem(label+' must be '+min+'–'+max+' characters.');return v.trim()};
export function validateQuestion(b,forced={}){
 if(!b||typeof b!=='object')throw problem('Invalid question.');
 const category=forced.category||b.category,difficulty=forced.difficulty||b.difficulty,format=b.format;
 if(!categoryOf(category)||!levels.includes(difficulty)||!formats.includes(format))throw problem('Invalid category, level or format.');
 const prompt=text(b.prompt,8,1800,'Question'),explanation=text(b.explanation,5,1500,'Explanation or rubric guidance');
 let options=[],correctIndex=-1;
 if(format==='mcq'){
   if(!Array.isArray(b.options)||b.options.length!==4)throw problem('MCQs require four options.');
   options=b.options.map(v=>text(v,1,300,'Option'));if(new Set(options.map(v=>v.toLowerCase())).size!==4)throw problem('Options must be distinct.');
   if(!Number.isInteger(b.correctIndex)||b.correctIndex<0||b.correctIndex>3)throw problem('Correct option must be 0–3.');
   correctIndex=b.correctIndex;
 }
 return {category,difficulty,format,prompt,options,correctIndex,explanation,rubric:format==='mcq'?[]:rubric.map(r=>({...r}))};
}
export function snapshot(q){const x=q.toObject?q.toObject():q;return {...validateQuestion(x),id:String(x.id||x._id||randomUUID()),source:x.source||'admin'}}
export const dedupe=qs=>{const seen=new Set();return qs.filter(q=>{const k=q.prompt.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();if(seen.has(k))return false;seen.add(k);return true})};
export function chooseQuestion(pool,used,difficulty){const remaining=pool.filter(q=>!used.some(a=>a.id===q.id));if(!remaining.length)return null;const rank=levels.indexOf(difficulty),dist=q=>Math.abs(levels.indexOf(q.difficulty)-rank);const min=Math.min(...remaining.map(dist));return shuffle(remaining.filter(q=>dist(q)===min))[0]}
export function advanceDifficulty(current,q,response){if(q.format!=='mcq'||response==='')return current;return levels[Math.max(0,Math.min(levels.length-1,levels.indexOf(q.difficulty)+(Number(response)===q.correctIndex?1:-1)))]}
export function validateResponse(q,value){if(typeof value!=='string')throw problem('Answer must be text.');if(value.length>4000)throw problem('Answer exceeds 4,000 characters.');if(q.format==='mcq'&&value!==''&&!/^[0-3]$/.test(value))throw problem('Choose one listed option.');return value.trim()}
export function gradeAnswer(q,response){return {questionId:q.id,response,score:q.format==='mcq'?(response!==''&&Number(response)===q.correctIndex?100:0):response.trim()===''?0:null,method:q.format==='mcq'?'objective':response.trim()===''?'skipped':'ungraded',answeredAt:new Date()}}
export function questionView(q){return {id:q.id,format:q.format,prompt:q.prompt,options:q.options,difficulty:q.difficulty,rubric:q.rubric}}
export function report(a){
 const answers=a.answers||[],graded=answers.filter(x=>Number.isFinite(x.score));
 const objective=answers.filter(x=>x.method==='objective'),subjective=answers.filter(x=>x.method!=='objective');
 const score=a.status==='completed'&&answers.length===a.targetCount&&graded.length===answers.length?Math.round(graded.reduce((s,x)=>s+x.score,0)/a.targetCount):null;
 const objectiveScore=objective.length?Math.round(objective.reduce((s,x)=>s+x.score,0)/objective.length):null;
 return {score,objectiveScore,objectiveCorrect:objective.filter(x=>x.score===100).length,objectiveCount:objective.length,pendingSubjective:subjective.filter(x=>x.score===null).length,answered:answers.length,targetCount:a.targetCount,
 passed:a.mode==='formal'&&a.reviewStatus==='reviewed'&&score!==null?score>=70:null};
}
export function attemptView(a,{reviewer=false,summary=false}={}){
 const finished=a.status!=='in_progress',r=report(a),canReveal=finished&&a.mode!=='formal';
 const view={id:String(a._id),category:a.category,difficulty:a.difficulty,currentDifficulty:a.currentDifficulty,mode:a.mode,source:a.source,status:a.status,startedAt:a.startedAt,deadlineAt:a.deadlineAt,finishedAt:a.finishedAt,currentIndex:a.currentIndex,targetCount:a.targetCount,answeredCount:a.answers.length,report:r,reviewStatus:a.reviewStatus,review:finished?a.review||null:null,flagCount:a.flags?.length||0,aiFeedback:finished?a.aiFeedback||null:null};
 if(summary)return view;
 if(!finished){view.currentQuestion=questionView(a.questions[a.currentIndex]);view.draft=a.draft;view.progress=a.questions.slice(0,a.currentIndex+1).map(q=>({difficulty:q.difficulty,format:q.format}));}
 else {
  view.results=a.answers.map((x,i)=>({question:questionView(a.questions[i]),response:x.response,score:x.score,method:x.method,criteria:x.criteria||null,...(canReveal||reviewer?{explanation:a.questions[i].explanation,correctIndex:a.questions[i].format==='mcq'?a.questions[i].correctIndex:null}:{})}));
  if(reviewer){view.flags=a.flags;view.owner={id:String(a.owner?._id||a.owner),name:a.owner?.name||'Student'};}
 }
 return view;
}
