# Phase 1 alpha validation — 30 December 2026

## Verified
- Frontend production build: PASS (2,405 modules transformed; both index.html and demo.html emitted).
- Backend original HTTP/unit suite: PASS (9 test groups; includes deterministic AI service demo behavior in test mode).
- New Phase 1 API regression suite: PASS (3 groups; model fixtures, no real database).
- Frontend DOM regression tests: PASS (9 checks; jsdom, mocked API, not a full browser).
  - Anonymous admin deep link redirects to login.
  - Invalid login does not enter demo or set a session.
  - Successful API login opens role workspace.
  - Student cannot access admin page or request admin API.
  - Authenticated admin sees its administration screen.
  - Company sign-out clears local session.
  - Backend unavailable does not silently authenticate.
  - Demo leaves real session tokens untouched and issues zero backend requests.
  - Demo mentor renders offline without backend requests.

## Blocked / not verified
- Full MongoDB integration: attempted, but MongoDB Memory Server process exited with code 100 (environment denied an operation). No claims about database end-to-end results.
- Actual browser screenshots, responsiveness and interactive rendering: not tested; browser binaries unavailable. CSS contains responsive layouts and light/dark UI.
- Live AI provider, email delivery, payment processing, Windows desktop installation and production security audit: not verified. Live AI requires provider configuration. Payment settlement is disabled. Email delivery is not implemented.
- Clean dependency reinstall on the user's Windows PC: not tested. The root lockfile was repaired in the audit environment; build ran using installed dependencies.
- Source file archive only; no node_modules, built dist, private .env or test-generated bundles.

Original ZIP SHA-256: 2895d63bc2b3d61fcb1238a7572b065b6e3abca33d041dc4b54d6da771652a44. Original archive not altered.
