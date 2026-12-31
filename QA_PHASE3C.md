# Phase 3C quality assurance — 2.0.0-alpha.5

This release was tested using a disposable local MongoDB, actual HTTP requests, a local mock AI provider and browser automation. All data used for testing were synthetic fixtures.

| Check | Result |
|---|---|
| Career and recruitment API integration | Pass, 91 HTTP requests |
| Phase 3B Assessment API regression | Pass, 77 HTTP requests |
| Phase 3A Passport API regression | Pass |
| Existing backend HTTP/security/RBAC/schema tests | Pass |
| Existing production-behavior regression | Pass |
| Frontend regression fixtures | Pass, 17 checks |
| Vite production build | Pass |
| Browser: employer approval, listing, student match/preferences/bookmark/apply, goals, interview invitations and response | Pass |
| Browser: university cohort, opt-in join, analytics, assignment and assessment sharing, feedback | Pass |
| Browser: mobile demo, role routes, isolated local data, no real API traffic | Pass |
| Uncaught JavaScript exceptions during browser run | None |

See `docs/qa/phase3c/` for summarized test outputs and `previews/phase3c/` for screenshots. Additional project test sources are retained in `backend/tests/` and `qa/`.

The live external AI service, Windows installer, external notification integrations, CSV and ICS download interactions, production-scale performance and independent security/accessibility compliance were not verified. This is a functional alpha, not a production certification. Use synthetic data, and see README_PHASE3C.md for setup, consent boundaries and deferred features.
