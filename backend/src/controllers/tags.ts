const pool = require('../db');

exports.list = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT t.tag AS name, COUNT(*) AS count FROM post_tags t
       JOIN posts p ON p.id = t.post_id AND p.status = 'published'
       GROUP BY t.tag ORDER BY count DESC, name`
    );
    res.json({ items: rows, total: rows.length });
  } catch (e) { next(e); }
};
