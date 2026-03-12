const router = require('express').Router();
const { authenticate, requireStaff } = require('../middleware/auth');
const staff = require('../controllers/staffController');

router.use(authenticate, requireStaff);

router.post('/issue',         staff.issueBook);
router.post('/return',        staff.returnBook);
router.post('/renew',         staff.renewBook);
router.get('/issues',         staff.getActiveIssues);
router.post('/collect-fine',  staff.collectFine);
router.get('/student/:student_id/history', staff.getStudentHistory);
router.get('/search-users',   staff.searchUsers);
router.post('/mark-overdue',  staff.markOverdue);

module.exports = router;
