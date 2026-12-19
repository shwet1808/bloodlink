# API Documentation

**Base URL:** `http://localhost:5000/api`
**Auth:** Bearer JWT in `Authorization` header

## Response Format

```json
// Success
{ "success": true, "data": {} }

// Error
{ "success": false, "message": "Error description", "errors": [{ "path": "field", "message": "..." }] }
```

## Authentication Endpoints

### POST /auth/register
Register new user (donor or requester only)

**Headers:** `Content-Type: application/json`

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "phone": "9876543210",
  "city": "Mumbai",
  "role": "donor",
  "blood_group": "O+",
  "age": 28,
  "gender": "Male"
}
```
*Donor requires: blood_group, age, gender*

**Response:** 201
```json
{
  "success": true,
  "data": {
    "user": { "user_id": 1, "name": "John", "email": "...", "phone": "...", "city": "...", "role": "donor" },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### POST /auth/login
Login user

**Body:**
```json
{ "email": "john@example.com", "password": "SecurePass123" }
```

**Response:** 200
```json
{
  "success": true,
  "data": {
    "user": { "user_id": 1, "name": "John", "email": "...", "phone": "...", "city": "...", "role": "donor" },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### GET /auth/me
Get current user profile

**Headers:** `Authorization: Bearer <token>`

**Response:** 200
```json
{
  "success": true,
  "data": { "user_id": 1, "name": "John", "email": "...", "phone": "...", "city": "...", "role": "donor" }
}
```

## Donor Endpoints

### GET /donors/me
Get own donor profile with eligibility

**Auth:** Donor only

**Response:** 200
```json
{
  "success": true,
  "data": {
    "donor_id": 1,
    "blood_group": "O+",
    "age": 28,
    "gender": "Male",
    "last_donation_date": "2024-01-15",
    "availability": "Available",
    "name": "John",
    "email": "...",
    "phone": "9876543210",
    "city": "Mumbai",
    "eligibility": { "eligible": true, "daysSince": 45, "message": "Eligible to donate" }
  }
}
```

### PUT /donors/me
Update own donor profile

**Auth:** Donor only

**Body:**
```json
{ "blood_group": "O+", "age": 29, "gender": "Male", "availability": "Unavailable" }
```

**Response:** 200 (updated profile with eligibility)

### GET /donors/me/donations
Get own donation history

**Auth:** Donor only

**Response:** 200
```json
{
  "success": true,
  "data": [
    { "donation_id": 1, "donation_date": "2024-01-15", "units": 1, "bank_name": "City Blood Bank", "city": "Delhi" }
  ]
}
```

### GET /donors/search
Search donors by blood group and city

**Auth:** Required

**Query:** `?blood_group=O+&city=Mumbai`

**Response:** 200
```json
{
  "success": true,
  "data": [
    {
      "donor_id": 1,
      "blood_group": "O+",
      "availability": "Available",
      "last_donation_date": "2024-01-15",
      "name": "John",
      "city": "Mumbai",
      "phone": "9876543210",
      "eligibility": { "eligible": true, "daysSince": 45, "message": "Eligible to donate" }
    }
  ]
}
```
*Phone only included for authenticated users*

## Blood Bank Endpoints

### GET /blood-banks
List blood banks

**Auth:** Required

**Query:** `?city=Mumbai`

**Response:** 200
```json
{
  "success": true,
  "data": [
    { "bank_id": 1, "bank_name": "City Blood Bank", "city": "Delhi", "address": "...", "phone": "..." }
  ]
}
```

### GET /blood-banks/stock
Get blood stock

**Auth:** Required

**Query:** `?blood_group=O+&city=Delhi`

**Response:** 200
```json
{
  "success": true,
  "data": [
    {
      "stock_id": 1, "bank_id": 1, "blood_group": "O+", "units_available": 15,
      "bank_name": "City Blood Bank", "city": "Delhi", "address": "...", "phone": "..."
    }
  ]
}
```

### GET /blood-banks/approval-options
Get banks with sufficient stock for approval

**Auth:** Admin only

**Query:** `?blood_group=O+&units_needed=2`

**Response:** 200
```json
{
  "success": true,
  "data": [
    { "bank_id": 1, "bank_name": "City Blood Bank", "city": "Delhi", "address": "...", "phone": "...", "units_available": 15 }
  ]
}
```

### POST /blood-banks
Create blood bank

**Auth:** Admin only

**Body:**
```json
{ "bank_name": "New Bank", "city": "Delhi", "address": "123 St", "phone": "011-12345678" }
```

**Response:** 201

### PUT /blood-banks/:id
Update blood bank

**Auth:** Admin only

**Body:** Partial update

**Response:** 200

### DELETE /blood-banks/:id
Delete blood bank

**Auth:** Admin only

**Response:** 200 or 409 if donations exist

### PUT /blood-banks/stock/:bankId
Update stock units

**Auth:** Admin only

**Body:**
```json
{ "blood_group": "O+", "units_available": 20 }
```

**Response:** 200

## Request Endpoints

### POST /requests
Create blood request

**Auth:** Requester only

**Body:**
```json
{
  "patient_name": "Patient Name",
  "blood_group": "O+",
  "units_needed": 2,
  "hospital_name": "City Hospital",
  "city": "Delhi",
  "required_date": "2025-01-15"
}
```

**Response:** 201
```json
{
  "success": true,
  "data": {
    "request_id": 1,
    "patient_name": "...",
    "blood_group": "O+",
    "units_needed": 2,
    "hospital_name": "...",
    "city": "Delhi",
    "required_date": "2025-01-15",
    "status": "Pending"
  }
}
```

### GET /requests/me
Get own requests

**Auth:** Requester only

**Response:** 200
```json
{
  "success": true,
  "data": [
    { "request_id": 1, "patient_name": "...", "blood_group": "O+", "units_needed": 2, "hospital_name": "...", "city": "Delhi", "required_date": "2025-01-15", "status": "Pending" }
  ]
}
```

### GET /requests
List all requests (admin)

**Auth:** Admin only

**Query:** `?status=Pending`

**Response:** 200
```json
{
  "success": true,
  "data": [
    {
      "request_id": 1,
      "patient_name": "...",
      "blood_group": "O+",
      "units_needed": 2,
      "hospital_name": "...",
      "city": "Delhi",
      "required_date": "2025-01-15",
      "status": "Pending",
      "requester_name": "Jane",
      "requester_email": "jane@example.com"
    }
  ]
}
```

### PUT /requests/:id/status
Update request status (admin)

**Auth:** Admin only

**Body (Approve):**
```json
{ "status": "Approved", "bank_id": 1 }
```

**Body (Reject):**
```json
{ "status": "Rejected" }
```

**Response:** 200 or 409 (insufficient stock)

## Admin Endpoints

### GET /admin/dashboard
Get dashboard statistics

**Auth:** Admin only

**Response:** 200
```json
{
  "success": true,
  "data": {
    "totals": { "donors": 100, "requesters": 50, "banks": 5, "donations": 200 },
    "requests": { "pending": 10, "approved": 150, "rejected": 5 },
    "stockByGroup": [
      { "blood_group": "A+", "total_units": 50 },
      { "blood_group": "O+", "total_units": 80 }
    ],
    "requestStatusCounts": [
      { "status": "Pending", "count": 10 },
      { "status": "Approved", "count": 150 }
    ]
  }
}
```

### POST /admin/donations
Record donation

**Auth:** Admin only

**Body:**
```json
{ "donor_id": 1, "bank_id": 1, "donation_date": "2025-01-10", "units": 1 }
```

**Response:** 201

### GET /admin/donations
List all donations

**Auth:** Admin only

**Response:** 200
```json
{
  "success": true,
  "data": [
    {
      "donation_id": 1,
      "donation_date": "2025-01-10",
      "units": 1,
      "donor_id": 1,
      "donor_name": "John",
      "donor_email": "john@example.com",
      "bank_name": "City Blood Bank",
      "city": "Delhi"
    }
  ]
}
```

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Validation error |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient role) |
| 404 | Not found |
| 409 | Conflict (duplicate, insufficient stock, FK violation) |
| 500 | Server error |

## Blood Groups
`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`

## Roles
`admin`, `donor`, `requester`

## Status Values
`Pending`, `Approved`, `Rejected`

## Availability Values
`Available`, `Unavailable`