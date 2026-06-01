-- CivicFix Database Schema
CREATE DATABASE IF NOT EXISTS civicfix;
USE civicfix;

-- Roles Table
CREATE TABLE IF NOT EXISTS roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- Departments Table
CREATE TABLE IF NOT EXISTS departments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    phone VARCHAR(20),
    department_id BIGINT,
    FOREIGN KEY (department_id) REFERENCES departments(id)
);

-- User Roles Mapping
CREATE TABLE IF NOT EXISTS user_roles (
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- Complaints Table
CREATE TABLE IF NOT EXISTS complaints (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    citizen_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    latitude DOUBLE,
    longitude DOUBLE,
    address TEXT,
    priority VARCHAR(20),
    status VARCHAR(50),
    admin_remarks TEXT,
    department VARCHAR(100),
    ai_confidence VARCHAR(20),
    anonymous BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (citizen_id) REFERENCES users(id)
);

-- Complaint Media Table
CREATE TABLE IF NOT EXISTS complaint_media (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    media_type VARCHAR(20),
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
);

-- Comments Table
CREATE TABLE IF NOT EXISTS comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Worker Assignments Table
CREATE TABLE IF NOT EXISTS worker_assignments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    worker_id BIGINT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completion_proof_path VARCHAR(255),
    status VARCHAR(50),
    FOREIGN KEY (complaint_id) REFERENCES complaints(id),
    FOREIGN KEY (worker_id) REFERENCES users(id)
);

-- Initial Data
INSERT IGNORE INTO roles (id, name) VALUES 
(1, 'ROLE_CITIZEN'), 
(2, 'ROLE_ADMIN'), 
(3, 'ROLE_WORKER');

INSERT IGNORE INTO departments (name)
VALUES
('Sanitation Department'),
('Water Board'),
('Road Maintenance'),
('Electrical Department'),
('Others');

-- Default Admin (admin / admin123)
INSERT IGNORE INTO users (id, username, email, password, full_name) VALUES 
(1, 'admin', 'admin@civicfix.com', '$2a$10$ZwdW2i4IrUy68NaqCf8rwO2CAHIQsxGT9OppZ.uii7a7wKXZUyHC.', 'System Administrator');

-- Assign Admin Role (User ID 1 to Role ID 1)
INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (1, 2);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    complaint_id BIGINT,
    message TEXT NOT NULL,
    status VARCHAR(50),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (complaint_id) REFERENCES complaints(id)
);
