const pool = require('../config/db');

exports.getAll = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT o.*, COUNT(oi.id) AS item_count
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       GROUP BY o.id
       ORDER BY o.created_at DESC`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const { id } = req.params;
    const orders = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (orders.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    const items = await pool.query(
      `SELECT oi.*, d.name AS distributor_name, cat.name AS category_name
       FROM order_items oi
       LEFT JOIN books b ON oi.book_id = b.id
       LEFT JOIN distributors d ON b.distributor_id = d.id
       LEFT JOIN categories cat ON b.category_id = cat.id
       WHERE oi.order_id = $1`,
      [id]
    );
    res.json({ success: true, data: { ...orders.rows[0], items: items.rows } });
  } catch (err) {
    next(err);
  }
};

exports.placeOrder = async (req, res, next) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const cartResult = await client.query(
      `SELECT ci.*, b.title, b.buy_price, b.sell_price, b.distributor_id
       FROM cart_items ci
       JOIN books b ON ci.book_id = b.id`
    );
    const cartItems = cartResult.rows;

    if (cartItems.length === 0) {
      await client.query('ROLLBACK');
      client.release();
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + parseFloat(item.buy_price) * item.quantity, 0
    );

    const orderResult = await client.query(
      'INSERT INTO orders (total_amount) VALUES ($1) RETURNING id',
      [totalAmount]
    );
    const orderId = orderResult.rows[0].id;

    for (const item of cartItems) {
      await client.query(
        'INSERT INTO order_items (order_id, book_id, quantity, unit_price, book_title) VALUES ($1, $2, $3, $4, $5)',
        [orderId, item.book_id, item.quantity, item.buy_price, item.title]
      );
    }

    await client.query('DELETE FROM cart_items');

    await client.query('COMMIT');
    client.release();

    const order = await pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);
    const items = await pool.query('SELECT * FROM order_items WHERE order_id = $1', [orderId]);
    res.status(201).json({ success: true, data: { ...order.rows[0], items: items.rows } });
  } catch (err) {
    await client.query('ROLLBACK');
    client.release();
    next(err);
  }
};
