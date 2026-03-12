const mongoose   = require('mongoose');
const Issue        = require('../models/Issue');
const Fine         = require('../models/Fine');
const Notification = require('../models/Notification');
const Reservation  = require('../models/Reservation');
const Book         = require('../models/Book');

// GET /api/student/dashboard
const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const oid = new mongoose.Types.ObjectId(userId);

    const [activeIssues, totalBorrowed, pendingFinesAgg, reservations, notifications] = await Promise.all([
      Issue.find({ user: userId, status: { $in: ['issued', 'overdue'] } })
        .populate('book', 'title author bookId coverUrl shelfLocation')
        .sort({ dueDate: 1 }),
      Issue.countDocuments({ user: userId }),
      Fine.aggregate([
        { $match: { user: oid, status: 'pending' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Reservation.find({ user: userId, status: { $in: ['pending', 'ready'] } })
        .populate('book', 'title author coverUrl')
        .sort('reservationDate'),
      Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
    ]);

    res.json({
      activeIssues,
      stats: {
        currently_borrowed:  activeIssues.length,
        total_borrowed:      totalBorrowed,
        pending_fines:       pendingFinesAgg[0]?.total || 0,
        active_reservations: reservations.length,
      },
      reservations,
      notifications,
    });
  } catch (err) {
    console.error('Student dashboard error:', err);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
};

// GET /api/student/history
const getBorrowHistory = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const [history, total] = await Promise.all([
      Issue.find({ user: req.user.id })
        .sort({ issueDate: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('book', 'title author bookId coverUrl'),
      Issue.countDocuments({ user: req.user.id }),
    ]);
    res.json({ history, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch history' });
  }
};

// GET /api/student/fines
const getFines = async (req, res) => {
  try {
    const oid = new mongoose.Types.ObjectId(req.user.id);
    const [fines, pendingAgg] = await Promise.all([
      Fine.find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .populate({ path: 'issue', populate: { path: 'book', select: 'title' } }),
      Fine.aggregate([
        { $match: { user: oid, status: 'pending' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    // Flatten to expected shape for the frontend StudentFines component
    const flatFines = fines.map(f => ({
      id:          f.id,
      fine_number: f.fineNumber,
      status:      f.status,
      amount:      f.amount,
      days_overdue: f.daysOverdue,
      reason:      f.reason,
      book_title:  f.issue?.book?.title || null,
      created_at:  f.createdAt,
      paid_at:     f.paidAt || null,
    }));

    res.json({ fines: flatFines, total_pending: pendingAgg[0]?.total || 0 });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch fines' });
  }
};

// GET /api/student/notifications
const getNotifications = async (req, res) => {
  try {
    const [notifications, unread] = await Promise.all([
      Notification.find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .limit(50)
        .populate('relatedBook', 'title'),
      Notification.countDocuments({ user: req.user.id, isRead: false }),
    ]);
    res.json({ notifications, unread_count: unread });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

// PUT /api/student/notifications/:id/read
const markNotificationRead = async (req, res) => {
  try {
    if (req.params.id === 'all') {
      await Notification.updateMany(
        { user: req.user.id },
        { isRead: true, readAt: new Date() }
      );
    } else {
      await Notification.findOneAndUpdate(
        { _id: req.params.id, user: req.user.id },
        { isRead: true, readAt: new Date() }
      );
    }
    res.json({ message: 'Notification(s) marked as read' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark notification' });
  }
};

// POST /api/student/reserve
const reserveBook = async (req, res) => {
  try {
    const { book_id } = req.body;
    const userId = req.user.id;

    const book = await Book.findById(book_id);
    if (!book || !book.isActive) return res.status(404).json({ error: 'Book not found' });

    const existing = await Reservation.findOne({
      book: book_id, user: userId, status: { $in: ['pending', 'ready'] },
    });
    if (existing) return res.status(409).json({ error: 'You already have a reservation for this book' });

    const borrowed = await Issue.findOne({
      book: book_id, user: userId, status: { $in: ['issued', 'overdue'] },
    });
    if (borrowed) return res.status(409).json({ error: 'You already have this book' });

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7);
    const status = book.availableCopies > 0 ? 'ready' : 'pending';

    const reservation = await Reservation.create({
      book:       book_id,
      user:       userId,
      expiryDate,
      status,
    });

    await Notification.create({
      user:        userId,
      title:       'Reservation Confirmed',
      message:     status === 'ready'
        ? `Book: "${book.title}"\nYour reservation is ready! Please collect within 7 days.`
        : `Book: "${book.title}"\nYou are on the waitlist. We'll notify you when it becomes available.`,
      type:        'reserved',
      relatedBook: book_id,
    });

    res.status(201).json({ message: 'Reservation created', status, reservation });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create reservation' });
  }
};

// DELETE /api/student/reserve/:id
const cancelReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id, status: { $in: ['pending', 'ready'] } },
      { status: 'cancelled', cancelledAt: new Date(), cancelReason: 'Cancelled by user' },
      { new: true }
    );
    if (!reservation) return res.status(404).json({ error: 'Reservation not found' });
    res.json({ message: 'Reservation cancelled' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to cancel reservation' });
  }
};

module.exports = {
  getDashboard, getBorrowHistory, getFines, getNotifications,
  markNotificationRead, reserveBook, cancelReservation,
};
