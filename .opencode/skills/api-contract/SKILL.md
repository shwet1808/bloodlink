# API Contract Skill

## Purpose
Enforce consistent endpoint shapes, validation, and response envelopes.

## Response Envelope (Mandatory)

### Success
```json
{ "success": true, "data": {} }
```

### Error
```json
{ "success": false, "message": "Error description", "errors": [{ "path": "field", "message": "..." }] }
```

## HTTP Status Codes
| Code | Use Case |
|------|----------|
| 200 | GET, PUT success |
| 201 | POST success (created) |
| 400 | Validation error (Zod) |
| 401 | Missing/invalid JWT |
| 403 | Role mismatch |
| 404 | Resource not found |
| 409 | Conflict (duplicate, insufficient stock, FK violation) |
| 500 | Unhandled server error |

## Authentication
- **Header**: `Authorization: Bearer <jwt>`
- **Token**: JWT with `{user_id, email, role}`, 7d expiry
- **Public**: `POST /auth/register`, `POST /auth/login`
- **Protected**: All other endpoints

## Role Requirements
| Endpoint Pattern | Required Role |
|------------------|---------------|
| `/api/donors/me*` | donor |
| `/api/donors/search` | any authenticated |
| `/api/blood-banks*` | any authenticated |
| `/api/blood-banks/approval-options` | admin |
| `/api/blood-banks` (POST/PUT/DELETE) | admin |
| `/api/blood-banks/stock/:bankId` | admin |
| `/api/requests` (POST) | requester |
| `/api/requests/me` | requester |
| `/api/requests` (GET) | admin |
| `/api/requests/:id/status` | admin |
| `/api/admin/*` | admin |

## Validation (Zod Schemas)

### Auth
```javascript
registerSchema: {
  body: z.object({
    name: z.string().min(2).max(50),
    email: z.string().email().max(80),
    password: z.string().min(8).max(100),
    phone: z.string().min(10).max(15),
    city: z.string().min(2).max(40),
    role: z.enum(['donor','requester']),
    blood_group: z.enum(8_GROUPS).optional(),
    age: z.number().int().min(18).max(65).optional(),
    gender: z.string().min(1).max(10).optional()
  }).refine(donor_requires_blood_group_age_gender)
}

loginSchema: { body: z.object({ email: z.string().email(), password: z.string().min(1) }) }
```

### Donors
```javascript
updateDonorSchema: { body: z.object({ blood_group, age, gender, availability }).optional() }
searchDonorsSchema: { query: z.object({ blood_group, city }).optional() }
```

### Blood Banks
```javascript
createBankSchema: { body: z.object({ bank_name, city, address, phone }) }
updateBankSchema: { body: z.object({ bank_name, city, address, phone }).optional(), params: z.object({ id: z.string().regex(/^\d+$/) }) }
updateStockSchema: { body: z.object({ blood_group: z.enum(8_GROUPS), units_available: z.number().int().min(0) }), params: z.object({ bankId: z.string().regex(/^\d+$/) }) }
```

### Requests
```javascript
createRequestSchema: { body: z.object({ patient_name, blood_group: z.enum(8_GROUPS), units_needed: z.number().int().min(1), hospital_name, city, required_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }) }
approveRequestSchema: { body: z.object({ status: z.enum(['Approved','Rejected']), bank_id: z.number().int().positive().optional() }).refine(approval_requires_bank_id), params: z.object({ id: z.string().regex(/^\d+$/) }) }
listRequestsSchema: { query: z.object({ status: z.enum(['Pending','Approved','Rejected']).optional() }) }
```

### Admin
```javascript
recordDonationSchema: { body: z.object({ donor_id: z.number().int().positive(), bank_id: z.number().int().positive(), donation_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), units: z.number().int().min(1) }) }
```

## Endpoint Matrix

| Method | Path | Auth | Role | Body | Response Data |
|--------|------|------|------|------|---------------|
| POST | /auth/register | No | - | RegisterSchema | {user, token} |
| POST | /auth/login | No | - | LoginSchema | {user, token} |
| GET | /auth/me | Yes | any | - | user |
| GET | /donors/me | Yes | donor | - | donor + eligibility |
| PUT | /donors/me | Yes | donor | UpdateDonorSchema | donor + eligibility |
| GET | /donors/me/donations | Yes | donor | - | donations[] |
| GET | /donors/search | Yes | any | SearchDonorsSchema | donors[] |
| GET | /blood-banks | Yes | any | - | banks[] |
| GET | /blood-banks/stock | Yes | any | - | stock[] |
| GET | /blood-banks/approval-options | Yes | admin | - | banks[] |
| POST | /blood-banks | Yes | admin | CreateBankSchema | bank |
| PUT | /blood-banks/:id | Yes | admin | UpdateBankSchema | bank |
| DELETE | /blood-banks/:id | Yes | admin | - | success |
| PUT | /blood-banks/stock/:bankId | Yes | admin | UpdateStockSchema | stock |
| POST | /requests | Yes | requester | CreateRequestSchema | request |
| GET | /requests/me | Yes | requester | - | requests[] |
| GET | /requests | Yes | admin | ListRequestsSchema | requests[] |
| PUT | /requests/:id/status | Yes | admin | ApproveRequestSchema | request |
| GET | /admin/dashboard | Yes | admin | - | stats |
| POST | /admin/donations | Yes | admin | RecordDonationSchema | donation |
| GET | /admin/donations | Yes | admin | - | donations[] |

## Error Handling
- ZodError → 400 with `errors` array
- ER_DUP_ENTRY → 409 "Duplicate entry"
- ER_ROW_IS_REFERENCED_2 / ER_NO_REFERENCED_ROW_2 → 409 "Referenced record exists"
- All others → 500 with message

## Forbidden
- Custom response formats
- Missing validation
- Returning passwords in responses
- Inconsistent status codes