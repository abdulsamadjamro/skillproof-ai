# SkillProof AI v2 — Phase 3F Platform Operations Alpha
**Version 2.0.0-alpha.8** · Cumulative incremental full-stack release.

Phase 1 through Phase 3E remain included, and the real workspace receives a new administrative command center. The real application uses Express/MongoDB models, scoped APIs, React views, and existing authenticated sessions. The demo is separate and fictional. This is not a production release.

## Start the local demo (Windows)
Extract this ZIP to its own directory. Open PowerShell in the directory containing package.json.

```powershell
npm install
npm run dev
```

Open the Local URL shown by Vite, e.g. http://localhost:5173/demo.html#/ops. If port 5173 is occupied, use the new printed port, or `npm run dev -- --port 5174`. The fictional demo uses browser-local data, not a real API, and can be reset by clearing the demo browser storage. Do not enter real private information.

## Run the real workspace
Keep the frontend running. In a second PowerShell from the extracted project root:

```powershell
cd backend
npm install
if (-not (Test-Path .env)) {
  node -e "const fs=require('fs'),c=require('crypto');let s=fs.readFileSync('.env.example','utf8');s=s.replace('REPLACE_WITH_A_RANDOM_SECRET',c.randomBytes(32).toString('hex')).replace('REPLACE_WITH_A_SEPARATE_RANDOM_SECRET',c.randomBytes(32).toString('hex'));fs.writeFileSync('.env',s,{flag:'wx'})"
}
npm run dev
```

Follow README_PHASE3A.md section 3 to create the first verified administrator with the configured ADMIN_SETUP_KEY. Do not publish the key, passwords, JWT secret or provider keys. Existing verified admins are root administrators for Phase 3F. Sign in on the real frontend (no demo.html) and open Administration center in the sidebar or `#/ops`. Legacy `#/admin` remains available. Delegated staff still sign in using their existing role; an active verified grant exposes the new navigation link. Any signed-in user can use `#/ops-privacy`.

Default dev database may be a disposable MongoMemoryServer that downloads a binary on first start; for persistent test data configure a dedicated MongoDB URI and USE_INMEMORY_DB=false. Never run the alpha against a real production database without independent review, data backup and a migration plan. Backend port defaults to 5000; stop previous instances before starting. If packaging for a separate host, set VITE_API_URL to the intended backend API URL before building. Windows installer is not built in this release.

## Modules
| Module | Functional alpha |
|---|---|
| Command center | Live total/verified/locked accounts, organization/evidence/report/ticket/request counts, registration charts, local widget visibility, links into existing reviewed modules |
| User directory | Paginated role/status/name/email filters, tracked session summaries, request sign-in lock/unlock/revoke-all with reason, root review |
| Analytics | Adjustable UTC date range up to 366 days, actual registrations, tracked session owners, evidence/attempt/learning records and completion counts, applications, team/event/ticket counts, recorded paid gross by currency only if billing permission; CSV/JSON export and browser Print/PDF |
| Access control | Existing verified administrators are roots. Root-only custom roles, selected new-module permissions, grants to verified non-root users up to 90 days, immediate expiry/role retirement/revocation; no change to legacy role |
| Billing | Actual subscription and payment transaction register, current checkout catalog, plan/promotion/currency proposals, manual refund/cancel queue and root-reviewed AI credit adjustments |
| AI center | Configured provider/model and credential presence (never keys), actual stored usage/credit rollups, per-feature switches, bounded selected-text playground (atomic per-staff UTC daily request cap), quality feedback aggregates |
| Content studio | Plain-text content draft, preview, root publication, schedule, retire and rollback; public landing updates, public FAQs/resources/announcements/page copy, isolated prompt drafts; links into existing course and question bank management |
| Security | Sign-in events and failure counts, scoped administrative audit/action/read logs, incident create/investigate/resolve, session revocation |
| System | Process-local API counts, 4xx/5xx and average latency, uptime/database indicator, module and AI switches, scheduled maintenance writes gate, versioned config history and reviewed rollback |
| Data & reports | Bounded config/CMS/planning snapshot with SHA-256, scoped download/verification, reviewed settings-only restoration, manual privacy/recovery request queue and aggregate reports |

Use the Review queue tab to see pending administrative requests and explicitly approve/reject working actions. A root may submit and separately approve its own request; independent review is recorded only when distinct requestor and reviewer exist. Refund, cancellation, privacy and recovery are manual review records (close/reject), not actual settlements, deletion or recovery actions. Account lock disables login and existing authenticated sessions; it does not erase data or automatically retract previously shared public content. Root cannot lock a root account or promote a delegate to legacy admin through this interface.

## Security and data boundaries
- All new sensitive APIs enforce permissions server-side. Existing module admin routes remain fixed-role and are not granted to delegated staff.
- Data exports are aggregate; exports of billing metrics require billing read. Backup creation requires permissions for data, system, content, billing; download additionally requires export permission. Snapshot contains max 100 CMS and 100 plan proposals, no prompt drafts, users, sessions, grants, transaction records or secrets. Restore only changes settings after root approval and stale-version check, never overwrites user records. No full recovery automation.
- Audit entries record IDs, reason, time and outcome without automatic logging of request payloads, passwords or provider text. Users/staff should not type secrets into reason or incident fields. Audit records stored in MongoDB (365-day TTL) are not independent immutable/tamper-evident storage. For operational review, actions and logs are not one cross-document transaction: a crash may leave an applying/failed record requiring manual inspection. Do not blindly retry a failed credit adjustment.
- Analytics are observed database counts, not predictive forecasts. A tracked active account means a saved login session last-seen in the chosen period, not true retention. Session TTL and historical coverage affect metrics. Approved evidence is grouped by skill key and created date, not labor-market demand. Paid gross is recorded transactions only, not verified cash settlement or net revenue.
- The original Safepay settlement and payment activation guards remain disabled. New plan proposals are planning records, not active pricing or promocodes. No invoice generation/foreign exchange conversion/refunds sent. Credit adjustments modify the existing AI credit balance only after approval; they do not activate a paid plan. 
- AI provider config remains in backend environment variables; existing Gemini and OpenAI-compatible abstraction retained. No new secret store, automatic provider routing/fallback, model-specific cost/token telemetry or real provider verification. Playground only sends explicitly selected text, no account identity or automatic actions. Quota is atomic per UTC day per staff; failed provider calls consume the playground attempt allowance, not user subscription credits.
- CMS edits are plain text and optional HTTPS links, no HTML injection or remote fetching. Draft changes don't replace public version until publish; scheduling a replacement hides the current item until the new scheduled time. Schedule is evaluated on read, not a background publishing job. Prompt records are private and not injected into existing AI prompts. SEO description is a stored draft field, not dynamic page metadata. No media uploads or automatic translation in this phase.
- Maintenance blocks non-GET requests for supported general API groups; root operations, auth, health, contact, legacy admin and payment endpoints stay accessible. Module toggle disables that API group including corresponding public route until restored. Frontend navigation remains visible; affected calls return 503. Existing data is preserved. Metrics reset on backend restart; not distributed observability.
- Retention target is a planning setting, not an automatic deletion policy. Privacy and recovery requests use authenticated owner scope. This does not substitute for a full compliance process, user deletion, MFA, real-time alerts, incident response program or data portability system.

## Testing and limitations
See QA_PHASE3F.md, docs/qa/phase3f, previews/phase3f, backend/tests/verifyOps.js and qa/browser-ops.mjs. Tests use disposable MongoDB and a local mock provider. No production traffic, external AI, merchant keys, actual payment or independent security certification. Advanced MFA, bulk operations, forecasting, true Excel workbook exports, automated scheduled reports, full database backup/import/restore, secret management, distributed audit/monitoring, dynamic checkout/invoices/refunds, and provider-specific billing/costs remain separate milestones.

To rerun the new integration test with dependencies installed:
```powershell
$env:NODE_ENV="test"
$env:JWT_SECRET="local-test-only-secret-not-for-deployment"
node backend/tests/verifyOps.js
```
Browser QA builds the frontend with VITE_API_URL=http://localhost:5000/api, requires Node with WebSocket and a compatible Chrome executable specified in CHROME_PATH. Use dedicated local ports 5000, 5198 and 9223.
