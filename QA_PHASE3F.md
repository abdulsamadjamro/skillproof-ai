# Phase 3F QA — 2.0.0-alpha.8

All account names, organizations and application data are synthetic. API integration exercises actual Express routes with disposable MongoDB; AI integration uses a local mock provider.

| Check | Result |
|---|---|
| Phase 3F Operations API integration | 115 HTTP requests passed |
| Phase 3E Connect regression | 162 HTTP requests passed |
| Phase 3D Learning regression | 111 HTTP requests passed |
| Phase 3C Career regression | 91 HTTP requests passed |
| Phase 3B Assessment regression | 77 HTTP requests passed |
| Phase 3A Passport regression | Passed with disposable MongoDB |
| Legacy auth, role, schema, payment and AI guard checks | Passed |
| Existing frontend fixture checks | 17 passed |
| Vite production build | Passed |
| Actual browser workflows and delegated navigation | Passed |
| Mobile demo all 11 tabs + privacy route, zero API requests, no uncaught JS errors | Passed |
| Local demo configuration snapshot checksum | Passed |

New API tests verify unauthorized and unverified denial; aggregate analytics and range validation; paginated filtering; permission isolation, delegated expiry and revocation; no legacy privilege escalation; sign-in lock and session token invalidation; root request review and replay prevention; credit bounds; proposal catalog with unchanged live checkout; draft publication, scheduling, approval, rollback and internal prompt isolation; actual module/AI gates and maintenance; stale settings rejection; mock provider selected-text call, playground quota and feedback; login and action auditing; incident closure; owner-scoped privacy requests; configuration snapshot digest, permission checks, restore and tamper denial.

Browser tests use Chromium with the actual built React frontend and local API/MongoDB. They cover dashboard widgets/analytics, directory search, approved sign-in lock, editable roles, delegated UI, CMS publish and public landing content, reviewed system configuration flag, snapshot creation, all main module views, mobile layouts and demo network isolation. The suite does not establish production security certification, external service compatibility, high availability, Windows installer behavior, real settlement, actual third-party AI, full import/restore or legal compliance.

Runnable tests: backend/tests/verifyOps.js and qa/browser-ops.mjs. Logs and preview images are included. The previous releases' QA artifacts remain in place.
