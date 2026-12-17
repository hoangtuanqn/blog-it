const router = require('express').Router();
const c = require('../controllers/posts');

router.get('/', c.list);
router.get('/:slug', c.get);

module.exports = router;
