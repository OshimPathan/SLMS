const bcrypt = require('bcrypt');
const QRCode = require('qrcode');
const mongoose = require('mongoose');
const Book         = require('../models/Book');
const Category     = require('../models/Category');
const User         = require('../models/User');
const Issue        = require('../models/Issue');
const Fine         = require('../models/Fine');
const Notification = require('../models/Notification');
const ActivityLog  = require('../models/ActivityLog');
const LibrarySetting = require('../models/LibrarySetting');

// ─── Helper ──────────────────────────────────────────────────────────────────
const log = (userId, action, entity, entityId, description) =>
  ActivityLog.log({ user: userId, action, entity, entityId: String(entityId || ''), description });

// ============================================================
// DASHBOARD STATS
// ============================================================
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalBooks, totalUsers, activeIssues, overdueIssues,
      pendingFines, recentActivity, topBooks, categoryDistribution
    ] = await Promise.all([
      Book.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: true }),
      Issue.countDocuments({ status: 'issued' }),
      Issue.countDocuments({ status: 'overdue' }),
      Fine.aggregate([{ $match: { status: 'pending' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      ActivityLog.find().sort({ createdAt: -1 }).limit(10).populate('user', 'name role'),
      Book.find({ isActive: true }).sort({ timesBorrowed: -1 }).limit(5).populate('category', 'name'),
      Category.find({ isActive: true }).select('name color bookCount').sort({ bookCount: -1 }).limit(8),
    ]);

    // Monthly issues for chart (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyActivity = await Issue.aggregate([
      { $match: { issueDate: { $gte: sixMonthsAgo } } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$issueDate' } },
        count: { $sum: 1 },
      }},
      { $sort: { _id: 1 } },
    ]);

    res.json({
      stats: {
        total_books:    totalBooks,
        total_users:    totalUsers,
        active_issues:  activeIssues,
        overdue_issues: overdueIssues,
        pending_fines:  pendingFines[0]?.total || 0,
      },
      recentActivity,
      topBooks,
      monthlyActivity,
      categoryDistribution,
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ error: 'Failed to load dashboard stats' });
  }
};

// ============================================================
// BOOK MANAGEMENT
// ============================================================
const getBooks = async (req, res) => {
  try {
    const { search, category, available, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true };
    if (category) filter.category = category;
    if (available === 'true') filter.availableCopies = { $gt: 0 };
    if (search) {
      filter.$text = { $search: search };
    }

    const [books, total] = await Promise.all([
      Book.find(filter)
        .populate('category', 'name color')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit)),
      Book.countDocuments(filter),
    ]);

    res.json({ books, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Get books error:', err);
    res.status(500).json({ error: 'Failed to fetch books' });
  }
};

const getBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('category', 'name color')
      .populate('addedBy', 'name');
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json({ book });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch book' });
  }
};

const createBook = async (req, res) => {
  try {
    const {
      title, author, isbn, category, publisher, edition, language = 'English',
      totalCopies = 1, shelfLocation, description, coverUrl, condition = 'good',
      publicationYear, pages, tags,
    } = req.body;
    if (!title || !author) return res.status(400).json({ error: 'Title and author are required' });

    const qrData = JSON.stringify({ title, author, isbn: isbn || '' });
    const qrCode = await QRCode.toDataURL(qrData);

    const book = await Book.create({
      title, author,
      isbn:            isbn || undefined,
      category:        category || undefined,
      publisher:       publisher || undefined,
      edition:         edition || undefined,
      language,
      totalCopies,
      availableCopies: totalCopies,
      shelfLocation:   shelfLocation || undefined,
      description:     description || undefined,
      coverUrl:        coverUrl || undefined,
      qrCode,
      condition,
      publicationYear: publicationYear || undefined,
      pages:           pages || undefined,
      tags:            tags || [],
      addedBy:         req.user.id,
    });

    // Increment category bookCount
    if (category) {
      await Category.findByIdAndUpdate(category, { $inc: { bookCount: 1 } });
    }

    await log(req.user.id, 'BOOK_ADDED', 'Book', book.bookId, `Added book: "${title}"`);
    res.status(201).json({ message: 'Book added successfully', book });
  } catch (err) {
    console.error('Create book error:', err);
    res.status(500).json({ error: 'Failed to create book' });
  }
};

const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });

    const {
      title, author, isbn, category, publisher, edition, language,
      totalCopies, shelfLocation, description, coverUrl, condition,
      publicationYear, pages, tags, isActive,
    } = req.body;

    // Adjust availableCopies proportionally if totalCopies changes
    if (totalCopies !== undefined) {
      const diff = totalCopies - book.totalCopies;
      book.availableCopies = Math.max(0, book.availableCopies + diff);
      book.totalCopies = totalCopies;
    }

    const fields = { title, author, isbn, category, publisher, edition, language,
      shelfLocation, description, coverUrl, condition, publicationYear, pages, tags, isActive };
    Object.entries(fields).forEach(([k, v]) => { if (v !== undefined) book[k] = v; });

    await book.save();
    await log(req.user.id, 'BOOK_UPDATED', 'Book', book.bookId, `Updated book: "${book.title}"`);
    res.json({ message: 'Book updated', book });
  } catch (err) {
    console.error('Update book error:', err);
    res.status(500).json({ error: 'Failed to update book' });
  }
};

const deleteBook = async (req, res) => {
  try {
    const activeIssues = await Issue.countDocuments({
      book: req.params.id,
      status: { $in: ['issued', 'overdue'] },
    });
    if (activeIssues) {
      return res.status(400).json({ error: 'Cannot delete book with active issues' });
    }
    const book = await Book.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!book) return res.status(404).json({ error: 'Book not found' });
    await log(req.user.id, 'BOOK_DELETED', 'Book', book.bookId, `Removed book: "${book.title}"`);
    res.json({ message: 'Book removed from system' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete book' });
  }
};

// ============================================================
// CATEGORY MANAGEMENT
// ============================================================
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort('name');
    res.json({ categories });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, description, color, icon } = req.body;
    if (!name) return res.status(400).json({ error: 'Category name is required' });
    const category = await Category.create({
      name,
      description: description || undefined,
      color:  color  || '#6366f1',
      icon:   icon   || 'Book',
      createdBy: req.user.id,
    });
    res.status(201).json({ message: 'Category created', category });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Category already exists' });
    res.status(500).json({ error: 'Failed to create category' });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { name, description, color, icon, isActive } = req.body;
    const fields = {};
    if (name        !== undefined) fields.name        = name;
    if (description !== undefined) fields.description = description;
    if (color       !== undefined) fields.color       = color;
    if (icon        !== undefined) fields.icon        = icon;
    if (isActive    !== undefined) fields.isActive    = isActive;

    const category = await Category.findByIdAndUpdate(
      req.params.id, { $set: fields }, { new: true, runValidators: true }
    );
    if (!category) return res.status(404).json({ error: 'Category not found' });
    res.json({ message: 'Category updated', category });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update category' });
  }
};

const deleteCategory = async (req, res) => {
  try {
    await Book.updateMany({ category: req.params.id }, { $unset: { category: '' } });
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete category' });
  }
};

// ============================================================
// USER MANAGEMENT
// ============================================================
const getUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      const re = new RegExp(search, 'i');
      filter.$or = [{ name: re }, { email: re }, { studentId: re }, { staffId: re }];
    }

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit)),
      User.countDocuments(filter),
    ]);
    res.json({ users, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, role, studentId, staffId, department, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ error: 'Email already exists' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name, email: email.toLowerCase(), passwordHash,
      role: role || 'student',
      studentId: studentId || undefined,
      staffId:   staffId   || undefined,
      department: department || undefined,
      phone:      phone      || undefined,
    });

    await log(req.user.id, 'USER_CREATED', 'User', user.userId, `Created ${user.role}: "${name}"`);
    res.status(201).json({ message: 'User created', user });
  } catch (err) {
    console.error('Create user error:', err);
    if (err.code === 11000) return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: 'Failed to create user' });
  }
};

const updateUser = async (req, res) => {
  try {
    const { name, email, role, department, phone, isActive, studentId, staffId } = req.body;
    const fields = {};
    if (name       !== undefined) fields.name       = name;
    if (email      !== undefined) fields.email      = email.toLowerCase();
    if (role       !== undefined) fields.role       = role;
    if (department !== undefined) fields.department = department;
    if (phone      !== undefined) fields.phone      = phone;
    if (isActive   !== undefined) fields.isActive   = isActive;
    if (studentId  !== undefined) fields.studentId  = studentId;
    if (staffId    !== undefined) fields.staffId    = staffId;

    const user = await User.findByIdAndUpdate(
      req.params.id, { $set: fields }, { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User updated', user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const activeIssues = await Issue.countDocuments({
      user: req.params.id,
      status: { $in: ['issued', 'overdue'] },
    });
    if (activeIssues) {
      return res.status(400).json({ error: 'User has active borrowed books' });
    }
    await User.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'User deactivated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to deactivate user' });
  }
};

// ============================================================
// LIBRARY SETTINGS
// ============================================================
const getSettings = async (req, res) => {
  try {
    const docs = await LibrarySetting.find().sort('settingKey');
    const settings = {};
    docs.forEach(d => {
      settings[d.settingKey] = { value: d.settingValue, description: d.description };
    });
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
};

const updateSettings = async (req, res) => {
  try {
    const entries = Object.entries(req.body); // { key: value, ... }
    await Promise.all(
      entries.map(([key, value]) => LibrarySetting.set(key, value, req.user.id))
    );
    await log(req.user.id, 'SETTINGS_UPDATED', 'LibrarySetting', null, 'Library settings updated');
    res.json({ message: 'Settings updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
};

// ============================================================
// REPORTS
// ============================================================
const getReports = async (req, res) => {
  try {
    const { from, to } = req.query;
    const dateFrom = from ? new Date(from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const dateTo   = to   ? new Date(to)   : new Date();

    const [issuesByDay, topBorrowers, topBooks, overdueAgg, fineCollection] = await Promise.all([
      Issue.aggregate([
        { $match: { issueDate: { $gte: dateFrom, $lte: dateTo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$issueDate' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Issue.aggregate([
        { $match: { issueDate: { $gte: dateFrom, $lte: dateTo } } },
        { $group: { _id: '$user', count: { $sum: 1 } } },
        { $sort: { count: -1 } }, { $limit: 10 },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'u' } },
        { $unwind: '$u' },
        { $project: { name: '$u.name', studentId: '$u.studentId', role: '$u.role', borrow_count: '$count' } },
      ]),
      Book.find({ isActive: true }).sort({ timesBorrowed: -1 }).limit(10).select('title author timesBorrowed'),
      Issue.aggregate([
        { $match: { status: { $in: ['issued', 'overdue'] }, dueDate: { $lt: new Date() } } },
        { $group: { _id: null, total_overdue: { $sum: 1 }, total_fines: { $sum: '$fineAmount' } } },
      ]),
      Fine.aggregate([
        { $match: { status: 'paid', paidAt: { $gte: dateFrom, $lte: dateTo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$paidAt' } }, amount: { $sum: '$amount' } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    res.json({
      issuesByDay,
      topBorrowers,
      topBooks,
      overdueStats: overdueAgg[0] || { total_overdue: 0, total_fines: 0 },
      fineCollection,
      dateRange: { from: dateFrom, to: dateTo },
    });
  } catch (err) {
    console.error('Reports error:', err);
    res.status(500).json({ error: 'Failed to generate reports' });
  }
};

// ============================================================
// NOTIFICATIONS (admin)
// ============================================================
const sendNotification = async (req, res) => {
  try {
    const { user_id, title, message, type = 'general', related_book_id } = req.body;
    if (!title || !message) return res.status(400).json({ error: 'Title and message required' });

    if (user_id) {
      await Notification.create({
        user: user_id, title, message, type,
        relatedBook: related_book_id || undefined,
      });
    } else {
      // Broadcast to all active users
      const users = await User.find({ isActive: true }).select('_id');
      const docs = users.map(u => ({
        user: u._id, title, message, type,
        relatedBook: related_book_id || undefined,
      }));
      await Notification.insertMany(docs, { ordered: false });
    }
    res.json({ message: 'Notification sent' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send notification' });
  }
};

const getAllNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const notifications = await Notification.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('user', 'name')
      .populate('relatedBook', 'title');
    res.json({ notifications });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

// ============================================================
// ALL ISSUES / FINES (admin view)
// ============================================================
const getAllIssues = async (req, res) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (status) filter.status = status;

    let issues = Issue.find(filter)
      .populate('book', 'title author bookId')
      .populate('user', 'name studentId role email')
      .populate('issuedBy', 'name')
      .sort({ issueDate: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const [data, total] = await Promise.all([
      issues,
      Issue.countDocuments(filter),
    ]);

    // client-side search filter after populate (simple approach)
    let result = data;
    if (search) {
      const re = new RegExp(search, 'i');
      result = data.filter(i =>
        re.test(i.issueNumber) ||
        re.test(i.book?.title) ||
        re.test(i.user?.name)  ||
        re.test(i.user?.studentId)
      );
    }

    res.json({ issues: result, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch issues' });
  }
};

const getAllFines = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const fines = await Fine.find(filter)
      .sort({ createdAt: -1 })
      .populate('user', 'name studentId')
      .populate({ path: 'issue', populate: { path: 'book', select: 'title' } });

    res.json({ fines });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch fines' });
  }
};

const waiveFine = async (req, res) => {
  try {
    const { reason } = req.body;
    const fine = await Fine.findById(req.params.id);
    if (!fine) return res.status(404).json({ error: 'Fine not found' });

    fine.status    = 'waived';
    fine.waivedBy  = req.user.id;
    fine.waivedAt  = new Date();
    fine.waiveReason = reason || undefined;
    await fine.save();

    // Update parent issue
    await Issue.findByIdAndUpdate(fine.issue, { fineWaived: true });

    await log(req.user.id, 'FINE_WAIVED', 'Fine', fine.fineNumber, `Waived fine ${fine.fineNumber}`);
    res.json({ message: 'Fine waived' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to waive fine' });
  }
};

const getActivityLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const [logs, total] = await Promise.all([
      ActivityLog.find()
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('user', 'name role'),
      ActivityLog.countDocuments(),
    ]);
    res.json({ logs, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch activity logs' });
  }
};

module.exports = {
  getDashboardStats, getBooks, getBook, createBook, updateBook, deleteBook,
  getCategories, createCategory, updateCategory, deleteCategory,
  getUsers, createUser, updateUser, deleteUser,
  getSettings, updateSettings, getReports,
  sendNotification, getAllNotifications,
  getAllIssues, getAllFines, waiveFine, getActivityLogs,
};
