-- WT2 Assignment 3 — Variant 11 (Car Rental)
-- Student: Maksut Alibi (Group SE2523, ID 251683)
-- PostgreSQL Schema: customers, cars, rentals (+ api_cache for persistent external API caching)

DROP TABLE IF EXISTS rentals;
DROP TABLE IF EXISTS cars;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS api_cache;

CREATE TABLE customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(btrim(full_name)) >= 2),
  email text NOT NULL UNIQUE,
  phone text NOT NULL CHECK (char_length(btrim(phone)) >= 6),
  driver_license text NOT NULL UNIQUE,
  driver_age integer NOT NULL CHECK (driver_age BETWEEN 18 AND 100),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  make text NOT NULL CHECK (char_length(btrim(make)) >= 2),
  model text NOT NULL CHECK (char_length(btrim(model)) >= 1),
  year integer NOT NULL CHECK (year >= 2000 AND year <= EXTRACT(YEAR FROM CURRENT_DATE)::integer + 1),
  plate text NOT NULL UNIQUE,
  daily_rate numeric(12, 2) NOT NULL CHECK (daily_rate > 0),
  transmission text NOT NULL CHECK (transmission IN ('automatic', 'manual', 'cvt')),
  seats integer NOT NULL CHECK (seats BETWEEN 2 AND 9),
  available boolean NOT NULL DEFAULT true,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE rentals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id uuid NOT NULL REFERENCES cars(id) ON DELETE RESTRICT,
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  start_date date NOT NULL,
  end_date date NOT NULL,
  total_amount numeric(12, 2) NOT NULL CHECK (total_amount > 0),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rentals_date_range_check CHECK (end_date >= start_date),
  CONSTRAINT rentals_unique_slot UNIQUE (car_id, customer_id, start_date, end_date)
);

-- Bonus: persistent cache for external API responses (survives server restarts)
CREATE TABLE api_cache (
  key text PRIMARY KEY,
  payload jsonb NOT NULL,
  fetched_at timestamptz NOT NULL DEFAULT now()
);

-- Foreign key indexes
CREATE INDEX idx_rentals_car_id ON rentals (car_id);
CREATE INDEX idx_rentals_customer_id ON rentals (customer_id);

-- Search, filter, and date-range indexes
CREATE INDEX idx_cars_search_make_model ON cars (LOWER(make), LOWER(model));
CREATE INDEX idx_cars_plate_lower ON cars (LOWER(plate));
CREATE INDEX idx_cars_transmission ON cars (transmission);
CREATE INDEX idx_cars_available ON cars (available);
CREATE INDEX idx_customers_full_name_lower ON customers (LOWER(full_name));
CREATE INDEX idx_rentals_status ON rentals (status);
CREATE INDEX idx_rentals_car_dates ON rentals (car_id, start_date, end_date);
