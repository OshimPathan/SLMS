const bcrypt = require('bcrypt');
const QRCode = require('qrcode');
const mongoose = require('mongoose');
const Book         = require('../models/Book');
const Category     = require('../models/Category');
const User         = require('../models/User');
const Issue        = require('../models/Issue');
const Fine         = require('../models/Fine');
const Notification  = require('../models/Notification');
const ActivityLog   = require('../models/ActivityLog');
const LibrarySetting = require('../models/LibrarySetting');
const Reservation   = require('../models/Reservation');

// ─── Helper ──────────────────────────────────────────────────────────────────
const log = (userId, action, entity, entityId, description) =>
  ActivityLog.log({ user: userId, action, entity, entityId: String(entityId || ''), description });

// Add snake_case aliases alongside camelCase so both frontend & API consumers work
const flattenBook = (b) => {
  const obj = b.toJSON ? b.toJSON() : b;
  const cat = obj.category;
  return {
    ...obj,
    book_id:          obj.bookId,
    available_copies: obj.availableCopies,
    total_copies:     obj.totalCopies,
    shelf_location:   obj.shelfLocation,
    cover_url:        obj.coverUrl    || null,
    times_borrowed:   obj.timesBorrowed,
    has_ebook:        obj.hasEbook  || false,
    ebook_url:        obj.ebookUrl  || null,
    qr_code:          obj.qrCode   || null,
    publication_year: obj.publicationYear || null,
    category_id:      typeof cat === 'object' && cat ? (cat.id || cat._id || null) : (cat || null),
    category_name:    typeof cat === 'object' && cat ? (cat.name || null) : null,
    category_color:   typeof cat === 'object' && cat ? (cat.color || null) : null,
  };
};

// Flatten a Category document for the frontend
const flattenCategory = (c) => {
  const obj = c.toJSON ? c.toJSON() : c;
  return {
    ...obj,
    book_count: obj.bookCount,
    is_active:  obj.isActive,
    created_at: obj.createdAt,
  };
};

// Flatten a User document for the frontend
const flattenUser = (u) => {
  const obj = u.toJSON ? u.toJSON() : u;
  return {
    ...obj,
    user_id:    obj.userId,
    student_id: obj.studentId || null,
    staff_id:   obj.staffId   || null,
    is_active:  obj.isActive,
    last_login: obj.lastLogin || null,
    avatar_url: obj.avatarUrl || null,
    created_at: obj.createdAt,
  };
};

// Flatten a populated Issue doc for admin views
const flattenIssueAdmin = (i) => {
  const obj = i.toJSON ? i.toJSON() : i;
  const now = new Date();
  const isOverdue = obj.status !== 'returned' && now > new Date(obj.dueDate);
  const daysOverdue = isOverdue
    ? Math.max(0, Math.ceil((now - new Date(obj.dueDate)) / (1000 * 60 * 60 * 24)))
    : 0;
  return {
    id:              obj.id || obj._id,
    issue_number:    obj.issueNumber,
    status:          obj.status,
    book_title:      obj.book?.title || null,
    book_code:       obj.book?.bookId || null,
    borrower_name:   obj.user?.name || null,
    student_id:      obj.user?.studentId || null,
    borrower_email:  obj.user?.email || null,
    borrower_role:   obj.user?.role || null,
    issued_by_name:  obj.issuedBy?.name || null,
    issue_date:      obj.issueDate,
    due_date:        obj.dueDate,
    return_date:     obj.returnDate || null,
    renewal_count:   obj.renewalCount,
    fine_amount:     obj.fineAmount,
    is_overdue:      isOverdue,
    days_overdue:    daysOverdue,
  };
};

// Flatten a populated Fine doc for admin views
const flattenFineAdmin = (f) => {
  const obj = f.toJSON ? f.toJSON() : f;
  return {
    id:           obj.id || obj._id,
    fine_number:  obj.fineNumber,
    amount:       obj.amount,
    status:       obj.status,
    days_overdue: obj.daysOverdue,
    reason:       obj.reason,
    user_name:    obj.user?.name || null,
    student_id:   obj.user?.studentId || null,
    book_title:   obj.issue?.book?.title || null,
    created_at:   obj.createdAt,
    paid_at:      obj.paidAt || null,
    waived_at:    obj.waivedAt || null,
  };
};

// Flatten a populated Notification doc for admin views
const flattenNotifAdmin = (n) => {
  const obj = n.toJSON ? n.toJSON() : n;
  return {
    id:         obj.id || obj._id,
    title:      obj.title,
    message:    obj.message,
    type:       obj.type,
    is_read:    obj.isRead,
    user_name:  obj.user?.name || null,
    book_title: obj.relatedBook?.title || null,
    created_at: obj.createdAt,
  };
};

// Flatten an ActivityLog doc for admin views
const flattenLog = (l) => {
  const obj = l.toJSON ? l.toJSON() : l;
  return {
    id:          obj.id || obj._id,
    action:      obj.action,
    description: obj.description,
    entity:      obj.entity,
    entity_id:   obj.entityId,
    user_name:   obj.user?.name || 'System',
    user_role:   obj.user?.role || null,
    created_at:  obj.createdAt,
  };
};

// ============================================================
// DASHBOARD STATS
// ============================================================
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalBooks, activeIssues, overdueIssues,
      pendingFinesAgg, recentActivity, topBooks, categoryDistribution,
      totalStudents, totalStaff, pendingReservations,
      copiesAgg,
    ] = await Promise.all([
      Book.countDocuments({ isActive: true }),
      Issue.countDocuments({ status: 'issued' }),
      Issue.countDocuments({ status: 'overdue' }),
      Fine.aggregate([{ $match: { status: 'pending' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      ActivityLog.find().sort({ createdAt: -1 }).limit(10).populate('user', 'name role'),
      Book.find({ isActive: true }).sort({ timesBorrowed: -1 }).limit(5).populate('category', 'name'),
      Category.find({ isActive: true }).select('name color bookCount').sort({ bookCount: -1 }).limit(8),
      User.countDocuments({ isActive: true, role: 'student' }),
      User.countDocuments({ isActive: true, role: { $in: ['staff','admin'] } }),
      Reservation.countDocuments({ status: 'pending' }),
      Book.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: null, total: { $sum: '$totalCopies' }, avail: { $sum: '$availableCopies' } } },
      ]),
    ]);

    // Monthly issues for chart (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyRaw = await Issue.aggregate([
      { $match: { issueDate: { $gte: sixMonthsAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$issueDate' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      stats: {
        total_books:          totalBooks,
        books_issued:         activeIssues,
        overdue_books:        overdueIssues,
        pending_fines:        pendingFinesAgg[0]?.total || 0,
        total_students:       totalStudents,
        total_staff:          totalStaff,
        pending_reservations: pendingReservations,
        total_copies:         copiesAgg[0]?.total || 0,
        available_copies:     copiesAgg[0]?.avail  || 0,
      },
      // Flatten logs so frontend can access log.user_name / log.created_at
      recentActivity: recentActivity.map(l => ({
        id:          l.id,
        action:      l.action,
        description: l.description,
        user_name:   l.user?.name || 'System',
        created_at:  l.createdAt,
      })),
      // Flatten books so frontend can access book.times_borrowed
      topBooks: topBooks.map(b => ({
        id:            b.id,
        title:         b.title,
        author:        b.author,
        bookId:        b.bookId,
        times_borrowed: b.timesBorrowed,
        category:      b.category,
      })),
      // Chart keys expected by Recharts <Area dataKey="issues_count"> / <XAxis dataKey="month">
      monthlyActivity: monthlyRaw.map(m => ({ month: m._id, issues_count: m.count })),
      // Pie chart dataKey="book_count"
      categoryDistribution: categoryDistribution.map(c => ({
        id:         c.id,
        name:       c.name,
        color:      c.color,
        book_count: c.bookCount,
      })),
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

    res.json({ books: books.map(flattenBook), total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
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
    res.json({ book: flattenBook(book) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch book' });
  }
};

const createBook = async (req, res) => {
  try {
    const b = req.body;
    const title           = b.title;
    const author          = b.author;
    const isbn            = b.isbn;
    const category        = b.category || b.category_id || undefined;
    const publisher       = b.publisher;
    const edition         = b.edition;
    const language        = b.language || 'English';
    const totalCopies     = parseInt(b.totalCopies ?? b.total_copies) || 1;
    const shelfLocation   = b.shelfLocation || b.shelf_location;
    const description     = b.description;
    const coverUrl        = b.coverUrl || b.cover_url;
    const condition       = b.condition || 'good';
    const publicationYear = b.publicationYear || b.publication_year;
    const pages           = b.pages ? parseInt(b.pages) : undefined;
    const tags            = b.tags || [];
    const ebookUrl        = b.ebookUrl || b.ebook_url;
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
      ebookUrl:        ebookUrl || undefined,
      hasEbook:        !!ebookUrl,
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

    const b = req.body;
    const title           = b.title;
    const author          = b.author;
    const isbn            = b.isbn;
    // Accept category as id string, or category_id, or extract id from populated object
    let category          = b.category || b.category_id;
    if (typeof category === 'object' && category) category = category.id || category._id || undefined;
    const publisher       = b.publisher;
    const edition         = b.edition;
    const language        = b.language;
    const totalCopies     = b.totalCopies ?? b.total_copies;
    const shelfLocation   = b.shelfLocation ?? b.shelf_location;
    const description     = b.description;
    const coverUrl        = b.coverUrl ?? b.cover_url;
    const condition       = b.condition;
    const publicationYear = b.publicationYear ?? b.publication_year;
    const pages           = b.pages !== undefined && b.pages !== '' ? parseInt(b.pages) : undefined;
    const tags            = b.tags;
    const isActive        = b.isActive ?? b.is_active;
    const ebookUrl        = b.ebookUrl ?? b.ebook_url;

    // Adjust availableCopies proportionally if totalCopies changes
    if (totalCopies !== undefined && totalCopies !== null && totalCopies !== '') {
      const tc = parseInt(totalCopies);
      if (!isNaN(tc)) {
        const diff = tc - book.totalCopies;
        book.availableCopies = Math.max(0, book.availableCopies + diff);
        book.totalCopies = tc;
      }
    }

    if (ebookUrl !== undefined) {
      book.ebookUrl = ebookUrl || undefined;
      book.hasEbook = !!ebookUrl;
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
    res.json({ categories: categories.map(flattenCategory) });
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
    res.json({ users: users.map(flattenUser), total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

const createUser = async (req, res) => {
  try {
    const b = req.body;
    const name      = b.name;
    const email     = b.email;
    const password  = b.password;
    const role      = b.role || 'student';
    const studentId = b.studentId || b.student_id;
    const staffId   = b.staffId   || b.staff_id;
    const department = b.department;
    const phone     = b.phone;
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
    const b = req.body;
    const name       = b.name;
    const email      = b.email;
    const role       = b.role;
    const department = b.department;
    const phone      = b.phone;
    const isActive   = b.isActive   ?? b.is_active;
    const studentId  = b.studentId  ?? b.student_id;
    const staffId    = b.staffId    ?? b.staff_id;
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
      issuesByDay: issuesByDay.map(d => ({ date: d._id, count: d.count })),
      topBorrowers: topBorrowers.map(b => ({ name: b.name, student_id: b.studentId, role: b.role, borrow_count: b.borrow_count })),
      topBooks: topBooks.map(b => ({ title: b.title, author: b.author, borrow_count: b.timesBorrowed })),
      overdueStats: {
        total_overdue:       (overdueAgg[0]?.total_overdue || 0),
        total_fines_pending: (overdueAgg[0]?.total_fines   || 0),
      },
      fineCollection: fineCollection.map(d => ({ date: d._id, amount: d.amount })),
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
    res.json({ notifications: notifications.map(flattenNotifAdmin) });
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

    res.json({ issues: result.map(flattenIssueAdmin), total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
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

    res.json({ fines: fines.map(flattenFineAdmin) });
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
    res.json({ logs: logs.map(flattenLog), total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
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
