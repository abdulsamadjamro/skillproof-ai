# SkillProof AI hosted alpha setup

The existing Vite website and isolated sandbox remain available. A single same-origin `/api/*` Vercel Node function uses the existing Express application and persistent MongoDB. It returns a JSON 503 while secrets or database connectivity are missing; it will not use disposable MongoDB or seed demo accounts.

## Server-only Vercel environment variables
- `MONGO_URI` or Vercel Marketplace `MONGODB_URI`: scoped Atlas database user and connection string including a dedicated database name (the Marketplace variable defaults to `skillproof`; `MONGO_DB_NAME` optionally overrides it). Configure TLS and approved network access. Never commit this string.
- `JWT_SECRET`: randomly generated 32+ character secret; `JWT_EXPIRES_IN=1d`.
- `CLIENT_URL`: the public HTTPS site origin; `USE_INMEMORY_DB=false`; `SEED_DEMO_DATA=false`.
- `PLATFORM_MFA_KEY`: distinct random 32-byte hex secret; `PLATFORM_WEBHOOK_SECRET`: separate random 32+ character secret, if sandbox webhook validation is desired.
- `AI_PROVIDER=gemini`, `AI_API_KEY`: a server-side Gemini key, `AI_MODEL`: supported model confirmed in the provider account. Provider usage and pricing must be reviewed before enabling AI with real user data.
- `RESEND_API_KEY`: sending-only credential for a verified sender; `EMAIL_FROM`: verified sender address. `PUBLIC_SIGNUP_ENABLED=false` until successful end-to-end email verification and recovery test. Registration does not expose tokens in production.
- `PAYMENT_GATEWAY_ENABLED=false` (payments are not implemented for production; keep disabled).

After setting secrets, redeploy and test `/api/health` (persistent database, configured provider), login/signup/verification/reset, MFA, role access, sandbox isolation and real provider generation using synthetic test inputs. Secret presence is not proof of live provider or email delivery. Keep preview and production separate. Functions have per-instance in-memory rate limits and deployment payload/runtime restrictions; before onboarding public users perform durable rate limiting, upload/storage review, monitoring, access-control, backups and privacy/security review. No production readiness certification is claimed.
