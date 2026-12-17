const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// ảnh bài: media/<slug>/<file> trên server, ngoài bản build frontend
app.use('/media', express.static(process.env.MEDIA_DIR || path.resolve(__dirname, '../../media'), { maxAge: '30d' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/me', require('./routes/me'));
app.use('/api/notify', require('./routes/notify'));
app.use('/api', require('./routes/comments'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/tags', require('./routes/tags'));
app.use('/api/categories', require('./routes/categories'));

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
