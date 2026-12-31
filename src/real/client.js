const TOKEN_KEY='skillproof_workspace_session_v2';
const base = (import.meta.env.VITE_API_URL || (window.location.protocol === 'file:' ? 'http://localhost:5000/api' : '/api')).replace(/\/$/, '');
export function getSessionToken() { try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; } }
export function setSessionToken(token) { try { if(token) sessionStorage.setItem(TOKEN_KEY,token); else sessionStorage.removeItem(TOKEN_KEY); } catch {} }
export async function request(path, options={}) {
  const {method='GET',body,auth=true,signal} = options;
  const headers={Accept:'application/json'};
  if(body!==undefined && !(body instanceof FormData)) headers['Content-Type']='application/json';
  const token=auth?getSessionToken():null;
  if(token) headers.Authorization='Bearer '+token;
  let res;
  try { res=await fetch(base+path,{method,headers,body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body),signal}); }
  catch(e) { if(e.name==='AbortError')throw e; throw new Error('Cannot reach the SkillProof backend. Start or configure the API, then retry.'); }
  const data=await res.json().catch(()=>null);
  if(!res.ok || !data || data.success===false){
    const e=new Error(data?.error||'Request failed ('+res.status+').');e.status=res.status;
    if(res.status===401 && token){setSessionToken(null);window.dispatchEvent(new Event('skillproof-session-expired'));}
    throw e;
  }
  return data;
}
export async function downloadPrivateFile(path,filename) {
 const token=getSessionToken();
 if(!token)throw new Error('Sign in before downloading private evidence.');
 const r=await fetch(base+path,{headers:{Authorization:'Bearer '+token}});
 if(!r.ok)throw new Error('Unable to download this evidence ('+r.status+').');
 const blob=await r.blob(),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=filename||'evidence';document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),3000);
}
export const roleHome={student:'/dashboard',company:'/company',university:'/university',admin:'/admin'};
