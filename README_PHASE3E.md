# SkillProof AI v2 — Phase 3E Connect Alpha
**2.0.0-alpha.7** · Cumulative full-stack source release. All Phase 1–3D modules remain included. SkillProof Connect adds professional communication, collaboration and trust workflows to the existing premium light/dark interface.

## Run on Windows
Extract this ZIP to a new directory. Open PowerShell in the folder containing package.json:

```powershell
npm install
npm run dev
```

Use the Local URL printed by Vite. Example: http://localhost:5173/demo.html#/connect-network. If 5173 is occupied, Vite chooses another port; use the printed port, or run `npm run dev -- --port 5174`. Demo data and role switching are fictional and browser-local. Do not enter actual confidential data.

To run the real workspace, keep frontend running, start another PowerShell window from the project root:

```powershell
cd backend
npm install
if (-not (Test-Path .env)) {
  node -e "const fs=require('fs'),c=require('crypto');let s=fs.readFileSync('.env.example','utf8');s=s.replace('REPLACE_WITH_A_RANDOM_SECRET',c.randomBytes(32).toString('hex')).replace('REPLACE_WITH_A_SEPARATE_RANDOM_SECRET',c.randomBytes(32).toString('hex'));fs.writeFileSync('.env',s,{flag:'wx'})"
}
npm run dev
```

Open the real frontend URL (without demo.html). Sign in with verified user accounts; verified company/university approval is also required. See README_PHASE3A.md and README_PHASE3D.md for setup, admin creation and original modules. The default local temporary MongoDB can require a download on first run and loses data when stopped; configure a dedicated persistent test MongoDB URI with USE_INMEMORY_DB=false to retain data. Do not point an alpha at a production database. For production-like builds, set VITE_API_URL to the intended backend URL before building (default production URL http://localhost:5000/api). The batch launcher is optional once dependencies/.env are ready. A previous backend on port 5000 must be stopped first.

## Connect features and routes
| Area | Route (after #) | Implemented alpha workflows |
|---|---|---|
| Messaging | /connect-messages | Direct accepted connections, group invitation/acceptance, text, replies, edits, deletion, read state, typing, HTTPS links and scoped files |
| Notifications | /notifications | Persisted in-app alerts, filters, read/archive/delete, preferences, DND, daily/weekly/monthly summaries |
| Network | /connect-network | Opt-in alias/profile, skills discovery, follow, connection request/accept/decline/remove, network or connections-only posts, reactions/comments, reporting/blocking |
| Team projects | /connect-teams | Private/listed team, consent-based invitations or join approvals, Kanban tasks, assignment, deadlines, resource links, discussion, milestones and activity |
| Meetings and events | /connect-events | Private events; listed events from eligible non-learner hosts, RSVPs, external HTTPS meeting link, agenda, notes/actions, manual attendance, feedback |
| Calendar | /connect-calendar | Personal events, accepted events, interviews, career goals/assignments, learning, attempted assessments, project deadlines, timezone grid, conflict view, ICS export |
| AI communication | /connect-ai | Selected-text drafting, rewriting, summaries, replies, agenda, action items, planning, portfolio, support, translation, coaching, staff review |
| Portfolio | /connect-portfolio | 3 themes, selected alias/bio/skills/projects/links, optional approved Passport skills and completed course records, explicit public token, rotate/unpublish, QR/print and visit counts |
| Support | /connect-support | Search FAQs, support/bug/feature/privacy/appeal ticket, thread, attachments, priority, resolution, satisfaction |
| Safety | /connect-safety | Profile discoverability, blocking, reports, active login sessions and revoke all, bounded data export, privacy/support requests |
| Staff operations | /connect-admin | Verified admin-only support queue, human report review, Connect access restriction/restoration, announcements |

## Privacy and access
Profiles start private. A person explicitly chooses which data is visible; accepted mutual connection required for direct messaging. Group invitations and team membership must be accepted. Server checks access on reads, writes and file downloads. Blocking removes the direct connection and suppresses new communication. Groups/teams with a blocked or restricted active member may become unavailable to affected participants until membership/restriction is resolved. Earlier contributions could remain part of recipients' shared history; deletion does not recall downloaded copies. Staff have no general ability to browse private DMs; only explicitly reported excerpts enter moderation. Restrictions are scoped to Connect and not a global suspension. Organization approval and evidence verification remain separate. No real email/name disclosure is needed for network profile listing; aliases and self-reported skills are voluntary.

Public portfolios are opt-in, accessible to anyone with the token, and can be unpublished/rotated. Public contents are not anonymous against the owner's chosen disclosures, and exported copies cannot be recalled. Skill verification is read against current approved evidence; course completion is a separate claim. Visit counters are not unique-user analytics.

Files (messages and support threads): PDF, PNG, JPEG, TXT, max 1 MB, guarded download attachment. No inline rendering or automated malware scanning. Team resources and portfolio project links are external HTTPS pointers, not hosted file storage. Be careful about links and do not upload secrets.

Tracked sessions are issued on new register/login/admin setup. Session revocation is server-side; revoke-all and password reset invalidate prior JWT version. Legacy tokens have no individual tracked device record and expire normally unless revoked globally. This alpha needs production security review, retention policy, monitoring, backup and recovery.

Notifications poll while open, including checked reminders and status notices; DND hides the header alert indicator, category preferences stop future notice generation. Calendar time entry uses device local clock and saves UTC; timezone setting controls the calendar grid, not a separate input-zone parser. Personal weekly repeat expands four additional occurrences. ICS download is a snapshot, not external calendar synchronization.

AI requires existing configured provider and positive AI-credit balance. Explicit selected-text and per-call consent; no auto-send, scheduling or credential issuance. Successful validated response costs 1 credit; failure refunds. English/Roman Urdu options. No AI provider key included. Test provider is a local mock. AI outputs are provisional, not professional decisions.

## Alpha boundaries
Not connected yet: real-time sockets, offline reliable notification delivery, email/browser push, video/audio calls or hosting/recording, calendar provider sync, payments for meetings, live concurrent document editing, automatic attendance capture, full account deletion workflow, complete data portability, malware scanning, independent production audit or external provider verification. Demo data and attachments are simulations (no real uploaded bytes, no real recipients). Real data uses MongoDB; no public deployment or installer is bundled. Free-form content/report handling requires ongoing human moderation.

## QA and files
See QA_PHASE3E.md, docs/qa/phase3e, qa/browser-connect.mjs, backend/tests/verifyConnect.js and previews/phase3e. Existing phase documentation and tests are retained. To run backend test from the extracted root once backend dependencies are installed:
```powershell
$env:NODE_ENV="test"
$env:JWT_SECRET="local-test-only-secret-not-for-deployment"
node backend/tests/verifyConnect.js
```
The test starts disposable MongoDB and local mock AI. Browser QA uses Node with WebSocket, a local Chrome executable (CHROME_PATH) and a production build configured with VITE_API_URL=http://localhost:5000/api.
