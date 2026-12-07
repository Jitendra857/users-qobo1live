# Qobo1live Global / BDM Portal (`bdmpanel.qobo1live.in`)

Standalone web portal for **Super Admin, Country Manager (BDM), BD, Agency, CS, and Users Monitor**, connected to the existing Qobo1live backend via `/api/bdm-portal`.

## 1. Database Setup (Run Once Safely)

All database additions are isolated in `scripts/`:
- `scripts/01_bdm_portal_schema.sql` — Creates 4 new tables (`bdm_portal_members`, `bdm_anchor_tags`, `bdm_hiring_requests`, `bdm_room_seat_locks`). Zero existing tables are modified or dropped.
- `scripts/02_seed_bdm_defaults.sql` — Seeds default settings for the **3-Day Free Entry Frame** and **2 Live Complete Claim Coins**.

### Run via Node (Recommended)
```bash
cd bdmpanel.qobo1live.in
node scripts/apply-db-updates.cjs
```
*(Or execute `scripts/01_bdm_portal_schema.sql` and `scripts/02_seed_bdm_defaults.sql` directly in pgAdmin / psql.)*

## 2. Build & Deploy to Your Domain

1. Configure `.env.production` (currently set to `VITE_BACKEND_URL=https://dev-api.qobo1live.in`).
2. Install & build:
```bash
cd bdmpanel.qobo1live.in
npm install
npm run build
```
3. Upload the generated `bdmpanel.qobo1live.in/dist/` folder to your new domain/subdomain (`bdmpanel.qobo1live.in`) with SPA fallback (`try_files $uri /index.html;`).

## 3. Public Hiring URL
Share `https://<your-portal-domain>/hiring` for Host / Agency / BD hiring applications.
