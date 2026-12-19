# FR Verifier Skill

## Purpose
Verify all Functional Requirements FR1-FR11 are implemented and demonstrable.

## FR Checklist

### FR1: User Registration & Authentication
- [ ] Public registration allows donor/requester only
- [ ] Admin created only via seed
- [ ] Passwords bcrypt hashed (cost 10)
- [ ] JWT in Authorization: Bearer
- [ ] 7-day token expiry
- [ ] Login works for all 3 seeded roles
- [ ] Duplicate email → 409

### FR2: Donor Profile Management
- [ ] 1:1 donor profile with user
- [ ] Donor updates own profile (blood_group, age, gender, availability)
- [ ] Never trust user_id from request body
- [ ] Availability toggle (Available/Unavailable)
- [ ] Eligibility badge computed and shown

### FR3: Donor Search
- [ ] Search by blood_group and city
- [ ] JOIN users + donors
- [ ] Returns: name, blood_group, city, phone, availability, last_donation_date
- [ ] Phone only for authenticated users
- [ ] Eligibility shown in results

### FR4: Blood Bank Management (Admin)
- [ ] Admin CRUD blood banks
- [ ] Delete bank: cascade delete stock
- [ ] Delete bank with donations → 409
- [ ] List banks with city filter

### FR5: Blood Stock Management
- [ ] One row per bank + blood group
- [ ] Admin updates units_available
- [ ] Public views with blood_group/city filters
- [ ] StockMeter component shows progress

### FR6: Blood Request Creation
- [ ] Requester creates request
- [ ] Uses logged-in user_id
- [ ] Status = Pending
- [ ] Validation: required_date ≥ today, units > 0

### FR7: Request Tracking
- [ ] Requester sees only own requests
- [ ] Status timeline (Pending → Approved/Rejected)
- [ ] Printable/copyable request summary

### FR8: Admin Request Approval
- [ ] Admin approves with bank_id in body
- [ ] Transaction: lock stock FOR UPDATE
- [ ] Verify units_available ≥ units_needed
- [ ] Decrement stock, set Approved
- [ ] Insufficient stock → 409, rollback
- [ ] Reject only updates status
- [ ] Approval modal shows banks with sufficient stock

### FR9: Donation Recording
- [ ] Admin records donation
- [ ] Transaction: insert donation + upsert stock + update donor.last_donation_date
- [ ] Reject units ≤ 0
- [ ] Donor history shows new donation

### FR10: Donor Eligibility
- [ ] Computed, not stored
- [ ] Eligible if last_donation_date null OR >90 days
- [ ] Badge shown in dashboard and search
- [ ] Does not block admin actions

### FR11: Admin Dashboard Analytics
- [ ] Recharts: bar chart (stock by blood group)
- [ ] Recharts: pie chart (request status counts)
- [ ] Role-aware stat cards
- [ ] Quick action links

## Verification Commands

```bash
# 1. Full test suite
npm run smoke

# 2. Manual verification per FR
# FR1: Register donor/requester, login all 3 roles
# FR2: Login as donor → /donor → edit availability
# FR3: Login as requester → /search-donors → filter
# FR4: Login as admin → /admin/banks → CRUD
# FR5: /blood-stock → filter, /admin/stock → edit
# FR6: Login as requester → /request/new → submit
# FR7: /requests → view timeline, copy/print
# FR8: Login as admin → /admin/requests → approve/reject
# FR9: /admin/donations → record donation
# FR10: Check eligibility badges everywhere
# FR11: /admin → verify charts

# 3. Database verification
mysql -u root -p blood_donor_db -e "SHOW TABLES;"
mysql -u root -p blood_donor_db -e "SELECT COUNT(*) FROM users;"
mysql -u root -p blood_donor_db -e "SELECT * FROM blood_stock LIMIT 5;"
```

## Smoke Test Expectations (npm run smoke)

| Test | Expected |
|------|----------|
| Health endpoint | 200, success=true |
| Login admin | 200, token |
| Login donor | 200, token |
| Login requester | 200, token |
| Unauth request | 401 |
| Donor → admin endpoint | 403 |
| Requester → donor profile | 403 |
| Duplicate email | 409 |
| Invalid blood group | 400 |
| Donor search | Matching results only |
| Stock page | Bank + group rows |
| Create request | 201, status=Pending |
| Approve sufficient | 200, Approved, stock-- |
| Approve insufficient | 409, stock unchanged |
| Reject | 200, Rejected, stock unchanged |
| Record donation | 201, stock++, date updated |
| Donor history | Shows donation |
| Production build | Serves SPA from Express |

## Definition of Done
- [ ] All 15 smoke tests pass
- [ ] All 11 FRs manually verified
- [ ] No console errors
- [ ] No 500s on happy paths
- [ ] No plaintext passwords in DB
- [ ] No SQL injection vulnerabilities
- [ ] README has exact commands
- [ ] Deploy-ready (deployment.md followed)