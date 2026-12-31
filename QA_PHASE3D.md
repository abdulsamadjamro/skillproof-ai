# Phase 3D quality assurance — 2.0.0-alpha.6

All test data is synthetic. API integration uses the actual Express routes and a disposable MongoDB database. AI integration uses a local mock provider, and no external AI key.

| Check | Result |
|---|---|
| Learning API integration | 111 actual HTTP requests passed |
| Phase 3C Career API regression | 91 actual HTTP requests passed |
| Phase 3B Assessment API regression | 77 actual HTTP requests passed |
| Phase 3A Passport API regression | Passed with disposable MongoDB |
| Legacy HTTP/security/RBAC/schema/payment behavior regressions | Passed |
| Existing frontend fixture checks | 17 passed |
| Vite production build | Passed |
| Actual browser student/admin and mentor workflows | Passed |
| Actual mobile demo, role routes and API isolation | Passed |

Refer to the logs in `docs/qa/phase3d/`, browser screenshots in `previews/phase3d/` and runnable sources in `backend/tests/verifyLearning.js` and `qa/browser-learning.mjs`. Browser QA exercises learner preferences, enrollment and lesson quizzes, course completion, plan/task/time logging, lab submission, admin feedback, separate pending Passport evidence, private resource saving, unconfigured tutor, opt-in community posting, mentor scheduling/acceptance and isolated mobile role routes. API QA also covers file extraction (valid text PDF, TXT, invalid PDF rejection), author approval/publication, content rating/reporting, organization scoping, privacy/consent, AI reservation/refund and regression. No claim of production certification or independent security/compliance audit. External AI, installer, speech playback, focus timing accuracy, live calls and production-scale behavior were not independently tested.
