# SkillProof AI v2 — Phase 3G Intelligence Alpha
**Version 2.0.0-alpha.9** — cumulative, incremental full-stack development.

Extends Phase 3F and retains the original student, company, university, and admin workspaces. The real app uses authenticated Express/MongoDB endpoints; the demo is a separate fictional browser-local sandbox. This is an alpha release, not a production AI platform.

## 1. Run the demo on Windows
Extract this ZIP to a **new** folder. Open PowerShell in the directory containing package.json:

```powershell
npm install
npm run dev
```

Open the URL printed by Vite, normally **http://localhost:5173/demo.html#/intelligence**. If 5173 is occupied, stop the previous Vite instance or run `npm run dev -- --port 5174` and use that printed port. The demo does not call the API or provider; examples, credits, market signals, and AI answers are explicitly fictional. Do not enter real private data. Demo data is stored by role in browser local storage and can be reset by clearing the site's demo data.

## 2. Real authenticated workspace
Keep the frontend running. In a second PowerShell from the extracted project root:

```powershell
cd backend
npm install
if (-not (Test-Path .env)) {
  node -e "const fs=require('fs'),c=require('crypto');let s=fs.readFileSync('.env.example','utf8');s=s.replace('REPLACE_WITH_A_RANDOM_SECRET',c.randomBytes(32).toString('hex')).replace('REPLACE_WITH_A_SEPARATE_RANDOM_SECRET',c.randomBytes(32).toString('hex'));fs.writeFileSync('.env',s,{flag:'wx'})"
}
npm run dev
```

Open the real frontend (normally http://localhost:5173/#/intelligence). Sign in with a verified account. See README_PHASE3A.md for creating the first verified administrator with the server-only ADMIN_SETUP_KEY. Root admins can set provider policy in AI models. Existing administrative feature flags in Phase 3F can gate the entire Intelligence API or its AI generation separately. If the frontend is served from a different port on a separately deployed origin, configure the backend CLIENT_URL to that exact origin (the local Vite proxy uses port 5000).

The default development database is disposable if USE_INMEMORY_DB=true. For persistent data, use a dedicated MongoDB database and USE_INMEMORY_DB=false. Do not point an alpha at production data. The previous schema is preserved; Phase 3G adds new collections and a usage counter. Use backups and an independent deployment/security review before any migration. The Windows batch launcher starts the two local development processes after installing dependencies and creating backend/.env. No Windows installer or hosted deployment is included.

## 3. Modules
| Module | Implemented functionality |
|---|---|
| Copilot | Saved private conversational threads, rename/move/delete, folders, temporary answers, explicitly selected recent conversation history, personal progress, memory and source excerpts; provider/model mode, language and fallback selection |
| AI models | Default configured provider, optional OpenAI/Gemini/DeepSeek/Groq/Claude-compatible bridge/Ollama profiles; model/availability indicators, two-provider comparison, metadata usage, root-controlled enabled providers and per-account UTC attempt quota |
| Agents | Seven built-in text roles, editable private custom agents, three-step task plans, review before deliverable, tracked run status and output |
| Memory | Default off, explicit opt-in and per-entry save consent, editable categories, search, clearing, selected per-request use, personal preferences and private data export |
| Documents | Up to 1 MB text extraction for TXT/MD/CSV/PDF/DOCX/XLSX/PPTX, review before save, duplicate detection, titles/collections, feedback, selected-document Q&A, summary, compare, translate, extraction and practice questions with validated source IDs |
| Voice | Browser speech recognition if supported, separate microphone consent, editable transcript and manual Copilot handoff, speech synthesis with speed/language control, role-appropriate shortcuts |
| Knowledge | Private keyword/excerpt retrieval, collections and filter, source excerpts, selected document AI analysis; no cross-account retrieval |
| Studio | Nine content draft types, AI or manual creation, editable saved draft, version history/restore, TXT/Markdown, simple CSV and XLSX for spreadsheet drafts, DOCX, browser print/PDF |
| Insights | Actual sample of up to 100 open non-campus-specific listings by approved employers, optional keyword, own verified/self-reported skill coverage, transparent hours × weeks scenario |
| Workflows | Template or custom sequential builder (1–8 steps), AI/manual/condition/note steps, reorder, due date, explicit start/step approval, results and run history, pause/resume/cancel/retry, condition can skip one next step |

## 4. AI providers
A verified account must have an active or trial subscription with available AI credits. Existing subscription rules remain unchanged. Each successful model answer debits one credit; comparison may debit two. Failed generation refunds the credit. The daily cap counts **provider attempts**, including failed or fallback attempts; comparisons count each provider separately. Configure model IDs and keys only in backend/.env. Do not expose them with VITE_* or commit the file.

Existing AI_PROVIDER, AI_API_KEY, AI_BASE_URL, AI_MODEL define the default profile. The optional profiles read INTEL_OPENAI_*, INTEL_GEMINI_*, INTEL_DEEPSEEK_*, INTEL_GROQ_*, INTEL_CLAUDE_BRIDGE_* and INTEL_OLLAMA_* with API_KEY, MODEL and BASE_URL suffixes. Optional FAST_MODEL, BALANCED_MODEL and DEEP_MODEL overrides are selected by mode; output token ceilings vary by mode. The default provider uses its existing model. INTEL_OLLAMA_ENABLED=true permits a local compatible server without a key. Claude-compatible integration requires a separately operated approved OpenAI-compatible bridge, not the native Claude API. Gemini native protocol and compatible protocol are tested using local fixture responses only. No real remote provider account, model availability, cost or protocol compatibility was verified. Obtain permission and test intended providers in a separate environment.

Auto selects the first enabled/available profile in a fixed order. Fallback is optional and tries at most one additional configured provider on temporary network/rate/server failures. The root policy can restrict the list and cap attempts (0 disables generation). Never share sensitive material with a provider without reviewing its own terms and retention policies.

## 5. Privacy and security
- Each new document, memory, chat, run, workflow and draft is individually owned; all reads and mutations enforce owner scope on the backend. Root policy controls do not grant root access to users' private material. Workspace/export endpoints require verified authentication and no-store responses.
- AI requests require explicit consent. Profile context, recent history, selected memory and selected document excerpts are opt-in, not automatic. Temporary chat answer and prompt are not stored in chat records; usage metadata and quota are recorded. Temporary chat cannot include saved memory. Provider retention is external and not controlled by SkillProof. A saved chat can contain a copied excerpt; deleting a source or memory does not erase already saved chat, draft or workflow outputs.
- AI generation does not browse, send emails, recruit people, execute code, modify accounts or perform external actions. Agents/workflows produce text and internal progress records only. Prior run outputs are included in subsequent approved AI steps. Review every action and its inputs. AI answer source IDs must match selected excerpts; this validates the reference, not every factual claim. 
- Documents retain extracted/reviewed text, not raw uploads. Extraction caps: 1 MB input, 24,000 characters of saved text, PDF first 15 pages, PPTX first 20 slides, XLSX first 8 sorted sheets, up to 200 rows/30 cells. Office ZIP inputs are bounded and never extracted to disk; malformed and oversized archives are rejected. PDF/Office parser is still an alpha trust boundary; use trusted sample documents, not arbitrary hostile input in a public service. No OCR, charts, embedded media, macros, complex formula evaluation or full document formatting. Retrieval is lexical on fixed-size text chunks, not semantic/vector RAG; no shared tenant knowledge base. 
- Browser microphone support depends on OS/Chrome/Edge permissions and speech service availability. Browser/OS providers may process audio remotely. SkillProof does not store audio; playback and transcription only start by manual interaction. No always-on voice, wake-word, continuous streaming, custom voices, or speech verification. Typed transcript fallback works.
- Studio exports simple plain-text Word documents and text-only Excel cells; CSV formula-like cells are prefixed for safer spreadsheet import. Office output is based on the last **saved** version. Presentation content is an outline, not PPTX. PDF is the browser's print dialog, not server PDF rendering. 
- Insights are descriptive, not predictive ML, not a validated labor-market trend or real-time external forecast. No salary, placement probability, ranking of people, or hiring decision. All sample sizes and scenario assumptions are displayed. Company access is restricted to its own approved open listings; university access requires organization/institution approval.
- Workflow scheduling records a due date and requires manual execution. Agent plan steps, workflow step and provider send consent are explicit. No cron/worker, autonomous or parallel agents, webhooks, external actions, or distributed execution. A crash during a step can leave a run marked running; inspect database/credit state manually, never blindly retry. Credit reserve/refund and usage write are not a cross-document transaction and may need reconciliation after infrastructure failure.
- Collection record limits and maximum query lengths are implemented; counts for collection caps are bounded checks, not distributed hard limits. No independent penetration test, load test, SOC/compliance review or provider data processing agreement. Prior Phase 3F limitations continue to apply.

## 6. Test and preview
Read QA_PHASE3G.md, docs/qa/phase3g and previews/phase3g. Tests include synthetic fixtures, disposable MongoDB, mock AI protocols and actual headless Chromium. The test scripts must not be run against production data or keys.

```powershell
$env:NODE_ENV="test"
$env:JWT_SECRET="local-test-only-secret-not-for-deployment"
node backend/tests/verifyIntelligence.js
```

For browser QA, run `$env:VITE_API_URL="http://localhost:5000/api"; npm run build` then set CHROME_PATH to local supported Chrome or Chromium; run `node qa/browser-intelligence.mjs` with ports 5000, 5198 and 9223 free. For legacy regression frontend fixtures install the QA dependencies in qa and run `node qa/run.cjs` from the project root. Existing test scripts and README_PHASE1 through README_PHASE3F are retained. Real provider credentials and node_modules are never bundled.
