# ssllogix.com

# SSL Logics — Full-Stack Luxury Website & Admin Platform

Next.js 16 + React 19 + Three.js procedural motion engine + password-only Admin CMS + REST API + PostgreSQL (Prisma 7).

## Quick Start

1. **Configure PostgreSQL & Environment**
   Update `.env` (see `.env.example`) with your `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_PASSWORD` (14+ chars), and optional service keys (Gemini, Resend, Cloudflare R2, Turnstile).

2. **Migrate & Seed**
   ```bash
   npx prisma migrate dev --name init
   npm run db:seed
   ```
   > Security note: Remove plain `ADMIN_PASSWORD` from `.env` in production after seeding — only its Argon2id hash is stored in PostgreSQL.

3. **Run Locally**
   ```bash
   npm run dev
   ```
   - Public site: `http://localhost:3000`
   - Admin panel: `http://localhost:3000/admin/login`

## Verification

- Typecheck: `npm run typecheck`
- Unit tests: `npm test`
- Production build: `npm run build`
- E2E tests: `npm run test:e2e`
- API tests: Import `SSL_Logics_API.postman_collection.json` in Postman.
