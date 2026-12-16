const pool = require('../db');

exports.list = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT category AS name, COUNT(*) AS count FROM posts
       WHERE status = 'published' AND category <> ''
       GROUP BY category ORDER BY count DESC, name`
    );
    res.json({ items: rows, total: rows.length });
  } catch (e) { next(e); }
};
