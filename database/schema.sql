-- HemoLink schema for local MySQL 8 and TiDB Cloud (MySQL compatible).
-- setup.js honors DB_NAME and runs each table statement individually.
CREATE DATABASE IF NOT EXISTS `blood_donor_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `blood_donor_db`;

CREATE TABLE IF NOT EXISTS `users` (
  `user_id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL,
  `email` VARCHAR(80) NOT NULL,
  `password` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(15) NOT NULL,
  `city` VARCHAR(40) NOT NULL,
  `role` VARCHAR(10) NOT NULL CHECK (`role` IN ('admin','donor','requester')),
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uk_users_email` (`email`),
  KEY `idx_users_city` (`city`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `donors` (
  `donor_id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `blood_group` VARCHAR(3) NOT NULL CHECK (`blood_group` IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  `age` INT NOT NULL CHECK (`age` BETWEEN 18 AND 65),
  `gender` VARCHAR(10) NOT NULL,
  `last_donation_date` DATE NULL,
  `availability` VARCHAR(15) NOT NULL DEFAULT 'Available' CHECK (`availability` IN ('Available','Unavailable')),
  PRIMARY KEY (`donor_id`),
  UNIQUE KEY `uk_donors_user_id` (`user_id`),
  KEY `idx_donors_blood_group` (`blood_group`),
  CONSTRAINT `fk_donors_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `blood_banks` (
  `bank_id` INT NOT NULL AUTO_INCREMENT,
  `bank_name` VARCHAR(80) NOT NULL,
  `city` VARCHAR(40) NOT NULL,
  `address` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(15) NOT NULL,
  PRIMARY KEY (`bank_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `blood_stock` (
  `stock_id` INT NOT NULL AUTO_INCREMENT,
  `bank_id` INT NOT NULL,
  `blood_group` VARCHAR(3) NOT NULL CHECK (`blood_group` IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  `units_available` INT NOT NULL DEFAULT 0 CHECK (`units_available` >= 0),
  PRIMARY KEY (`stock_id`),
  UNIQUE KEY `uk_blood_stock_bank_group` (`bank_id`, `blood_group`),
  KEY `idx_blood_stock_blood_group` (`blood_group`),
  CONSTRAINT `fk_blood_stock_bank` FOREIGN KEY (`bank_id`) REFERENCES `blood_banks` (`bank_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `blood_requests` (
  `request_id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `patient_name` VARCHAR(80) NOT NULL,
  `blood_group` VARCHAR(3) NOT NULL CHECK (`blood_group` IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  `units_needed` INT NOT NULL CHECK (`units_needed` > 0),
  `hospital_name` VARCHAR(100) NOT NULL,
  `city` VARCHAR(40) NOT NULL,
  `required_date` DATE NOT NULL,
  `status` VARCHAR(10) NOT NULL DEFAULT 'Pending' CHECK (`status` IN ('Pending','Approved','Rejected')),
  PRIMARY KEY (`request_id`),
  KEY `idx_blood_requests_status` (`status`),
  KEY `idx_blood_requests_user_id` (`user_id`),
  CONSTRAINT `fk_blood_requests_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `donations` (
  `donation_id` INT NOT NULL AUTO_INCREMENT,
  `donor_id` INT NOT NULL,
  `bank_id` INT NOT NULL,
  `donation_date` DATE NOT NULL,
  `units` INT NOT NULL CHECK (`units` > 0),
  PRIMARY KEY (`donation_id`),
  KEY `idx_donations_donor_id` (`donor_id`),
  CONSTRAINT `fk_donations_donor` FOREIGN KEY (`donor_id`) REFERENCES `donors` (`donor_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_donations_bank` FOREIGN KEY (`bank_id`) REFERENCES `blood_banks` (`bank_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;