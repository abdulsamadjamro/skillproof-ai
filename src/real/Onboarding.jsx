import React from 'react';
import {useAuth} from './Auth';
import {request} from './client';
import {Onboarding} from '../premium/Onboarding';
export function RealOnboarding(){const {user,setUser}=useAuth();return <Onboarding role={user.role} profile={user.profile} onSave={async values=>{const r=await request('/profiles/me',{method:'PATCH',body:{profile:values}});setUser(r.data.user)}}/>}
