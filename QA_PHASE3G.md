# Phase 3G QA — 2.0.0-alpha.9

All accounts and test material are synthetic. Integration tests exercise actual Express routes backed by disposable MongoDB. The AI adapter receives responses from a local mock HTTP service (compatible and native Gemini payloads). No external provider account is contacted.

| Check | Result |
|---|---|
| Phase 3G new intelligence API integration | 90 HTTP requests passed; 16 mock provider calls |
| Phase 3F Operations regression | 115 HTTP requests passed |
| Phase 3E Connect regression | 162 HTTP requests passed |
| Phase 3D Learning regression | 111 HTTP requests passed |
| Phase 3C Career regression | 91 HTTP requests passed |
| Phase 3B Assessment regression | 77 HTTP requests passed |
| Phase 3A Passport regression | Passed with disposable MongoDB |
| Legacy HTTP / role / schema / payment / AI service checks | Passed |
| Existing frontend fixtures | 17 passed |
| Vite production build | Passed |
| Actual Chromium end-to-end flows | Passed |
| All ten new tabs at 390px mobile width; no horizontal overflow | Passed |
| Demo network isolation and uncaught browser JS errors | Zero API calls, zero uncaught errors |

Five explicitly counted prior API suites cover 556 HTTP requests, in addition to Passport and legacy checks. Phase 3G new checks cover verified auth and access, consent, owner scope, temporary chat content exclusion, selected history/memory/documents/profile, document duplicate and format validation, PDF and Office extraction, oversize denial, lexical retrieval, source citations, quota race, disabled quota, provider comparison and fallback, failed response refund, versioned editable drafts, Word/Excel export and re-extraction, formula-safe cells, custom agents and workflows, exact-step approval, stale index, pause/resume, failed step/retry, due date gate and conditional skip, open approved listing filtering, actual skill coverage and planning hours, administrative module/AI gate and metadata-only usage. 

Chromium tests use the Vite-built React application and disposable API fixture: saved conversation and mock answer, saved memory opt-in, private document save and local search, approved three-step agent, custom note workflow, Studio draft/version restoration, insights, provider page, transcript-to-Copilot handoff, fictional temporary chat, and all ten tabs in mobile layout. Voice hardware/external speech services, real provider availability/compatibility, production security/load/uptime, remote scheduling, and Windows installer behavior are not verified.

Tests: backend/tests/verifyIntelligence.js and qa/browser-intelligence.mjs. See docs/qa/phase3g for actual logs and previews/phase3g for synthetic screenshots. The prior release's QA artifacts are retained.
