const router = require('express').Router();
const { authenticate, requireAdmin, requireStaff } = require('../middleware/auth');
const admin = require('../controllers/adminController');
const suggestions = require('../controllers/suggestionController');

router.use(authenticate);

// Dashboard
router.get('/dashboard', requireAdmin, admin.getDashboardStats);

// Books
router.get('/books',          requireStaff, admin.getBooks);
router.get('/books/:id',      requireStaff, admin.getBook);
router.post('/books',         requireAdmin, admin.createBook);
router.put('/books/:id',      requireAdmin, admin.updateBook);
router.delete('/books/:id',   requireAdmin, admin.deleteBook);

// Categories
router.get('/categories',         requireStaff, admin.getCategories);
router.post('/categories',        requireAdmin, admin.createCategory);
router.put('/categories/:id',     requireAdmin, admin.updateCategory);
router.delete('/categories/:id',  requireAdmin, admin.deleteCategory);

// Users
router.get('/users',          requireAdmin, admin.getUsers);
router.post('/users',         requireAdmin, admin.createUser);
router.put('/users/:id',      requireAdmin, admin.updateUser);
router.delete('/users/:id',   requireAdmin, admin.deleteUser);

// Issues & Returns
router.get('/issues',         requireStaff, admin.getAllIssues);

// Fines
router.get('/fines',          requireStaff, admin.getAllFines);
router.put('/fines/:id/waive', requireAdmin, admin.waiveFine);

// Settings
router.get('/settings',       requireAdmin, admin.getSettings);
router.put('/settings',       requireAdmin, admin.updateSettings);

// Reports
router.get('/reports',        requireAdmin, admin.getReports);

// Notifications
router.get('/notifications',  requireAdmin, admin.getAllNotifications);
router.post('/notifications',  requireAdmin, admin.sendNotification);

// Activity Logs
router.get('/activity-logs',  requireAdmin, admin.getActivityLogs);

// Book Suggestions
router.get('/suggestions',             requireAdmin, suggestions.getAdminSuggestions);
router.put('/suggestions/:id/status',  requireAdmin, suggestions.updateSuggestionStatus);
router.post('/suggestions/:id/fulfill', requireAdmin, suggestions.fulfillSuggestion);

module.exports = router;
