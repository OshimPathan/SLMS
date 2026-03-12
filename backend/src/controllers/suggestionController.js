const BookSuggestion = require('../models/BookSuggestion');
const Book           = require('../models/Book');
const Notification   = require('../models/Notification');
const User           = require('../models/User');
const ActivityLog    = require('../models/ActivityLog');
const QRCode         = require('qrcode');
const Category       = require('../models/Category');

const log = (userId, action, entity, entityId, description) =>
  ActivityLog.log({ user: userId, action, entity, entityId: String(entityId || ''), description });

// ============================================================
// STUDENT: Create a book suggestion
// ============================================================
const createSuggestion = async (req, res) => {
  try {
    const { title, author, isbn, publisher, reason, category, priority } = req.body;
    if (!title) return res.status(400).json({ error: 'Book title is required' });

    const suggestion = await BookSuggestion.create({
      user:      req.user.id,
      title:     title.trim(),
      author:    author?.trim() || undefined,
      isbn:      isbn?.trim() || undefined,
      publisher: publisher?.trim() || undefined,
      reason:    reason?.trim() || undefined,
      category:  category?.trim() || undefined,
      priority:  priority || 'medium',
    });

    // Notify all admins about the new suggestion
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    if (admins.length) {
      const notifDocs = admins.map(a => ({
        user:    a._id,
        title:   'New Book Suggestion',
        message: `${req.user.name} suggested: "${title}"${reason ? `\nReason: ${reason}` : ''}`,
        type:    'suggestion',
      }));
      await Notification.insertMany(notifDocs, { ordered: false });
    }

    await log(req.user.id, 'SUGGESTION_CREATED', 'BookSuggestion', suggestion.suggestionNumber,
      `Suggested book: "${title}"`);

    res.status(201).json({ message: 'Suggestion submitted successfully', suggestion });
  } catch (err) {
    console.error('Create suggestion error:', err);
    res.status(500).json({ error: 'Failed to submit suggestion' });
  }
};

// ============================================================
// STUDENT: Get my suggestions
// ============================================================
const getMySuggestions = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = { user: req.user.id };
    if (status) filter.status = status;

    const [suggestions, total] = await Promise.all([
      BookSuggestion.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('fulfilledBook', 'title bookId'),
      BookSuggestion.countDocuments(filter),
    ]);

    res.json({ suggestions, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch suggestions' });
  }
};

// ============================================================
// STUDENT: Upvote a suggestion
// ============================================================
const upvoteSuggestion = async (req, res) => {
  try {
    const suggestion = await BookSuggestion.findById(req.params.id);
    if (!suggestion) return res.status(404).json({ error: 'Suggestion not found' });

    const userId = req.user.id;
    const already = suggestion.upvotes.some(u => u.toString() === userId);

    if (already) {
      suggestion.upvotes = suggestion.upvotes.filter(u => u.toString() !== userId);
    } else {
      suggestion.upvotes.push(userId);
    }
    suggestion.upvoteCount = suggestion.upvotes.length;
    await suggestion.save();

    res.json({
      message: already ? 'Upvote removed' : 'Upvoted',
      upvoteCount: suggestion.upvoteCount,
      upvoted: !already,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to upvote suggestion' });
  }
};

// ============================================================
// STUDENT: Get all suggestions (community view)
// ============================================================
const getAllSuggestionsPublic = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const [suggestions, total] = await Promise.all([
      BookSuggestion.find(filter)
        .sort({ upvoteCount: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('user', 'name')
        .populate('fulfilledBook', 'title bookId'),
      BookSuggestion.countDocuments(filter),
    ]);

    res.json({ suggestions, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch suggestions' });
  }
};

// ============================================================
// ADMIN: Get all suggestions
// ============================================================
const getAdminSuggestions = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      const re = new RegExp(search, 'i');
      filter.$or = [{ title: re }, { author: re }, { category: re }];
    }

    const [suggestions, total, counts] = await Promise.all([
      BookSuggestion.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('user', 'name email studentId role')
        .populate('reviewedBy', 'name')
        .populate('fulfilledBook', 'title bookId'),
      BookSuggestion.countDocuments(filter),
      BookSuggestion.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const statusCounts = {};
    counts.forEach(c => { statusCounts[c._id] = c.count; });

    res.json({
      suggestions,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
      statusCounts,
    });
  } catch (err) {
    console.error('Admin suggestions error:', err);
    res.status(500).json({ error: 'Failed to fetch suggestions' });
  }
};

// ============================================================
// ADMIN: Update suggestion status
// ============================================================
const updateSuggestionStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    if (!status) return res.status(400).json({ error: 'Status is required' });

    const suggestion = await BookSuggestion.findById(req.params.id);
    if (!suggestion) return res.status(404).json({ error: 'Suggestion not found' });

    suggestion.status     = status;
    suggestion.adminNotes = adminNotes || suggestion.adminNotes;
    suggestion.reviewedBy = req.user.id;
    suggestion.reviewedAt = new Date();

    await suggestion.save();

    // Notify the user who made the suggestion
    let notifMessage = '';
    if (status === 'approved') {
      notifMessage = `Your book suggestion "${suggestion.title}" has been approved! We will purchase it soon.`;
    } else if (status === 'rejected') {
      notifMessage = `Your book suggestion "${suggestion.title}" was not approved.${adminNotes ? `\nReason: ${adminNotes}` : ''}`;
    } else if (status === 'purchased') {
      notifMessage = `Great news! The book "${suggestion.title}" you suggested has been purchased and will be available soon!`;
    }

    if (notifMessage) {
      await Notification.create({
        user:    suggestion.user,
        title:   `Book Suggestion ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        message: notifMessage,
        type:    'suggestion',
      });
    }

    await log(req.user.id, 'SUGGESTION_REVIEWED', 'BookSuggestion', suggestion.suggestionNumber,
      `${status} suggestion: "${suggestion.title}"`);

    res.json({ message: `Suggestion ${status}`, suggestion });
  } catch (err) {
    console.error('Update suggestion error:', err);
    res.status(500).json({ error: 'Failed to update suggestion' });
  }
};

// ============================================================
// ADMIN: Fulfill suggestion (create book from suggestion)
// ============================================================
const fulfillSuggestion = async (req, res) => {
  try {
    const suggestion = await BookSuggestion.findById(req.params.id);
    if (!suggestion) return res.status(404).json({ error: 'Suggestion not found' });

    const {
      title, author, isbn, category, publisher, edition, language = 'English',
      totalCopies = 1, shelfLocation, description, coverUrl, condition = 'good',
      publicationYear, pages, tags, ebookUrl,
    } = req.body;

    const qrData = JSON.stringify({ title: title || suggestion.title, author: author || suggestion.author, isbn: isbn || '' });
    const qrCode = await QRCode.toDataURL(qrData);

    const book = await Book.create({
      title:           title || suggestion.title,
      author:          author || suggestion.author,
      isbn:            isbn || suggestion.isbn || undefined,
      category:        category || undefined,
      publisher:       publisher || suggestion.publisher || undefined,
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

    if (category) {
      await Category.findByIdAndUpdate(category, { $inc: { bookCount: 1 } });
    }

    // Update suggestion
    suggestion.status        = 'purchased';
    suggestion.purchasedAt   = new Date();
    suggestion.fulfilledBook = book._id;
    suggestion.reviewedBy    = req.user.id;
    suggestion.reviewedAt    = new Date();
    await suggestion.save();

    // Notify the user and all upvoters
    const notifyUsers = new Set([suggestion.user.toString()]);
    suggestion.upvotes.forEach(u => notifyUsers.add(u.toString()));

    const notifDocs = Array.from(notifyUsers).map(uid => ({
      user:        uid,
      title:       'Suggested Book Now Available!',
      message:     `The book "${book.title}" is now available in the library!\nBook ID: ${book.bookId}\nShelf: ${book.shelfLocation || 'TBD'}`,
      type:        'suggestion',
      relatedBook: book._id,
    }));
    await Notification.insertMany(notifDocs, { ordered: false });

    await log(req.user.id, 'SUGGESTION_FULFILLED', 'BookSuggestion', suggestion.suggestionNumber,
      `Fulfilled suggestion with book: "${book.title}" (${book.bookId})`);

    res.status(201).json({ message: 'Book created from suggestion', book, suggestion });
  } catch (err) {
    console.error('Fulfill suggestion error:', err);
    res.status(500).json({ error: 'Failed to fulfill suggestion' });
  }
};

// ============================================================
// PUBLIC: Get book availability details
// ============================================================
const getBookAvailability = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('category', 'name color');
    if (!book || !book.isActive) return res.status(404).json({ error: 'Book not found' });

    // If no copies available, find expected return date
    let expectedAvailableDate = null;
    if (book.availableCopies === 0) {
      const Issue = require('../models/Issue');
      const earliestIssue = await Issue.findOne({
        book: book._id,
        status: { $in: ['issued', 'overdue'] },
      }).sort({ dueDate: 1 }).select('dueDate');
      
      if (earliestIssue) {
        expectedAvailableDate = earliestIssue.dueDate;
      }
    }

    res.json({
      book: {
        id:              book.id,
        bookId:          book.bookId,
        title:           book.title,
        author:          book.author,
        isbn:            book.isbn,
        category:        book.category,
        publisher:       book.publisher,
        edition:         book.edition,
        language:        book.language,
        totalCopies:     book.totalCopies,
        availableCopies: book.availableCopies,
        shelfLocation:   book.shelfLocation,
        description:     book.description,
        coverUrl:        book.coverUrl,
        condition:       book.condition,
        publicationYear: book.publicationYear,
        pages:           book.pages,
        tags:            book.tags,
        hasEbook:        book.hasEbook,
        ebookUrl:        book.ebookUrl,
        timesBorrowed:   book.timesBorrowed,
      },
      availability: {
        available:             book.availableCopies > 0,
        availableCopies:       book.availableCopies,
        totalCopies:           book.totalCopies,
        expectedAvailableDate,
      },
    });
  } catch (err) {
    console.error('Book availability error:', err);
    res.status(500).json({ error: 'Failed to fetch book availability' });
  }
};

module.exports = {
  createSuggestion,
  getMySuggestions,
  upvoteSuggestion,
  getAllSuggestionsPublic,
  getAdminSuggestions,
  updateSuggestionStatus,
  fulfillSuggestion,
  getBookAvailability,
};
