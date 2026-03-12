const router = require('express').Router();
const { authenticate, requireAnyRole } = require('../middleware/auth');
const student = require('../controllers/studentController');
const suggestions = require('../controllers/suggestionController');

router.use(authenticate, requireAnyRole);

router.get('/dashboard',               student.getDashboard);
router.get('/history',                 student.getBorrowHistory);
router.get('/fines',                   student.getFines);
router.get('/notifications',           student.getNotifications);
router.put('/notifications/:id/read',  student.markNotificationRead);
router.post('/reserve',                student.reserveBook);
router.delete('/reserve/:id',          student.cancelReservation);

// Book suggestions
router.post('/suggestions',            suggestions.createSuggestion);
router.get('/suggestions',             suggestions.getMySuggestions);
router.get('/suggestions/all',         suggestions.getAllSuggestionsPublic);
router.put('/suggestions/:id/upvote',  suggestions.upvoteSuggestion);

module.exports = router;
