# SkillProof AI v2.0 — Phase 3B Assessment Alpha
**Version 2.0.0-alpha.4** · Complete incremental assessment foundation

Phase 3B builds on Phase 3A's premium workspace, SkillProof Passport and independent evidence approval. Previous project phases remain intact in this source package; this is a **new release**, not a patch requiring an older ZIP.

## 1. Run the Windows demo first

Extract this ZIP into a fresh folder. Open PowerShell in the folder containing package.json.

```powershell
npm install
npm run dev
```

Open the Vite Local URL. Append `demo.html#/assessments` to enter the fictional local sandbox. For example:
`http://localhost:5173/demo.html#/assessments`.
If port 5173 is occupied, use the new port printed by Vite or run `npm run dev -- --port 5174`.

- Choose a discipline, mode, starting level and question source.
- Start, answer, save and leave, resume, or complete the attempt.
- See score, answer review, and print/save a report PDF.
- Switch demo role to Admin → Assessment management to explore the bank and formal review.
- Demo formal questions and reviews are simulations using known sample content. LocalStorage is intentionally inspectable and not secure; demo does not issue real credentials or call any API.

## 2. Start the real full-stack workspace

Keep the frontend terminal running. In a second PowerShell, from the extracted project's root:

```powershell
cd backend
npm install
if (-not (Test-Path .env)) {
  node -e "const fs=require('fs'),c=require('crypto');let s=fs.readFileSync('.env.example','utf8');s=s.replace('REPLACE_WITH_A_RANDOM_SECRET',c.randomBytes(32).toString('hex')).replace('REPLACE_WITH_A_SEPARATE_RANDOM_SECRET',c.randomBytes(32).toString('hex'));fs.writeFileSync('.env',s,{flag:'wx'})"
}
npm run dev
```

Use the real frontend Local URL (not demo.html), create a student account and follow email verification. See **README_PHASE3A.md**, section 3, to initialize your own first locally authorized admin. Never share your backend .env or API credentials.

The default development database is disposable MongoMemoryServer. It may download MongoDB on first launch and its records do not survive a backend restart. For persistent records, configure a dedicated MongoDB development database in backend/.env (`MONGO_URI`, `USE_INMEMORY_DB=false`). No production DB is needed for the alpha. If port 5000 is taken, stop your old SkillProof backend first; the frontend defaults to localhost:5000. Do not run different releases against a production DB without migration planning.

## 3. Assessment modes and rules

| Mode | Question selection | Time and count | Scoring |
|---|---|---|---|
| Practice | Adaptive, starter + published practice bank; optional AI MCQs | 20 min, up to 6 | Deterministic MCQ score; written ungraded, optional provisional AI |
| Diagnostic | Mixed adaptive questions starting at intermediate | 20 min, up to 6 | Same separation of objective and written scores |
| Formal | Private admin-authored and reviewed bank only, fixed difficulty | 15 min, 3 | MCQ objective + human rubric; pass threshold 70% after review |

The 54 starter practice questions cover programming & AI, data & digital literacy, business & management, communication, creative & design thinking, and career & professional skills. They span beginner/intermediate/advanced. Expert and master levels are supported by the schema and configuration system; an admin must add practice or formal questions at those levels. A starter bank is not a psychometrically validated test; difficulty and pass thresholds are configurable engineering choices for this alpha.

Question formats include MCQ, short answer, scenario, written code (no execution), and project plan. The written-answer rubric has Accuracy 40, Reasoning 35 and Clarity 25 points. The API locks sequential answers and protects future question content and keys in its student responses. The server decides time expiry. A single active attempt per account is enforced by a database index. Formal attempts require verified email; per discipline, wait 24 hours after starting and no more than 3 in 30 days. Finishing after expiry is blocked. Time continues when leaving. Practice reports reveal explanations; formal reports do not.

## 4. Publish a formal assessment (real admin)

1. Sign in as the authorized, verified admin.
2. Open Assessment management → Question bank.
3. Select a discipline. Import starter drafts if you want to extend the **practice** bank.
4. Write at least three distinct **original private** questions at the same discipline and difficulty. Enter answer key or scoring guidance. Save each as a draft.
5. Check the review confirmation and "Reserve private question for formal assessments only", then Publish reviewed. Do not copy public practice questions into a private formal bank. Formal items are excluded from practice; starter questions cannot be formal-eligible.
6. Sign in as a verified student. Choose Formal verification and the published difficulty. Complete the assessment.
7. As admin, open Formal review queue. Review the responses and any non-conclusive integrity signals. Enter each required rubric score and a review note, then finalize.
8. Student opens the completed assessment → Request Passport verification (only reviewed passes ≥70). This creates one idempotent **pending** evidence record linked to the attempt. It does not approve the skill.
9. Admin uses the existing Verification review queue to independently approve or reject the evidence. Only approved evidence appears in the verified Passport summary. Privacy/public share controls continue to apply.

Question revisions are intentionally immutable after publication; archive an obsolete item and create a new draft. Existing attempts retain snapshots. Do not distribute actual formal question banks in source ZIPs.

## 5. Optional AI

Set the existing provider variables in backend/.env (`AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, optional `AI_BASE_URL`) to a supported account/provider. The bank works without a key. AI-generated questions are practice-only, and generation costs one existing AI credit after explicit consent. AI feedback for completed practice/diagnostic attempts costs one credit after explicit consent to send responses to the configured provider. Failed requests refund the reserved credit. AI feedback is provisional, never formal scoring or verified credentials. The real provider is not supplied or tested with a live key. Provider integration is tested using a local mock endpoint, with no external calls.

## 6. Alpha limitations and production work

- Formal question content is necessarily visible to examinees; the minimum three-item private bank is not large enough for high-stakes rotation and per-item results can reveal correctness. Expand and calibrate private banks before consequential use.
- No camera, microphone, biometric tracking, remote proctoring, or automatic cheating verdict. Client tab-hidden/focus-exit signals are optional contextual observations, can be missed or manipulated, and are not proof of misconduct.
- Written code is text only, not executed; no isolated runtime, oral/audio examination, similarity detection, advanced randomized private item rotation or identity assurance.
- A short 3-item assessment is a workflow alpha, **not** independent accreditation, a validated psychometric certificate, or a guarantee of job readiness. Use synthetic data until a reviewed, calibrated bank and production controls exist.
- Practice-only AI question generation uses MCQ. AI-generated questions are not independently validated for factual correctness. Human review remains required for formal verification. There is no autonomous multi-agent orchestration.
- AI credit refund/locking works on completed request paths; crash recovery, durable credit transaction ledger, and background reconciliation remain production work.
- No employer/university-specific assessment assignment/bulk cohort tools, subscription/payment redesign, signed certificates, or separate proctoring infrastructure in this increment.
- Existing Phase 3A email, payments, evidence upload and deployment restrictions still apply. Desktop installer was not rebuilt or certified; use the browser in this alpha.
- Source ZIP excludes dependencies, real secrets, local DB storage, generated build directories and test accounts. Install dependencies after extracting. Existing dependency warnings/audit findings may remain; do not blindly run npm audit fix --force.

## 7. Testing

`QA_PHASE3B.md` summarizes the tests. Machine-readable proof logs and synthetic preview screenshots are included. The disposable Mongo tests never use a configured database.

From the extracted root:
```powershell
npm run build
cd backend
$env:NODE_ENV='test'
$env:JWT_SECRET='isolated-test-secret-not-for-production'
node tests/verifyAssessment.js
node tests/verifyPassport.js --mongo
```

QA scripts are separate from startup. The browser QA script requires a local Chrome/Chromium executable provided through CHROME_PATH, built dist directory, and free localhost ports 5000, 5198, 9223.
