# SkillProof AI v2.0 — Phase 3C Career & Recruitment Alpha
**Version 2.0.0-alpha.5** · Complete incremental career ecosystem foundation

This is the cumulative source release; Phase 1, 2, 3A Passport and 3B Assessment features remain included. The Phase 3C modules connect verified skill evidence with opportunities, employer workflows and consenting campus cohorts. The new API, MongoDB models, frontend and local demo are included. Unzip this release into a new folder rather than overwriting a previous release.

## 1. Preview the fictional demo (Windows)

In PowerShell, open the extracted folder that contains package.json:

```powershell
npm install
npm run dev
```

Use the Local URL printed by Vite. Example links:
- Student: http://localhost:5173/demo.html#/career
- Employer: http://localhost:5173/demo.html#/recruitment
- University: http://localhost:5173/demo.html#/campus
- Admin: http://localhost:5173/demo.html#/trust-center

If port 5173 is busy, use the new Local port printed by Vite, or run `npm run dev -- --port 5174`.
The role switcher can be used to explore the different fictional workflows. Demo data is inspectable localStorage, not secure or connected to any real accounts. Its sample organization approvals, applications and cohorts are fictional. Demo invitation code for the starter cohort: `1234567890abcdef12345678`.

Suggested demo walkthrough: student → Discover → apply with consent; switch employer → Recruitment workspace → move application to Under Review or Shortlisted → schedule interview; student → My applications → accept; university → Campus intelligence → copy existing cohort code; student → Campus & assignments → join, then university can create an assessment assignment. Complete the matching demo assessment in the assessment center (use same browser), then share the summary from Campus & assignments. Demo AI calls are disabled.

## 2. Start the real workspace

Keep the frontend terminal running. In a second PowerShell, from the project root:

```powershell
cd backend
npm install
if (-not (Test-Path .env)) {
  node -e "const fs=require('fs'),c=require('crypto');let s=fs.readFileSync('.env.example','utf8');s=s.replace('REPLACE_WITH_A_RANDOM_SECRET',c.randomBytes(32).toString('hex')).replace('REPLACE_WITH_A_SEPARATE_RANDOM_SECRET',c.randomBytes(32).toString('hex'));fs.writeFileSync('.env',s,{flag:'wx'})"
}
npm run dev
```

Open the real frontend Local URL (not demo.html). Create accounts and complete email verification using the local development workflow. For initial local admin creation see README_PHASE3A.md, section 3. Keep .env secrets private. Port 5000 is used by the default API; stop any earlier SkillProof backend that still occupies it. The default development MongoMemoryServer is temporary and may download MongoDB on first start. Its data does not survive a backend shutdown. For persistence, use a dedicated development MongoDB database with MONGO_URI and USE_INMEMORY_DB=false. Do not use production or real applicant data for alpha testing.

## 3. Workflows in the real application

### A. Student career intelligence (`#/career`)

- Preferences & privacy: add self-reported skills, interests and work/location preferences; optionally enable employer discovery. Discovery and campus sharing default off. Private experience notes stay private.
- Discover: platform-reviewed employers' open roles (internship, full-time, part-time, freelance, projects and fellowships). Search, filter, save, review coverage and missing skills. Each application requires explicit consent to share the name, contact email, submitted resume URL/cover note and approved skills with the employer.
- Career roadmap: adaptive local recommendations based on missing skills in visible opportunities; add milestones, optional due dates and toggle completion. Optional AI career coach consumes 1 credit after explicit consent. Existing Mentor, Interview Practice, Skill Gap, Passport and Assessment Center remain available.
- My applications: current status, recorded history, interview invitations, accept or decline, shared feedback, withdraw eligible active applications. Updates tab provides upcoming interview calendar files, follow-up reminders after seven days without an update, pending assignments and dated milestones. Reminders refresh when the workspace loads; no delivery scheduler.
- Campus & assignments: join a verified university cohort with its private code and explicit consent. Share your own matching completed practice/diagnostic result summary if you choose. Leave cohort or withdraw campus consent to stop further access.
- Report unsafe, misleading or discriminatory listings; review moderation outcomes.

### B. Employer (`#/recruitment`)

1. Register as company and verify email.
2. Submit organization name, official HTTPS website and review information. A verified admin must approve the request. An approved organization is platform-reviewed, not independently accredited or legally verified.
3. Publish and manage jobs in Listings. Only verified, approved employers' open listings appear to other users. The organization name comes from the approved organization record.
4. Pipeline: review consenting applications; progress through Submitted, Under Review, Shortlisted, Interviewing, Offer, Selected or Rejected using allowed transitions. Students may withdraw eligible active applications. Stage decisions are human actions, never automated. Selected is a recorded employer decision, not confirmed employment.
5. Schedule an interview from Under Review/Shortlisted/Interviewing. Student accepts or declines. After the scheduled time, an accepted interview can be completed with role knowledge, problem solving and communication ratings (1-5) and shared written feedback. No automatic scoring or video/phone meeting hosting.
6. Talent discovery: search voluntarily discoverable verified-email students with current approved evidence. No private emails, raw assessments, attachments or ranked hiring scores in discovery. Application contact/details are separately consented; withdrawn application details are redacted for the employer.
7. Assessment requests: assign a title, discipline, level, instructions and optional deadline to an active applicant. The applicant may share a matching existing completed practice/diagnostic result summary. Human feedback does not create a formal Passport credential.
8. If restricted, an organization may submit an appeal with supporting information. Until reviewed and approved again, access stays blocked.

### C. University (`#/campus`)

1. Register a university account bound to its institutional profile, verify email, submit organization review, and get admin approval.
2. Create department/batch cohorts; share the generated 24-character invitation code privately. Rotate codes or close cohorts when needed. Joining requires explicit student consent, not merely a student-entered university name or old profile setting.
3. Student progress: only active, consenting enrolled students. View names, target role, current approved skill names, application counts and recorded employer selections. Download a CSV of the visible scope. Do not redistribute private reports; downloaded copies cannot be remotely revoked.
4. Assign a discipline and difficulty to the active cohort. Review only explicitly shared completed assessment summaries. A university does not receive raw answers or answer keys. Faculty-style feedback is informational; formal verification still requires Phase 3B and Passport review.
5. Close a cohort or student leaves/revokes consent: member data and shared assignment summaries disappear from the authorized university view.

### D. Admin (`#/trust-center`)

Review pending company/university applications and appeals. Enter a reason, approve, reject, or restrict an organization. Review reported opportunities and resolve/dismiss with a reason. Status/decision histories are stored. Restriction hides the employer's public listings, blocks employer candidate and application access or university cohort access. Existing authorized admins remain responsible for manual review and formal Passport approval.

## 4. Matching and fairness

Matching is transparent and student-facing. For each unique required skill: exact normalized match to current approved Passport evidence = 1 point; exact match to self-reported skill not already verified = 0.6 point; missing = 0. Divide by the number of listed skills and multiply by 100, rounded. Example: one approved plus two self-reported matches out of three = 73%. No legacy profile flag or raw AI score is treated as verified evidence. Work mode, location, and interest matches are separate preference indicators. Private experience notes are not used in the numeric score; experience requirements are considered by human readers. This is a coverage indicator, not a prediction of hiring success or merit. Employers do not receive the score for candidate ranking; name, geography, university, demographic or sensitive attributes are not used for the calculation. A verified-only listing requires current approved evidence for every required skill. Exact matching deliberately avoids speculative synonym/skill equivalence.

The earlier estimated application score is ignored for legacy records. The new system stores the student's skill coverage at submission separately from ongoing verification. Existing unapproved employer listings are intentionally hidden until approval. Older applications without recorded explicit consent are omitted from employer views; student history remains accessible. Existing unsigned/legacy university profile sharing is not sufficient; a real cohort membership and consent are required. Phase 3A/3B credentials remain the source of verification, and previously uploaded evidence is not modified by this phase.

## 5. Optional AI and security boundary

Set the existing configured provider variables in backend/.env (AI_PROVIDER, AI_API_KEY, AI_MODEL, optional AI_BASE_URL). The optional AI roadmap sends only approved skill names, self-reported skills, interests and work preference after consent. No account identity, private experience notes, raw quiz answers, application content or employer data are sent in this flow. An unsuccessful request refunds the reserved credit. The rule-based roadmap works without AI. Existing AI Mentor and Interview Practice use their documented provider/credit workflow. Employer/university analytics and reminders in this release use real scoped database counts/rules, not autonomous agents.

## 6. Alpha limitations / future development

- No real-time push messaging, live video interview hosting, external calendar sync, email/SMS notifications, job-board feeds, external applicant tracking system integration, or autonomous outreach. Calendar .ics export is local. Schedulers, reliable notification persistence and institutional placement integrations are later milestones.
- No arbitrary employer-authored exams, secure code execution, proctoring or employer-issued formal credentials. Employer/campus assignment references existing practice/diagnostic assessment category and level. Full formal assessment remains a separate admin-managed process.
- No candidate ranking, automated selection, predictive employability, industry/salary statistics from outside sources, or independently validated bias/fairness audit. Matching uses explicit rules and human review. Coverage is not a decision or guarantee.
- University's scoped admin/cohort tool and informational review form do not implement delegated faculty roles, institutional SSO, registrar integration, or independently verified hiring outcomes. Administrative invitation workflow assumes the approved institution distributes codes appropriately; invite capacity and submission limits are alpha safeguards, not transactional quotas.
- No complete multi-agent orchestration. AI career-plan response validation and credit refund were tested against a local mock provider, not a live external key. Production crash recovery, durable credit ledger, provider policy configuration, audit retention/deletion workflows, monitoring, security review and compliance review remain outstanding. Data sharing cannot retract information previously viewed or exported.
- API lists are capped in this release (e.g. 100 latest openings, 50 visible discovery results, 100 recent application/assignment records and bounded cohorts); production search/pagination, load testing and concurrency/transactional guarantees are future work.
- Desktop Electron installer and deployment were not rebuilt/certified. Existing limitations on live AI provider credentials, payments, SMTP, evidence uploads, private formal exams and production deployment from earlier phases still apply. Use fictional data in alpha. Do not run blind npm audit fix --force.

## 7. Testing

See QA_PHASE3C.md and docs/qa/phase3c/ for actual automated results. Real HTTP tests use disposable MongoDB, synthetic accounts and a local mock AI endpoint. Browser QA uses actual frontend/backend and synthetic test accounts. No production database or real credentials are included.

```powershell
npm run build
cd backend
$env:NODE_ENV='test'
$env:JWT_SECRET='isolated-test-secret-not-for-production'
node tests/verifyCareer.js
node tests/verifyAssessment.js
node tests/verifyPassport.js --mongo
```

Browser QA: built dist directory, Chrome/Chromium executable via CHROME_PATH, and available localhost ports 5000, 5198, 9223. From the project root run `node qa/browser-career.mjs` after the frontend build. Frontend fixture tests use the separate qa package; see previous phase docs.

## 8. Project package contents

No node_modules, actual .env, generated dist, database files, live test sessions or secrets included. README_PHASE1/2/3A/3B and QA documents retained. Preview screenshots are synthetic-data captures. The project installer and previous releases are not required; install dependencies locally after unzipping.
