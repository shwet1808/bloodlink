# Architecture Documentation

## System Overview

HemoLink is a 3-tier Blood Donor and Blood Bank Coordination Platform built with React, Express, and MySQL.

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Browser   │────▶│  React SPA  │────▶│ Express API │
│  (Client)   │     │  (Vite)     │     │  (Node.js)  │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
                                               ▼
                                        ┌─────────────┐
                                        │   MySQL 8   │
                                        │  Database   │
                                        └─────────────┘
```

## Request Flow

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant ReactApp
    participant ExpressAPI
    participant MySQL

    User->>Browser: Navigates to /donor
    Browser->>ReactApp: Serves SPA
    ReactApp->>ExpressAPI: GET /api/donors/me (Bearer token)
    ExpressAPI->>ExpressAPI: Validate JWT
    ExpressAPI->>MySQL: SELECT from donors JOIN users
    MySQL-->>ExpressAPI: Return profile data
    ExpressAPI-->>ReactApp: JSON response {success:true,data}
    ReactApp-->>Browser: Render dashboard
    Browser-->>User: Display UI
```

## Technology Stack

### Frontend
- **React 18** - UI library
- **Vite 5** - Build tool & dev server
- **React Router 6** - Client-side routing
- **React Bootstrap 2** - Component library
- **Bootstrap 5.3** - CSS framework
- **Bootstrap Icons** - Icon set
- **Axios** - HTTP client
- **React Hook Form + Zod** - Form validation
- **Recharts** - Data visualization

### Backend
- **Node 20** - Runtime
- **Express 4** - Web framework
- **mysql2/promise** - MySQL driver
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **helmet** - Security headers
- **cors** - Cross-origin requests
- **express-rate-limit** - Rate limiting

### Database
- **MySQL 8** - Relational database
- **InnoDB** - Storage engine
- **utf8mb4** - Character set

## Deployment Architecture

### Development
- Client: `http://localhost:5173` (Vite dev server)
- Server: `http://localhost:5000` (Express)
- Vite proxy: `/api` → `http://localhost:5000`

### Production
- Single Node.js service on port 5000
- Express serves `client/dist` static files
- SPA fallback for client-side routing
- MySQL database (local or managed)

## Security Measures

1. **Helmet** - Sets security headers (CSP, XSS protection, etc.)
2. **CORS** - Restricted to `CLIENT_ORIGIN`
3. **Rate Limiting** - 20 requests/15min on auth endpoints
4. **JWT** - Stateless authentication with 7-day expiry
5. **bcrypt** - Password hashing (cost factor 10)
6. **Parameterized Queries** - Prevents SQL injection
7. **Input Validation** - Zod schemas on all endpoints
8. **Role-based Access** - Middleware enforces admin/donor/requester

## Data Flow Patterns

### Read Operations
```
Client → API → Service → Database → Service → Controller → Client
```

### Write Operations (with transactions)
```
Client → API → Service → Transaction Begin
  → Multiple DB operations
  → Commit/Rollback
→ Service → Controller → Client
```

## Error Handling

Global error handler in `middleware/error.js`:
- Zod validation errors → 400 with details
- Duplicate entry (ER_DUP_ENTRY) → 409
- Foreign key violations → 409
- Unhandled errors → 500

Response envelope:
```json
{ "success": false, "message": "Error description", "errors": [...] }
```

## Scalability Considerations

- Connection pooling (10 connections)
- Stateless JWT authentication
- Database indexes on query columns
- Horizontal scaling possible with shared database
- Rate limiting protects against abuse