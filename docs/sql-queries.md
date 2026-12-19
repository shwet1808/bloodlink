# Useful SQL Queries

## 1. Donor Search with Eligibility (JOIN users + donors)
```sql
SELECT
    d.donor_id,
    d.blood_group,
    d.availability,
    d.last_donation_date,
    u.name,
    u.city,
    u.phone,
    CASE
        WHEN d.last_donation_date IS NULL THEN 'Never donated - Eligible'
        WHEN DATEDIFF(CURDATE(), d.last_donation_date) >= 90 THEN 'Eligible'
        ELSE CONCAT('Next eligible in ', 90 - DATEDIFF(CURDATE(), d.last_donation_date), ' days')
    END AS eligibility_status
FROM donors d
JOIN users u ON d.user_id = u.user_id
WHERE d.blood_group = 'O+' AND u.city = 'Mumbai'
ORDER BY d.availability DESC, d.last_donation_date ASC;
```

## 2. Blood Stock Aggregation by Blood Group
```sql
SELECT
    bs.blood_group,
    SUM(bs.units_available) AS total_units,
    COUNT(DISTINCT bs.bank_id) AS banks_with_stock
FROM blood_stock bs
JOIN blood_banks bb ON bs.bank_id = bb.bank_id
WHERE bb.city = 'Delhi' OR 'Delhi' = ''
GROUP BY bs.blood_group
ORDER BY bs.blood_group;
```

## 3. Pending Requests with Requester Info
```sql
SELECT
    br.request_id,
    br.patient_name,
    br.blood_group,
    br.units_needed,
    br.hospital_name,
    br.city,
    br.required_date,
    br.status,
    u.name AS requester_name,
    u.email AS requester_email,
    u.phone AS requester_phone
FROM blood_requests br
JOIN users u ON br.user_id = u.user_id
WHERE br.status = 'Pending'
ORDER BY br.required_date ASC, br.request_id ASC;
```

## 4. Donation History for a Donor
```sql
SELECT
    dn.donation_id,
    dn.donation_date,
    dn.units,
    bb.bank_name,
    bb.city,
    bb.address
FROM donations dn
JOIN blood_banks bb ON dn.bank_id = bb.bank_id
WHERE dn.donor_id = 1
ORDER BY dn.donation_date DESC;
```

## 5. Banks with Sufficient Stock for Approval
```sql
SELECT
    bs.bank_id,
    bb.bank_name,
    bb.city,
    bb.address,
    bb.phone,
    bs.units_available
FROM blood_stock bs
JOIN blood_banks bb ON bs.bank_id = bb.bank_id
WHERE bs.blood_group = 'A+' AND bs.units_available >= 2
ORDER BY bs.units_available DESC;
```

## 6. Request Approval with Stock Check (Transaction Pattern)
```sql
START TRANSACTION;

-- Lock request row
SELECT request_id, blood_group, units_needed, status
FROM blood_requests
WHERE request_id = 1
FOR UPDATE;

-- Lock stock row
SELECT units_available
FROM blood_stock
WHERE bank_id = 1 AND blood_group = 'A+'
FOR UPDATE;

-- Check and update (application logic)
-- UPDATE blood_stock SET units_available = units_available - 2 WHERE bank_id = 1 AND blood_group = 'A+';
-- UPDATE blood_requests SET status = 'Approved' WHERE request_id = 1;

COMMIT;
```

## 7. Record Donation with Stock Update (Transaction Pattern)
```sql
START TRANSACTION;

-- Get donor's blood group
SELECT blood_group FROM donors WHERE donor_id = 1;

-- Insert donation
INSERT INTO donations (donor_id, bank_id, donation_date, units)
VALUES (1, 1, '2025-01-10', 1);

-- Upsert stock
INSERT INTO blood_stock (bank_id, blood_group, units_available)
VALUES (1, 'O+', 1)
ON DUPLICATE KEY UPDATE units_available = units_available + 1;

-- Update donor last donation date
UPDATE donors SET last_donation_date = '2025-01-10' WHERE donor_id = 1;

COMMIT;
```

## 8. Admin Dashboard Statistics
```sql
-- Totals
SELECT
    (SELECT COUNT(*) FROM donors) AS total_donors,
    (SELECT COUNT(*) FROM users WHERE role = 'requester') AS total_requesters,
    (SELECT COUNT(*) FROM blood_banks) AS total_banks,
    (SELECT COUNT(*) FROM donations) AS total_donations;

-- Request counts by status
SELECT status, COUNT(*) AS count
FROM blood_requests
GROUP BY status;

-- Stock by blood group
SELECT blood_group, SUM(units_available) AS total_units
FROM blood_stock
GROUP BY blood_group
ORDER BY blood_group;
```

## 9. Donor Availability Summary
```sql
SELECT
    availability,
    COUNT(*) AS count,
    GROUP_CONCAT(blood_group) AS blood_groups
FROM donors
GROUP BY availability;
```

## 10. Blood Bank Stock Overview
```sql
SELECT
    bb.bank_id,
    bb.bank_name,
    bb.city,
    bs.blood_group,
    bs.units_available,
    CASE
        WHEN bs.units_available = 0 THEN 'Out of Stock'
        WHEN bs.units_available <= 5 THEN 'Low'
        WHEN bs.units_available <= 15 THEN 'Medium'
        ELSE 'High'
    END AS stock_level
FROM blood_banks bb
LEFT JOIN blood_stock bs ON bb.bank_id = bs.bank_id
ORDER BY bb.bank_name, bs.blood_group;
```

## 11. Recent Donations (Last 30 Days)
```sql
SELECT
    dn.donation_id,
    dn.donation_date,
    dn.units,
    d.name AS donor_name,
    d.blood_group,
    bb.bank_name,
    bb.city
FROM donations dn
JOIN donors d ON dn.donor_id = d.donor_id
JOIN blood_banks bb ON dn.bank_id = bb.bank_id
WHERE dn.donation_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
ORDER BY dn.donation_date DESC;
```

## 12. Requests by City and Blood Group
```sql
SELECT
    br.city,
    br.blood_group,
    COUNT(*) AS request_count,
    SUM(CASE WHEN br.status = 'Approved' THEN 1 ELSE 0 END) AS approved,
    SUM(CASE WHEN br.status = 'Rejected' THEN 1 ELSE 0 END) AS rejected,
    SUM(CASE WHEN br.status = 'Pending' THEN 1 ELSE 0 END) AS pending
FROM blood_requests br
GROUP BY br.city, br.blood_group
ORDER BY br.city, br.blood_group;
```

## 13. Donors Eligible to Donate
```sql
SELECT
    d.donor_id,
    u.name,
    u.email,
    u.phone,
    u.city,
    d.blood_group,
    d.last_donation_date,
    DATEDIFF(CURDATE(), d.last_donation_date) AS days_since_donation
FROM donors d
JOIN users u ON d.user_id = u.user_id
WHERE d.availability = 'Available'
  AND (d.last_donation_date IS NULL OR DATEDIFF(CURDATE(), d.last_donation_date) >= 90)
ORDER BY d.blood_group, u.city;
```

## 14. Banks Needing Restock (Low Inventory)
```sql
SELECT
    bb.bank_id,
    bb.bank_name,
    bb.city,
    bs.blood_group,
    bs.units_available
FROM blood_banks bb
JOIN blood_stock bs ON bb.bank_id = bs.bank_id
WHERE bs.units_available <= 5
ORDER BY bs.units_available ASC, bb.bank_name;
```

## 15. User Activity Summary
```sql
SELECT
    u.user_id,
    u.name,
    u.email,
    u.role,
    u.city,
    COUNT(DISTINCT br.request_id) AS requests_created,
    COUNT(DISTINCT dn.donation_id) AS donations_made
FROM users u
LEFT JOIN blood_requests br ON u.user_id = br.user_id
LEFT JOIN donors d ON u.user_id = d.user_id
LEFT JOIN donations dn ON d.donor_id = dn.donor_id
GROUP BY u.user_id, u.name, u.email, u.role, u.city
ORDER BY u.role, u.name;
```

## Index Verification
```sql
SHOW INDEX FROM users;
SHOW INDEX FROM donors;
SHOW INDEX FROM blood_stock;
SHOW INDEX FROM blood_requests;
SHOW INDEX FROM donations;
```

## Constraint Verification
```sql
SELECT
    TABLE_NAME,
    CONSTRAINT_NAME,
    CONSTRAINT_TYPE
FROM information_schema.TABLE_CONSTRAINTS
WHERE TABLE_SCHEMA = 'blood_donor_db'
  AND TABLE_NAME IN ('users', 'donors', 'blood_banks', 'blood_stock', 'blood_requests', 'donations');
```