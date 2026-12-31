# SkillProof AI — Backend API & Database (Part 2)

Express + Mongoose + MongoDB Atlas backend for the SkillProof AI platform.

## Official SkillProof AI Contact Configuration
- **WhatsApp:** `03042839101` (`+923042839101`)
- **WhatsApp URL:** `https://wa.me/923042839101`
- **Email:** `abdulsamadjamro786@gmail.com`
- **Email URL:** `mailto:abdulsamadjamro786@gmail.com`

## Folder Structure
- `server.js` — Express application entrypoint, security middleware, and route mounting
- `config/` — Environment validation (`env.js`), MongoDB connection (`db.js`), official contact (`contact.js`), subscription plans (`plans.js`)
- `models/` — Mongoose schemas (`User`, `Opportunity`, `Application`, `ResumeAnalysis`, `SkillGapReport`, `MentorConversation`, `InterviewSession`, `SkillDemandRecord`, `UniversityInstitution`, `Subscription`, `ContactInquiry`)
- `controllers/` — Business logic for Auth, Profiles, Opportunities, Applications, 6 Core AI Features, University, Admin, Subscriptions, and Contact
- `routes/` — Express REST route definitions
- `middleware/` — JWT auth (`auth.js`), RBAC (`roles.js`), validation (`validate.js`), rate limiting (`rateLimit.js`), error handling (`errorHandler.js`)
- `services/` — Reusable AI service (`aiService.js`) and safe resume parser (`resumeParser.js`)
- `validators/` — `express-validator` request schemas
- `utils/` — API response helpers, JWT signing, crypto hashing, pagination
- `seed/` — Database seed script (`seedDatabase.js`)
- `tests/` — Automated API, MongoDB, RBAC, and isolation verification (`verifyApi.js`)

## Required Environment Variables (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
- `PORT` (default: `5000`)
- `NODE_ENV` (`development` | `production`)
- `CLIENT_URL` (e.g. `http://localhost:5173`)
- `MONGO_URI` (MongoDB Atlas connection string, required in production)
- `USE_INMEMORY_DB` (`true` for local dev fallback when `MONGO_URI` is empty)
- `JWT_SECRET` (long random secret string, minimum 16 chars)
- `JWT_EXPIRES_IN` (default: `7d`)
- `ADMIN_SETUP_KEY` (secret required for `/api/auth/admin-setup`)
- `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` (used only by `npm run seed`)
- `AI_PROVIDER` (`openai-compatible`)
- `AI_API_KEY` (leave blank for documented `demo_fallback` mode; set key for live AI completions)
- `AI_BASE_URL` (default: `https://api.openai.com/v1`)
- `AI_MODEL` (default: `gpt-4o-mini`)
- `PAYMENT_GATEWAY_ENABLED` (`false` until a real payment provider is integrated)
- `PAYMENT_PROVIDER` (`none` | `stripe` | etc.)

## Setup & Commands
```bash
cd backend
npm install
npm run seed          # Seeds MongoDB with demo institutions, users, opportunities & applications
npm run dev           # Starts backend on http://localhost:5000
npm run test:verify   # Runs automated MongoDB + REST + RBAC verification
```
