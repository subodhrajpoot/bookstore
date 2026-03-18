USE bookstore;

INSERT INTO distributors (name, address) VALUES
  ('ABC Distributors', 'Mumbai, Maharashtra'),
  ('XYZ Books', 'Delhi, DL'),
  ('BookWorld Supply', 'Bangalore, Karnataka');

INSERT INTO books (title, author, distributor_id, buy_price, sell_price) VALUES
  ('Clean Code', 'Robert C. Martin', 1, 350.00, 500.00),
  ('Node.js Design Patterns', 'Mario Casciaro', 2, 280.00, 420.00),
  ('React Patterns', 'Kent C. Dodds', 1, 400.00, 600.00),
  ('JavaScript: The Good Parts', 'Douglas Crockford', 3, 220.00, 350.00),
  ('You Don''t Know JS', 'Kyle Simpson', 2, 300.00, 450.00),
  ('Eloquent JavaScript', 'Marijn Haverbeke', 3, 250.00, 380.00),
  ('Learning React', 'Alex Banks', 1, 320.00, 480.00),
  ('Express in Action', 'Evan Hahn', 2, 280.00, 420.00),
  ('MySQL Cookbook', 'Paul DuBois', 3, 350.00, 520.00),
  ('Pro Git', 'Scott Chacon', 1, 200.00, 300.00),
  ('Design Patterns', 'Gang of Four', 2, 450.00, 650.00),
  ('The Pragmatic Programmer', 'David Thomas', 3, 380.00, 550.00),
  ('Refactoring', 'Martin Fowler', 1, 400.00, 580.00),
  ('Domain-Driven Design', 'Eric Evans', 2, 500.00, 720.00),
  ('Code Complete', 'Steve McConnell', 3, 420.00, 600.00);
