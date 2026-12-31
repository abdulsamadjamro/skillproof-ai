# SkillProof AI v2.0 — Phase 3A (Alpha 3)
## Intelligent Professional Passport & evidence verification

The Phase 2 premium interface and existing features are retained. Phase 3A adds a working evidence-review workflow backed by MongoDB. This does not yet implement the complete multi-agent assessment/recruitment roadmap.

### 1. Try the isolated demo on Windows

Extract this ZIP into a NEW folder, open PowerShell in that folder (containing package.json), then:

```powershell
npm install
npm run dev
```

Open the **Local** URL displayed by Vite. If 5173 is occupied Vite selects another port. For the demo Passport, append `demo.html#/passport`, e.g. http://localhost:5173/demo.html#/passport.

- Student demo → SkillProof Passport → My evidence. Submit **fictional** evidence.
- Switch demo role to Admin → Verification review. Approve or reject.
- Switch back to Student → Passport. Approved demo skills appear.
- The demo persists fictional metadata in browser localStorage only. No API calls are made. It does not save uploaded file bytes or publish a real public link. Do not enter real sensitive information.

### 2. Start the real workspace

Frontend installation is above. Open a second PowerShell in the extracted project root:

```powershell
cd backend
npm install
if (-not (Test-Path .env)) {
  node -e "const fs=require('fs'),c=require('crypto');let s=fs.readFileSync('.env.example','utf8');s=s.replace('REPLACE_WITH_A_RANDOM_SECRET',c.randomBytes(32).toString('hex')).replace('REPLACE_WITH_A_SEPARATE_RANDOM_SECRET',c.randomBytes(32).toString('hex'));fs.writeFileSync('.env',s,{flag:'wx'})"
}
npm run dev
```

Leave the frontend and backend terminals open. The default backend is on localhost:5000. The default development MongoMemoryServer downloads MongoDB on first use and **does not keep data across server shutdown**. For persistent test data, configure your own dedicated MongoDB instance in backend/.env (MONGO_URI and USE_INMEMORY_DB=false). Never upload your .env or paste its secrets in chat. Use a dedicated development database; do not seed a production database.

- Open the real frontend's Local URL. Create a student account, verify email with the local development verification token, then open SkillProof Passport and My evidence.
- Submit one skill, evidence category, title, description, and an HTTPS link or supported attachment. In this alpha attachments may be PDF, PNG or JPEG, up to 5 MB. A student account can submit up to roughly 50 records (the limit check is not transactional).
- Submission remains **pending** until approved or rejected by an authorized admin. User input and AI feedback cannot set an approved status.

### 3. Initialize the first reviewer (one-time local development setup)

If a real authorized admin already exists, simply sign in as that admin. Otherwise, in a separate PowerShell opened at the extracted project's root, run the following with the backend already running. Choose your own unique admin email and password. This reads your locally generated setup key from .env; it does not print it.

```powershell
$setupKey = (Get-Content backend\.env | Where-Object { $_ -match '^ADMIN_SETUP_KEY=' }) -replace '^ADMIN_SETUP_KEY=', ''
$adminEmail = Read-Host 'Admin email'
$secret = Read-Host 'Choose admin password (at least 10 characters)' -AsSecureString
$adminPassword = [System.Net.NetworkCredential]::new('', $secret).Password
$body = @{ name = 'SkillProof Admin'; email = $adminEmail; password = $adminPassword; setupKey = $setupKey } | ConvertTo-Json
$result = Invoke-RestMethod -Method Post -Uri 'http://localhost:5000/api/auth/admin-setup' -ContentType 'application/json' -Body $body
$result.message
Remove-Variable setupKey, secret, adminPassword, body, result
```

The existing setup endpoint allows only the first admin to be initialized. Keep the credentials private, sign out from the student account, and sign in using that admin email and password. The admin can now open **Verification review** and approve/reject pending evidence with a reason. Approved evidence can be revoked.

### 4. Real Passport sharing and PDF

Open the student's SkillProof Passport. Approved records are aggregated by normalized skill name; the Passport and real student dashboard do not trust old unreviewed profile flags. Sharing is private by default. Enable a public link only when the account's email is verified and the public proof profile preference is enabled. The URL has a random revocable token, and a QR code is generated locally.

The public view exposes only name, title, target role and reviewer-approved skill summary (count and last review date). It does not expose evidence URLs, uploaded bytes, email, reviewer notes or internal IDs. Make private or replace link to invalidate an old link. Disabling public proof profile in Profile settings also revokes it. A user with the URL can save a copy while it is public; revoking a link cannot erase copies already saved.

Click **Print / save PDF**, then select *Save as PDF* in the browser print dialog. If public sharing is enabled, the PDF includes a QR code and URL for checking the current record. A local localhost URL cannot be accessed from another device; real external sharing requires properly hosted HTTPS frontend and API.

### 5. Authorization boundaries and limitations

- Only student owners can submit and withdraw their own pending evidence. Authorized admin reviewers can view the queue and approve/reject/revoke records. No university or company review privilege yet; faculty verification is planned after institution authorization and membership controls.
- Review history records actor ID, transition, time and reason on the server. This is not an immutable compliance audit log or third-party credential validation.
- Private attachments use bounded file size, allowed MIME/signature checks and authenticated forced downloads. This does **not** provide anti-malware scanning, secure object storage, encryption at rest, data deletion/retention tooling or distributed atomic quotas. Review evidence links and files cautiously. Do not use this alpha for sensitive personal documents.
- Reviewer-approved evidence is not accreditation or an independent assessment of professional mastery. AI-generated assessments, evidence AI analysis, scoped faculty review, industry recruitment matching and advanced agents are planned for subsequent modules. Existing legacy AI/recruitment workflows are not yet migrated to use the new Passport evidence as their input. Public portfolio shares summary only, not raw private artifacts.
- Public links should be hosted on HTTPS before public launch, with suitable logging policies and production hardening. The existing alpha's payment and email-delivery limitations remain. Native desktop installer and deployment are not certified.

### 6. Testing

See QA_PHASE3A.md and docs/qa/ for test output. The automated API workflow was tested both with Mongoose fixtures and using a disposable MongoDB instance. Browser E2E used synthetic test accounts and disposable MongoDB, never your real data.

From the backend folder:
```powershell
$env:NODE_ENV='test'
$env:JWT_SECRET='phase3a_test_secret_not_for_deployment'
node tests/verifyPassport.js
node tests/verifyPassport.js --mongo
```
The second command creates a fresh temporary MongoDB instance and may download a MongoDB binary. It does not connect to your configured MONGO_URI. Clear the temporary test variables before using the normal server.

Optional local Chromium E2E runner: stop other local SkillProof dev servers first (the test binds 5000 and 5198), build in the project root using `npm run build`, set `CHROME_PATH` to the full path of an installed Chrome/Chromium executable, then run `node qa/browser-passport.mjs` with Node.js 22+. It initializes an isolated temporary database and synthetic accounts. It writes test screenshots and a PDF to `qa/browser-results/`. The runner was adapted from the successful browser test; the Windows-specific invocation was not executed here.
