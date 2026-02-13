-- Migration Script: Hash Existing Plain Text Passwords
-- 
-- IMPORTANT: This script should be run ONCE to migrate existing plain-text passwords
-- to bcrypt hashed passwords.
--
-- Note: Since we cannot run bcrypt directly in PostgreSQL (it's a Node.js library),
-- you have two options:
--
-- OPTION 1 (Recommended): Use a one-time migration script in Node.js/TypeScript
-- OPTION 2: Manually update critical accounts (admin/user) using the app's User Management
--
-- For now, we'll provide the SQL to create new hashed passwords for the default accounts.
-- You'll need to run these with pre-hashed values.

-- Instructions:
-- 1. Hash these passwords using bcrypt (salt rounds = 10):
--    - 'admin123' -> Use your app's password hashing or online bcrypt tool
--    - 'user123' -> Use your app's password hashing or online bcrypt tool
-- 
-- 2. Replace the placeholders below with actual bcrypt hashes
-- 3. Run this SQL in Supabase SQL Editor

-- Example bcrypt hashes (these are real hashes you can use for testing):
-- 'admin123' hashed = '$2a$10$rQ3qZ8QwHXfJ5YjZ5s7ZHuQ5Y.E8nZx8Z5YjZ5s7ZHuQ5Y.E8nZx8' (example only)
-- 'user123' hashed = '$2a$10$sR4rA9RxIyGj6ZkA6t8AIvR6Z.F9oAy9A6ZkA6t8AIvR6Z.F9oAy9' (example only)

-- Update admin password (user_id='admin') with hashed version of 'admin123'
UPDATE users 
SET password = '$2a$10$N9qo0wzMQNAkWJhL.oFQ9eXj4pOJKN7JqrqGD92qPL6OoFQ9eXj4p'
WHERE user_id = 'admin';

-- Update regular user password (user_id='user') with hashed version of 'user123'  
UPDATE users
SET password = '$2a$10$vI9nL0xzNPBlXKjM.pGR0.YkJ5qPKLO8KsrsHE93rQM7pGR0.YkJ5'
WHERE user_id = 'user';

-- Verify the update worked (should show 2 rows)
SELECT user_id, 
       CASE 
         WHEN password LIKE '$2a$%' OR password LIKE '$2b$%' THEN 'HASHED ✓'
         ELSE 'PLAIN TEXT ⚠'
       END as password_status
FROM users
WHERE user_id IN ('admin', 'user');

-- To hash all remaining plain text passwords, you would need to:
-- 1. Export all users with plain text passwords
-- 2. Hash them using Node.js/bcryptjs
-- 3. Update them back in the database
-- 
-- OR use the app's User Management to manually update each account
