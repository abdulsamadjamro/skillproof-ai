import mongoose from 'mongoose';
import {OpsConfig,OpsRole,OpsGrant,OpsAudit,defaultOps,MODULES,AI_FEATURES,PERMISSIONS} from '../models/Ops.js';
import {sendError} from '../utils/apiResponse.js';
export const isRoot=u=>u?.role==='admin'&&u.isEmailVerified&&!u.signInLocked;
export const problem=(message,status=400)=>Object.assign(new Error(message),{status,statusCode:status});
export function text(v,label,min=1,max=500){if(typeof v!=='string'||v.trim().length<min||v.trim().length>max)throw problem('Invalid '+label+'.');return v.trim()}
export function choice(v,values,label){if(!values.includes(v))throw problem('Invalid '+label+'.');return v}
export function number(v,min,max,label){if(!Number.isInteger(v)||v<min||v>max)throw problem('Invalid '+label+'.');return v}
export function oid(v){if(typeof v!=='string'||!/^[0-9a-f]{24}$/i.test(v))throw problem('Invalid record ID.');return v}
export function date(v){const d=new Date(v);if(typeof v!=='string'||!Number.isFinite(+d))throw problem('Invalid date.');return d}
export const sid=x=>String(x?._id||x),same=(a,b)=>sid(a)===sid(b);
export async function access(u){if(!u?.isEmailVerified||u.signInLocked)return {root:false,permissions:[]};if(isRoot(u))return {root:true,permissions:PERMISSIONS};const g=await OpsGrant.findOne({owner:u._id,active:true,expiresAt:{$gt:new Date()}});const role=g&&await OpsRole.findOne({_id:g.role,active:true});return {root:false,permissions:role?.permissions.filter(p=>PERMISSIONS.includes(p))||[],role:role?.name||null,expiresAt:g?.expiresAt||null}}
export async function audit(actor,action,target,reason,meta={},outcome='success'){return OpsAudit.create({actor:actor?._id||actor||null,action,target:String(target||'').slice(0,100),reason:String(reason||'').slice(0,500),outcome,meta})}
export async function config(){const c=await OpsConfig.findOne({key:'platform'})||new OpsConfig({key:'platform',data:defaultOps()});const d=defaultOps();c.data={...d,...c.data,modules:{...d.modules,...c.data.modules},ai:{...d.ai,...c.data.ai}};return c}
export const runtimeMetrics=new Map();
const safeGroups=['auth','profiles','passport','assessment','career','learning','connect','opportunities','applications','ai','university','admin','subscriptions','payments','contact','ops','health','intelligence','platform'];
export function observe(req,res,next){const originalPath=req.path,group=safeGroups.includes(req.path.split('/')[1])?req.path.split('/')[1]:'other',start=Date.now();res.on('finish',()=>{const m=runtimeMetrics.get(group)||{requests:0,errors:0,clientErrors:0,totalMs:0};m.requests++;m.errors+=res.statusCode>=500?1:0;m.clientErrors+=res.statusCode>=400&&res.statusCode<500?1:0;m.totalMs+=Date.now()-start;runtimeMetrics.set(group,m);if(group==='auth'&&originalPath==='/auth/login'&&req.method==='POST'&&mongoose.connection.readyState===1){audit(req.opsLoginActor||null,'auth.login','auth',res.statusCode===200?'Successful sign-in':'Unsuccessful sign-in',{status:res.statusCode},res.statusCode===200?'success':'denied').catch(()=>{})}});next()}
export function validateConfig(input,old=defaultOps()){if(!input||typeof input!=='object'||Array.isArray(input))throw problem('Invalid configuration.');const d={...old,modules:{...old.modules},ai:{...old.ai}};
 for(const k of Object.keys(input))if(!['maintenance','maintenanceMessage','maintenanceStart','maintenanceEnd','modules','ai','playgroundDailyLimit','retentionDays'].includes(k))throw problem('Unknown configuration field.');
 for(const k of ['modules','ai'])if(input[k]!==undefined){if(!input[k]||typeof input[k]!=='object'||Array.isArray(input[k]))throw problem('Invalid feature controls.');for(const [f,v] of Object.entries(input[k])){if(!(k==='modules'?MODULES:AI_FEATURES).includes(f)||typeof v!=='boolean')throw problem('Invalid feature flag.');d[k][f]=v}}
 if(input.maintenance!==undefined){if(typeof input.maintenance!=='boolean')throw problem('Invalid maintenance flag.');d.maintenance=input.maintenance}
 if(input.maintenanceMessage!==undefined)d.maintenanceMessage=text(input.maintenanceMessage,'maintenance message',3,200);
 for(const k of ['maintenanceStart','maintenanceEnd'])if(input[k]!==undefined)d[k]=input[k]===null?null:date(input[k]).toISOString();
 if(d.maintenanceEnd&&(!d.maintenanceStart||Date.parse(d.maintenanceEnd)<=Date.parse(d.maintenanceStart)))throw problem('Maintenance end must follow start.');
 if(input.playgroundDailyLimit!==undefined)d.playgroundDailyLimit=number(input.playgroundDailyLimit,0,50,'daily limit');
 if(input.retentionDays!==undefined)d.retentionDays=number(input.retentionDays,30,365,'retention target');
 return d}
export function maintenance(d){const n=Date.now();return d.maintenance&&(!d.maintenanceStart||n>=Date.parse(d.maintenanceStart))&&(!d.maintenanceEnd||n<Date.parse(d.maintenanceEnd))}
export async function writeConfig(d,u,reason,c=null){c=c||await config();c.history.push({at:new Date(),actor:u._id,reason,data:c.data});c.history=c.history.slice(-20);c.data=validateConfig(d,c.data);c.markModified('data');await c.save();return c}
export async function gate(req,res,next){if(mongoose.connection.readyState!==1)return next();const p=req.path.toLowerCase(),group=p.split('/')[1];if(['auth','health','ops','payments','contact','admin'].includes(group))return next();
 try{const {data:d}=await config();if(maintenance(d)&&req.method!=='GET')return sendError(res,503,d.maintenanceMessage);
 if(MODULES.includes(group)&&d.modules[group]===false)return sendError(res,503,'This module is temporarily disabled.');
 if(req.method==='POST'){let f=group==='ai'?p.split('/')[2]:group==='assessment'&&(/\/ai-feedback$/.test(p)||p==='/assessment/attempts'&&req.body?.source==='ai')?'assessment':group==='career'&&p==='/career/ai-plan'?'career':['learning','connect'].includes(group)&&p==='/'+group+'/ai'?group:null;if(f&&d.ai[f]===false)return sendError(res,503,'This AI feature is temporarily disabled.')}
 return next()}catch(e){return next(e)}}
