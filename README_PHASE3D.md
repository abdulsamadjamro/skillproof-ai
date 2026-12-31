# SkillProof AI v2.0 — Phase 3D Learning & Professional Growth Alpha
**Version 2.0.0-alpha.6** · Cumulative incremental full-stack release

Phase 1, 2, 3A Passport, 3B Assessment and 3C Career remain included. Phase 3D adds a new Learning & Growth hub to the existing premium layout with student, admin, employer and university routes, a MongoDB-backed learning API, and a separate fictional local demo.

## 1. Start the demo on Windows

Extract the ZIP into a new folder (do not overwrite a previous release). In PowerShell, open the folder containing package.json:

```powershell
npm install
npm run dev
```

Open the Local URL printed by Vite. Example: `http://localhost:5173/demo.html#/learning`. Other demo routes:
- `#/learning-admin` — Academy management
- `#/learning-employer` — Employer training recommendations
- `#/learning-campus` — University learning pathways

If port 5173 is in use, Vite automatically chooses an available port. Use the Local URL it prints, or run `npm run dev -- --port 5174`. The demo is fictional, browser-local and does not call the real API or an AI provider. Use the role switcher or the above routes. Do not put real personal or confidential information in the local demo.

Suggested demo walkthrough: choose Academy, open Python for practical problems, enroll, complete knowledge checks, create a study plan, submit an example lab, open the admin learning route, review it, and return to the learner lab to submit a pending demo Passport evidence record. Demo evidence can be found in the existing fictional Passport evidence page. Roles share synthetic demo state, not production authorization. Demo text files can be extracted in-browser; PDF extraction is a backend feature. Demo mentor requests are examples, not communication with real mentors.

## 2. Run the real workspace

Keep the frontend running. In a second PowerShell, from the root of the extracted project:

```powershell
cd backend
npm install
if (-not (Test-Path .env)) {
  node -e "const fs=require('fs'),c=require('crypto');let s=fs.readFileSync('.env.example','utf8');s=s.replace('REPLACE_WITH_A_RANDOM_SECRET',c.randomBytes(32).toString('hex')).replace('REPLACE_WITH_A_SEPARATE_RANDOM_SECRET',c.randomBytes(32).toString('hex'));fs.writeFileSync('.env',s,{flag:'wx'})"
}
npm run dev
```

Open the real Local URL (without demo.html), sign up and complete the existing email verification workflow. For first local admin setup see README_PHASE3A.md, section 3. The API uses port 5000; stop a previous SkillProof backend before starting this one. The default local development MongoMemoryServer database is temporary and may download MongoDB on first run. For persistent development records, configure a dedicated MongoDB URI and `USE_INMEMORY_DB=false`. Do not reuse an actual production database to test the alpha. The launch batch file is an optional Windows shortcut once both dependency installs and backend configuration are complete.

## 3. Learner features (`#/learning`)

### Overview / personalized learning
- Editable goal, daily minutes target and beginner/intermediate/advanced level.
- A transparent rule-based path: prioritize unfinished weak topics, disciplines below 70% on the learner's latest available diagnostic objective score, missing skills in approved open job listings, exact skill matches in the user's learning goal, selected difficulty, and exploratory refresh. Current approved Passport skills and separately self-reported career skills inform gaps; no unreviewed learning result changes Passport verification.
- Recommendations update when practice results, preferences and visible job requirements change. Optional employer/university recommendations appear separately.
- Actual practice XP, course completion, lesson progress, self-reported time, UTC-day streaks, weekly/monthly study totals, milestones and a weekly practice challenge. Practice percentages are not a psychometric mastery or employability score. XP is not a hiring score. Opt-in leaderboard shows aliases and XP only.

### Academy
Eight original starter mini-courses (16 lessons and 16 knowledge checks), spanning programming, data, AI, business, design and communication. Beginner courses plus intermediate SQL and advanced Python. Enroll, read, self-paced knowledge checks, retry missed topics and progress sequentially. Server calculates answers in the real workspace and awards XP once per passed lesson and completion; wrong answers create revision reminders. The course key is omitted from learner API responses; practice questions are *not* secure formal exams (demo source is inspectable). After completion, rate and optionally record private feedback. Use the Assessment Center for formal assessment and verification. Admin-approved content expands the catalog without a new release.

### AI tutor
Modes: step-by-step tutoring, Socratic guidance, practice; generate a lesson, study guidance, project feedback, summarize selected text and generate practice quizzes. English and Roman Urdu options. The optional provider receives only selected text, style/language, chosen difficulty/daily minutes, and up to eight course progress summaries (course title, passed count, total, review count). It does not receive account identity, private resources, lab bodies or community posts unless the learner deliberately pastes them into the selected input. Consent is required for each request. A successful validated response costs one AI credit; errors refund the reservation. Last 20 responses are private and can be cleared. Browser text-to-speech can read an answer aloud when supported; no microphone recording or external voice processing is included. AI output is provisional and never an official grade or verified credential.

Configure the existing AI provider through backend/.env (AI_PROVIDER, AI_API_KEY, AI_MODEL and optional AI_BASE_URL). When unconfigured, use local courses, study schedules and practice without AI. No live external service was used in QA.

### Practical labs / portfolio
Each course has an original practical scenario with a brief and deliverables. Submit a written project, code or test summary plus optional HTTPS project link. Explicit review consent is required; no code execution. Admin reviews submission with feedback and a 1–5 informational rating. A reviewed project with an HTTPS link can be submitted, with additional consent, to the existing Passport evidence queue as **pending** project evidence. Submission is idempotent; only the existing Passport reviewer may approve or reject it. Pending projects may be withdrawn. A lab reviewed with a low rating is eligible to request a separate evidence review, not automatically approved.

### Study planner
Private tasks, deadlines, toggling completion, manual rescheduling, course-generated study schedules from daily time target, upcoming date list, focus timer, and self-reported study minutes. Incorrect knowledge checks create spaced revision entries with a one-day interval; successful retries extend the interval up to 14 days. The timer runs in the open planner tab, supports start/pause/reset and does not automatically claim a study session. Log actual minutes manually. No background reminders or notifications.

### Library
Original review notes and published reviewed resources, search, bookmark and private collections. Add HTTPS links or text; import text PDF, TXT or Markdown up to 1 MB, first 15 PDF pages, max 12,000 characters per import. Review extracted text before saving or explicitly sending it to optional AI. No raw file persistence, automated scraping, OCR, or external URL fetching. File extraction occurs on the local backend, not through the configured model. Saved reviewed library resources may be rated; content quality reports go to an admin; resolved reports retire custom reviewed content (starter content is fixed in source and requires a later code update). Personal notes/links are private.

### Community and mentorship
- Three opt-in skill circles with chosen aliases, group-scoped discussions, Q&A, project coordination threads and replies. Posts need consent and can be removed or reported. Leaving removes one's visible posts (and replies on one's root threads); moderation can remove reported threads. Do not publish sensitive identifiers, private contact information or confidential work.
- Mentor applicants submit a voluntary public alias, skills and bio. A verified admin approves/rejects/inactivates them. Approval means platform-reviewed profile, not independently verified credentials. Approved profiles match skill gaps and learning goal. Learner may request a proposed time and topic; mentor accepts/declines, either may cancel, mentor records completion/feedback after the scheduled date, learner rates completed session. Only participants see their own request details. There is no direct messaging, built-in call, payment, matchmaking guarantee or external calendar integration.
- Approved mentors are also instructors and may submit original courses/resources through a content studio for admin publication. No publication until review. Source material should be owned or licensed by authors.

## 4. Admin (`#/learning-admin`)

Review instructor/admin content submissions and publish, reject or retire; inspect lesson texts and quiz keys; review mentor applicants and inactivate approved profiles; review submitted labs; resolve/dismiss community and content quality reports. Human decisions do not issue formal educational certificates or change verified Passport status. Existing Trust Center and Passport/Assessment review routes remain independent.

## 5. Organization pathways (`#/learning-employer`, `#/learning-campus`)

Approved organizations may send optional course recommendations only to consenting active applicants or active consenting members of an owned cohort, using the Phase 3C permission boundary. Students see the recommendation in Learning Overview while consent and approval remain active. Employers/universities do not receive private activity, tutor history, learning time, personal resources, practice results or private lab submissions. Existing scoped assessment assignments remain a separate workflow. Matching is still based on approved Passport evidence and self-reported skills as documented in Phase 3C.

## 6. Scope and limits

This is a functional alpha foundation, not a complete production LMS, accredited academy or production security review. It includes all ten approved module areas at the core workflow level. Decisions made for this stage:
- Eight original focused mini-courses rather than a comprehensive video curriculum; content authoring and review are supported. Advanced dynamic lesson generation is optional AI guidance, not automatic self-publishing or a secure exam.
- Rule-based adaptive recommendations and local study schedules; AI-generated study suggestions are text rather than autonomous recurring calendar events.
- Practice progress and XP, not certified mastery; optional leaderboard is a bounded participation sample, not a global ranking. Community project threads/replies support coordination, not real-time team editing, group file workspaces or collaborative code execution.
- Local text/PDF extraction only; no OCR, full document-hosting or external video/course ingestion; optional speech synthesis depends on browser voices. No conversational live voice or speech recognition.
- Mentorship approval, scheduling, feedback and ratings, but no video calls, push/email/SMS reminders, payments or actual live mentorship guaranteed. No autonomous agents, rich multimedia course authoring, global analytics dataset or production-scale moderation.
- Real backend tests used disposable MongoDB and mock AI; live provider credentials, production deployment/Windows installer, accessibility audit and production load testing were not performed. See QA_PHASE3D.md.
