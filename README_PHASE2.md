# SkillProof AI v2.0 — Phase 2 Premium Redesign (Alpha 2)

This is a separate revision of Phase 1, not a new project or a replacement of your original archive. The existing real API, role guards, database models and legacy demo page implementations are retained.

## Quick start — try the redesigned demo first

1. Extract the ZIP into a **new** folder.
2. Open Windows PowerShell inside that folder (where package.json exists).
3. Run:

```powershell
npm install
npm run dev
```

4. Copy the **Local** URL displayed by Vite. Usually it is http://localhost:5173/; if occupied, Vite automatically chooses another available port (e.g. 5174).
5. Add `demo.html#/dashboard` to that URL to view the redesigned demo without a backend. For example: http://localhost:5173/demo.html#/dashboard. The real landing page is the root URL.

Do not run npm audit fix --force blindly: it may introduce incompatible dependency changes. npm install warnings do not necessarily mean installation failed; inspect the audit report separately.

## Real workspace

The previous Phase 1 instructions in README_PHASE1.md still explain how to configure backend/.env, install backend dependencies and run the API (port 5000), verify accounts and configure MongoDB/AI. In this revision, Vite uses a same-origin /api development proxy to localhost:5000 unless VITE_API_URL is explicitly configured. For a hosted or Electron production build, configure an accessible API URL and appropriate CORS policy. Use the actual displayed frontend port and do not change real API security settings to make the demo run.

## What's new

- Royal Blue #315BD7, Teal #078C83, AI Violet #7550CD on #F5F7FB with white cards and dark text.
- Light default, optional dark workspace mode, responsive dashboard sidebar and floating glass-style public navigation.
- Role-filtered navigation hubs, collapsible groups, favorites, page/tool search (Ctrl/Cmd+K), demo role switcher, mobile drawer.
- Shared real and demo landing design, animated illustrative passport, role tabs, feature previews, plans, FAQ and contact.
- Student demo bento layout and real overview refresh; existing company, university and admin content restyled rather than rewritten.
- AI command center routes to existing tools. Floating AI tool launcher is a contextual shortcut panel, not a new AI model or agent.
- Optional three-step role-specific onboarding: real profile edits use authenticated /profiles/me PATCH; demo changes stay local. Role access is never determined by onboarding.
- Responsive motion and reduced-motion preference.

## Limits / next phases

The passport shown on the landing page is illustrative, not an implemented verification system. Demo data and actions are fictional; real data must come from the API. Real notifications, independent proof validation, specialized AI agents, advanced assessments, richer analytics, native mobile app, SMTP delivery and payments are not implemented by this visual phase. Most legacy content uses a scoped theme migration; further page-specific UX refinement is planned. Fonts use the existing Google Fonts integration and fall back locally when unavailable.

Recommended next phase: build the evidence/SkillProof Passport lifecycle (upload, assessment, review, approval/rejection, shareable proof), then expand AI workflow and real notifications. Confirm requirements before removing existing features or adding production integrations.

## Preview images

See previews/ for real Chromium screenshots of the public landing, isolated demo dashboard, and mobile landing. They show fictional sample data where applicable. Test details are in QA_PHASE2.md; the Phase 1 QA report is also retained.
