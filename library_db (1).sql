-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 16, 2026 at 07:28 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `library_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `api_tokens`
--

CREATE TABLE `api_tokens` (
  `id` int(11) NOT NULL,
  `account_id` varchar(100) NOT NULL,
  `role` enum('student','librarian','admin') NOT NULL,
  `token_hash` char(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `api_tokens`
--

INSERT INTO `api_tokens` (`id`, `account_id`, `role`, `token_hash`, `expires_at`, `created_at`) VALUES
(136, 'librarian@school.edu', 'librarian', '087260aaa999fc839a9b77249839c42506da84cc99ea9660e25c8f2d6f858a7d', '2026-12-16 18:11:12', '2026-12-16 02:11:12'),
(138, 'admin@school.edu', 'admin', '47b6313f20d83c5a1c40ad56b58bd278bd3710ab05a39cd0044eae1808bcb216', '2026-12-16 21:36:46', '2026-12-16 05:36:46');

-- --------------------------------------------------------

--
-- Table structure for table `attendance_logs`
--

CREATE TABLE `attendance_logs` (
  `id` int(11) NOT NULL,
  `student_id` varchar(50) NOT NULL,
  `name` varchar(100) NOT NULL,
  `course` varchar(50) NOT NULL,
  `section` varchar(50) NOT NULL,
  `status` enum('Inside Library','Completed') NOT NULL,
  `date` date NOT NULL,
  `time_in` time NOT NULL,
  `time_out` time DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `attendance_logs`
--

INSERT INTO `attendance_logs` (`id`, `student_id`, `name`, `course`, `section`, `status`, `date`, `time_in`, `time_out`) VALUES
(1, '2026-00456', 'Nicole Vacal', 'BSIT', '3A', 'Completed', '2026-12-11', '17:05:00', '17:05:00'),
(2, '2026-00456', 'Nicole Vacal', 'BSIT', '3A', 'Completed', '2026-12-11', '17:05:00', '17:05:00'),
(3, '2026-00456', 'Nicole Vacal', 'BSIT', '3A', 'Completed', '2026-12-11', '17:05:00', '17:05:00'),
(4, '2026-00456', 'Nicole Vacal', 'BSIT', '3A', 'Completed', '2026-12-11', '17:06:00', '01:15:00'),
(5, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Completed', '2026-12-11', '17:10:00', '01:13:00'),
(6, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Completed', '2026-12-12', '01:14:00', '01:16:00'),
(7, '2026-00789', 'Angela Olasiman', 'BSIT', '3A', 'Completed', '2026-12-12', '01:15:00', '01:17:00'),
(8, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Completed', '2026-12-12', '12:48:00', '12:48:00'),
(9, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Completed', '2026-12-14', '11:10:00', '11:11:00'),
(10, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Completed', '2026-12-14', '18:30:00', '18:31:00'),
(11, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Completed', '2026-12-14', '19:09:00', '19:09:00'),
(12, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Completed', '2026-12-15', '10:06:09', '10:09:12'),
(13, '2026-00456', 'Nicole Vacal', 'BSIT', '3A', 'Completed', '2026-12-15', '10:37:14', '10:37:16'),
(14, '2026-00456', 'Nicole Vacal', 'BSIT', '3A', 'Completed', '2026-12-15', '10:37:16', '10:37:18'),
(15, '2026-00456', 'Nicole Vacal', 'BSIT', '3A', 'Completed', '2026-12-15', '10:38:27', '10:39:13'),
(16, '2026-20123', 'Mirabel Madrigal', 'BSIT', '1A', 'Completed', '2026-12-16', '00:31:22', '00:32:17'),
(17, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Completed', '2026-12-16', '01:07:17', '01:08:24'),
(18, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Completed', '2026-12-16', '01:08:43', '01:32:21'),
(19, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Completed', '2026-12-16', '01:33:21', '01:34:06'),
(20, '2026-00789', 'Angela Olasiman', 'BSIT', '3A', 'Completed', '2026-12-16', '13:35:58', '13:36:00'),
(21, '2026-00789', 'Angela Olasiman', 'BSIT', '3A', 'Completed', '2026-12-16', '13:36:02', '13:36:03');

-- --------------------------------------------------------

--
-- Table structure for table `attendance_logs_backup`
--

CREATE TABLE `attendance_logs_backup` (
  `id` int(11) NOT NULL DEFAULT 0,
  `student_id` varchar(50) NOT NULL,
  `name` varchar(100) NOT NULL,
  `course` varchar(50) NOT NULL,
  `section` varchar(50) NOT NULL,
  `date` varchar(50) NOT NULL,
  `time_in` varchar(50) NOT NULL,
  `time_out` varchar(50) NOT NULL,
  `status` enum('Inside Library','Completed') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `attendance_logs_backup`
--

INSERT INTO `attendance_logs_backup` (`id`, `student_id`, `name`, `course`, `section`, `date`, `time_in`, `time_out`, `status`) VALUES
(1, '2026-00456', 'Nicole Vacal', 'BSIT', '3A', 'Dec 11, 2026', '05:05 PM', '05:05 PM', 'Completed'),
(2, '2026-00456', 'Nicole Vacal', 'BSIT', '3A', 'Dec 11, 2026', '05:05 PM', '05:05 PM', 'Completed'),
(3, '2026-00456', 'Nicole Vacal', 'BSIT', '3A', 'Dec 11, 2026', '05:05 PM', '05:05 PM', 'Completed'),
(4, '2026-00456', 'Nicole Vacal', 'BSIT', '3A', 'Dec 11, 2026', '05:06 PM', '01:15 AM', 'Completed'),
(5, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Dec 11, 2026', '05:10 PM', '01:13 AM', 'Completed'),
(6, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Dec 12, 2026', '01:14 AM', '01:16 AM', 'Completed'),
(7, '2026-00789', 'Angela Olasiman', 'BSIT', '3A', 'Dec 12, 2026', '01:15 AM', '01:17 AM', 'Completed'),
(8, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Dec 12, 2026', '12:48 PM', '12:48 PM', 'Completed'),
(9, '2026-00123', 'Kate Tupaz', 'BSIT', '3A', 'Dec 14, 2026', '11:10 AM', '11:11 AM', 'Completed');

-- --------------------------------------------------------

--
-- Table structure for table `sections`
--

CREATE TABLE `sections` (
  `id` int(11) NOT NULL,
  `section_name` varchar(50) NOT NULL,
  `year_level_id` int(11) NOT NULL,
  `status` enum('active','inactive') DEFAULT 'active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `sections`
--

INSERT INTO `sections` (`id`, `section_name`, `year_level_id`, `status`) VALUES
(1, '3A', 3, 'active'),
(2, '3B', 3, 'active'),
(3, '2A', 2, 'active'),
(4, '1A', 1, 'active'),
(5, '1B', 1, 'active'),
(6, '4A', 4, 'active'),
(7, '4B', 4, 'active');

-- --------------------------------------------------------

--
-- Table structure for table `staff`
--

CREATE TABLE `staff` (
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(100) NOT NULL,
  `role` enum('librarian','admin') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `staff`
--

INSERT INTO `staff` (`email`, `password`, `name`, `role`) VALUES
('admin@school.edu', '$2y$12$EjGgCGF4l9JPp4S.yenYLuuDl0UJhYANQoQLZ2.zBX/1ssntMK48S', 'System Administrator', 'admin'),
('librarian@school.edu', '$2y$12$ddVdIu4u2Sex3THFoCQIx.J2sbsnunT66J7mIlDGo9LAtG7qW/tbq', 'Librarian', 'librarian');

-- --------------------------------------------------------

--
-- Table structure for table `staff_backup`
--

CREATE TABLE `staff_backup` (
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(100) NOT NULL,
  `role` enum('librarian','admin') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `staff_backup`
--

INSERT INTO `staff_backup` (`email`, `password`, `name`, `role`) VALUES
('admin@school.edu', 'admin123', 'System Administrator', 'admin'),
('librarian@school.edu', 'lib123', 'Librarian', 'librarian');

-- --------------------------------------------------------

--
-- Table structure for table `students`
--

CREATE TABLE `students` (
  `student_id` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(100) NOT NULL,
  `course` varchar(50) NOT NULL,
  `section` varchar(50) NOT NULL,
  `section_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `students`
--

INSERT INTO `students` (`student_id`, `password`, `name`, `course`, `section`, `section_id`) VALUES
('2026-00123', '$2y$12$svTkyXUsNT2DiiIIX/FI.OwEtsvxItdMX6PTQGBw8ZUGejaDj.mJ.', 'Kate Tupaz', 'BSIT', '3A', 1),
('2026-00456', '$2y$12$1lwtHk25/JR0kY7xuzWACOmqfmXkVQDdUr.VrSBacQDZX3sgqTwQ2', 'Nicole Vacal', 'BSIT', '3A', 1),
('2026-00789', '$2y$12$ssjtRmubqwv5qpj6vbrnBeh99F4JpkqGBiz1UKvgHOTvMo/oNENcC', 'Angela Olasiman', 'BSIT', '3A', 1),
('2026-10123', '$2y$12$U5pio2vQ7YJZfiEqbUuSHu72BXoVxarFTib.v35Fa1qvmfW.b0Epe', 'Leah Longcanaya', 'BSIT', '3B', 2),
('2026-20123', '$2y$12$GdGsQWvmxbCLf9Jtl.c/wewy1f3kNrCDs31rIdJQgPCWaL/HIvzk6', 'Mirabel Madrigal', 'BSIT', '1A', 4);

-- --------------------------------------------------------

--
-- Table structure for table `students_backup`
--

CREATE TABLE `students_backup` (
  `student_id` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(100) NOT NULL,
  `course` varchar(50) NOT NULL,
  `section` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `students_backup`
--

INSERT INTO `students_backup` (`student_id`, `password`, `name`, `course`, `section`) VALUES
('2026-00123', 'pass123', 'Kate Tupaz', 'BSIT', '3A'),
('2026-00456', 'pass456', 'Nicole Vacal', 'BSIT', '3A'),
('2026-00789', 'pass789', 'Angela Olasiman', 'BSIT', '3A');

-- --------------------------------------------------------

--
-- Table structure for table `year_levels`
--

CREATE TABLE `year_levels` (
  `id` int(11) NOT NULL,
  `year_name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `year_levels`
--

INSERT INTO `year_levels` (`id`, `year_name`) VALUES
(1, 'First Year'),
(4, 'Fourth Year'),
(2, 'Second Year'),
(3, 'Third Year');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `api_tokens`
--
ALTER TABLE `api_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `token_hash` (`token_hash`);

--
-- Indexes for table `attendance_logs`
--
ALTER TABLE `attendance_logs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `sections`
--
ALTER TABLE `sections`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `section_name` (`section_name`,`year_level_id`),
  ADD KEY `year_level_id` (`year_level_id`);

--
-- Indexes for table `staff`
--
ALTER TABLE `staff`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`student_id`),
  ADD KEY `fk_students_sections` (`section_id`);

--
-- Indexes for table `year_levels`
--
ALTER TABLE `year_levels`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `year_name` (`year_name`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `api_tokens`
--
ALTER TABLE `api_tokens`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=139;

--
-- AUTO_INCREMENT for table `attendance_logs`
--
ALTER TABLE `attendance_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `sections`
--
ALTER TABLE `sections`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `year_levels`
--
ALTER TABLE `year_levels`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `sections`
--
ALTER TABLE `sections`
  ADD CONSTRAINT `sections_ibfk_1` FOREIGN KEY (`year_level_id`) REFERENCES `year_levels` (`id`);

--
-- Constraints for table `students`
--
ALTER TABLE `students`
  ADD CONSTRAINT `fk_students_sections` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
