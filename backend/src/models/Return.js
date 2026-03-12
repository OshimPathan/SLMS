/**
 * Return Model
 * ─────────────────────────────────────────────────────────────────────────────
 * Collection : returns
 * Detailed record created each time a book is physically returned.
 *
 * Fields
 * ──────────────────────────────────────────────────────────────────────
 * returnNumber    │ String  │ Human-readable ID : RET-2024-00001
 * issue           │ ObjectId│ Ref → Issue  (the original borrowing record)
 * returnedByUser  │ ObjectId│ Ref → User   (the borrower returning the book)
 * acceptedBy      │ ObjectId│ Ref → User   (staff / admin who accepted it)
 * returnDate      │ Date    │ When the book was physically received back
 * dueDate         │ Date    │ Copy of the due date from the issue (for reporting)
 * daysOverdue     │ Number  │ max(0, returnDate - dueDate) in days
 * fineAmount      │ Number  │ Total fine charged  (daysOverdue × finePerDay)
 * fineCollected   │ Number  │ Amount actually collected (may differ from charged)
 * bookCondition   │ Enum    │ excellent|good|fair|poor|damaged  at time of return
 * notes           │ String  │ Staff notes about the return condition
 * ──────────────────────────────────────────────────────────────────────
 *
 * Indexes  :  returnNumber (unique), issue
 * ─────────────────────────────────────────────────────────────────────────────
 */
const mongoose = require('mongoose');
const Counter  = require('./Counter');

const returnSchema = new mongoose.Schema(
  {
    returnNumber: {
      type: String,
      unique: true,
    },

    issue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Issue',
      required: [true, 'Issue reference is required'],
      index: true,
    },

    returnedByUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Returning user reference is required'],
    },

    acceptedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Accepting staff reference is required'],
    },

    returnDate: { type: Date, default: Date.now, required: true },
    dueDate:    { type: Date, required: true },

    daysOverdue:    { type: Number, default: 0, min: 0 },
    fineAmount:     { type: Number, default: 0, min: 0 },
    fineCollected:  { type: Number, default: 0, min: 0 },

    bookCondition: {
      type: String,
      enum: ['excellent', 'good', 'fair', 'poor', 'damaged'],
      default: 'good',
    },

    notes: { type: String, trim: true },
  },
  {
    timestamps: true,
    collection: 'returns',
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

returnSchema.pre('save', async function (next) {
  if (!this.isNew) return next();
  const seq          = await Counter.getNextSeq('return');
  const year         = new Date().getFullYear();
  this.returnNumber  = `RET-${year}-${String(seq).padStart(5, '0')}`;
  next();
});

const Return = mongoose.model('Return', returnSchema);
module.exports = Return;
