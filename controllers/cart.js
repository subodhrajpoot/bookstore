const pool = require('../config/db');

exports.getAll = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT ci.*, b.title, b.author, b.buy_price, b.sell_price,
              b.distributor_id, d.name AS distributor_name
       FROM cart_items ci
       JOIN books b ON ci.book_id = b.id
       JOIN distributors d ON b.distributor_id = d.id
       ORDER BY ci.added_at DESC`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

exports.addItem = async (req, res, next) => {
  try {
    const { book_id, quantity } = req.body;
    if (!book_id) {
      return res.status(400).json({ success: false, message: 'book_id is required' });
    }
    const qty = Math.max(1, parseInt(quantity) || 1);

    const book = await pool.query('SELECT id FROM books WHERE id = $1', [book_id]);
    if (book.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    const existing = await pool.query('SELECT id, quantity FROM cart_items WHERE book_id = $1', [book_id]);
    if (existing.rows.length > 0) {
      await pool.query('UPDATE cart_items SET quantity = quantity + $1 WHERE book_id = $2', [qty, book_id]);
    } else {
      await pool.query('INSERT INTO cart_items (book_id, quantity) VALUES ($1, $2)', [book_id, qty]);
    }

    const { rows } = await pool.query(
      `SELECT ci.*, b.title, b.buy_price, b.sell_price, d.name AS distributor_name
       FROM cart_items ci
       JOIN books b ON ci.book_id = b.id
       JOIN distributors d ON b.distributor_id = d.id
       WHERE ci.book_id = $1`,
      [book_id]
    );
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.updateQuantity = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const qty = parseInt(quantity);

    if (!qty || qty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }

    const result = await pool.query('UPDATE cart_items SET quantity = $1 WHERE id = $2', [qty, id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Cart item not found' });
    }
    const { rows } = await pool.query(
      `SELECT ci.*, b.title, b.buy_price, b.sell_price, d.name AS distributor_name
       FROM cart_items ci
       JOIN books b ON ci.book_id = b.id
       JOIN distributors d ON b.distributor_id = d.id
       WHERE ci.id = $1`,
      [id]
    );
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.removeItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM cart_items WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Cart item not found' });
    }
    res.json({ success: true, message: 'Item removed from cart' });
  } catch (err) {
    next(err);
  }
};

exports.clearCart = async (req, res, next) => {
  try {
    await pool.query('DELETE FROM cart_items');
    res.json({ success: true, message: 'Cart cleared' });
  } catch (err) {
    next(err);
  }
};
