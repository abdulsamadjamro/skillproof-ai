import React,{useEffect} from 'react';
import {useLocation,useNavigate} from 'react-router-dom';
import {useAppState} from '../../context/AppStateContext';
import {PremiumShell,homes} from '../../premium/PremiumShell';
export function AppLayout({children}){
 const {activeRole,setActiveRole,currentUser,setIsAuthenticated,notifications,markNotificationRead,addToast}=useAppState();
 const navigate=useNavigate(),loc=useLocation();
 const studentTools=['/learning','/career','/assessments','/passport','/evidence','/ai-center','/resume-analyzer','/skill-gap','/ai-mentor','/interview-prep'];
 const directRole=['/ops','/connect-admin','/learning-admin','/trust-center','/verification-review','/assessment-admin'].includes(loc.pathname)?'admin':studentTools.includes(loc.pathname)||loc.pathname.startsWith('/assessment/')?'student':['/recruitment','/learning-employer'].includes(loc.pathname)?'company':['/campus','/learning-campus'].includes(loc.pathname)?'university':Object.keys(homes).find(r=>loc.pathname===homes[r]||(r==='company'&&loc.pathname==='/company/manage'));
 useEffect(()=>{if(directRole&&directRole!==activeRole)setActiveRole(directRole)},[directRole,activeRole,setActiveRole]);
 const role=directRole||activeRole;
 return <PremiumShell demo role={role} user={currentUser} logout={()=>{setIsAuthenticated(false);navigate('/login')}} notifications={notifications} markNotificationRead={markNotificationRead} roleSwitch={r=>{setActiveRole(r);navigate(homes[r]);addToast('Switched demo workspace to '+r,'info')}}>{children}</PremiumShell>
}
