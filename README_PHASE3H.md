# SkillProof AI v2 — Phase 3H: Platform Alpha
**Release:** 2.0.0-alpha.10 · 31 December 2026

This is an incremental release of Phase 3G, not a replacement of earlier modules.
It keeps the premium React interface, Express API, MongoDB models, Electron scaffold,
demo/real separation and the earlier Passport, Assessment, Career, Learning, Connect,
Operations and Intelligence hubs. Phase 3H adds a role-aware **Platform** hub.

## Run on Windows
Extract the ZIP to a new folder. Open PowerShell inside the extracted root (the folder
containing package.json). Node.js 20+ and npm are required.

```powershell
npm install
npm run dev
```

Open the URL printed by Vite. Default: http://localhost:5173.
The fictional demo is http://localhost:5173/demo.html#/platform and does not call the API.
The real application is http://localhost:5173/#/platform; sign in first.
If 5173 is already in use, Vite can select another port; use the printed URL and update CLIENT_URL
in backend/.env if necessary. Existing relative /api proxy uses backend port 5000.
Use `npm run dev`, not `npm dev run`. Do not run `npm audit fix --force` blindly.

### Real backend (second PowerShell, starting at the extracted root)

```powershell
cd backend
npm install
node -e "const fs=require('fs'),c=require('crypto');if(fs.existsSync('.env')){console.log('Existing .env preserved');process.exit(0)};let s=fs.readFileSync('.env.example','utf8');s=s.replace('REPLACE_WITH_A_RANDOM_SECRET',c.randomBytes(32).toString('hex')).replace('REPLACE_WITH_A_SEPARATE_RANDOM_SECRET',c.randomBytes(32).toString('hex')).replace(/^PLATFORM_MFA_KEY=$/m,'PLATFORM_MFA_KEY='+c.randomBytes(32).toString('hex')).replace(/^PLATFORM_WEBHOOK_SECRET=$/m,'PLATFORM_WEBHOOK_SECRET='+c.randomBytes(32).toString('hex'));fs.writeFileSync('.env',s)"
npm run dev
```

The default in-memory MongoDB is for local disposable testing only. Its first use may
download a MongoDB binary; stopping the server can remove data. For durable data supply
a secured MONGO_URI and set USE_INMEMORY_DB=false. If you migrated an existing .env,
preserve all existing secrets and add a new dedicated PLATFORM_MFA_KEY if missing.
Generate it using `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
Never publish .env, its values, private enrollment QR codes or recovery codes.
Configure secrets on the server only. Use actual approved company/university accounts
for organization creation; root status does not grant access to private organizations.
Follow earlier phase READMEs for account bootstrap, role approvals and AI configuration.

## Phase 3H modules
| Hub | Working Alpha | Boundaries |
|---|---|---|
| Integrations | Connector configuration presence, scope consent, disconnect, sandbox validation, restricted owner API key, signed inbound webhook receipt | No live OAuth, external data synchronization, calendar/mail sending, external provider credentials in browser, or full developer REST API |
| Security | App-based TOTP 2FA, local QR, password-confirmed management, single-use recovery codes, replay/rate limiting, session rotation | Dedicated stable server encryption key required; not passkeys, SSO, external recovery or device risk intelligence |
| Billing | Sandbox pricing, quote, promo and referral records, checkout, cancellation/refund, test receipt | No live money, taxes/invoice, subscription entitlement, real AI credit issuance or recurring billing |
| Enterprise | Private organizations, email-bound invites, roles, departments, resource drafts/publication, internal notices, branding settings, enforced MFA policy | No DNS/SSO, live tenant plans or cross-module enforcement of AI preference; approval required |
| Notifications | Private in-app inbox, preferences/quiet hours, templates, local browser preview, organization announcements | Email/SMS/WhatsApp/push drafts only; no automatic schedules or delivery service |
| Localization | English, Urdu and Roman Urdu hub/shell labels; RTL, timezone/currency preferences, contrast/focus/font/reduced motion/low-bandwidth settings | Translation of the whole application and WCAG conformance not certified |
| Mobile | Responsive hub and mobile nav, optional installable web manifest, opt-in static-only service worker and local offline draft/manual sync | No native app, background sync, private response caching; local draft not encrypted so avoid sensitive content |
| Data and privacy | Private drafts, duplicate-aware JSON/CSV import, encrypted downloadable owner-bound backup, preview/selective merge, privacy-review requests, draft/snapshot deletion | Backup covers Phase 3H drafts/preferences, not whole database; account deletion/export review remains manual |
| Performance/health | Owner-scoped search, db ping, process metrics for root, short public metadata cache, indexes, manual jobs, local read-only smoke benchmark | No Redis/distributed cache, autonomous worker, production SLA or external monitoring |
| Launch | Readiness/preflight, isolated local Compose templates, Dockerfiles, Nginx proxy and CI configuration | Docker/CI not executed here; no deployed service, active TLS, app-store distribution or production certification |

### Real authenticator workflow
Platform > Security > start enrollment with your current password. Configure an authenticator
with the displayed local QR, verify its six-digit code, then store the eight generated recovery
codes securely offline. Enabling, disabling or rotating recovery codes resets earlier sessions
and returns a replacement session; active MFA requires a code at login. Codes are single use
per accepted time-step; keep your device time synchronized. Recovery code use is also single-use.
The dedicated 32-byte hex key encrypts TOTP secrets; keep it stable and protected. Losing the
key prevents TOTP verification until recovery/administration is handled. Do not use the JWT key
as the MFA key. No passkey setup or external identity recovery is provided in this Alpha.

### Developer and billing notes
Developer keys are scoped to the owner's read-only platform status endpoint:
`GET /api/platform/developer/status` with the `x-skillproof-key` header. Key values are shown
once; revoke and reissue if lost. Webhook receipt requires the server signing secret, timestamped
HMAC and unique event identifier. The API only records accepted sandbox events; it does not
execute external actions. See backend/routes/platformRoutes.js and controller for contract details.
Billing is strictly a simulated ledger. No live subscriptions or purchases are created and test
receipts have no financial or tax value. PAYMENT_GATEWAY_ENABLED must stay false.

### Backup and privacy
A 12+ character backup passphrase derives an encryption key for real owner-bound AES-GCM
backups. Passphrase is not stored. Store the envelope and passphrase separately. Only the
same account may preview or selectively merge the permitted Phase 3H records. This is not
a server-volume/database backup or account migration mechanism. Demo uses a separate
browser WebCrypto fixture format. There is no automatic cross-module deletion; the explicit
account deletion request is queued for privacy review. Do not put confidential content into
the opt-in browser-local offline draft. Manually sync or clear it.

## Tests
See QA_PHASE3H.md, docs/qa/phase3h/ and previews/phase3h/.
Run the test suite against disposable test data, never a live customer database.
```powershell
npm run build
cd backend
node tests/verifyPlatform.js
node tests/verifyPlatformPerformance.js
node scripts/validateLaunch.js --target=development
```
The test scripts use an isolated in-memory MongoDB with generated fixture users. The Chromium suite uses a locally installed Chrome/Chromium and Node's WebSocket
support (Node 22+ recommended for the QA runner). From the extracted root, with both
npm installs completed and port 5000 free, use PowerShell:
```powershell
$env:VITE_API_URL="http://localhost:5000/api"
npm run build
$env:CHROME_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"
node qa/browser-platform.mjs
```
Adjust the executable path for your machine. Browser tests start their own local fixture
servers. Historical files/QA reports are retained.

## Staging / deployment foundation
deploy/Dockerfile.api, deploy/Dockerfile.web, deploy/nginx.conf, compose.yaml and
.github/workflows/quality.yml are templates for follow-up infrastructure work.
Docker/Compose and hosted CI were not available to execute in the release environment.
The Compose file describes a loopback-only local staging environment at
http://127.0.0.1:8080, not public production. Set the dedicated MONGO_INITDB_ROOT_USERNAME
and MONGO_INITDB_ROOT_PASSWORD variables in your shell (or ignored Compose .env), and
configure an authenticated MONGO_URI in backend/.env using the mongo service host and
authSource=admin. Use strong unique credentials; correctly URL-encode them in the URI.
Compose deliberately disables live payments, sample seeding and in-memory DB.
Review configuration before trying `docker compose config` / `docker compose up --build`.
No MongoDB or API port is published. A real deployment still needs TLS, secured persistent
database and infrastructure secrets, tested database backups, monitoring, dependency/security
review, accessibility review, provider authorization, privacy/legal policies, load tests and
deployment/rollback rehearsal. Run preflight with --target=staging or --target=production;
it checks configuration presence, not actual connectivity, compliance or certification.

All previews show synthetic fixture data. No actual customer data or provider credentials
are included. This is a functional, non-production Alpha.
