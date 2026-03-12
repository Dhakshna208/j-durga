-- CarePing Database Schema
-- (Run this on your connected cloud database)

-- Elders Table
CREATE TABLE IF NOT EXISTS elders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    pin VARCHAR(10) NOT NULL, -- Simplified for college project
    checkin_time TIME DEFAULT '10:00:00', -- Fixed daily check-in time
    child_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Children Table
CREATE TABLE IF NOT EXISTS children (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add Foreign Key to Elders
ALTER TABLE elders ADD CONSTRAINT fk_child FOREIGN KEY (child_id) REFERENCES children(id);

-- Check-ins Table
CREATE TABLE IF NOT EXISTS checkins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    elder_id INT,
    mood ENUM('Good', 'Okay', 'Not Good') NOT NULL,
    selfie_url VARCHAR(255),
    checkin_date DATE NOT NULL,
    checkin_time TIME NOT NULL,
    FOREIGN KEY (elder_id) REFERENCES elders(id)
);

-- Reminders Table
CREATE TABLE IF NOT EXISTS reminders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    elder_id INT,
    message TEXT NOT NULL,
    reminder_time TIME NOT NULL,
    is_sent BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (elder_id) REFERENCES elders(id)
);

-- Emergency Contacts Table
CREATE TABLE IF NOT EXISTS emergency_contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    elder_id INT,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    FOREIGN KEY (elder_id) REFERENCES elders(id)
);

-- Initial Data for Testing
INSERT INTO children (name, email, phone) VALUES ('Child One', 'child@example.com', '1234567890');
INSERT INTO elders (name, email, pin, checkin_time, child_id) VALUES ('Elder Parent', 'elder@example.com', '1234', '10:00:00', 1);
INSERT INTO emergency_contacts (elder_id, name, phone, email) VALUES (1, 'Emergency Service', '911', 'emergency@local.com');
