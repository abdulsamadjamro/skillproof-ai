# Phase 3A QA — Alpha 3

Proof lifecycle, admin review, public redaction, and actual MongoDB integration.

## Passed
- Production Vite build, both real and demo entries.
- 17 frontend regression checks (previous auth/role/theme/onboarding checks plus Passport, reviewer guard, anonymous public route and isolated demo).
- Previous backend unit/HTTP tests and Phase 1 security/billing regression tests.
- Phase 3A API scenario suite with Mongoose-backed in-memory fixtures and again using a **disposable MongoDB 7.0.24** instance: input and file signature checks; role and email gates; ignored forged owner or approved status; private defaults; owner isolation; review reason and transition checks; authenticated multipart upload/download; forced attachment and redacted JSON; normalized verified-skill grouping; public field whitelist; private-link rotation and revocation; privacy preference enforcement and withdrawal.
- Chromium on desktop and mobile with actual Express + temporary MongoDB (pre-authenticated synthetic student/admin accounts): submit evidence, approve it, display the approved skill in the student's Passport, enable sharing and render QR, view publicly without authentication, print PDF, revoke the publication and confirm link stops working. Checked demo route isolation and mobile page width. PDF text extraction confirmed the Passport record and QR link output, not workspace sidebar content.

The disposable database was destroyed after the checks; no real user account was used. Local browser test screenshots show fictional data. The browser test script and API checks are included; the browser runner requires an installed Chrome/Chromium and Node 22+.

## Not production-ready
Independent factual verification of external artifacts, virus scanning, permanent cloud database and deployment, external recruiter access on hosted HTTPS, faculty reviewer onboarding, retention/deletion workflows, all advanced AI features, payments/SMTP, Windows installer and full accessibility/security certification remain pending. Existing dependency warnings are not addressed by this module; test upgrades separately.

See docs/qa/ for sanitized test logs.
