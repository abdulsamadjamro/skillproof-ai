# Phase 2 QA — Alpha 2

- Production frontend build: passed; both index.html and demo.html generated.
- Previous real/demo jsdom regression checks: 9 passed (authentication, role guards, logout, offline state, demo isolation).
- Backend unit/HTTP and Phase 1 regression checks: passed using fixtures and existing automated tests, not a real MongoDB or live AI provider.
- Actual headless Chromium: landing, demo dashboard, light default, search modal, sidebar collapse/expand, dark/light toggle, role-switch and filtered navigation, AI command center, assistant panel, mobile landing width and mobile drawer. No browser JS exception or API request from the public/demo screens tested.
- Screenshots inspected at desktop (1440 × 980) and mobile (390 × 844), with design positioning adjusted.
- Three additional regression checks passed for favorites, role-safe search, optional real onboarding (mock API) and local demo onboarding are in qa/frontend-test.cjs.

Not verified: live MongoDB, actual AI provider, payment/SMTP, Windows Electron installer, every individual legacy demo interaction, accessibility certification. This is an alpha, not a production release. No backend credential or secret is bundled. npm dependency warnings/security findings remain subject to a separately tested dependency upgrade.
