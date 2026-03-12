/**
 * Issue Model
 * ─────────────────────────────────────────────────────────────────────────────
 * Collection : issues
 * Records every book-borrowing transaction in the system.
 *
 * Fields
 * ──────────────────────────────────────────────────────────────────────
 * issueNumber  │ String  │ Human-readable ID  : ISS-2024-00001
 * book         │ ObjectId│ Ref → Book
 * user         │ ObjectId│ Ref → User  (the borrower)
 * issuedBy     │ ObjectId│ Ref → User  (the staff / admin who issued)
 * issueDate    │ Date    │ When the book was physically handed over
 * dueDate      │ Date    │ Expected return date (issueDate + borrow days)
 * returnDate   │ Date    │ Actual return date (null while still out)
 * status       │ Enum    │ issued | returned | overdue | lost
 * notes        │ String  │ Free-text notes added at issue time
 * fineAmount   │ Number  │ Calculated fine (overdue days × fine-per-day)
 * finePaid     │ Boolean │ Has the fine been collected?
 * fineWaived   │ Boolean │ Has an admin waived the fine?
 * renewalCount │ Number  │ How many times the issue has been renewed (max 2)
 * ──────────────────────────────────────────────────────────────────────
 *
 * Indexes  :  issueNumber (unique), book, user, status, dueDate
 *
 * Business Rules (enforced in controller):
 *   • availableCopies must be > 0 before issuing
 *   • user must not exceed max-borrow limit
 *   • user must have no unpaid / unwaived overdue fines
 * ─────────────────────────────────────────────────────────────────────────────
 */
const mongoose = require('mongoose');
const Counter  = require('./Counter');

const issueSchema = new mongoose.Schema(
  {
    // ── Identifier ────────────────────────────────────────────────────
    issueNumber: {
      type: String,
      unique: true,
    },

    // ── Relationships ─────────────────────────────────────────────────
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Book reference is required'],
      index: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Borrower reference is required'],
      index: true,
    },

    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Issuing staff reference is required'],
    },

    // ── Dates ─────────────────────────────────────────────────────────
    issueDate:  { type: Date, default: Date.now, required: true },
    dueDate:    { type: Date, required: [true, 'Due date is required'], index: true },
    returnDate: { type: Date, default: null },

    // ── Status ────────────────────────────────────────────────────────
    status: {
      type: String,
      enum: {
        values: ['issued', 'returned', 'overdue', 'lost'],
        message: 'Invalid issue status',
      },
      default: 'issued',
      index: true,
    },

    notes: { type: String, trim: true },

    // ── Fine ──────────────────────────────────────────────────────────
    fineAmount: { type: Number, default: 0, min: 0 },
    finePaid:   { type: Boolean, default: false },
    fineWaived: { type: Boolean, default: false },

    // ── Renewal ───────────────────────────────────────────────────────
    renewalCount: { type: Number, default: 0, min: 0, max: 2 },
  },
  {
    timestamps: true,
    collection: 'issues',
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

// ── Virtual: days overdue (only meaningful while status = issued/overdue) ─────
issueSchema.virtual('daysOverdue').get(function () {
  if (this.status === 'returned') return 0;
  const diff = Date.now() - this.dueDate.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
});

issueSchema.virtual('isOverdue').get(function () {
  return this.status !== 'returned' && new Date() > this.dueDate;
});

// ── Auto-generate issueNumber before first save ──────────────────────────────
issueSchema.pre('save', async function (next) {
  if (!this.isNew) return next();
  const seq         = await Counter.getNextSeq('issue');
  const year        = new Date().getFullYear();
  this.issueNumber  = `ISS-${year}-${String(seq).padStart(5, '0')}`;
  next();
});

const Issue = mongoose.model('Issue', issueSchema);
module.exports = Issue;
