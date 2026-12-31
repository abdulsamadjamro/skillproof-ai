# Phase 3B — QA results
Version 2.0.0-alpha.4

## Verified
- Production Vite build passed.
- **77 actual HTTP requests** to isolated Express + disposable MongoDB. Assessment test covers six disciplines, role/owner restrictions, verified email, single active attempt index, question/answer snapshot privacy, autosave, concurrent locked answer CAS, adaptive questions, skip/written scores, expiry, abandon, private formal bank, publication constraints, rubric validation, formal review, cooldown, idempotent linked Passport evidence and independent approval.
- AI integration exercised using a local mock OpenAI-compatible REST endpoint: no real provider key or external requests. Consent, credit debit/refund, invalid response, generation and provisional feedback checked.
- Previous Phase 3A full Passport workflow passed against disposable MongoDB.
- Previous backend HTTP/security/RBAC/schema and demo AI service checks passed; existing production-behavior regression fixture passed under development environment with AI and payment credentials intentionally unconfigured.
- 17 existing frontend JSDOM regression scenarios passed.
- Chromium E2E, built frontend + actual API + disposable DB: real student center, starting an assessment, saving/leaving, resume, focus mode, adaptive completion, report and browser PDF; admin import, formal completion, private formal queue, human rubric scoring, linked pending Passport evidence; demo mobile center/studio, no real API calls, no horizontal overflow at 390px, no browser JavaScript exceptions.
- Visual review of desktop and mobile captures; final center styling and compact report layout checked.

## Notes
The real API workflow uses private, synthetic test items and accounts in a disposable database. The browser test seeds synthetic private formal questions solely for testing; question creation/publication is exercised separately through actual HTTP API calls. No user account data or configured database was used. Printed PDF is a report summary, not a signed certificate. Live AI credentials, native Windows Electron installer, SMTP delivery, deployment, payment settlement, production load, adversarial exam security and independently validated assessment standards have not been certified. See README_PHASE3B.md for limits.

## Reproduce
See README_PHASE3B.md section 7; `backend/tests/verifyAssessment.js`, `qa/browser-assessment.mjs`, and `docs/qa/phase3b/`. Previous QA docs remain available.
