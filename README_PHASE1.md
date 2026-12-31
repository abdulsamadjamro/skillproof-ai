# SkillProof AI v2.0 — Phase 1 Alpha
Development source edition. The original project remains unchanged.

## Two independent experiences
- **Real workspace:** `http://localhost:5173/#/` (sign in or register). Session restoration uses the API's real user identity; no default authentication or client-side role selector. The dashboard and supported tools use real API data and display explicit loading/errors/empty states.
- **Demo sandbox:** `http://localhost:5173/demo.html#/dashboard`. No backend required. Original demo dashboards and simulated tools are preserved with a permanent warning banner. Its legacy API client cannot read/write auth tokens or make API requests while the sandbox flag is set. UI state is separate; this is not a separate-origin OS security sandbox.

## First run on Windows (PowerShell)
Extract this ZIP into a NEW folder. Open PowerShell in that folder. Node.js and npm must be installed.
```powershell
npm install
cd backend
npm install
if (-not (Test-Path .env)) {
  node -e "const fs=require('fs'),c=require('crypto');let s=fs.readFileSync('.env.example','utf8');s=s.replace('REPLACE_WITH_A_RANDOM_SECRET',c.randomBytes(32).toString('hex')).replace('REPLACE_WITH_A_SEPARATE_RANDOM_SECRET',c.randomBytes(32).toString('hex'));fs.writeFileSync('.env',s,{flag:'wx'})"
}
npm run dev
```
Keep backend running. In another PowerShell window in the extracted project root:
```powershell
npm run dev
```
Open http://localhost:5173. Alternatively run Launch-SkillProof-AI.bat after configuring the environment and dependencies.

For permanent data set MONGO_URI to your own dedicated development database and USE_INMEMORY_DB=false. The default local memory database downloads a MongoDB binary and clears data after shutdown. It does not seed demo data by default. Do not run seed scripts against a production or personal database. Never upload or share .env.

To access the demo alone, install frontend dependencies and run npm run dev in the root. The sandbox is fully browser-local apart from externally linked resources (such as fonts/contact links).

## Provider configuration
- Set AI_API_KEY, AI_PROVIDER, AI_BASE_URL and AI_MODEL as appropriate for your provider in the backend .env file. Do not paste keys into chat. Real AI endpoints return 503 when a key is absent (except automated test mode). A configured key still doesn't guarantee provider availability. Existing stored fallback records are visibly labelled. AI scores are not verification.
- Email verification/reset token API is connected, but SMTP/email delivery is not implemented. Development tokens are available only outside production. Production email recovery needs an email provider.
- Payment and webhook activation are intentionally disabled. Plan selection remains an intent and paid plans stay pending. Do not use this alpha to collect money.
- The Electron shell is retained. Build it only after setting VITE_API_URL to an accessible hosted service and verifying CORS, auth and file-origin behavior. Windows installer is not validated here. Mobile app is future work.

## Main changes
Landing/auth/workspace design; dark/light workspace themes and responsive navigation; API-backed dashboards, profiles, opportunities, application actions, company posts, university/admin read views; real resume, skill-gap, mentor, interview and analytics frontend integrations; pricing intent; distinct demo entry; portable launcher; updated lockfile; live AI configuration gate; atomic credit reservation; university opt-out filtering; paid activation gate.

The demo contains existing prototype features which are not yet fully implemented as real workflows; real notifications are marked upcoming. SkillProof Passport, verified evidence and assessments, professional role, advanced agent orchestration, multilingual UI and mobile application are later phases. Candidate discovery, voice features, moderation/settings controls and other advanced functions from the prototype need further live wiring. Credits are not yet refunded automatically on upstream AI failure. JWT logout removes the client token, but server-side revocation is not implemented. Session token stays in tab-scoped sessionStorage; production XSS/CSP and token hardening still needed. University membership onboarding and consent defaults need review before production. Data already seeded in an existing MongoDB is not deleted by this update.

## Reproduce tests
From root: npm run build.
From backend (isolated local test environment without an existing .env or credentials):
```powershell
$env:NODE_ENV='test'
$env:JWT_SECRET='phase1_test_secret_not_for_deployment'
$env:AI_API_KEY=''
$env:PAYMENT_GATEWAY_ENABLED='false'
node tests/verifyUnitAndHttp.js
$env:NODE_ENV='development'
$env:PAYMENT_GATEWAY_ENABLED='true'
node tests/verifyPhase1.js
```
Phase 1 test replaces model lookup functions with fixtures; no MongoDB connection. Clear these temporary test variables before starting the actual app.
For frontend logic tests from the root: cd qa; npm install; npm test. Uses jsdom and mocked API responses (not a real browser). These are regression checks, not production security certification.

## Validation status
See QA_RESULTS.md. Full MongoDB integration, live provider calls, actual browser rendering and Windows installer were not verified in the available environment.
