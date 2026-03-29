CREATE DATABASE counseling_app;
USE counseling_app;

-- Students table
CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(15),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admins table
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Student academic information table
CREATE TABLE academic_info (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    high_school_math DECIMAL(5,2),
    high_school_science DECIMAL(5,2),
    high_school_english DECIMAL(5,2),
    high_school_hindi DECIMAL(5,2),
    high_school_total DECIMAL(5,2),
    twelve_physics DECIMAL(5,2),
    twelve_chemistry DECIMAL(5,2),
    twelve_math DECIMAL(5,2),
    twelve_total DECIMAL(5,2),
    branch_choice_1 VARCHAR(100),
    branch_choice_2 VARCHAR(100),
    allocated_branch VARCHAR(100),
    branch_accepted BOOLEAN DEFAULT FALSE,
    payment_status ENUM('pending', 'submitted', 'verified') DEFAULT 'pending',
    payment_receipt VARCHAR(255),
    offer_letter_generated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- Insert sample admin
INSERT INTO admins (email, password, name) VALUES 
('admin@counseling.edu', 'admin123', 'Admin User');