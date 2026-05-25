-- Insert test users and admin data

-- Delete existing test data first
DELETE FROM `user` WHERE username IN ('user001', 'user1', 'user2', 'user3');
DELETE FROM `admin` WHERE id IN (1, 2);

-- Insert test users
INSERT INTO `user` (username, password, name, phone, address) VALUES
('user001', '1', 'Test User 001', '13800000001', 'Beijing'),
('user1', 'password123', 'Test User 1', '13800138001', 'Beijing'),
('user2', 'password123', 'Test User 2', '13800138002', 'Shanghai'),
('user3', 'password123', 'Test User 3', '13800138003', 'Guangzhou');

-- Insert test admin
INSERT INTO `admin` (id, name, password) VALUES 
(1, 'admin', 'admin123'),
(2, 'admin2', 'admin123');

SELECT 'Test data inserted successfully!' AS message;
SELECT 'Username: user1, Password: password123' AS user_info;
SELECT 'Admin Username: admin, Password: admin123' AS admin_info;
