import React,{useState,useEffect} from 'react';
import {request,downloadPrivateFile} from './client';
import {IntelligenceUI,saveDownload} from '../premium/IntelligenceUI';
export function RealIntelligence(){
 const [d,D]=useState(null),[error,E]=useState(''),[message,M]=useState(''),[busy,B]=useState(false);
 async function refresh(){try{D((await request('/intelligence/workspace')).data)}catch(e){E(e.message)}}
 useEffect(()=>{refresh()},[]);
 async function act(path,body){B(true);E('');M('');try{const r=await request('/intelligence/'+path,{method:body===undefined?'GET':'POST',body});M(r.message||'Done.');await refresh();return r.data}catch(e){E(e.message);await refresh();return null}finally{B(false)}}
 async function get(path){try{return (await request('/intelligence/'+path)).data}catch(e){E(e.message);return null}}
 async function upload(file){const form=new FormData();form.append('file',file);form.append('consent','true');return act('extract',form)}
 async function download(id,format){try{await downloadPrivateFile('/intelligence/artifact/'+id+'/download?format='+format,'skillproof-artifact.'+format)}catch(e){E(e.message)}}
 async function exportOwn(){const data=await get('export');if(data)saveDownload('skillproof-private-intelligence.json',JSON.stringify(data,null,2),'application/json')}
 return <IntelligenceUI {...{d,busy,error,message,act,get,upload,download,exportOwn,refresh}}/>
}
