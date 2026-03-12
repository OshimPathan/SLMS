/**
 * Book Model
 * ─────────────────────────────────────────────────────────────────────────────
 * Collection : books
 *
 * Fields
 * ──────────────────────────────────────────────────────────────────────
 * bookId          │ String  │ Human-readable ID        : LIB-0001
 * title           │ String  │ Full title of the book
 * author          │ String  │ Author(s) name
 * isbn            │ String  │ ISBN-10 or ISBN-13 (unique, sparse)
 * category        │ ObjectId│ Ref → Category
 * publisher       │ String  │ Publishing house
 * edition         │ String  │ Edition label  (e.g. "4th")
 * language        │ String  │ Language of the book
 * totalCopies     │ Number  │ Total physical copies in library
 * availableCopies │ Number  │ Copies currently available for borrowing
 * shelfLocation   │ String  │ Physical location  (e.g. "A-101")
 * description     │ String  │ Short synopsis / notes
 * coverUrl        │ String  │ URL to cover image
 * qrCode          │ String  │ Base-64 data-URL of QR code image
 * condition       │ Enum    │ excellent|good|fair|poor|damaged
 * publicationYear │ String  │ Four-digit year  (e.g. "2023")
 * pages           │ Number  │ Number of pages
 * tags            │ [String]│ Searchable keyword tags
 * isActive        │ Boolean │ Soft-delete flag
 * timesBorrowed   │ Number  │ Running borrow counter
 * addedBy         │ ObjectId│ Ref → User (admin who added)
 * ──────────────────────────────────────────────────────────────────────
 *
 * Indexes  :  bookId (unique), isbn (unique sparse),
 *             text index on title+author, category, availableCopies
 * ─────────────────────────────────────────────────────────────────────────────
 */
const mongoose = require('mongoose');
const Counter  = require('./Counter');

const bookSchema = new mongoose.Schema(
  {
    // ── Primary identifier ────────────────────────────────────────────
    bookId: {
      type: String,
      unique: true,
      // auto-populated via pre('save')
    },

    // ── Bibliographic info ────────────────────────────────────────────
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      maxlength: [255, 'Title too long'],
    },

    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
      maxlength: [255, 'Author field too long'],
    },

    isbn: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      // supports ISBN-10 (10 chars) and ISBN-13 (13 chars + dashes)
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      index: true,
    },

    publisher:       { type: String, trim: true },
    edition:         { type: String, trim: true },
    language:        { type: String, trim: true, default: 'English' },

    // ── Inventory ─────────────────────────────────────────────────────
    totalCopies: {
      type: Number,
      required: true,
      default: 1,
      min: [0, 'Total copies cannot be negative'],
    },

    availableCopies: {
      type: Number,
      default: 1,
      min: [0, 'Available copies cannot be negative'],
      index: true,
    },

    shelfLocation: { type: String, trim: true, uppercase: true },

    // ── Content ───────────────────────────────────────────────────────
    description:     { type: String, trim: true },
    coverUrl:        { type: String, trim: true },
    qrCode:          { type: String },          // base64 data-URL

    condition: {
      type: String,
      enum: {
        values: ['excellent', 'good', 'fair', 'poor', 'damaged'],
        message: 'Invalid condition value',
      },
      default: 'good',
    },

    publicationYear: {
      type: String,
      trim: true,
      match: [/^\d{4}$/, 'Publication year must be a 4-digit year'],
    },

    pages: { type: Number, min: 1 },

    tags: { type: [String], default: [] },

    // ── E-Book / Digital ──────────────────────────────────────────────
    ebookUrl:     { type: String, trim: true },   // URL to downloadable PDF
    hasEbook:     { type: Boolean, default: false },

    // ── Metrics ───────────────────────────────────────────────────────
    isActive:     { type: Boolean, default: true, index: true },
    timesBorrowed:{ type: Number, default: 0, min: 0 },

    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    collection: 'books',
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        ret.id = ret._id;
        delete ret._id; delete ret.__v;
        return ret;
      },
    },
  }
);

// ── Auto-generate bookId before first save ───────────────────────────────────
bookSchema.pre('save', async function (next) {
  if (!this.isNew) return next();
  const seq   = await Counter.getNextSeq('book');
  this.bookId = `LIB-${String(seq).padStart(4, '0')}`;
  next();
});

// ── Full-text search index ───────────────────────────────────────────────────
bookSchema.index(
  { title: 'text', author: 'text', isbn: 'text', tags: 'text' },
  { weights: { title: 5, author: 3, isbn: 4, tags: 1 }, name: 'book_text_search' }
);

const Book = mongoose.model('Book', bookSchema);
module.exports = Book;
