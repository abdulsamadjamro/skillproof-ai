import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  DEMO_USERS,
  OPPORTUNITIES,
  INITIAL_APPLICATIONS,
  INITIAL_NOTIFICATIONS,
} from '../data/mockData';

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [activeRole, setActiveRole] = useState('student');
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [opportunities, setOpportunities] = useState(OPPORTUNITIES);
  const [savedOpportunityIds, setSavedOpportunityIds] = useState(['opp_101', 'opp_104']);
  const [applications, setApplications] = useState(INITIAL_APPLICATIONS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [completedRoadmapIds, setCompletedRoadmapIds] = useState(['rm_1', 'rm_6']);
  const [activePlanId, setActivePlanId] = useState('student_pro');
  const [toasts, setToasts] = useState([]);
  const [studentProfile, setStudentProfile] = useState(DEMO_USERS.student);

  const addToast = useCallback((message, type = 'info') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleSaveOpportunity = useCallback(
    (id) => {
      setSavedOpportunityIds((prev) => {
        const exists = prev.includes(id);
        addToast(
          exists ? 'Removed opportunity from saved list' : 'Saved opportunity to your shortlist',
          exists ? 'info' : 'success'
        );
        return exists ? prev.filter((x) => x !== id) : [...prev, id];
      });
    },
    [addToast]
  );

  const applyToOpportunity = useCallback(
    (opportunity, note) => {
      const alreadyApplied = applications.some((a) => a.opportunityId === opportunity.id);
      if (alreadyApplied) {
        addToast('You have already submitted an application for this opportunity.', 'warning');
        return false;
      }
      const newApp = {
        id: `app_${Date.now()}`,
        opportunityId: opportunity.id,
        opportunityTitle: opportunity.title,
        company: opportunity.company,
        status: 'Submitted',
        appliedAt: 'Just now (Preview)',
        matchScore: opportunity.matchScore,
        nextStep: 'AI Verification Proof packaged · Awaiting partner review',
        notes: note || 'Submitted with verified SkillProof profile & Resume v4.2.',
      };
      setApplications((prev) => [newApp, ...prev]);
      setNotifications((prev) => [
        {
          id: `notif_${Date.now()}`,
          category: 'Applications',
          title: `Application sent to ${opportunity.company}`,
          message: `Your verified skills (${opportunity.matchScore}% match) were attached to ${opportunity.title}.`,
          time: 'Just now',
          unread: true,
          link: '/applications',
        },
        ...prev,
      ]);
      addToast(`Application submitted to ${opportunity.company}`, 'success');
      return true;
    },
    [applications, addToast]
  );

  const updateApplicationStatus = useCallback(
    (appId, status) => {
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status } : a))
      );
      addToast(`Application status updated to ${status}`, 'info');
    },
    [addToast]
  );

  const withdrawApplication = useCallback(
    (appId) => {
      setApplications((prev) => prev.filter((a) => a.id !== appId));
      addToast('Application withdrawn from preview queue', 'info');
    },
    [addToast]
  );

  const createOpportunity = useCallback(
    (payload) => {
      const created = {
        id: `opp_${Date.now()}`,
        matchScore: 88,
        applicants: 0,
        verifiedOnly: true,
        matchBreakdown: [
          { label: 'Core Stack Alignment', score: 90 },
          { label: 'Verified Proof Depth', score: 87 },
          { label: 'Domain Readiness', score: 86 },
        ],
        deliverables: payload.deliverables || ['Deliver audited milestone prototype', 'Technical walkthrough'],
        ...payload,
      };
      setOpportunities((prev) => [created, ...prev]);
      addToast(`Published "${created.title}" to collaboration marketplace`, 'success');
      return created;
    },
    [addToast]
  );

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    addToast('All notifications marked as read', 'info');
  }, [addToast]);

  const toggleRoadmapMilestone = useCallback(
    (id) => {
      setCompletedRoadmapIds((prev) => {
        const exists = prev.includes(id);
        addToast(
          exists ? 'Milestone marked in progress' : 'Roadmap milestone verified complete',
          exists ? 'info' : 'success'
        );
        return exists ? prev.filter((x) => x !== id) : [...prev, id];
      });
    },
    [addToast]
  );

  const currentUser = activeRole === 'student' ? studentProfile : DEMO_USERS[activeRole];

  const value = {
    activeRole,
    setActiveRole,
    isAuthenticated,
    setIsAuthenticated,
    currentUser,
    studentProfile,
    setStudentProfile,
    opportunities,
    setOpportunities,
    createOpportunity,
    savedOpportunityIds,
    toggleSaveOpportunity,
    applications,
    applyToOpportunity,
    updateApplicationStatus,
    withdrawApplication,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    completedRoadmapIds,
    toggleRoadmapMilestone,
    activePlanId,
    setActivePlanId,
    toasts,
    addToast,
    dismissToast,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
