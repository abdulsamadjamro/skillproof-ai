import React from 'react';
import {HashRouter,Routes,Route,Link,Navigate,Outlet} from 'react-router-dom';
import {ShieldCheck} from 'lucide-react';
import {AuthProvider,useAuth,Guard,AuthPage} from './Auth';
import {roleHome} from './client';
import {Overview,Profile,Opportunities,OpportunityDetail,Manage,Applications,Admin,University,Pricing,Unconnected} from './Workspace';
import {Mentor,Resume,SkillGap,Interview,Analytics} from './AITools';
import {PremiumShell,AICommandCenter} from '../premium/PremiumShell';
import {Landing as PremiumLanding} from '../premium/Landing';
import {RealOnboarding} from './Onboarding';
import {RealPassport,RealEvidence,RealReview,PublicPassport} from './Passport';
import {RealCareer} from './Career';
import {RealLearning} from './Learning';
import {RealPlatform} from './Platform';
import {RealIntelligence} from './Intelligence';
import {RealOps,RealPrivacy,useOpsAccess,usePublishedContent} from './Ops';
import {RealConnect,PublicPortfolio,useConnectNotifications} from './Connect';
import {RealAssessmentCenter,RealAssessmentStudio,RealAssessmentAdmin} from './Assessment';
function Landing(){const {user}=useAuth();const items=usePublishedContent();return <PremiumLanding user={user} publishedContent={items}/>}
function WorkspaceLayout(){const {user,logout}=useAuth();const notifications=useConnectNotifications(user),opsAccess=useOpsAccess(user);return <PremiumShell opsAccess={opsAccess} role={user.role} user={user} logout={logout} notifications={notifications}>{!user.isEmailVerified&&<div className="sp-note sp-inline"><ShieldCheck size={19}/><span>Your email is not verified. <Link to="/verify-email">Verify email</Link> to confirm account ownership.</span></div>}<Outlet/></PremiumShell>}
const allow=['student','company','university','admin'];
const secured=(element,roles=allow)=><Guard roles={roles}>{element}</Guard>;
function RoleRedirect(){const {user}=useAuth();return <Navigate to={roleHome[user?.role]||'/login'} replace/>}
export default function RealApp(){return <HashRouter><AuthProvider><Routes>
  <Route path="/" element={<Landing/>}/>
  <Route path="/portfolio/share/:token" element={<PublicPortfolio/>}/>
  <Route path="/passport/share/:token" element={<PublicPassport/>}/>
  {['login','signup','forgot-password','reset-password','verify-email'].map((p,i)=><Route key={p} path={'/'+p} element={<AuthPage key={p} type={['login','signup','forgot','reset','verify'][i]}/>}/>)}
  <Route element={secured(<WorkspaceLayout/>)}>
    <Route path="/workspace" element={<RoleRedirect/>}/>
    <Route path="/dashboard" element={secured(<Overview/>,['student'])}/>
    <Route path="/company" element={secured(<Overview company/>,['company'])}/>
    <Route path="/university" element={secured(<University/>,['university'])}/>
    <Route path="/platform" element={<RealPlatform/>}/>
    <Route path="/intelligence" element={<RealIntelligence/>}/>
    <Route path="/ops" element={<RealOps/>}/>
    <Route path="/ops-privacy" element={<RealPrivacy/>}/>
    <Route path="/admin" element={secured(<Admin/>,['admin'])}/>
    <Route path="/company/manage" element={secured(<Manage/>,['company'])}/>
    <Route path="/opportunities" element={<Opportunities/>}/>
    <Route path="/opportunities/:id" element={<OpportunityDetail/>}/>
    <Route path="/applications" element={secured(<Applications/>,['student','company','admin'])}/>
    <Route path="/profile" element={<Profile/>}/>
    <Route path="/pricing" element={secured(<Pricing/>,['student','company','university'])}/>
    <Route path="/passport" element={secured(<RealPassport/>,['student'])}/>
    <Route path="/evidence" element={secured(<RealEvidence/>,['student'])}/>
    <Route path="/verification-review" element={secured(<RealReview/>,['admin'])}/>
    <Route path="/learning" element={secured(<RealLearning role="student"/>,['student'])}/>
    <Route path="/learning-admin" element={secured(<RealLearning role="admin"/>,['admin'])}/>
    <Route path="/learning-employer" element={secured(<RealLearning role="company"/>,['company'])}/>
    <Route path="/learning-campus" element={secured(<RealLearning role="university"/>,['university'])}/>
    <Route path="/career" element={secured(<RealCareer role="student"/>,['student'])}/>
    <Route path="/recruitment" element={secured(<RealCareer role="company"/>,['company'])}/>
    <Route path="/campus" element={secured(<RealCareer role="university"/>,['university'])}/>
    <Route path="/trust-center" element={secured(<RealCareer role="admin"/>,['admin'])}/>
    <Route path="/assessments" element={secured(<RealAssessmentCenter/>,['student'])}/>
    <Route path="/assessment/:id" element={secured(<RealAssessmentStudio/>,['student'])}/>
    <Route path="/assessment-admin" element={secured(<RealAssessmentAdmin/>,['admin'])}/>
    <Route path="/ai-center" element={secured(<AICommandCenter/>,['student'])}/>
    <Route path="/onboarding" element={<RealOnboarding/>}/>
    <Route path="/resume-analyzer" element={secured(<Resume/>,['student'])}/>
    <Route path="/skill-gap" element={secured(<SkillGap/>,['student'])}/>
    <Route path="/ai-mentor" element={secured(<Mentor/>,['student'])}/>
    <Route path="/interview-prep" element={secured(<Interview/>,['student'])}/>
    <Route path="/analytics" element={<Analytics/>}/>
    {['messages','network','teams','events','calendar','ai','portfolio','support','safety'].map(section=><Route path={'/connect-'+section} key={section} element={<RealConnect key={section} section={section}/>}/>)}
    <Route path="/connect-admin" element={secured(<RealConnect key="admin" section="admin"/>,['admin'])}/>
    <Route path="/notifications" element={<RealConnect key="notifications" section="notifications"/>}/>
  </Route>
  <Route path="*" element={<Navigate to="/" replace/>}/>
</Routes></AuthProvider></HashRouter>;}
