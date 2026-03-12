const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const admin = require('../controllers/adminController');

// Public book search (no auth needed for landing page)
router.get('/',        admin.getBooks);
router.get('/:id',     admin.getBook);

// Auth required for detailed operations
router.get('/categories/list', authenticate, admin.getCategories);

module.exports = router;
