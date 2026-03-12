const Book           = require('../models/Book');
const User           = require('../models/User');
const Issue          = require('../models/Issue');
const Return         = require('../models/Return');
const Fine           = require('../models/Fine');
const Notification   = require('../models/Notification');
const Reservation    = require('../models/Reservation');
const ActivityLog    = require('../models/ActivityLog');
const LibrarySetting = require('../models/LibrarySetting');

const log = (userId, action, entity, entityId, description) =>
  ActivityLog.log({ user: userId, action, entity, entityId: String(entityId || ''), description });

// Flatten a populated Issue doc to the snake_case shape the frontend expects
const flattenIssue = (i) => {
  const now = new Date();
  const isOverdue = i.status !== 'returned' && now > new Date(i.dueDate);
  const daysOverdue = isOverdue
    ? Math.max(0, Math.ceil((now - new Date(i.dueDate)) / (1000 * 60 * 60 * 24)))
    : 0;
  return {
    id:             i.id || String(i._id),
    issue_number:   i.issueNumber,
    status:         i.status,
    due_date:       i.dueDate,
    issued_at:      i.issueDate,
    return_date:    i.returnDate || null,
    is_overdue:     isOverdue,
    days_overdue:   daysOverdue,
    renewal_count:  i.renewalCount,
    fine_amount:    i.fineAmount,
    book_id:        i.book?._id || i.book,
    book_title:     i.book?.title,
    book_code:      i.book?.bookId,
    shelf_location: i.book?.shelfLocation,
    borrower_id:    i.user?._id || i.user,
    borrower_name:  i.user?.name,
    student_id:     i.user?.studentId || null,
    borrower_email: i.user?.email,
  };
};

// ============================================================
// ISSUE A BOOK
// ============================================================
const issueBook = async (req, res) => {
  try {
    const { book_id, user_id, notes } = req.body;
    if (!book_id || !user_id) {
      return res.status(400).json({ error: 'book_id and user_id are required' });
    }

    // Load settings
    const [borrowDaysStr, maxStudentStr, maxStaffStr] = await Promise.all([
      LibrarySetting.get('max_borrow_days', '14'),
      LibrarySetting.get('max_books_per_student', '3'),
      LibrarySetting.get('max_books_per_staff',   '5'),
    ]);
    const borrowDays = parseInt(borrowDaysStr);

    // Validate book
    const book = await Book.findById(book_id);
    if (!book || !book.isActive) return res.status(404).json({ error: 'Book not found' });
    if (book.availableCopies < 1) return res.status(400).json({ error: 'No copies available' });

    // Validate borrower
    const borrower = await User.findById(user_id);
    if (!borrower || !borrower.isActive) return res.status(404).json({ error: 'User not found' });

    // Check borrow limit
    const maxBooks  = borrower.role === 'student' ? parseInt(maxStudentStr) : parseInt(maxStaffStr);
    const activeBorrows = await Issue.countDocuments({
      user: user_id,
      status: { $in: ['issued', 'overdue'] },
    });
    if (activeBorrows >= maxBooks) {
      return res.status(400).json({ error: `User has reached the maximum borrow limit of ${maxBooks} books` });
    }

    // Check for unpaid overdue fines
    const unpaidOverdue = await Fine.countDocuments({ user: user_id, status: 'pending' });
    if (unpaidOverdue > 0) {
      return res.status(400).json({ error: 'User has unpaid fines. Please clear dues before issuing new books.' });
    }

    // Calculate due date
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + borrowDays);

    // Create issue
    const issue = await Issue.create({
      book:     book_id,
      user:     user_id,
      issuedBy: req.user.id,
      dueDate,
      notes:    notes || undefined,
    });

    // Decrement available copies & increment timesBorrowed
    book.availableCopies -= 1;
    book.timesBorrowed   += 1;
    await book.save();

    // Fulfill any ready reservation
    await Reservation.findOneAndUpdate(
      { book: book_id, user: user_id, status: 'ready' },
      { status: 'collected', collectedAt: new Date() }
    );

    // Notify student
    await Notification.create({
      user:         user_id,
      title:        'Book Issued Successfully',
      message:      `Book: "${book.title}"\nIssue No: ${issue.issueNumber}\nDue Date: ${dueDate.toDateString()}\n\nPlease return on time to avoid late fines.`,
      type:         'issued',
      relatedBook:  book_id,
      relatedIssue: issue._id,
    });

    await log(req.user.id, 'BOOK_ISSUED', 'Issue', issue.issueNumber,
      `Issued "${book.title}" to ${borrower.name} (${issue.issueNumber})`);

    await issue.populate([
      { path: 'book', select: 'title author bookId shelfLocation' },
      { path: 'user', select: 'name email studentId' },
    ]);

    res.status(201).json({
      message: 'Book issued successfully',
      issue:   flattenIssue(issue),
    });
  } catch (err) {
    console.error('Issue book error:', err);
    res.status(500).json({ error: 'Failed to issue book' });
  }
};

// ============================================================
// RETURN A BOOK
// ============================================================
const returnBook = async (req, res) => {
  try {
    const { issue_id, book_condition = 'good', notes } = req.body;
    if (!issue_id) return res.status(400).json({ error: 'issue_id is required' });

    const issue = await Issue.findById(issue_id)
      .populate('book')
      .populate('user', 'name _id');
    if (!issue) return res.status(404).json({ error: 'Issue record not found' });
    if (issue.status === 'returned') return res.status(400).json({ error: 'Book already returned' });

    const returnDate  = new Date();
    const daysOverdue = Math.max(
      0,
      Math.ceil((returnDate - issue.dueDate) / (1000 * 60 * 60 * 24))
    );
    const finePerDay = await LibrarySetting.getNumber('fine_per_day', 0.5);
    const fineAmount = parseFloat((daysOverdue * finePerDay).toFixed(2));

    // Create return record
    const ret = await Return.create({
      issue:           issue_id,
      returnedByUser:  issue.user._id,
      acceptedBy:      req.user.id,
      dueDate:         issue.dueDate,
      daysOverdue,
      fineAmount,
      bookCondition:   book_condition,
      notes:           notes || undefined,
    });

    // Update issue
    issue.status     = 'returned';
    issue.returnDate = returnDate;
    issue.fineAmount = fineAmount;
    await issue.save();

    // Restore available copies
    await Book.findByIdAndUpdate(issue.book._id, { $inc: { availableCopies: 1 } });

    // Create fine record if overdue
    if (fineAmount > 0) {
      const fine = await Fine.create({
        issue:      issue_id,
        return:     ret._id,
        user:       issue.user._id,
        amount:     fineAmount,
        daysOverdue,
        reason:     `Overdue by ${daysOverdue} day(s) × $${finePerDay}/day`,
      });
      await Notification.create({
        user:        issue.user._id,
        title:       'Library Fine Charged',
        message:     `Book: "${issue.book.title}"\nDays Overdue: ${daysOverdue}\nFine: $${fineAmount.toFixed(2)}\n\nPlease clear your fine at the library.`,
        type:        'fine',
        relatedBook: issue.book._id,
      });
    } else {
      await Notification.create({
        user:        issue.user._id,
        title:       'Book Returned Successfully',
        message:     `Book: "${issue.book.title}"\nReturn No: ${ret.returnNumber}\nReturned on time. Thank you!`,
        type:        'returned',
        relatedBook: issue.book._id,
      });
    }

    // Notify next person in waitlist
    const nextReservation = await Reservation.findOne({
      book: issue.book._id, status: 'pending',
    }).sort('reservationDate');
    if (nextReservation) {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 3);
      nextReservation.status     = 'ready';
      nextReservation.expiryDate = expiryDate;
      nextReservation.notifiedAt = new Date();
      await nextReservation.save();
      await Notification.create({
        user:        nextReservation.user,
        title:       'Reserved Book Now Available',
        message:     `Book: "${issue.book.title}"\nYour reserved book is available. Please collect within 3 days.`,
        type:        'reserved',
        relatedBook: issue.book._id,
      });
    }

    await log(req.user.id, 'BOOK_RETURNED', 'Return', ret.returnNumber,
      `Returned "${issue.book.title}" by ${issue.user.name} (${ret.returnNumber})`);

    res.json({
      message:      'Book returned successfully',
      return_number: ret.returnNumber,
      days_overdue:  daysOverdue,
      fine_amount:   fineAmount,
    });
  } catch (err) {
    console.error('Return book error:', err);
    res.status(500).json({ error: 'Failed to process return' });
  }
};

// ============================================================
// RENEW A BOOK
// ============================================================
const renewBook = async (req, res) => {
  try {
    const { issue_id } = req.body;
    const issue = await Issue.findById(issue_id);
    if (!issue) return res.status(404).json({ error: 'Issue not found' });
    if (issue.status !== 'issued') return res.status(400).json({ error: 'Cannot renew this issue' });

    const maxRenewals = await LibrarySetting.getNumber('max_renewals', 2);
    if (issue.renewalCount >= maxRenewals) {
      return res.status(400).json({ error: 'Maximum renewal limit reached' });
    }

    const renewalDays = await LibrarySetting.getNumber('renewal_days', 7);
    const newDue = new Date(issue.dueDate);
    newDue.setDate(newDue.getDate() + renewalDays);

    issue.dueDate      = newDue;
    issue.renewalCount += 1;
    await issue.save();

    res.json({
      message:       'Book renewed',
      new_due_date:  newDue.toISOString(),
      renewals_used: issue.renewalCount,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to renew book' });
  }
};

// ============================================================
// GET ACTIVE ISSUES
// ============================================================
const getActiveIssues = async (req, res) => {
  try {
    const { search, status } = req.query;
    const filter = { status: { $in: ['issued', 'overdue'] } };
    if (status && status !== 'all') filter.status = status;

    let issues = await Issue.find(filter)
      .populate('book', 'title author bookId shelfLocation')
      .populate('user', 'name email studentId role')
      .populate('issuedBy', 'name')
      .sort({ dueDate: 1 });

    if (search) {
      const re = new RegExp(search, 'i');
      issues = issues.filter(i =>
        re.test(i.issueNumber) ||
        re.test(i.book?.title) ||
        re.test(i.user?.name)  ||
        re.test(i.user?.studentId)
      );
    }

    res.json({ issues: issues.map(flattenIssue) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch issues' });
  }
};

// ============================================================
// COLLECT FINE PAYMENT
// ============================================================
const collectFine = async (req, res) => {
  try {
    const { fine_id } = req.body;
    const fine = await Fine.findById(fine_id);
    if (!fine) return res.status(404).json({ error: 'Fine not found' });

    fine.status = 'paid';
    fine.paidAt = new Date();
    await fine.save();

    await Issue.findByIdAndUpdate(fine.issue, { finePaid: true });

    await Notification.create({
      user:    fine.user,
      title:   'Fine Payment Received',
      message: `Library fine of $${fine.amount.toFixed(2)} has been received. Thank you!`,
      type:    'fine',
    });

    await log(req.user.id, 'FINE_PAID', 'Fine', fine.fineNumber,
      `Collected fine ${fine.fineNumber} — $${fine.amount}`);

    res.json({ message: 'Fine collected', amount: fine.amount });
  } catch (err) {
    res.status(500).json({ error: 'Failed to collect fine' });
  }
};

// ============================================================
// STUDENT BORROWING HISTORY (staff view)
// ============================================================
const getStudentHistory = async (req, res) => {
  try {
    const { student_id } = req.params;
    const user = await User.findOne({
      $or: [{ _id: student_id.match(/^[0-9a-f]{24}$/i) ? student_id : null }, { studentId: student_id }],
    });
    if (!user) return res.status(404).json({ error: 'Student not found' });

    const [issues, fines] = await Promise.all([
      Issue.find({ user: user._id })
        .sort({ issueDate: -1 })
        .populate('book', 'title author bookId'),
      Fine.find({ user: user._id })
        .sort({ createdAt: -1 })
        .populate({ path: 'issue', select: 'issueNumber' }),
    ]);

    res.json({ user, issues, fines });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch student history' });
  }
};

// ============================================================
// SEARCH USERS (for issue form autocomplete)
// ============================================================
const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json({ users: [] });
    const re = new RegExp(q, 'i');
    const users = await User.find({
      isActive: true,
      role: { $in: ['student', 'staff'] },
      $or: [{ name: re }, { email: re }, { studentId: re }, { staffId: re }],
    }).select('name email studentId staffId role').limit(10);

    // Flatten to snake_case for the frontend
    const flat = users.map(u => ({
      id:         u.id,
      name:       u.name,
      email:      u.email,
      role:       u.role,
      student_id: u.studentId || null,
      staff_id:   u.staffId   || null,
    }));
    res.json({ users: flat });
  } catch (err) {
    res.status(500).json({ error: 'Search failed' });
  }
};

// ============================================================
// MARK OVERDUE (cron-like endpoint)
// ============================================================
const markOverdue = async (req, res) => {
  try {
    const overdueIssues = await Issue.find({
      status: 'issued',
      dueDate: { $lt: new Date() },
    }).populate('book', 'title _id');

    if (!overdueIssues.length) {
      return res.json({ message: 'No newly overdue issues' });
    }

    const ids = overdueIssues.map(i => i._id);
    await Issue.updateMany({ _id: { $in: ids } }, { status: 'overdue' });

    // Send notifications (fire-and-forget)
    const notifDocs = overdueIssues.map(issue => ({
      user:         issue.user,
      title:        'Overdue Book Alert',
      message:      `Book: "${issue.book.title}"\nThis book is overdue. Please return immediately to minimize your fine.`,
      type:         'overdue',
      relatedBook:  issue.book._id,
      relatedIssue: issue._id,
    }));
    Notification.insertMany(notifDocs, { ordered: false }).catch(() => {});

    res.json({ message: `Marked ${overdueIssues.length} issues as overdue` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark overdue' });
  }
};

module.exports = {
  issueBook, returnBook, renewBook, getActiveIssues,
  collectFine, getStudentHistory, searchUsers, markOverdue,
};
