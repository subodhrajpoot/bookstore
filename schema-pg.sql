-- PostgreSQL schema for Supabase
-- Run this in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS distributors (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS books (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  distributor_id INT NOT NULL REFERENCES distributors(id),
  buy_price DECIMAL(10,2) NOT NULL,
  sell_price DECIMAL(10,2) NOT NULL,
  category_id INT REFERENCES categories(id),
  image VARCHAR(255) DEFAULT NULL,
  wholesale_price DECIMAL(10,2) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trigger to auto-update updated_at on books
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_books_updated_at
  BEFORE UPDATE ON books
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TABLE IF NOT EXISTS cart_items (
  id SERIAL PRIMARY KEY,
  book_id INT NOT NULL UNIQUE REFERENCES books(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 1,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'placed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INT NOT NULL REFERENCES orders(id),
  book_id INT REFERENCES books(id) ON DELETE SET NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  book_title VARCHAR(255) NOT NULL
);

-- Seed data
INSERT INTO distributors (name, address) VALUES
  ('ABC Distributors', 'Mumbai, Maharashtra'),
  ('XYZ Books', 'Delhi, DL'),
  ('BookWorld Supply', 'Bangalore, Karnataka');

INSERT INTO categories (name) VALUES
  ('Programming'),
  ('Web Development'),
  ('Software Engineering');

INSERT INTO books (title, author, distributor_id, buy_price, sell_price, category_id) VALUES
  ('Clean Code', 'Robert C. Martin', 1, 350.00, 500.00, 3),
  ('Node.js Design Patterns', 'Mario Casciaro', 2, 280.00, 420.00, 1),
  ('React Patterns', 'Kent C. Dodds', 1, 400.00, 600.00, 2),
  ('JavaScript: The Good Parts', 'Douglas Crockford', 3, 220.00, 350.00, 1),
  ('You Don''t Know JS', 'Kyle Simpson', 2, 300.00, 450.00, 1),
  ('Eloquent JavaScript', 'Marijn Haverbeke', 3, 250.00, 380.00, 1),
  ('Learning React', 'Alex Banks', 1, 320.00, 480.00, 2),
  ('Express in Action', 'Evan Hahn', 2, 280.00, 420.00, 2),
  ('Pro Git', 'Scott Chacon', 1, 200.00, 300.00, 3),
  ('Design Patterns', 'Gang of Four', 2, 450.00, 650.00, 3),
  ('The Pragmatic Programmer', 'David Thomas', 3, 380.00, 550.00, 3),
  ('Refactoring', 'Martin Fowler', 1, 400.00, 580.00, 3),
  ('Domain-Driven Design', 'Eric Evans', 2, 500.00, 720.00, 3),
  ('Code Complete', 'Steve McConnell', 3, 420.00, 600.00, 3);
