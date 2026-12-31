import React, { useEffect } from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppStateProvider } from './context/AppStateContext';
import { ToastViewport } from './components/ui/Toast';
import { AppLayout } from './components/layout/AppLayout';
import { Button } from './components/ui/Button';

// Public & Auth Pages
import { LandingPage } from './pages/LandingPage';
import { Landing } from './premium/Landing';
import { AICommandCenter } from './premium/PremiumShell';
import { DemoOnboarding } from './premium/Onboarding';
import { DemoPassport,DemoEvidence,DemoReview } from './premium/DemoPassport';
import {DemoCareer} from './premium/DemoCareer';
import {DemoLearning} from './premium/DemoLearning';
import {DemoPlatform} from './premium/DemoPlatform';
import {DemoIntelligence} from './premium/DemoIntelligence';
import {DemoOps,DemoPrivacy} from './premium/DemoOps';
import {DemoConnect} from './premium/DemoConnect';
import {useAppState} from './context/AppStateContext';
import {DemoAssessmentCenter,DemoAssessmentStudio,DemoAssessmentAdmin} from './premium/DemoAssessment';
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage';

// Authenticated App Pages
import { StudentDashboard } from './pages/app/StudentDashboard';
import { OpportunitiesPage } from './pages/app/OpportunitiesPage';
import { OpportunityDetailPage } from './pages/app/OpportunityDetailPage';
import { ResumeAnalyzerPage } from './pages/app/ResumeAnalyzerPage';
import { SkillGapPage } from './pages/app/SkillGapPage';
import { AIMentorPage } from './pages/app/AIMentorPage';
import { InterviewPrepPage } from './pages/app/InterviewPrepPage';
import { AnalyticsPage } from './pages/app/AnalyticsPage';
import { ApplicationsPage } from './pages/app/ApplicationsPage';
import { ProfileSettingsPage } from './pages/app/ProfileSettingsPage';
import { CompanyDashboard } from './pages/app/CompanyDashboard';
import { CompanyManagePage } from './pages/app/CompanyManagePage';
import { AdminDashboard } from './pages/app/AdminDashboard';
import { UniversityDashboard } from './pages/app/UniversityDashboard';
import { NotificationsPage } from './pages/app/NotificationsPage';
import { PricingPage } from './pages/app/PricingPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex flex-col items-center justify-center p-6 text-center">
      <p className="font-mono-num text-sm text-indigo-400">404 · Route Not Found</p>
      <h1 className="font-display text-3xl font-bold text-white mt-2">
        This SkillProof view does not exist.
      </h1>
      <p className="text-sm text-slate-400 mt-2 max-w-md">
        Return to the landing page or jump directly into the student workspace.
      </p>
      <div className="flex gap-3 mt-6">
        <Link to="/">
          <Button variant="secondary">Landing Page</Button>
        </Link>
        <Link to="/dashboard">
          <Button variant="primary">Student Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}

function PlatformDemoRoute(){const {activeRole}=useAppState();return <AppShellRoute><DemoPlatform key={activeRole} role={activeRole}/></AppShellRoute>}
function IntelligenceDemoRoute(){const {activeRole}=useAppState();return <AppShellRoute><DemoIntelligence key={activeRole} role={activeRole}/></AppShellRoute>}
function ConnectDemoRoute({section}){const {activeRole}=useAppState();return <AppShellRoute><DemoConnect key={section} section={section} role={section==='admin'?'admin':activeRole}/></AppShellRoute>}

function AppShellRoute({ children }) {
  return <AppLayout>{children}</AppLayout>;
}

const ActiveRouter = HashRouter;

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppStateProvider>
        <ActiveRouter>
          <ScrollToTop />
          <Routes>
            {['messages','network','teams','events','calendar','ai','portfolio','support','safety','admin'].map(section=><Route key={section} path={'/connect-'+section} element={<ConnectDemoRoute section={section}/>}/>)}
            <Route path="/platform" element={<PlatformDemoRoute/>}/>
            <Route path="/intelligence" element={<IntelligenceDemoRoute/>}/>
            <Route path="/ops" element={<AppShellRoute><DemoOps/></AppShellRoute>}/>
            <Route path="/ops-privacy" element={<AppShellRoute><DemoPrivacy/></AppShellRoute>}/>
            {/* Landing & Auth */}
            <Route path="/" element={<Landing demo />} />
            <Route path="/showcase" element={<LandingPage />} />
            <Route path="/learning" element={<AppShellRoute><DemoLearning role="student"/></AppShellRoute>}/>
            <Route path="/learning-admin" element={<AppShellRoute><DemoLearning role="admin"/></AppShellRoute>}/>
            <Route path="/learning-employer" element={<AppShellRoute><DemoLearning role="company"/></AppShellRoute>}/>
            <Route path="/learning-campus" element={<AppShellRoute><DemoLearning role="university"/></AppShellRoute>}/>
            <Route path="/career" element={<AppShellRoute><DemoCareer role="student"/></AppShellRoute>}/>
            <Route path="/recruitment" element={<AppShellRoute><DemoCareer role="company"/></AppShellRoute>}/>
            <Route path="/campus" element={<AppShellRoute><DemoCareer role="university"/></AppShellRoute>}/>
            <Route path="/trust-center" element={<AppShellRoute><DemoCareer role="admin"/></AppShellRoute>}/>
            <Route path="/assessments" element={<AppShellRoute><DemoAssessmentCenter/></AppShellRoute>}/>
            <Route path="/assessment/:id" element={<AppShellRoute><DemoAssessmentStudio/></AppShellRoute>}/>
            <Route path="/assessment-admin" element={<AppShellRoute><DemoAssessmentAdmin/></AppShellRoute>}/>
            <Route path="/passport" element={<AppShellRoute><DemoPassport/></AppShellRoute>}/>
            <Route path="/evidence" element={<AppShellRoute><DemoEvidence/></AppShellRoute>}/>
            <Route path="/verification-review" element={<AppShellRoute><DemoReview/></AppShellRoute>}/>
            <Route path="/ai-center" element={<AppShellRoute><AICommandCenter demo/></AppShellRoute>}/>
            <Route path="/onboarding" element={<AppShellRoute><DemoOnboarding/></AppShellRoute>}/>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />

            {/* Student Dashboard */}
            <Route
              path="/dashboard"
              element={
                <AppShellRoute>
                  <StudentDashboard />
                </AppShellRoute>
              }
            />

            {/* Six Core Feature Interfaces */}
            <Route
              path="/opportunities"
              element={
                <AppShellRoute>
                  <OpportunitiesPage />
                </AppShellRoute>
              }
            />
            <Route
              path="/opportunities/:id"
              element={
                <AppShellRoute>
                  <OpportunityDetailPage />
                </AppShellRoute>
              }
            />
            <Route
              path="/resume-analyzer"
              element={
                <AppShellRoute>
                  <ResumeAnalyzerPage />
                </AppShellRoute>
              }
            />
            <Route
              path="/skill-gap"
              element={
                <AppShellRoute>
                  <SkillGapPage />
                </AppShellRoute>
              }
            />
            <Route
              path="/ai-mentor"
              element={
                <AppShellRoute>
                  <AIMentorPage />
                </AppShellRoute>
              }
            />
            <Route
              path="/interview-prep"
              element={
                <AppShellRoute>
                  <InterviewPrepPage />
                </AppShellRoute>
              }
            />
            <Route
              path="/analytics"
              element={
                <AppShellRoute>
                  <AnalyticsPage />
                </AppShellRoute>
              }
            />

            {/* Additional Application Pages */}
            <Route
              path="/applications"
              element={
                <AppShellRoute>
                  <ApplicationsPage />
                </AppShellRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <AppShellRoute>
                  <ProfileSettingsPage />
                </AppShellRoute>
              }
            />
            <Route
              path="/company"
              element={
                <AppShellRoute>
                  <CompanyDashboard />
                </AppShellRoute>
              }
            />
            <Route
              path="/company/manage"
              element={
                <AppShellRoute>
                  <CompanyManagePage />
                </AppShellRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <AppShellRoute>
                  <AdminDashboard />
                </AppShellRoute>
              }
            />
            <Route
              path="/university"
              element={
                <AppShellRoute>
                  <UniversityDashboard />
                </AppShellRoute>
              }
            />
            <Route path="/notifications" element={<ConnectDemoRoute section="notifications"/>}/>
            <Route
              path="/pricing"
              element={
                <AppShellRoute>
                  <PricingPage />
                </AppShellRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <ToastViewport />
        </ActiveRouter>
      </AppStateProvider>
    </MotionConfig>
  );
}
