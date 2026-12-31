import React,{useState,useEffect,useRef} from 'react';
import {request} from './client';
import {CareerPage} from '../premium/CareerUI';
const base='/career/';
const routes={
 createJob:['POST',()=>'/opportunities'],changeJob:['PATCH',b=>'/opportunities/'+b.id],
 profile:['PATCH','profile'],bookmark:['PATCH',b=>'bookmarks/'+b.id],goal:['POST','goals'],ai:['POST','ai-plan'],apply:['POST',()=>'/applications'],stage:['PATCH',b=>'/applications/'+b.id+'/status'],report:['POST','reports'],
 organization:['POST','organization'],reviewOrg:['PATCH',b=>'trust/organization/'+b.id],reviewReport:['PATCH',b=>'trust/report/'+b.id],inviteInterview:['POST',b=>'applications/'+b.id+'/interviews'],respondInterview:['PATCH',b=>'applications/'+b.id+'/interviews/'+b.interview+'/respond'],interviewFeedback:['PATCH',b=>'applications/'+b.id+'/interviews/'+b.interview+'/feedback'],
 cohort:['POST','cohorts'],cohortChange:['PATCH',b=>'cohorts/'+b.id],join:['POST','cohorts/join'],leave:['DELETE',b=>'memberships/'+b.id],assign:['POST','assignments'],submitAssignment:['POST',b=>'assignments/'+b.id+'/submit'],reviewAssignment:['PATCH',b=>'assignments/'+b.id],
};
export function RealCareer({role}){const [data,setData]=useState(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');const generation=useRef(0);
 const endpoint=base+({student:'student',company:'employer',university:'campus',admin:'trust'}[role]);
 async function refresh(){const g=++generation.current;setLoading(true);try{const r=await request(endpoint);if(g===generation.current)setData({role,value:r.data})}catch(e){if(g===generation.current){setError(e.message);setData(null)}}finally{if(g===generation.current)setLoading(false)}}
 useEffect(()=>{setData(null);setMessage('');setError('');refresh();return()=>{generation.current++}},[role]);
 async function act(action,b){setBusy(true);setError('');setMessage('');try{const [method,path]=routes[action],p=typeof path==='function'?path(b):path;const r=await request(p.startsWith('/')?p:base+p,{method,body:b});setMessage(r.message||'Saved.');await refresh();return true}catch(e){setError(e.message);return false}finally{setBusy(false)}}
 async function discover(skill){setError('');try{return (await request(base+'discover?skill='+encodeURIComponent(skill))).data}catch(e){setError(e.message);return []}}
 return <CareerPage {...{role,act,busy,message,discover}} error={error} loading={loading} d={data?.role===role?data.value:null} refresh={refresh}/>}
