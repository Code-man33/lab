/*
# Clinical Lab System - core schema

1. New Tables
- `patients` — registered patients of the laboratory
  - `id` (uuid, primary key)
  - `lab_id` (text, unique, not null) — human-friendly patient ID like LAB-0001
  - `name` (text, not null)
  - `age` (integer, not null)
  - `gender` (text, not null: male/female/other)
  - `phone` (text)
  - `address` (text)
  - `referred_by` (text) — referring doctor
  - `created_at` (timestamp)

- `test_catalog` — master list of tests with Indian-standard names and pricing
  - `id` (uuid, primary key)
  - `code` (text, unique, not null) — test code like CBC, LFT, HBA1C
  - `name` (text, not null) — display name e.g. "Complete Blood Count (CBC)"
  - `category` (text, not null) — Haematology / Biochemistry / etc.
  - `price` (numeric, not null) — price in INR
  - `sample_type` (text, not null) — e.g. "EDTA Whole Blood", "Serum"
  - `created_at` (timestamp)

- `test_parameters` — individual measurable parameters belonging to a test
  - `id` (uuid, primary key)
  - `test_id` (uuid, foreign key to test_catalog)
  - `name` (text, not null) — e.g. "Haemoglobin"
  - `unit` (text, not null) — e.g. "g/dL"
  - `ref_male` (text) — reference range for males
  - `ref_female` (text) — reference range for females
  - `ref_general` (text) — general reference range
  - `sort_order` (integer) — display order on report

- `orders` — a patient visit / work order (one report per order)
  - `id` (uuid, primary key)
  - `order_no` (text, unique, not null) — e.g. ORD-2026-0001
  - `patient_id` (uuid, foreign key to patients)
  - `status` (text, default 'pending'): pending / sample_collected / in_progress / completed
  - `total_amount` (numeric, default 0) — total billed in INR
  - `notes` (text)
  - `created_at` (timestamp)
  - `completed_at` (timestamp)

- `order_tests` — which tests belong to an order
  - `id` (uuid, primary key)
  - `order_id` (uuid, foreign key to orders, cascade delete)
  - `test_id` (uuid, foreign key to test_catalog)
  - `price` (numeric, not null) — price at time of order

- `results` — entered values for each parameter of each ordered test
  - `id` (uuid, primary key)
  - `order_id` (uuid, foreign key to orders, cascade delete)
  - `parameter_id` (uuid, foreign key to test_parameters)
  - `value_text` (text) — entered result value
  - `flag` (text) — normal / low / high (computed on entry)
  - `created_at` (timestamp)
  - unique(order_id, parameter_id)

2. Security
- Enable RLS on all five tables.
- Single-tenant lab app with no sign-in: grant SELECT/INSERT/UPDATE/DELETE
  to `anon` + `authenticated` with allow-all policies (data is intentionally
  shared within the lab).
- Sequence grants not needed (uuid defaults only).
*/

CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lab_id text UNIQUE NOT NULL,
  name text NOT NULL,
  age integer NOT NULL,
  gender text NOT NULL CHECK (gender IN ('male','female','other')),
  phone text,
  address text,
  referred_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS test_catalog (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  category text NOT NULL,
  price numeric(10,2) NOT NULL,
  sample_type text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS test_parameters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id uuid NOT NULL REFERENCES test_catalog(id) ON DELETE CASCADE,
  name text NOT NULL,
  unit text NOT NULL,
  ref_male text,
  ref_female text,
  ref_general text,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_no text UNIQUE NOT NULL,
  patient_id uuid NOT NULL REFERENCES patients(id),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sample_collected','in_progress','completed')),
  total_amount numeric(10,2) NOT NULL DEFAULT 0,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE TABLE IF NOT EXISTS order_tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  test_id uuid NOT NULL REFERENCES test_catalog(id),
  price numeric(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  parameter_id uuid NOT NULL REFERENCES test_parameters(id),
  value_text text,
  flag text CHECK (flag IN ('normal','low','high','abnormal')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, parameter_id)
);

CREATE INDEX IF NOT EXISTS idx_orders_patient ON orders(patient_id);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_tests_order ON order_tests(order_id);
CREATE INDEX IF NOT EXISTS idx_results_order ON results(order_id);
CREATE INDEX IF NOT EXISTS idx_test_parameters_test ON test_parameters(test_id);
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(name);

ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_parameters ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON patients, test_catalog, test_parameters, orders, order_tests, results TO anon, authenticated;

DROP POLICY IF EXISTS "lab_public_select" ON patients;
DROP POLICY IF EXISTS "lab_public_insert" ON patients;
DROP POLICY IF EXISTS "lab_public_update" ON patients;
DROP POLICY IF EXISTS "lab_public_delete" ON patients;
DROP POLICY IF EXISTS "lab_public_select" ON test_catalog;
DROP POLICY IF EXISTS "lab_public_insert" ON test_catalog;
DROP POLICY IF EXISTS "lab_public_update" ON test_catalog;
DROP POLICY IF EXISTS "lab_public_delete" ON test_catalog;
DROP POLICY IF EXISTS "lab_public_select" ON test_parameters;
DROP POLICY IF EXISTS "lab_public_insert" ON test_parameters;
DROP POLICY IF EXISTS "lab_public_update" ON test_parameters;
DROP POLICY IF EXISTS "lab_public_delete" ON test_parameters;
DROP POLICY IF EXISTS "lab_public_select" ON orders;
DROP POLICY IF EXISTS "lab_public_insert" ON orders;
DROP POLICY IF EXISTS "lab_public_update" ON orders;
DROP POLICY IF EXISTS "lab_public_delete" ON orders;
DROP POLICY IF EXISTS "lab_public_select" ON order_tests;
DROP POLICY IF EXISTS "lab_public_insert" ON order_tests;
DROP POLICY IF EXISTS "lab_public_update" ON order_tests;
DROP POLICY IF EXISTS "lab_public_delete" ON order_tests;
DROP POLICY IF EXISTS "lab_public_select" ON results;
DROP POLICY IF EXISTS "lab_public_insert" ON results;
DROP POLICY IF EXISTS "lab_public_update" ON results;
DROP POLICY IF EXISTS "lab_public_delete" ON results;

CREATE POLICY "lab_public_select" ON patients FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "lab_public_insert" ON patients FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "lab_public_update" ON patients FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "lab_public_delete" ON patients FOR DELETE TO anon, authenticated USING (true);
CREATE POLICY "lab_public_select" ON test_catalog FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "lab_public_insert" ON test_catalog FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "lab_public_update" ON test_catalog FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "lab_public_delete" ON test_catalog FOR DELETE TO anon, authenticated USING (true);
CREATE POLICY "lab_public_select" ON test_parameters FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "lab_public_insert" ON test_parameters FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "lab_public_update" ON test_parameters FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "lab_public_delete" ON test_parameters FOR DELETE TO anon, authenticated USING (true);
CREATE POLICY "lab_public_select" ON orders FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "lab_public_insert" ON orders FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "lab_public_update" ON orders FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "lab_public_delete" ON orders FOR DELETE TO anon, authenticated USING (true);
CREATE POLICY "lab_public_select" ON order_tests FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "lab_public_insert" ON order_tests FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "lab_public_update" ON order_tests FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "lab_public_delete" ON order_tests FOR DELETE TO anon, authenticated USING (true);
CREATE POLICY "lab_public_select" ON results FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "lab_public_insert" ON results FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "lab_public_update" ON results FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "lab_public_delete" ON results FOR DELETE TO anon, authenticated USING (true);
