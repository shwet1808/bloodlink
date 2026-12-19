# Viva Notes - HemoLink Blood Donor Platform

## 2-Minute Project Explanation

**HemoLink** is a full-stack Blood Donor and Blood Bank Coordination Platform that connects three user roles: **Donors**, **Requesters** (patients/hospitals), and **Admins**.

**Problem:** Blood shortage during emergencies due to lack of real-time visibility between donors, blood banks, and patients.

**Solution:** A centralized platform where:
- **Donors** register with blood group, manage availability, track eligibility (90-day rule)
- **Requesters** create urgent blood requests with patient details, hospital, required date
- **Admins** manage blood banks, monitor real-time stock, approve/reject requests with stock validation, record donations

**Tech Stack:** React 18 + Vite + React-Bootstrap (custom HemoLink theme), Express 4 + MySQL 8, JWT auth, bcrypt passwords.

**Key Features:**
1. Real-time donor search by blood group & city with eligibility badges
2. Blood stock heatmap across banks with filtering
3. Request workflow: Pending → Approved (stock decremented atomically) / Rejected
4. Donation recording: atomic transaction updates stock + donor last_donation_date
5. Admin dashboard with Recharts visualizations
6. Role-based access control throughout

---

## Likely Viva Questions & Answers

### Architecture & Design

**Q: Explain the 3-tier architecture.**
A: Browser → React SPA (Vite) → Express REST API → MySQL 8. Development uses Vite proxy (`/api` → `localhost:5000`). Production serves `client/dist` from Express with SPA fallback.

**Q: Why MySQL over MongoDB?**
A: Relational data with strict constraints (blood groups, foreign keys, transactions for stock approval/donation). ACID compliance critical for financial/medical data integrity.

**Q: How do you handle concurrent request approvals?**
A: Database transactions with `SELECT ... FOR UPDATE` on stock row. Lock → verify units_available ≥ units_needed → decrement → commit. Prevents race conditions.

**Q: Explain the donor eligibility computation.**
A: Computed on-the-fly in `services/donors.js::computeEligibility()`. Eligible if `last_donation_date IS NULL OR DATEDIFF(NOW(), last_donation_date) >= 90`. Never stored, always derived.

**Q: Why JWT over sessions?**
A: Stateless, scales horizontally, works with mobile clients. 7-day expiry, stored in localStorage, sent as Bearer token. Secret rotation requires logout.

### Database

**Q: Explain the 6-table schema.**
A: `users` (auth + roles), `donors` (1:1 with users, blood_group, age, eligibility fields), `blood_banks`, `blood_stock` (unique per bank+group), `blood_requests` (status workflow), `donations` (links donor+bank+date+units). 5 indexes for query performance.

**Q: Why ON DELETE CASCADE on blood_stock but RESTRICT on donations?**
A: Stock is ephemeral - deleting bank removes its stock. Donations are medical records - must preserve history even if bank/donor deleted.

**Q: How do you prevent duplicate stock entries?**
A: UNIQUE constraint on `(bank_id, blood_group)`. Upsert with `ON DUPLICATE KEY UPDATE`.

**Q: What CHECK constraints exist?**
A: Role IN ('admin','donor','requester'), blood_group IN (8 values), age 18-65, availability IN ('Available','Unavailable'), units_available ≥ 0, units_needed > 0, status IN ('Pending','Approved','Rejected').

### Security

**Q: How are passwords stored?**
A: bcryptjs with cost factor 10. Never returned in API responses. Verified via `bcrypt.compare()` on login.

**Q: How do you prevent SQL injection?**
A: All queries use parameterized statements via `mysql2/promise` - `pool.query('SELECT * FROM users WHERE email = ?', [email])`. No string concatenation.

**Q: How is role-based access enforced?**
A: Middleware `auth.js` - `authRequired` validates JWT, `requireRole('admin')` checks `req.user.role`. Applied per-route.

**Q: What security headers are set?**
A: Helmet sets CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, HSTS. CORS restricted to `CLIENT_ORIGIN`. Rate limiting on `/auth` (20 req/15min).

### Frontend

**Q: How is the custom HemoLink theme implemented?**
A: CSS variables in `styles/theme.css` (--crimson #C1121F, --teal #0F766E, --paper #F7F4EF). Bootstrap components overridden. Plus Jakarta Sans font. No default Bootstrap look.

**Q: How do you handle API errors globally?**
A: Axios interceptor catches 401 → clears token → redirects to /login. Toast notifications via context for success/error.

**Q: Explain the protected routing pattern.**
A: `ProtectedRoute` component checks `useAuth()` - loading, authenticated, role match. Redirects to `/login` or `/unauthorized`.

**Q: How is form validation handled?**
A: React Hook Form + Zod resolvers. Schemas mirror backend. Inline error messages. Submit disabled while validating.

### Business Logic

**Q: Walk through the request approval flow.**
A: 1) Admin clicks Approve → modal shows banks with sufficient stock (queried via `/approval-options`). 2) Admin selects bank → `PUT /requests/:id/status` with `{status:'Approved', bank_id}`. 3) Transaction: lock request + stock → verify stock ≥ needed → decrement stock → set Approved → commit. 4) If insufficient → 409, rollback.

**Q: What happens when a donation is recorded?**
A: Single transaction: INSERT donation → UPSERT blood_stock (increment units) → UPDATE donor.last_donation_date. All or nothing.

**Q: How does the "Approve from bank" modal work?**
A: Frontend calls `/blood-banks/approval-options?blood_group=X&units_needed=Y` → returns banks where `units_available >= units_needed` for that blood group. Admin selects one.

**Q: Can a donor be ineligible but still have donation recorded by admin?**
A: Yes. Eligibility is a UI indicator (badge), not a hard constraint. Admins can record donations regardless - medical staff may approve exceptions.

### Testing & Quality

**Q: How do you verify the implementation?**
A: `npm run smoke` runs 15 automated checks: health, 3-role login, 401/403, duplicate email, invalid blood group, donor search, stock, request create/approve/reject, donation recording, donor history, production build.

**Q: What's the response envelope format?**
A: Success: `{success:true, data}`. Error: `{success:false, message, errors?}`. Consistent across all endpoints.

**Q: How do you handle database migrations?**
A: Single `schema.sql` with `CREATE DATABASE IF NOT EXISTS` and all DDL. `setup.js` runs it via `mysql2` multipleStatements. No migration tool needed for this scope.

### Deployment

**Q: How does production build work?**
A: `npm run build` → Vite builds `client/dist`. Express serves static files from there. `app.get('*')` fallback serves `index.html` for SPA routing. Single Node process on port 5000.

**Q: Railway deployment steps?**
A: 1) Connect GitHub. 2) Add MySQL service. 3) Set env vars (DB from Railway, JWT_SECRET, CLIENT_ORIGIN). 4) Deploy. 5) Run `railway run npm run db:setup`.

---

## Key Technical Decisions

| Decision | Rationale |
|----------|-----------|
| CommonJS server / ESM client | Node 20 supports both; Express ecosystem is CommonJS |
| No ORM | Full SQL control, explicit transactions, learning value |
| Zod for validation | Schema-first, TypeScript-like inference in JS |
| React Bootstrap + CSS variables | Custom theme without ejecting, accessible components |
| JWT in localStorage | Simple for SPA; HttpOnly cookie would need CSRF protection |
| Computed eligibility | Business rule changes don't require migration |
| Single schema.sql | Simplicity for academic project; version-controlled |

---

## Potential Improvements (If Asked)

1. **Notifications** - Email/SMS for request status changes
2. **Mobile App** - React Native or PWA
3. **Blood Compatibility Matrix** - Show compatible groups (O- universal donor)
4. **Audit Logs** - Track all admin actions
5. **Soft Deletes** - Archive instead of DELETE
6. **Refresh Tokens** - Short-lived access + long-lived refresh
7. **WebSockets** - Real-time stock updates
8. **Multi-language** - i18n support
9. **Advanced Analytics** - Donor retention, seasonal trends
10. **API Versioning** - `/api/v1/` prefix