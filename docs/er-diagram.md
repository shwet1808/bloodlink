# Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ DONORS : "has profile"
    USERS ||--o{ BLOOD_REQUESTS : "creates"
    USERS ||--o{ DONATIONS : "records (admin)"

    DONORS ||--o{ DONATIONS : "makes"
    BLOOD_BANKS ||--o{ BLOOD_STOCK : "has"
    BLOOD_BANKS ||--o{ DONATIONS : "receives"
    BLOOD_BANKS ||--o{ BLOOD_REQUESTS : "fulfills (approval)"

    USERS {
        int user_id PK
        varchar name
        varchar email UK
        varchar password
        varchar phone
        varchar city
        varchar role "admin|donor|requester"
    }

    DONORS {
        int donor_id PK
        int user_id FK UK
        varchar blood_group "A+|A-|B+|B-|AB+|AB-|O+|O-"
        int age "18-65"
        varchar gender
        date last_donation_date
        varchar availability "Available|Unavailable"
    }

    BLOOD_BANKS {
        int bank_id PK
        varchar bank_name
        varchar city
        varchar address
        varchar phone
    }

    BLOOD_STOCK {
        int stock_id PK
        int bank_id FK
        varchar blood_group "A+|A-|B+|B-|AB+|AB-|O+|O-"
        int units_available ">=0"
        unique(bank_id, blood_group)
    }

    BLOOD_REQUESTS {
        int request_id PK
        int user_id FK
        varchar patient_name
        varchar blood_group "A+|A-|B+|B-|AB+|AB-|O+|O-"
        int units_needed ">0"
        varchar hospital_name
        varchar city
        date required_date
        varchar status "Pending|Approved|Rejected"
    }

    DONATIONS {
        int donation_id PK
        int donor_id FK
        int bank_id FK
        date donation_date
        int units ">0"
    }
```

## Table Definitions

### users
| Column | Type | Constraints |
|--------|------|-------------|
| user_id | INT | PK, AI |
| name | VARCHAR(50) | NOT NULL |
| email | VARCHAR(80) | NOT NULL, UNIQUE |
| password | VARCHAR(100) | NOT NULL |
| phone | VARCHAR(15) | NOT NULL |
| city | VARCHAR(40) | NOT NULL |
| role | VARCHAR(10) | NOT NULL, CHECK IN ('admin','donor','requester') |

**Indexes:** `idx_users_city` on `city`

### donors
| Column | Type | Constraints |
|--------|------|-------------|
| donor_id | INT | PK, AI |
| user_id | INT | NOT NULL, UNIQUE, FK → users(user_id) |
| blood_group | VARCHAR(3) | NOT NULL, CHECK IN (8 groups) |
| age | INT | NOT NULL, CHECK 18-65 |
| gender | VARCHAR(10) | NOT NULL |
| last_donation_date | DATE | NULL |
| availability | VARCHAR(15) | NOT NULL DEFAULT 'Available', CHECK IN ('Available','Unavailable') |

**Indexes:** `idx_donors_blood_group` on `blood_group`

### blood_banks
| Column | Type | Constraints |
|--------|------|-------------|
| bank_id | INT | PK, AI |
| bank_name | VARCHAR(80) | NOT NULL |
| city | VARCHAR(40) | NOT NULL |
| address | VARCHAR(120) | NOT NULL |
| phone | VARCHAR(15) | NOT NULL |

### blood_stock
| Column | Type | Constraints |
|--------|------|-------------|
| stock_id | INT | PK, AI |
| bank_id | INT | NOT NULL, FK → blood_banks(bank_id) ON DELETE CASCADE |
| blood_group | VARCHAR(3) | NOT NULL, CHECK IN (8 groups) |
| units_available | INT | NOT NULL DEFAULT 0, CHECK >= 0 |

**Constraints:** UNIQUE(bank_id, blood_group)
**Indexes:** `idx_blood_stock_blood_group` on `blood_group`

### blood_requests
| Column | Type | Constraints |
|--------|------|-------------|
| request_id | INT | PK, AI |
| user_id | INT | NOT NULL, FK → users(user_id) |
| patient_name | VARCHAR(80) | NOT NULL |
| blood_group | VARCHAR(3) | NOT NULL, CHECK IN (8 groups) |
| units_needed | INT | NOT NULL, CHECK > 0 |
| hospital_name | VARCHAR(100) | NOT NULL |
| city | VARCHAR(40) | NOT NULL |
| required_date | DATE | NOT NULL |
| status | VARCHAR(10) | NOT NULL DEFAULT 'Pending', CHECK IN ('Pending','Approved','Rejected') |

**Indexes:** `idx_blood_requests_status` on `status`, `idx_blood_requests_user_id` on `user_id`

### donations
| Column | Type | Constraints |
|--------|------|-------------|
| donation_id | INT | PK, AI |
| donor_id | INT | NOT NULL, FK → donors(donor_id) ON DELETE RESTRICT |
| bank_id | INT | NOT NULL, FK → blood_banks(bank_id) ON DELETE RESTRICT |
| donation_date | DATE | NOT NULL |
| units | INT | NOT NULL, CHECK > 0 |

**Indexes:** `idx_donations_donor_id` on `donor_id`

## Relationships Summary

| Parent | Child | Type | On Delete |
|--------|-------|------|-----------|
| users | donors | 1:1 | CASCADE |
| users | blood_requests | 1:N | CASCADE |
| donors | donations | 1:N | RESTRICT |
| blood_banks | blood_stock | 1:N | CASCADE |
| blood_banks | donations | 1:N | RESTRICT |

## Key Constraints

1. **User-Donor 1:1** - Each user can have at most one donor profile
2. **Stock Uniqueness** - One stock row per bank per blood group
3. **Referential Integrity** - Donations cannot exist without valid donor/bank
4. **Check Constraints** - Valid blood groups, age ranges, positive units
5. **Default Values** - Availability='Available', Units=0, Status='Pending'