const router = require('express').Router();
router.get('/', require('../controllers/tags').list);
module.exports = router;
