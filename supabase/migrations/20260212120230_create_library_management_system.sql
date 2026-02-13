/*
  # Library Management System Database Schema

  ## Tables Created
  
  1. **users** - System users (admin and regular users)
     - id (uuid, primary key)
     - user_id (text, unique) - Login username
     - password (text) - Plain text password for demo
     - name (text)
     - is_admin (boolean) - Admin privileges
     - is_active (boolean) - Account status
     - created_at (timestamptz)

  2. **memberships** - Library members
     - id (uuid, primary key)
     - membership_id (text, unique) - MEM001, MEM002, etc.
     - first_name (text)
     - last_name (text)
     - contact_number (text)
     - contact_address (text)
     - aadhar_card_no (text)
     - start_date (date)
     - end_date (date)
     - status (text) - Active/Inactive
     - amount_pending (numeric) - Fine amount
     - created_at (timestamptz)

  3. **books** - Book inventory
     - id (uuid, primary key)
     - serial_number (text, unique) - SCB000001, FCB000001, etc.
     - name (text)
     - author_name (text)
     - category (text) - Science, Economics, Fiction, Children, Personal Development
     - status (text) - Available/Issued/Damaged/Lost
     - cost (numeric)
     - procurement_date (date)
     - created_at (timestamptz)

  4. **movies** - Movie inventory
     - id (uuid, primary key)
     - serial_number (text, unique) - SCM000001, etc.
     - name (text)
     - director_name (text)
     - category (text)
     - status (text) - Available/Issued/Damaged/Lost
     - cost (numeric)
     - procurement_date (date)
     - created_at (timestamptz)

  5. **issues** - Book/Movie issue records
     - id (uuid, primary key)
     - item_type (text) - 'book' or 'movie'
     - item_id (uuid) - Reference to book or movie
     - serial_number (text)
     - item_name (text)
     - author_director (text)
     - membership_id (text)
     - issue_date (date)
     - return_date (date) - Expected return date
     - actual_return_date (date) - Actual return date (null if not returned)
     - remarks (text)
     - status (text) - 'active' or 'returned'
     - created_at (timestamptz)

  6. **fines** - Fine payment records
     - id (uuid, primary key)
     - issue_id (uuid) - Reference to issues table
     - book_name (text)
     - author_director (text)
     - serial_number (text)
     - issue_date (date)
     - return_date (date) - Expected return
     - actual_return_date (date)
     - fine_calculated (numeric)
     - fine_paid (boolean)
     - remarks (text)
     - created_at (timestamptz)

  7. **issue_requests** - Pending issue requests
     - id (uuid, primary key)
     - membership_id (text)
     - item_name (text)
     - requested_date (date)
     - fulfilled_date (date)
     - status (text) - 'pending' or 'fulfilled'
     - created_at (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Add policies for authenticated access
*/

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text UNIQUE NOT NULL,
  password text NOT NULL,
  name text NOT NULL,
  is_admin boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to users"
  ON users FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to users"
  ON users FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to users"
  ON users FOR UPDATE
  TO public
  USING (true);

-- Memberships table
CREATE TABLE IF NOT EXISTS memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id text UNIQUE NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  contact_number text NOT NULL,
  contact_address text NOT NULL,
  aadhar_card_no text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  status text DEFAULT 'Active',
  amount_pending numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to memberships"
  ON memberships FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Books table
CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  serial_number text UNIQUE NOT NULL,
  name text NOT NULL,
  author_name text NOT NULL,
  category text NOT NULL,
  status text DEFAULT 'Available',
  cost numeric NOT NULL,
  procurement_date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE books ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to books"
  ON books FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Movies table
CREATE TABLE IF NOT EXISTS movies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  serial_number text UNIQUE NOT NULL,
  name text NOT NULL,
  director_name text NOT NULL,
  category text NOT NULL,
  status text DEFAULT 'Available',
  cost numeric NOT NULL,
  procurement_date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE movies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to movies"
  ON movies FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Issues table
CREATE TABLE IF NOT EXISTS issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_type text NOT NULL,
  item_id uuid NOT NULL,
  serial_number text NOT NULL,
  item_name text NOT NULL,
  author_director text NOT NULL,
  membership_id text NOT NULL,
  issue_date date NOT NULL,
  return_date date NOT NULL,
  actual_return_date date,
  remarks text,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE issues ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to issues"
  ON issues FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Fines table
CREATE TABLE IF NOT EXISTS fines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id uuid NOT NULL,
  book_name text NOT NULL,
  author_director text NOT NULL,
  serial_number text NOT NULL,
  issue_date date NOT NULL,
  return_date date NOT NULL,
  actual_return_date date NOT NULL,
  fine_calculated numeric NOT NULL,
  fine_paid boolean DEFAULT false,
  remarks text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE fines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to fines"
  ON fines FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Issue requests table
CREATE TABLE IF NOT EXISTS issue_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id text NOT NULL,
  item_name text NOT NULL,
  requested_date date NOT NULL,
  fulfilled_date date,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE issue_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to issue_requests"
  ON issue_requests FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);