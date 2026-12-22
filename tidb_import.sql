-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: localhost    Database: blood_donor_db
-- ------------------------------------------------------
-- Server version	8.0.45

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `blood_donor_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `blood_donor_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `blood_donor_db`;

--
-- Table structure for table `blood_banks`
--

DROP TABLE IF EXISTS `blood_banks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `blood_banks` (
  `bank_id` int NOT NULL AUTO_INCREMENT,
  `bank_name` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(15) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`bank_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `blood_banks`
--

LOCK TABLES `blood_banks` WRITE;
/*!40000 ALTER TABLE `blood_banks` DISABLE KEYS */;
INSERT INTO `blood_banks` VALUES (1,'City Blood Bank','Delhi','123 Main St, Connaught Place','011-23456789'),(2,'Lifeline Blood Center','Mumbai','456 Park Ave, Andheri','022-23456789'),(3,'Red Cross Blood Bank','Bangalore','789 MG Road, Koramangala','080-23456789');
/*!40000 ALTER TABLE `blood_banks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `blood_requests`
--

DROP TABLE IF EXISTS `blood_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `blood_requests` (
  `request_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `patient_name` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `blood_group` varchar(3) COLLATE utf8mb4_unicode_ci NOT NULL,
  `units_needed` int NOT NULL,
  `hospital_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `required_date` date NOT NULL,
  `status` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pending',
  PRIMARY KEY (`request_id`),
  KEY `idx_blood_requests_status` (`status`),
  KEY `idx_blood_requests_user_id` (`user_id`),
  CONSTRAINT `fk_blood_requests_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `blood_requests_chk_1` CHECK ((`blood_group` in (_utf8mb4'A+',_utf8mb4'A-',_utf8mb4'B+',_utf8mb4'B-',_utf8mb4'AB+',_utf8mb4'AB-',_utf8mb4'O+',_utf8mb4'O-'))),
  CONSTRAINT `blood_requests_chk_2` CHECK ((`units_needed` > 0)),
  CONSTRAINT `blood_requests_chk_3` CHECK ((`status` in (_utf8mb4'Pending',_utf8mb4'Approved',_utf8mb4'Rejected')))
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `blood_requests`
--

LOCK TABLES `blood_requests` WRITE;
/*!40000 ALTER TABLE `blood_requests` DISABLE KEYS */;
INSERT INTO `blood_requests` VALUES (1,12,'Ramesh Kumar','O+',2,'Apollo Hospital','Delhi','2026-12-24','Pending'),(2,13,'Sunita Desai','A+',1,'Fortis Hospital','Mumbai','2026-12-26','Pending'),(3,14,'Kiran Hegde','B+',3,'Manipal Hospital','Bangalore','2026-12-28','Pending'),(4,15,'Lakshmi Sundaram','AB+',2,'Max Healthcare','Chennai','2026-12-20','Approved'),(5,16,'Suresh Reddy','O-',1,'KIMS Hospital','Hyderabad','2026-12-22','Approved'),(6,17,'Neha Kulkarni','A-',4,'Ruby Hall Clinic','Pune','2026-12-21','Rejected');
/*!40000 ALTER TABLE `blood_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `blood_stock`
--

DROP TABLE IF EXISTS `blood_stock`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `blood_stock` (
  `stock_id` int NOT NULL AUTO_INCREMENT,
  `bank_id` int NOT NULL,
  `blood_group` varchar(3) COLLATE utf8mb4_unicode_ci NOT NULL,
  `units_available` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`stock_id`),
  UNIQUE KEY `uk_blood_stock_bank_group` (`bank_id`,`blood_group`),
  KEY `idx_blood_stock_blood_group` (`blood_group`),
  CONSTRAINT `fk_blood_stock_bank` FOREIGN KEY (`bank_id`) REFERENCES `blood_banks` (`bank_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `blood_stock_chk_1` CHECK ((`blood_group` in (_utf8mb4'A+',_utf8mb4'A-',_utf8mb4'B+',_utf8mb4'B-',_utf8mb4'AB+',_utf8mb4'AB-',_utf8mb4'O+',_utf8mb4'O-'))),
  CONSTRAINT `blood_stock_chk_2` CHECK ((`units_available` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `blood_stock`
--

LOCK TABLES `blood_stock` WRITE;
/*!40000 ALTER TABLE `blood_stock` DISABLE KEYS */;
INSERT INTO `blood_stock` VALUES (1,1,'A+',11),(2,1,'A-',14),(3,1,'B+',17),(4,1,'B-',20),(5,1,'AB+',23),(6,1,'AB-',8),(7,1,'O+',11),(8,1,'O-',14),(9,2,'A+',14),(10,2,'A-',17),(11,2,'B+',20),(12,2,'B-',23),(13,2,'AB+',8),(14,2,'AB-',11),(15,2,'O+',14),(16,2,'O-',17),(17,3,'A+',17),(18,3,'A-',20),(19,3,'B+',23),(20,3,'B-',8),(21,3,'AB+',11),(22,3,'AB-',14),(23,3,'O+',17),(24,3,'O-',20);
/*!40000 ALTER TABLE `blood_stock` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `donations`
--

DROP TABLE IF EXISTS `donations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `donations` (
  `donation_id` int NOT NULL AUTO_INCREMENT,
  `donor_id` int NOT NULL,
  `bank_id` int NOT NULL,
  `donation_date` date NOT NULL,
  `units` int NOT NULL,
  PRIMARY KEY (`donation_id`),
  KEY `idx_donations_donor_id` (`donor_id`),
  KEY `fk_donations_bank` (`bank_id`),
  CONSTRAINT `fk_donations_bank` FOREIGN KEY (`bank_id`) REFERENCES `blood_banks` (`bank_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_donations_donor` FOREIGN KEY (`donor_id`) REFERENCES `donors` (`donor_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `donations_chk_1` CHECK ((`units` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `donations`
--

LOCK TABLES `donations` WRITE;
/*!40000 ALTER TABLE `donations` DISABLE KEYS */;
INSERT INTO `donations` VALUES (1,1,1,'2025-01-15',1),(2,2,2,'2026-11-10',1),(3,3,3,'2025-06-20',1),(4,4,1,'2025-03-12',1);
/*!40000 ALTER TABLE `donations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `donors`
--

DROP TABLE IF EXISTS `donors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `donors` (
  `donor_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `blood_group` varchar(3) COLLATE utf8mb4_unicode_ci NOT NULL,
  `age` int NOT NULL,
  `gender` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_donation_date` date DEFAULT NULL,
  `availability` varchar(15) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Available',
  PRIMARY KEY (`donor_id`),
  UNIQUE KEY `uk_donors_user_id` (`user_id`),
  KEY `idx_donors_blood_group` (`blood_group`),
  CONSTRAINT `fk_donors_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `donors_chk_1` CHECK ((`blood_group` in (_utf8mb4'A+',_utf8mb4'A-',_utf8mb4'B+',_utf8mb4'B-',_utf8mb4'AB+',_utf8mb4'AB-',_utf8mb4'O+',_utf8mb4'O-'))),
  CONSTRAINT `donors_chk_2` CHECK ((`age` between 18 and 65)),
  CONSTRAINT `donors_chk_3` CHECK ((`availability` in (_utf8mb4'Available',_utf8mb4'Unavailable')))
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `donors`
--

LOCK TABLES `donors` WRITE;
/*!40000 ALTER TABLE `donors` DISABLE KEYS */;
INSERT INTO `donors` VALUES (1,2,'O+',28,'Male','2025-01-15','Available'),(2,3,'A+',25,'Female','2026-11-10','Available'),(3,4,'B+',32,'Male','2025-06-20','Available'),(4,5,'AB+',29,'Female',NULL,'Available'),(5,6,'O-',35,'Male','2025-03-12','Available'),(6,7,'A-',24,'Female','2026-10-25','Unavailable'),(7,8,'B-',31,'Male','2025-08-05','Available'),(8,9,'AB-',27,'Female',NULL,'Available'),(9,10,'O+',30,'Male','2025-04-18','Available'),(10,11,'A+',26,'Female','2025-09-01','Unavailable'),(12,25,'B-',30,'Male',NULL,'Available');
/*!40000 ALTER TABLE `donors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(15) COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uk_users_email` (`email`),
  KEY `idx_users_city` (`city`),
  CONSTRAINT `users_chk_1` CHECK ((`role` in (_utf8mb4'admin',_utf8mb4'donor',_utf8mb4'requester')))
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'System Admin','admin@hemolink.local','$2a$10$M8TzrqWpVDbGzk.sT6PGKu6NRgKSwjiTcedYeRUKokvyhnvwRy1V2','9999999999','Delhi','admin'),(2,'Aarav Sharma','donor1@hemolink.local','$2a$10$VFqN.KxVIlxmL9rEA3ElZ.BtuCOiAPsRHBdoBWePYI38iIpOIShme','9876500001','Delhi','donor'),(3,'Priya Patel','donor2@hemolink.local','$2a$10$VFqN.KxVIlxmL9rEA3ElZ.BtuCOiAPsRHBdoBWePYI38iIpOIShme','9876500002','Mumbai','donor'),(4,'Rohan Verma','donor3@hemolink.local','$2a$10$VFqN.KxVIlxmL9rEA3ElZ.BtuCOiAPsRHBdoBWePYI38iIpOIShme','9876500003','Bangalore','donor'),(5,'Sneha Nair','donor4@hemolink.local','$2a$10$VFqN.KxVIlxmL9rEA3ElZ.BtuCOiAPsRHBdoBWePYI38iIpOIShme','9876500004','Chennai','donor'),(6,'Vikram Singh','donor5@hemolink.local','$2a$10$VFqN.KxVIlxmL9rEA3ElZ.BtuCOiAPsRHBdoBWePYI38iIpOIShme','9876500005','Hyderabad','donor'),(7,'Ananya Gupta','donor6@hemolink.local','$2a$10$VFqN.KxVIlxmL9rEA3ElZ.BtuCOiAPsRHBdoBWePYI38iIpOIShme','9876500006','Pune','donor'),(8,'Karthik Rao','donor7@hemolink.local','$2a$10$VFqN.KxVIlxmL9rEA3ElZ.BtuCOiAPsRHBdoBWePYI38iIpOIShme','9876500007','Kolkata','donor'),(9,'Meera Joshi','donor8@hemolink.local','$2a$10$VFqN.KxVIlxmL9rEA3ElZ.BtuCOiAPsRHBdoBWePYI38iIpOIShme','9876500008','Ahmedabad','donor'),(10,'Arjun Mehta','donor9@hemolink.local','$2a$10$VFqN.KxVIlxmL9rEA3ElZ.BtuCOiAPsRHBdoBWePYI38iIpOIShme','9876500009','Mumbai','donor'),(11,'Divya Iyer','donor10@hemolink.local','$2a$10$VFqN.KxVIlxmL9rEA3ElZ.BtuCOiAPsRHBdoBWePYI38iIpOIShme','9876500010','Delhi','donor'),(12,'Apollo Care Desk','requester1@hemolink.local','$2a$10$b3nwGsYblWfgHhnZxeSoVOiV4086Cj/pXfCYykmFQG8auT3hkdTiq','9811100001','Delhi','requester'),(13,'Fortis Blood Desk','requester2@hemolink.local','$2a$10$b3nwGsYblWfgHhnZxeSoVOiV4086Cj/pXfCYykmFQG8auT3hkdTiq','9811100002','Mumbai','requester'),(14,'Manipal Coordinator','requester3@hemolink.local','$2a$10$b3nwGsYblWfgHhnZxeSoVOiV4086Cj/pXfCYykmFQG8auT3hkdTiq','9811100003','Bangalore','requester'),(15,'Max Emergency Desk','requester4@hemolink.local','$2a$10$b3nwGsYblWfgHhnZxeSoVOiV4086Cj/pXfCYykmFQG8auT3hkdTiq','9811100004','Chennai','requester'),(16,'KIMS Patient Care','requester5@hemolink.local','$2a$10$b3nwGsYblWfgHhnZxeSoVOiV4086Cj/pXfCYykmFQG8auT3hkdTiq','9811100005','Hyderabad','requester'),(17,'Ruby Hall Clinic','requester6@hemolink.local','$2a$10$b3nwGsYblWfgHhnZxeSoVOiV4086Cj/pXfCYykmFQG8auT3hkdTiq','9811100006','Pune','requester'),(18,'AMRI Hospital Desk','requester7@hemolink.local','$2a$10$b3nwGsYblWfgHhnZxeSoVOiV4086Cj/pXfCYykmFQG8auT3hkdTiq','9811100007','Kolkata','requester'),(19,'Sterling Hospital','requester8@hemolink.local','$2a$10$b3nwGsYblWfgHhnZxeSoVOiV4086Cj/pXfCYykmFQG8auT3hkdTiq','9811100008','Ahmedabad','requester'),(20,'Lilavati Desk','requester9@hemolink.local','$2a$10$b3nwGsYblWfgHhnZxeSoVOiV4086Cj/pXfCYykmFQG8auT3hkdTiq','9811100009','Mumbai','requester'),(21,'AIIMS Trauma Desk','requester10@hemolink.local','$2a$10$b3nwGsYblWfgHhnZxeSoVOiV4086Cj/pXfCYykmFQG8auT3hkdTiq','9811100010','Delhi','requester'),(25,'rohan','rohan@gmail.com','$2a$10$ndcocKEOFmxzERWFMHk5U.sqM7fGk5hAoXttF4GgIeEJ3HfdGrd2u','1234567890','delhi','donor');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-23  1:19:38
