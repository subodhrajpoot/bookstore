const pool = require('../config/db');
const fs = require('fs');
const path = require('path');

const ALLOWED_SORT = ['title', 'buy_price', 'sell_price'];
const ALLOWED_ORDER = ['asc', 'desc'];

exports.getAll = async (req, res, next) => {
  try {
    let { search, sort, order, page, limit } = req.query;

    sort = ALLOWED_SORT.includes(sort) ? sort : 'title';
    order = ALLOWED_ORDER.includes(order) ? order : 'asc';
    page = Math.max(1, parseInt(page) || 1);
    limit = Math.min(100, Math.max(1, parseInt(limit) || 12));
    const offset = (page - 1) * limit;

    let where = '';
    const params = [];
    if (search) {
      where = 'WHERE b.title ILIKE $1 OR b.author ILIKE $2';
      params.push(`%${search}%`, `%${search}%`);
    }

    const countQuery = `SELECT COUNT(*) AS total FROM books b ${where}`;
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].total);

    const dataQuery = `
      SELECT b.*, d.name AS distributor_name, d.address AS distributor_address,
             c.name AS category_name
      FROM books b
      JOIN distributors d ON b.distributor_id = d.id
      LEFT JOIN categories c ON b.category_id = c.id
      ${where}
      ORDER BY b.${sort} ${order}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;
    const { rows } = await pool.query(dataQuery, [...params, limit, offset]);

    res.json({
      success: true,
      data: {
        books: rows,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT b.*, d.name AS distributor_name, d.address AS distributor_address,
              c.name AS category_name
       FROM books b JOIN distributors d ON b.distributor_id = d.id
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE b.id = $1`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { title, author, distributor_id, buy_price, sell_price, category_id, wholesale_price } = req.body;
    if (!title || !author || !distributor_id || buy_price == null || sell_price == null) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }
    const image = req.file ? req.file.filename : null;
    const result = await pool.query(
      'INSERT INTO books (title, author, distributor_id, buy_price, sell_price, category_id, image, wholesale_price) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id',
      [title, author, distributor_id, buy_price, sell_price, category_id || null, image, wholesale_price || null]
    );
    const newId = result.rows[0].id;
    const { rows } = await pool.query(
      `SELECT b.*, d.name AS distributor_name, d.address AS distributor_address,
              c.name AS category_name
       FROM books b JOIN distributors d ON b.distributor_id = d.id
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE b.id = $1`,
      [newId]
    );
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, author, distributor_id, buy_price, sell_price, category_id, remove_image, wholesale_price } = req.body;
    if (!title || !author || !distributor_id || buy_price == null || sell_price == null) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    // Handle image: new upload, remove, or keep existing
    let imageSql = '';
    const params = [title, author, distributor_id, buy_price, sell_price, category_id || null, wholesale_price || null];
    let paramIdx = 8;

    if (req.file) {
      const old = await pool.query('SELECT image FROM books WHERE id = $1', [id]);
      if (old.rows[0]?.image) {
        const oldPath = path.join(__dirname, '..', 'uploads', old.rows[0].image);
        fs.unlink(oldPath, () => {});
      }
      imageSql = `, image = $${paramIdx}`;
      params.push(req.file.filename);
      paramIdx++;
    } else if (remove_image === 'true' || remove_image === true) {
      const old = await pool.query('SELECT image FROM books WHERE id = $1', [id]);
      if (old.rows[0]?.image) {
        const oldPath = path.join(__dirname, '..', 'uploads', old.rows[0].image);
        fs.unlink(oldPath, () => {});
      }
      imageSql = `, image = $${paramIdx}`;
      params.push(null);
      paramIdx++;
    }
    params.push(id);

    const result = await pool.query(
      `UPDATE books SET title = $1, author = $2, distributor_id = $3, buy_price = $4, sell_price = $5, category_id = $6, wholesale_price = $7${imageSql} WHERE id = $${paramIdx}`,
      params
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }
    const { rows } = await pool.query(
      `SELECT b.*, d.name AS distributor_name, d.address AS distributor_address,
              c.name AS category_name
       FROM books b JOIN distributors d ON b.distributor_id = d.id
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE b.id = $1`,
      [id]
    );
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const old = await pool.query('SELECT image FROM books WHERE id = $1', [id]);
    if (old.rows[0]?.image) {
      const oldPath = path.join(__dirname, '..', 'uploads', old.rows[0].image);
      fs.unlink(oldPath, () => {});
    }
    const result = await pool.query('DELETE FROM books WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }
    res.json({ success: true, message: 'Item deleted' });
  } catch (err) {
    next(err);
  }
};
