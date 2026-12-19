# Schema Guardian Skill

## Purpose
Enforce exact 6-table schema with constraints, transactions, and referential integrity.

## Rules

### Tables (Exactly 6)
1. `users` - Authentication + roles
2. `donors` - Donor profiles (1:1 with users)
3. `blood_banks` - Blood bank locations
4. `blood_stock` - Inventory per bank per blood group
5. `blood_requests` - Request workflow
6. `donations` - Donation records

### Constraints (Never Modify)
- **Primary Keys**: All tables have `*_id` INT PK AI
- **Foreign Keys**:
  - `donors.user_id` → `users.user_id` ON DELETE CASCADE
  - `blood_stock.bank_id` → `blood_banks.bank_id` ON DELETE CASCADE
  - `blood_requests.user_id` → `users.user_id` ON DELETE CASCADE
  - `donations.donor_id` → `donors.donor_id` ON DELETE RESTRICT
  - `donations.bank_id` → `blood_banks.bank_id` ON DELETE RESTRICT
- **Unique Constraints**:
  - `users.email` UNIQUE
  - `donors.user_id` UNIQUE (1:1)
  - `blood_stock(bank_id, blood_group)` UNIQUE
- **Check Constraints**:
  - `users.role` IN ('admin','donor','requester')
  - `donors.blood_group` IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')
  - `donors.age` BETWEEN 18 AND 65
  - `donors.availability` IN ('Available','Unavailable')
  - `blood_stock.blood_group` IN (8 groups)
  - `blood_stock.units_available` >= 0
  - `blood_requests.blood_group` IN (8 groups)
  - `blood_requests.units_needed` > 0
  - `blood_requests.status` IN ('Pending','Approved','Rejected')
  - `donations.units` > 0

### Indexes (Required)
- `users(city)`
- `donors(blood_group)`
- `blood_stock(blood_group)`
- `blood_requests(status)`
- `blood_requests(user_id)`
- `donations(donor_id)`

### Transaction Patterns

#### Request Approval (Atomic)
```sql
START TRANSACTION;
SELECT * FROM blood_requests WHERE request_id = ? FOR UPDATE;
SELECT units_available FROM blood_stock WHERE bank_id = ? AND blood_group = ? FOR UPDATE;
-- Verify units_available >= units_needed
UPDATE blood_stock SET units_available = units_available - ? WHERE bank_id = ? AND blood_group = ?;
UPDATE blood_requests SET status = 'Approved' WHERE request_id = ?;
COMMIT;
```

#### Donation Recording (Atomic)
```sql
START TRANSACTION;
INSERT INTO donations (donor_id, bank_id, donation_date, units) VALUES (?, ?, ?, ?);
INSERT INTO blood_stock (bank_id, blood_group, units_available) VALUES (?, ?, ?)
ON DUPLICATE KEY UPDATE units_available = units_available + ?;
UPDATE donors SET last_donation_date = ? WHERE donor_id = ?;
COMMIT;
```

### Forbidden
- Adding new tables without approval
- Adding columns without updating docs
- String-concatenated SQL
- Removing constraints
- Changing ON DELETE behavior

### Validation Checklist
- [ ] Schema matches `database/schema.sql` exactly
- [ ] All 6 tables exist with correct constraints
- [ ] All 6 indexes exist
- [ ] Transactions use FOR UPDATE correctly
- [ ] No ORM, no Prisma, no Sequelize
- [ ] Parameterized queries only