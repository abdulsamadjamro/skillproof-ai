import React,{useEffect,useState,useRef} from 'react';
import {request} from './client';
import {OpsUI,PrivacyUI,exportFile} from '../premium/OpsUI';
const initialAccess={root:false,permissions:[]};
const routePermissions={overview:'overview',users:'users.read',analytics:'analytics',roles:'root',billing:'billing.read',ai:'ai.read',content:'content.read',security:'security.read',system:'system.read',data:'data.manage',review:'root'};
const query=f=>{const q=new URLSearchParams(Object.entries(f).filter(([,v])=>v!==undefined&&v!==''&&v!==null));return q.size?'?'+q.toString():''};
export function useOpsAccess(user){const [access,S]=useState(initialAccess);useEffect(()=>{let active=true;S(initialAccess);if(user?.isEmailVerified)request('/ops/access').then(r=>{if(active&&Array.isArray(r.data?.permissions))S(r.data)}).catch(()=>{});return()=>{active=false}},[user?._id,user?.isEmailVerified]);return access}
export function RealOps(){const [access,A]=useState(initialAccess),[section,S]=useState('overview'),[filters,F]=useState({}),[d,D]=useState(null),[loading,L]=useState(true),[busy,B]=useState(false),[error,E]=useState(''),[message,M]=useState('');const seq=useRef(0);
 const permitted=(a,s)=>routePermissions[s]==='root'?a.root:a.permissions.includes(routePermissions[s]);
 useEffect(()=>{let alive=true;request('/ops/access').then(r=>{if(!alive)return;const a=r.data;A(a);if(!permitted(a,section))S(Object.keys(routePermissions).find(k=>permitted(a,k))||'overview');L(false)}).catch(e=>{if(alive){E(e.message);L(false)}});return()=>{alive=false}},[]);
 async function refresh(){const i=++seq.current;if(!permitted(access,section)){D(null);L(false);return}L(true);try{const r=await request('/ops/section/'+section+query(filters));if(i===seq.current){D(r.data);E('')}}catch(e){if(i===seq.current){D(null);E(e.message)}}finally{if(i===seq.current)L(false)}}
 useEffect(()=>{D(null);refresh();return()=>{seq.current++}},[section,filters,access]);
 function setSection(s){if(s===section||!permitted(access,s))return;D(null);E('');M('');F({});S(s)}
 function setFilters(f){D(null);F(f)}
 async function act(action,body){B(true);E('');M('');try{const r=await request('/ops/'+action,{method:'POST',body});M(r.message||'Saved.');await refresh();return r.data||true}catch(e){E(e.message);return null}finally{B(false)}}
 async function readBackup(id){try{return (await request('/ops/backup/'+id)).data}catch(e){E(e.message);return null}}
 async function onExport(format){try{const r=await request('/ops/export'+query(filters));exportFile('skillproof-aggregate-report',r.data,format);M('Aggregate report exported.')}catch(e){E(e.message)}}
 return <OpsUI {...{access,d,section,setSection,filters,setFilters,act,busy,loading,error,message,refresh,onExport,readBackup}}/>}
export function RealPrivacy(){const [rows,R]=useState([]),[busy,B]=useState(false),[error,E]=useState(''),[message,M]=useState('');async function load(){try{R((await request('/ops/my-requests')).data)}catch(e){E(e.message)}}useEffect(()=>{load()},[]);async function act(action,body){B(true);try{const r=await request('/ops/'+action,{method:'POST',body});M(r.message);E('');await load()}catch(e){E(e.message)}finally{B(false)}}return <PrivacyUI {...{rows,act,busy,error,message}}/>}
export function usePublishedContent(){const [items,S]=useState([]);useEffect(()=>{let alive=true;request('/ops/public-content',{auth:false}).then(r=>{if(alive&&Array.isArray(r.data))S(r.data)}).catch(()=>{});return()=>{alive=false}},[]);return items}
