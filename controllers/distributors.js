const pool = require('../config/db');

exports.getAll = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT d.*, COUNT(b.id) AS book_count
       FROM distributors d
       LEFT JOIN books b ON b.distributor_id = d.id
       GROUP BY d.id
       ORDER BY d.name`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const { id } = req.params;
    const distributors = await pool.query('SELECT * FROM distributors WHERE id = $1', [id]);
    if (distributors.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Distributor not found' });
    }
    const books = await pool.query(
      `SELECT b.*, c.name AS category_name
       FROM books b
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE b.distributor_id = $1
       ORDER BY b.title`,
      [id]
    );
    res.json({ success: true, data: { ...distributors.rows[0], books: books.rows } });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, address } = req.body;
    if (!name || !address) {
      return res.status(400).json({ success: false, message: 'Name and address are required' });
    }
    const result = await pool.query(
      'INSERT INTO distributors (name, address) VALUES ($1, $2) RETURNING id',
      [name, address]
    );
    const { rows } = await pool.query('SELECT * FROM distributors WHERE id = $1', [result.rows[0].id]);
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, address } = req.body;
    if (!name || !address) {
      return res.status(400).json({ success: false, message: 'Name and address are required' });
    }
    const result = await pool.query(
      'UPDATE distributors SET name = $1, address = $2 WHERE id = $3',
      [name, address, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Distributor not found' });
    }
    const { rows } = await pool.query('SELECT * FROM distributors WHERE id = $1', [id]);
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const books = await pool.query('SELECT COUNT(*) AS count FROM books WHERE distributor_id = $1', [id]);
    if (parseInt(books.rows[0].count) > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete distributor: ${books.rows[0].count} item(s) still assigned`,
      });
    }
    const result = await pool.query('DELETE FROM distributors WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Distributor not found' });
    }
    res.json({ success: true, message: 'Distributor deleted' });
  } catch (err) {
    next(err);
  }
};
