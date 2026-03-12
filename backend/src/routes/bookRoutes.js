const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const admin = require('../controllers/adminController');
const suggestions = require('../controllers/suggestionController');

// Public book search (no auth needed for landing page)
router.get('/',        admin.getBooks);
router.get('/categories/list', admin.getCategories);
router.get('/:id',     admin.getBook);
router.get('/:id/availability', suggestions.getBookAvailability);

module.exports = router;
