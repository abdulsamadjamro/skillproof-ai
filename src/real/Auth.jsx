import React,{createContext,useContext,useEffect,useState} from 'react';
import {Link, Navigate, useNavigate, useLocation} from 'react-router-dom';
import {ShieldCheck, ArrowRight, LoaderCircle, ArrowLeft, FlaskConical} from 'lucide-react';
import {applyTheme} from '../premium/PremiumShell';
import {request,getSessionToken,setSessionToken,roleHome} from './client';

const AuthContext=createContext(null);
export function AuthProvider({children}){
  const [user,setUser]=useState(null),[loading,setLoading]=useState(!!getSessionToken()),[sessionError,setSessionError]=useState('');
  async function restore(signal){
    if(!getSessionToken()){setLoading(false);return;}
    setLoading(true);setSessionError('');
    try{const r=await request('/auth/me',{signal});setUser(r.data.user);}
    catch(e){if(e.name==='AbortError')return;setUser(null);if(e.status!==401)setSessionError(e.message);}
    finally{if(!signal?.aborted)setLoading(false);}
  }
  useEffect(()=>{const ac=new AbortController();restore(ac.signal);const expired=()=>{setUser(null);setLoading(false);setSessionError('Session expired. Sign in again.');};window.addEventListener('skillproof-session-expired',expired);return()=>{ac.abort();window.removeEventListener('skillproof-session-expired',expired);};},[]);
  async function authenticate(path,body){const r=await request(path,{method:'POST',body,auth:false});setSessionToken(r.data.token);setUser(r.data.user);setSessionError('');return r.data;}
  async function logout(){const ending=request('/auth/logout',{method:'POST'}).catch(()=>{});setSessionToken(null);setUser(null);setSessionError('');await ending;}
  return <AuthContext.Provider value={{user,setUser,loading,sessionError,restore,authenticate,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
export function Guard({roles,children}){
  const {user,loading,sessionError,restore}=useAuth(),loc=useLocation();
  if(loading)return <div className="sp-center"><LoaderCircle className="sp-spin"/>Checking your session…</div>;
  if(!user && sessionError && getSessionToken())return <div className="sp-center"><h2>Connection unavailable</h2><p>{sessionError}</p><button className="sp-btn" onClick={()=>restore()}>Retry connection</button><button className="sp-link" onClick={()=>{setSessionToken(null);window.location.reload();}}>Return to sign in</button></div>;
  if(!user)return <Navigate to="/login" state={{from:loc.pathname}} replace/>;
  if(roles&&!roles.includes(user.role))return <Navigate replace to={roleHome[user.role]||'/profile'}/>;
  return children;
}
export function Brand(){return <Link to="/" className="sp-brand"><span className="sp-logo"><ShieldCheck/></span><span>SkillProof<span className="sp-accent"> AI</span></span></Link>;}
export function AuthPage({type}){
  const {user,authenticate,setUser}=useAuth(),navigate=useNavigate(),loc=useLocation();
  const [name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[factorCode,setFactorCode]=useState(''),[role,setRole]=useState('student'),[organizationName,setOrg]=useState(''),[token,setToken]=useState(loc.state?.token||''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[devToken,setDevToken]=useState('');
  const isSignup=type==='signup',isLogin=type==='login',isVerify=type==='verify',isForgot=type==='forgot',isReset=type==='reset';
  useEffect(()=>{applyTheme('light')},[]);
  const titles={login:'Welcome back',signup:'Create your account',verify:'Verify your email',forgot:'Recover your account',reset:'Set a new password'};
  async function submit(e){
    e.preventDefault();setBusy(true);setError('');setNotice('');
    try{
      if(isLogin||isSignup){const data=await authenticate(isSignup?'/auth/register':'/auth/login',isSignup?{name,email,password,role,organizationName}:{email,password,...(factorCode?{factorCode}: {})});if(isSignup)navigate('/verify-email',{replace:true,state:{token:data.devVerificationToken||'',created:true,sent:data.sent,configured:data.emailDeliveryConfigured}});else navigate(roleHome[data.user.role]||'/profile',{replace:true});}
      else if(isVerify){const r=await request('/auth/verify-email',{method:'POST',body:{token},auth:false});if(user?._id===r.data.user._id)setUser(r.data.user);setNotice('Email verified. You can return to your workspace.');}
      else if(isForgot){const r=await request('/auth/forgot-password',{method:'POST',body:{email},auth:false});setDevToken(r.data.devResetToken||'');setNotice(r.data.emailDeliveryConfigured?'If an account exists, check your email for recovery instructions.':'Email delivery is not configured yet; contact your administrator for recovery.');}
      else if(isReset){await request('/auth/reset-password',{method:'POST',body:{token,password},auth:false});setNotice('Password updated successfully. Sign in with your new password.');}
    }catch(e){setError(e.message);}finally{setBusy(false);}
  }
  async function resend(){setBusy(true);setError('');try{const r=await request('/auth/resend-verification',{method:'POST'});setDevToken(r.data.devVerificationToken||'');setNotice(r.data.verified?'Email is already verified.':r.data.sent?'Verification email submitted. Check your inbox.':r.data.emailDeliveryConfigured?'Email could not be submitted. Try again later.':'Verification token regenerated. Email delivery is not configured.');}catch(e){setError(e.message);}finally{setBusy(false);}}
  return <div className="sp-auth-layout sp-light"><section className="sp-auth-aside"><Brand/><div><span className="sp-eyebrow">Your skills. Your proof. Your future.</span><h1>Build a career on real evidence.</h1><p>Access your private career workspace, opportunities and AI-powered tools.</p></div><a className="sp-btn sp-secondary" href="./demo.html#/dashboard"><FlaskConical size={18}/> Explore isolated demo</a></section>
    <main className="sp-auth-main"><Link className="sp-back" to="/"><ArrowLeft size={16}/> Home</Link><div className="sp-auth-card"><h1>{titles[type]}</h1><p className="sp-muted">{isSignup?'Choose the account that fits your role.':isLogin?'Sign in with your existing credentials.':isVerify?'Enter a valid verification token.':isReset?'Use your valid password reset token.':'Submit your registered email address.'}</p>
    {loc.state?.created&&isVerify&&<div className="sp-note">{loc.state.sent?'Account created. Check your email for a verification token.':loc.state.configured?'Account created, but email submission failed. Request a new token below.':'Account created in development. Email delivery is not configured.'}</div>}
    {error&&<div className="sp-error" role="alert">{error}</div>}{notice&&<div className="sp-note" role="status">{notice}</div>}
    {devToken&&<div className="sp-note"><strong>Local development token</strong><br/><code className="sp-token">{devToken}</code>{isForgot?<Link to="/reset-password" state={{token:devToken}}>Use token</Link>:<button className="sp-link" onClick={()=>setToken(devToken)}>Use token</button>}</div>}
    <form className="sp-form" onSubmit={submit}>
      {isSignup&&<><label>Full name<input required minLength={2} value={name} onChange={e=>setName(e.target.value)} autoComplete="name"/></label><label>Account type<select value={role} onChange={e=>setRole(e.target.value)}><option value="student">Student / learner</option><option value="company">Company</option><option value="university">University</option></select></label>{role!=='student'&&<label>Organization name<input required value={organizationName} onChange={e=>setOrg(e.target.value)}/></label>}</>}
      {(isLogin||isSignup||isForgot)&&<label>Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label>}
      {(isVerify||isReset)&&<label>{isVerify?'Verification token':'Reset token'}<input required value={token} onChange={e=>setToken(e.target.value)} autoComplete="off"/></label>}
      {(isLogin||isSignup||isReset)&&<label>Password<input required minLength={isLogin?1:8} type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete={isLogin?'current-password':'new-password'}/></label>}
      {isLogin&&<label>Authenticator or recovery code (if enabled)<input value={factorCode} onChange={e=>setFactorCode(e.target.value)} autoComplete="one-time-code" maxLength={24} placeholder="Optional 2FA code"/></label>}
      <button className="sp-btn" disabled={busy}>{busy?<LoaderCircle className="sp-spin" size={18}/>:<ArrowRight size={18}/>} {isLogin?'Sign in':isSignup?'Create account':isVerify?'Verify token':isForgot?'Request recovery':'Reset password'}</button>
    </form>
    <div className="sp-auth-links">{isLogin?<><Link to="/signup">Create an account</Link><Link to="/forgot-password">Forgot password?</Link></>:<Link to="/login">Back to sign in</Link>}{isVerify&&user&&<><button className="sp-link" onClick={resend} disabled={busy}>Regenerate token</button><Link to={loc.state?.created?"/onboarding":roleHome[user.role]}> {loc.state?.created?"Personalize workspace":"Return to workspace"}</Link></>}</div>
    </div></main></div>;
}
