/**
 * Fine Model
 * ─────────────────────────────────────────────────────────────────────────────
 * Collection : fines
 * Financial record for every overdue penalty levied on a borrower.
 *
 * Fields
 * ──────────────────────────────────────────────────────────────────────
 * fineNumber  │ String  │ Human-readable ID : FIN-2024-00001
 * issue       │ ObjectId│ Ref → Issue  (the borrowing that triggered the fine)
 * return      │ ObjectId│ Ref → Return (the return transaction that created it)
 * user        │ ObjectId│ Ref → User   (the borrower who owes the fine)
 * amount      │ Number  │ Amount charged  (daysOverdue × finePerDay)
 * daysOverdue │ Number  │ How many days past the due date
 * reason      │ String  │ Human-readable explanation  e.g. "5 days × $5/day"
 * status      │ Enum    │ pending | paid | waived
 * paidAt      │ Date    │ Timestamp when payment was recorded
 * waivedBy    │ ObjectId│ Ref → User  (admin who waived)
 * waivedAt    │ Date    │ When the waiver was applied
 * waiveReason │ String  │ Optional reason for waiver
 * ──────────────────────────────────────────────────────────────────────
 *
 * Indexes  :  fineNumber (unique), user, status
 * ─────────────────────────────────────────────────────────────────────────────
 */
const mongoose = require('mongoose');
const Counter  = require('./Counter');

const fineSchema = new mongoose.Schema(
  {
    fineNumber: {
      type: String,
      unique: true,
    },

    issue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Issue',
    },

    return: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Return',
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },

    amount: {
      type: Number,
      required: [true, 'Fine amount is required'],
      min: [0, 'Amount cannot be negative'],
    },

    daysOverdue: { type: Number, default: 0, min: 0 },

    reason: { type: String, trim: true },

    status: {
      type: String,
      enum: {
        values: ['pending', 'paid', 'waived'],
        message: 'Status must be pending, paid, or waived',
      },
      default: 'pending',
      index: true,
    },

    // ── Payment ───────────────────────────────────────────────────────
    paidAt: { type: Date },

    // ── Waiver ────────────────────────────────────────────────────────
    waivedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    waivedAt:    { type: Date },
    waiveReason: { type: String, trim: true },
  },
  {
    timestamps: true,
    collection: 'fines',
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

fineSchema.pre('save', async function (next) {
  if (!this.isNew) return next();
  const seq       = await Counter.getNextSeq('fine');
  const year      = new Date().getFullYear();
  this.fineNumber = `FIN-${year}-${String(seq).padStart(5, '0')}`;
  next();
});

const Fine = mongoose.model('Fine', fineSchema);
module.exports = Fine;
