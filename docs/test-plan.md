# Test Plan

## Role-Based Access Matrix

| Endpoint | Admin | Donor | Requester | Unauth |
|----------|-------|-------|-----------|--------|
| POST /auth/register | ✓ | ✓ | ✓ | ✓ |
| POST /auth/login | ✓ | ✓ | ✓ | ✓ |
| GET /auth/me | ✓ | ✓ | ✓ | ✗ |
| GET /donors/me | ✗ | ✓ | ✗ | ✗ |
| PUT /donors/me | ✗ | ✓ | ✗ | ✗ |
| GET /donors/me/donations | ✗ | ✓ | ✗ | ✗ |
| GET /donors/search | ✓ | ✓ | ✓ | ✗ |
| GET /blood-banks | ✓ | ✓ | ✓ | ✗ |
| GET /blood-banks/stock | ✓ | ✓ | ✓ | ✗ |
| GET /blood-banks/approval-options | ✓ | ✗ | ✗ | ✗ |
| POST /blood-banks | ✓ | ✗ | ✗ | ✗ |
| PUT /blood-banks/:id | ✓ | ✗ | ✗ | ✗ |
| DELETE /blood-banks/:id | ✓ | ✗ | ✗ | ✗ |
| PUT /blood-banks/stock/:bankId | ✓ | ✗ | ✗ | ✗ |
| POST /requests | ✗ | ✗ | ✓ | ✗ |
| GET /requests/me | ✗ | ✗ | ✓ | ✗ |
| GET /requests | ✓ | ✗ | ✗ | ✗ |
| PUT /requests/:id/status | ✓ | ✗ | ✗ | ✗ |
| GET /admin/dashboard | ✓ | ✗ | ✗ | ✗ |
| POST /admin/donations | ✓ | ✗ | ✗ | ✗ |
| GET /admin/donations | ✓ | ✗ | ✗ | ✗ |

## Happy Path Test Cases

### Authentication
- [ ] TC001: Register donor with valid data → 201, token, donor profile created
- [ ] TC002: Register requester with valid data → 201, token
- [ ] TC003: Login with correct credentials → 200, token, user data
- [ ] TC004: GET /auth/me with valid token → 200, user data
- [ ] TC005: Login with wrong password → 401

### Donor Profile
- [ ] TC006: Donor views own profile → 200, shows eligibility badge
- [ ] TC007: Donor updates availability to Unavailable → 200, persists
- [ ] TC008: Donor updates blood group → 200, persists
- [ ] TC009: Donor views donation history → 200, empty array initially
- [ ] TC010: Requester accesses /donors/me → 403

### Donor Search
- [ ] TC011: Search O+ in Mumbai → 200, matching donors with eligibility
- [ ] TC012: Search with no filters → 200, all donors
- [ ] TC013: Search non-existent blood group → 200, empty array
- [ ] TC014: Unauthenticated search → 401

### Blood Banks
- [ ] TC015: Admin creates blood bank → 201, bank in list
- [ ] TC016: Admin updates bank name → 200, updated
- [ ] TC017: Admin deletes bank (no donations) → 200, bank + stock removed
- [ ] TC018: Admin deletes bank (with donations) → 409
- [ ] TC019: Public lists banks → 200, filtered by city
- [ ] TC020: Non-admin creates bank → 403

### Blood Stock
- [ ] TC021: Admin updates stock units → 200, units updated
- [ ] TC022: Admin creates stock for new blood group at bank → 201 (upsert)
- [ ] TC023: Public views stock filtered by blood group → 200, matching rows
- [ ] TC024: Public views stock filtered by city → 200, matching banks

### Blood Requests
- [ ] TC025: Requester creates request → 201, status=Pending
- [ ] TC026: Requester views own requests → 200, only own shown
- [ ] TC027: Requester creates request with past date → 400
- [ ] TC028: Requester creates request with 0 units → 400
- [ ] TC029: Admin lists all requests → 200, all requests with requester info
- [ ] TC030: Admin filters requests by status → 200, filtered

### Request Approval
- [ ] TC031: Admin approves with sufficient stock → 200, status=Approved, stock decremented
- [ ] TC032: Admin approves with insufficient stock → 409, stock unchanged
- [ ] TC033: Admin rejects request → 200, status=Rejected, stock unchanged
- [ ] TC034: Admin approves already processed request → 409
- [ ] TC035: Approval modal shows only banks with sufficient stock

### Donations
- [ ] TC036: Admin records donation → 201, donation created, stock incremented, donor last_donation_date updated
- [ ] TC037: Admin records donation with 0 units → 400
- [ ] TC038: Admin lists all donations → 200, all donations with donor/bank info
- [ ] TC039: Donor views history after donation → 200, new donation shown

### Eligibility
- [ ] TC040: Never donated donor → eligible badge
- [ ] TC041: Donated 45 days ago → "Next eligible in 45 days"
- [ ] TC042: Donated 100 days ago → eligible badge
- [ ] TC043: Eligibility shown in search results

### Admin Dashboard
- [ ] TC044: Dashboard loads → stat cards, bar chart, pie chart
- [ ] TC045: Bar chart shows stock by blood group
- [ ] TC046: Pie chart shows request status distribution
- [ ] TC047: Quick action links navigate correctly

## Failure Cases

- [ ] FC001: Duplicate email registration → 409
- [ ] FC002: Invalid blood group in registration → 400
- [ ] FC003: Missing donor fields for donor role → 400
- [ ] FC004: Expired JWT → 401
- [ ] FC005: Malformed JWT → 401
- [ ] FC006: SQL injection attempt in search → 400/500 (parameterized prevents)
- [ ] FC007: Donor accessing admin endpoint → 403
- [ ] FC008: Requester accessing donor profile → 403
- [ ] FC009: Approve request with non-existent bank → 409/404
- [ ] FC010: Record donation with non-existent donor → 404

## UI/UX Tests

- [ ] UI001: Responsive layout - sidebar collapses on mobile
- [ ] UI002: Toast notifications appear on success/error
- [ ] UI003: Confirm modal on delete actions
- [ ] UI004: Loading skeletons during data fetch
- [ ] UI005: Empty states with action buttons
- [ ] UI006: Form validation messages inline
- [ ] UI007: Status stepper visual on request detail
- [ ] UI008: Copy/print request summary works
- [ ] UI009: Blood group badges use correct colors
- [ ] UI010: Stock meters show progress bars

## Security Tests

- [ ] SEC001: Password not returned in any API response
- [ ] SEC002: JWT required for all non-auth endpoints
- [ ] SEC003: Rate limiting on /auth/login (20/15min)
- [ ] SEC004: CORS restricted to CLIENT_ORIGIN
- [ ] SEC005: Helmet headers present
- [ ] SEC006: Parameterized queries (no string concatenation)

## Performance Tests

- [ ] PERF001: Dashboard loads < 2s
- [ ] PERF002: Donor search < 500ms
- [ ] PERF003: Stock page < 500ms
- [ ] PERF004: Concurrent users (10) - no 500s

## Smoke Test Suite (Automated)

Run via `npm run smoke`:
1. Health endpoint
2. Login all 3 roles
3. 401 on unauthenticated
4. 403 on role mismatch
5. Duplicate email → 409
6. Invalid blood group → 400
7. Donor search filters
8. Stock page returns data
9. Create request → Pending
10. Admin approve sufficient → Approved + stock decrement
11. Admin approve insufficient → 409
12. Admin reject → Rejected
13. Record donation → stock increment + date update
14. Donor history shows donation
15. Production build serves SPA

## Test Data Setup

Seed script creates:
- admin@hemolink.local / Admin@12345
- donor@hemolink.local / Donor@12345 (O+, 28, Male, last_donation: 2024-01-15)
- requester@hemolink.local / Requester@12345
- 3 blood banks with stock for all 8 blood groups (5-25 units each)

## CI/CD Integration

```yaml
# Example GitHub Actions
- name: Install dependencies
  run: npm ci
- name: Setup database
  run: npm run db:setup
- name: Run smoke tests
  run: npm run smoke
- name: Build client
  run: npm run build
- name: Start server
  run: npm run start &
- name: Run integration tests
  run: npm test
```