# Functional Requirements Traceability

## FR1: User Registration & Authentication
**Description:** Public registration for donors/requesters, admin created via seed. JWT authentication.

| Component | Implementation |
|-----------|----------------|
| **Page** | `/register` (Register.jsx), `/login` (Login.jsx) |
| **API** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| **Tables** | `users`, `donors` |
| **Service** | `services/auth.js` - register(), login(), getMe() |
| **Controller** | `controllers/auth.js` |
| **Validation** | `validators/auth.js` - registerSchema, loginSchema |
| **Test Case** | Register donor with all fields → 201, token returned. Login → 200, token. Duplicate email → 409. Invalid role → 400. |

## FR2: Donor Profile Management
**Description:** 1:1 donor profile linked to user. Donor updates own profile and availability.

| Component | Implementation |
|-----------|----------------|
| **Page** | `/donor` (DonorDashboard.jsx) |
| **API** | `GET /api/donors/me`, `PUT /api/donors/me` |
| **Tables** | `donors`, `users` |
| **Service** | `services/donors.js` - getMyProfile(), updateMyProfile() |
| **Controller** | `controllers/donors.js` - getMeController, updateMeController |
| **Validation** | `validators/donors.js` - updateDonorSchema |
| **Test Case** | Donor views profile → shows eligibility badge. Updates availability → persists. Non-donor access → 403. |

## FR3: Donor Search
**Description:** Search donors by blood group and city. JOIN users + donors. Phone only for authenticated.

| Component | Implementation |
|-----------|----------------|
| **Page** | `/search-donors` (SearchDonors.jsx) |
| **API** | `GET /api/donors/search?blood_group=&city=` |
| **Tables** | `donors`, `users` |
| **Service** | `services/donors.js` - searchDonors() |
| **Controller** | `controllers/donors.js` - searchDonorsController |
| **Validation** | `validators/donors.js` - searchDonorsSchema |
| **Test Case** | Search O+ in Mumbai → returns matching donors with eligibility. Unauthenticated → 401. |

## FR4: Blood Bank Management (Admin)
**Description:** Admin CRUD blood banks. Delete cascades stock, blocks if donations exist.

| Component | Implementation |
|-----------|----------------|
| **Page** | `/admin/banks` (AdminBanks.jsx) |
| **API** | `GET/POST/PUT/DELETE /api/blood-banks`, `GET /api/blood-banks/stock` |
| **Tables** | `blood_banks`, `blood_stock` |
| **Service** | `services/bloodBanks.js` - listBanks, createBank, updateBank, deleteBank, getStock |
| **Controller** | `controllers/bloodBanks.js` |
| **Validation** | `validators/bloodBanks.js` |
| **Test Case** | Admin creates bank → 201. Updates → 200. Delete with donations → 409. Delete without → 200 + stock cascade. |

## FR5: Blood Stock Management
**Description:** One row per bank+blood_group. Admin updates units. Public views with filters.

| Component | Implementation |
|-----------|----------------|
| **Page** | `/blood-stock` (BloodStock.jsx), `/admin/stock` (AdminStock.jsx) |
| **API** | `GET /api/blood-banks/stock`, `PUT /api/blood-banks/stock/:bankId` |
| **Tables** | `blood_stock`, `blood_banks` |
| **Service** | `services/bloodBanks.js` - getStock, updateStock |
| **Controller** | `controllers/bloodBanks.js` |
| **Validation** | `validators/bloodBanks.js` - updateStockSchema |
| **Test Case** | Admin updates O+ at bank 1 to 20 units → 200. Public filters by blood group/city → returns rows. |

## FR6: Blood Request Creation
**Description:** Requester creates request with logged-in user_id, status Pending.

| Component | Implementation |
|-----------|----------------|
| **Page** | `/request/new` (NewRequest.jsx) |
| **API** | `POST /api/requests` |
| **Tables** | `blood_requests` |
| **Service** | `services/requests.js` - createRequest() |
| **Controller** | `controllers/requests.js` - createRequestController |
| **Validation** | `validators/requests.js` - createRequestSchema |
| **Test Case** | Requester creates request → 201, status=Pending. Invalid date → 400. Non-requester → 403. |

## FR7: Request Tracking
**Description:** Requester sees only own requests with status timeline.

| Component | Implementation |
|-----------|----------------|
| **Page** | `/requests` (MyRequests.jsx) |
| **API** | `GET /api/requests/me` |
| **Tables** | `blood_requests` |
| **Service** | `services/requests.js` - getMyRequests() |
| **Controller** | `controllers/requests.js` - getMyRequestsController |
| **Test Case** | Requester views requests → only own shown. Status stepper shows Pending→Approved/Rejected. Copy/print summary works. |

## FR8: Admin Request Approval
**Description:** Admin approves with bank_id. Transaction: lock stock, verify units, decrement, set Approved. Insufficient → 409 rollback.

| Component | Implementation |
|-----------|----------------|
| **Page** | `/admin/requests` (AdminRequests.jsx) |
| **API** | `PUT /api/requests/:id/status` (status=Approved, bank_id), `GET /api/blood-banks/approval-options` |
| **Tables** | `blood_requests`, `blood_stock` |
| **Service** | `services/requests.js` - approveRequest(), `services/bloodBanks.js` - getBanksWithStockForGroup() |
| **Controller** | `controllers/requests.js` - updateRequestStatusController |
| **Validation** | `validators/requests.js` - approveRequestSchema |
| **Test Case** | Approve with sufficient stock → 200, stock decremented. Approve with insufficient → 409, stock unchanged. Reject → 200, stock unchanged. |

## FR9: Donation Recording
**Description:** Admin records donation. Transaction: insert donation, upsert stock, update donor.last_donation_date.

| Component | Implementation |
|-----------|----------------|
| **Page** | `/admin/donations` (AdminDonations.jsx) |
| **API** | `POST /api/admin/donations`, `GET /api/admin/donations` |
| **Tables** | `donations`, `blood_stock`, `donors` |
| **Service** | `services/donations.js` - recordDonation(), listDonations() |
| **Controller** | `controllers/admin.js` - recordDonationController, listDonationsController |
| **Validation** | `validators/admin.js` - recordDonationSchema |
| **Test Case** | Record 1 unit O+ donation → 201, stock incremented, donor last_donation_date updated. Units<=0 → 400. |

## FR10: Donor Eligibility
**Description:** Computed from last_donation_date. Eligible if null or >90 days. Badge shown, not enforced.

| Component | Implementation |
|-----------|----------------|
| **Page** | `/donor` (DonorDashboard.jsx), `/search-donors` (SearchDonors.jsx) |
| **API** | `GET /api/donors/me`, `GET /api/donors/search` |
| **Service** | `services/donors.js` - computeEligibility() |
| **Component** | `components/BloodGroupBadge.jsx` (used with eligibility), `utils/format.js` - getEligibility() |
| **Test Case** | Never donated → eligible badge. Donated 45 days ago → "Next eligible in 45 days". Donated 100 days ago → eligible. Admin can still approve regardless. |

## FR11: Admin Dashboard Analytics
**Description:** Recharts visualization - stock by blood group (bar), request status (pie). Role-aware cards.

| Component | Implementation |
|-----------|----------------|
| **Page** | `/admin` (AdminDashboard.jsx) |
| **API** | `GET /api/admin/dashboard` |
| **Tables** | All (aggregated) |
| **Service** | `services/admin.js` - getDashboardStats() |
| **Controller** | `controllers/admin.js` - getDashboardController |
| **Charts** | Recharts BarChart (stock), PieChart (requests) |
| **Test Case** | Dashboard loads → shows stat cards, bar chart by blood group, pie chart by status. Data matches DB aggregates. |

## Cross-Cutting Requirements

| Requirement | Implementation |
|-------------|----------------|
| **Password Security** | bcryptjs cost 10, never returned in API |
| **JWT Auth** | Authorization: Bearer, 7d expiry, middleware/auth.js |
| **Role Guards** | requireRole('admin') on admin routes, requireRole('donor') on donor routes |
| **Validation** | Zod schemas on all endpoints, middleware/validate.js |
| **SQL Safety** | Parameterized queries only, mysql2/promise |
| **Response Envelope** | {success, data} or {success, message, errors} |
| **Security Headers** | helmet, cors (CLIENT_ORIGIN), rate-limit on /auth |
| **Error Handling** | Global error handler, Zod errors → 400, DB errors → 409/500 |

## Demo Test Scenarios

1. **Full Flow:** Register donor → login → update availability → search donors → create request (as requester) → admin approve with bank → verify stock decremented → record donation → verify stock incremented + eligibility updated
2. **Edge Cases:** Duplicate registration, insufficient stock approval, donation with 0 units, unauthorized access, invalid blood groups
3. **Admin Only:** Create/delete bank, update stock, view all donations, dashboard analytics