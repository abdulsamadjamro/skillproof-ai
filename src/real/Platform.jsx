import React,{useEffect,useState} from 'react';
import {useAuth} from './Auth';
import {request,setSessionToken} from './client';
import {PlatformUI} from '../premium/PlatformUI';
import {savePlatformPrefs,downloadText} from '../premium/platformClient';
export function RealPlatform(){const {user,setUser,logout}=useAuth(),identity='real:'+(user?._id||''),[d,D]=useState(null),[busy,B]=useState(false),[error,E]=useState(''),[message,M]=useState('');
 async function refresh(){try{const r=await request('/platform/workspace');D(r.data);savePlatformPrefs(identity,r.data.preferences);return r.data}catch(e){E(e.message);return null}}
 useEffect(()=>{refresh()},[identity]);
 async function act(path,body){B(true);E('');M('');try{const r=await request('/platform/'+path,{method:'POST',body});if(path==='security'&&r.data?.token){setSessionToken(r.data.token);setUser(u=>({...u,mfaEnabled:r.data.mfaEnabled}))}if(path==='security'&&r.data?.current){await logout();return r.data}M(r.message||'Saved.');if(!['search','launch','billing','backup','draft'].includes(path)||!['quote','preview','preview-import','validate',undefined].includes(body.action))await refresh();return r.data}catch(e){E(e.message);return null}finally{B(false)}}
 async function get(path){try{return (await request('/platform/'+path)).data}catch(e){E(e.message);return null}}
 async function exportOwn(){const data=await get('export');if(data)downloadText('skillproof-private-platform.json',JSON.stringify(data,null,2),'application/json')}
 return <PlatformUI {...{d,busy,error,message,act,get,refresh,exportOwn,identity}}/>
}
