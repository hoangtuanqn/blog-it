const router = require('express').Router();
router.get('/', require('../controllers/categories').list);
module.exports = router;
