import React,{useState,useEffect,useRef} from 'react';
import {request} from './client';
import {LearningPage} from '../premium/LearningUI';
export function RealLearning({role}){const [data,setData]=useState(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');const generation=useRef(0),endpoint='/learning/'+(role==='student'?'student':role==='admin'?'admin':'organization');
 async function refresh(){const g=++generation.current;setLoading(true);try{const r=await request(endpoint);let d=r.data;if(role==='student'&&d.ownMentor?.status==='approved'){try{d={...d,instructor:(await request('/learning/instructor')).data}}catch{}}if(g===generation.current)setData(d)}catch(e){if(g===generation.current){setError(e.message);setData(null)}}finally{if(g===generation.current)setLoading(false)}}
 useEffect(()=>{setData(null);setMessage('');setError('');refresh();return()=>generation.current++},[role]);
 async function act(action,b){setBusy(true);setError('');setMessage('');try{const r=await request('/learning/'+action,{method:'POST',body:b});setMessage(r.message||'Saved.');await refresh();return r.data||true}catch(e){setError(e.message);return null}finally{setBusy(false)}}
 return <LearningPage {...{role,busy,error,message,loading,act,refresh}} d={data}/>}
