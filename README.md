# HemoLink - Blood Donor and Blood Bank Coordination Platform

A full-stack platform connecting blood donors, requesters, and blood banks with real-time coordination.

## Tech Stack

**Frontend:** React 18 + Vite + React-Bootstrap 2 + Bootstrap 5.3 + Bootstrap Icons + React Router 6 + Axios + React Hook Form + Zod + Recharts

**Backend:** Node 20 + Express 4 + mysql2/promise + bcryptjs + jsonwebtoken + dotenv + cors + helmet + express-rate-limit

**Database:** MySQL 8 (InnoDB, utf8mb4)

## Quick Start

### Prerequisites
- Node.js 20+
- MySQL 8+
- npm 10+

### Installation

```bash
# 1. Clone repository
git clone <repository-url>
cd blood-donor-platform

# 2. Install all dependencies (uses npm workspaces)
npm install

# 3. Configure environment
cp server/.env.example server/.env
cp client/.env.example client/.env

# Edit server/.env with your MySQL credentials:
# DB_HOST=localhost
# DB_PORT=3306
# DB_USER=root
# DB_PASSWORD=your_mysql_password
# DB_NAME=blood_donor_db
# JWT_SECRET=your_32_char_minimum_secret
# CLIENT_ORIGIN=http://localhost:5173

# 4. Setup database (creates schema + seeds demo data)
npm run db:setup

# 5. Start development servers
npm run dev
```

**Access:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/api/health

## Demo Accounts (Seeded)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hemolink.local | Admin@12345 |
| Donor | donor@hemolink.local | Donor@12345 |
| Requester | requester@hemolink.local | Requester@12345 |

## Available Commands

```bash
# Install all dependencies
npm install

# Setup database (schema + seed)
npm run db:setup

# Start dev servers (client:5173, server:5000)
npm run dev

# Build client for production
npm run build

# Start production server (serves client/dist)
npm start

# Run smoke tests
npm run smoke

# Lint (placeholder)
npm run lint
```

## Project Structure

```
blood-donor-platform/
├── package.json                 # Root workspace config
├── database/
│   └── schema.sql              # Exact 6-table schema
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── scripts/smoke.js        # Automated verification
│   └── src/
│       ├── server.js           # Entry point (serves SPA in prod)
│       ├── app.js              # Express app + middleware
│       ├── config/db.js        # MySQL connection pool
│       ├── db/setup.js         # Schema + seed runner
│       ├── db/seed.js          # Demo data seeder
│       ├── middleware/
│       │   ├── auth.js         # JWT + role guards
│       │   └── error.js        # Global error handler
│       ├── routes/             # API route modules
│       ├── controllers/        # Request handlers
│       ├── services/           # Business logic
│       ├── validators/         # Zod schemas
│       └── utils/validate.js   # Validation middleware
├── client/
│   ├── package.json
│   ├── vite.config.js          # Vite + proxy config
│   ├── index.html
│   ├── .env.example
│   └── src/
│       ├── main.jsx            # App bootstrap
│       ├── App.jsx             # Routes + layout
│       ├── api/client.js       # Axios instance + endpoints
│       ├── auth/AuthContext.jsx # Auth state management
│       ├── components/         # Reusable UI components
│       ├── pages/              # Page components
│       ├── hooks/              # Custom hooks
│       ├── utils/format.js     # Date, eligibility, summary
│       └── styles/theme.css    # HemoLink design tokens
├── docs/                       # Documentation
│   ├── architecture.md
│   ├── er-diagram.md
│   ├── api.md
│   ├── fr-traceability.md
│   ├── test-plan.md
│   ├── sql-queries.md
│   ├── deployment.md
│   └── viva-notes.md
├── postman/
│   └── HemoLink.postman_collection.json
└── .opencode/skills/           # Project skills
```

## Functional Requirements (FR1-FR11)

| ID | Feature | Implementation |
|----|---------|----------------|
| FR1 | User Registration & Auth | `/register`, `/login`, JWT, bcrypt |
| FR2 | Donor Profile Management | `/donor`, availability toggle, eligibility |
| FR3 | Donor Search | `/search-donors`, JOIN query, filters |
| FR4 | Blood Bank CRUD (Admin) | `/admin/banks`, cascade delete |
| FR5 | Blood Stock Management | `/blood-stock`, `/admin/stock`, real-time |
| FR6 | Blood Request Creation | `/request/new`, requester only |
| FR7 | Request Tracking | `/requests`, status timeline, print/copy |
| FR8 | Admin Request Approval | Atomic transaction, stock validation |
| FR9 | Donation Recording | Atomic transaction, stock + donor update |
| FR10 | Donor Eligibility | Computed (90-day rule), badges |
| FR11 | Admin Dashboard | Recharts: stock bar + request pie |

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register donor/requester
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Current user

### Donors
- `GET /api/donors/me` - Own profile + eligibility
- `PUT /api/donors/me` - Update profile
- `GET /api/donors/me/donations` - Donation history
- `GET /api/donors/search` - Search by blood group/city

### Blood Banks
- `GET /api/blood-banks` - List banks (city filter)
- `GET /api/blood-banks/stock` - Stock levels (filters)
- `GET /api/blood-banks/approval-options` - Banks with sufficient stock (admin)
- `POST /api/blood-banks` - Create bank (admin)
- `PUT /api/blood-banks/:id` - Update bank (admin)
- `DELETE /api/blood-banks/:id` - Delete bank (admin)
- `PUT /api/blood-banks/stock/:bankId` - Update stock (admin)

### Requests
- `POST /api/requests` - Create request (requester)
- `GET /api/requests/me` - Own requests (requester)
- `GET /api/requests` - All requests (admin)
- `PUT /api/requests/:id/status` - Approve/reject (admin)

### Admin
- `GET /api/admin/dashboard` - Statistics + charts data
- `POST /api/admin/donations` - Record donation
- `GET /api/admin/donations` - All donations

## Database Schema

6 tables with constraints:
- `users` - Authentication, roles
- `donors` - 1:1 with users, blood group, eligibility fields
- `blood_banks` - Bank locations
- `blood_stock` - Unique per bank+blood_group
- `blood_requests` - Status workflow
- `donations` - Links donor+bank+date+units

Indexes on: `users(city)`, `donors(blood_group)`, `blood_stock(blood_group)`, `blood_requests(status)`, `blood_requests(user_id)`, `donations(donor_id)`

## Testing

### Smoke Tests (Automated)
```bash
npm run smoke
```
Verifies: health, 3-role login, 401/403, duplicate email, invalid blood group, donor search, stock, request create/approve/reject, donation recording, donor history, production build.

### Manual Test Scenarios
1. **Full Flow**: Register donor → search → requester creates request → admin approves with bank → stock decremented → admin records donation → stock incremented + eligibility updated
2. **Edge Cases**: Insufficient stock approval, duplicate registration, unauthorized access, invalid inputs

## Deployment

### Railway (Recommended)
1. Connect GitHub repo to Railway
2. Add MySQL service
3. Set environment variables (see `docs/deployment.md`)
4. Deploy
5. Run `railway run npm run db:setup`

### Docker
```bash
docker-compose up -d
docker-compose exec app npm run db:setup
```

### VPS (Ubuntu + systemd + Nginx)
See `docs/deployment.md` for complete steps including SSL with Certbot.

## Documentation

| File | Description |
|------|-------------|
| `docs/architecture.md` | 3-tier diagram, request flow |
| `docs/er-diagram.md` | Mermaid ER diagram |
| `docs/api.md` | All endpoints, auth, examples |
| `docs/fr-traceability.md` | FR → page → API → table → test |
| `docs/test-plan.md` | Role matrix, happy paths, failures |
| `docs/sql-queries.md` | 15 useful queries |
| `docs/deployment.md` | Local, Railway, Docker, VPS |
| `docs/viva-notes.md` | 2-min pitch + Q&A |

## Security Features

- Helmet security headers
- CORS restricted to CLIENT_ORIGIN
- Rate limiting on auth endpoints (20/15min)
- JWT authentication (7-day expiry)
- bcrypt password hashing (cost 10)
- Parameterized SQL queries (no injection)
- Zod validation on all endpoints
- Role-based access control middleware

## Development Notes

- **No TypeScript** - JavaScript only
- **No Tailwind** - Custom Bootstrap theme via CSS variables
- **No ORM** - Raw parameterized queries
- **CommonJS Server** / **ESM Client**
- **Vite Proxy** in dev: `/api` → `http://localhost:5000`
- **Production**: Express serves `client/dist` + SPA fallback

## License

MIT License - See LICENSE file for details.