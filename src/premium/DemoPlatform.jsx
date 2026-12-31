import React,{useState,useRef} from 'react';
import {PlatformUI} from './PlatformUI';
import {createPlatformDemo,actPlatformDemo,demoPlatformRead} from '../../shared/platformDemo.js';
import {savePlatformPrefs,downloadText} from './platformClient';
function load(role){try{return JSON.parse(localStorage.getItem('skillproof:platform-demo:'+role))||createPlatformDemo(role)}catch{return createPlatformDemo(role)}}
export function DemoPlatform({role}){const [d,D]=useState(()=>load(role)),latest=useRef(d),[busy,B]=useState(false),[message,M]=useState(''),[error,E]=useState(''),identity='demo:'+role;
 async function act(path,b){B(true);E('');M('');try{const r=await actPlatformDemo(latest.current,path,b);latest.current=r.state;D(r.state);localStorage.setItem('skillproof:platform-demo:'+role,JSON.stringify(r.state));savePlatformPrefs(identity,r.state.preferences);M('Fictional sandbox updated.');return r.result}catch(e){E(e.message);return null}finally{B(false)}}
 async function get(path){try{return demoPlatformRead(latest.current,path)}catch(e){E(e.message);return null}}
 return <PlatformUI demo {...{d,busy,message,error,act,get,identity}} refresh={()=>{latest.current=load(role);D(latest.current)}} exportOwn={()=>downloadText('skillproof-fictional-platform.json',JSON.stringify(demoPlatformRead(latest.current,'export'),null,2),'application/json')}/>
}
