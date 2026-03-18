const pool = require('../config/db');

exports.getAll = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT c.*, COUNT(b.id) AS item_count
       FROM categories c
       LEFT JOIN books b ON b.category_id = c.id
       GROUP BY c.id
       ORDER BY c.name`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const { id } = req.params;
    const categories = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
    if (categories.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    const books = await pool.query(
      `SELECT b.*, d.name AS distributor_name
       FROM books b
       LEFT JOIN distributors d ON b.distributor_id = d.id
       WHERE b.category_id = $1
       ORDER BY b.title`,
      [id]
    );
    res.json({ success: true, data: { ...categories.rows[0], books: books.rows } });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }
    const result = await pool.query(
      'INSERT INTO categories (name) VALUES ($1) RETURNING id',
      [name]
    );
    const { rows } = await pool.query('SELECT * FROM categories WHERE id = $1', [result.rows[0].id]);
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Category already exists' });
    }
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }
    const result = await pool.query(
      'UPDATE categories SET name = $1 WHERE id = $2',
      [name, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    const { rows } = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Category already exists' });
    }
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const books = await pool.query('SELECT COUNT(*) AS count FROM books WHERE category_id = $1', [id]);
    if (parseInt(books.rows[0].count) > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete category: ${books.rows[0].count} item(s) still assigned`,
      });
    }
    const result = await pool.query('DELETE FROM categories WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
};
