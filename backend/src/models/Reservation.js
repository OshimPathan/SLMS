/**
 * Reservation Model
 * ─────────────────────────────────────────────────────────────────────────────
 * Collection : reservations
 * Tracks a student's request to borrow a book that is currently unavailable
 * (or available — system sets status = 'ready' immediately if copies exist).
 *
 * Fields
 * ──────────────────────────────────────────────────────────────────────
 * reservationNumber│ String  │ Human-readable ID : RES-2024-00001
 * book             │ ObjectId│ Ref → Book
 * user             │ ObjectId│ Ref → User  (only students can reserve)
 * reservationDate  │ Date    │ When the reservation was made
 * expiryDate       │ Date    │ Reservation expires if not collected by this date
 * status           │ Enum    │ pending | ready | collected | cancelled | expired
 * notifiedAt       │ Date    │ When the 'ready' notification was sent
 * collectedAt      │ Date    │ When the student actually picked it up
 * cancelledAt      │ Date    │ When the reservation was cancelled
 * cancelReason     │ String  │ Reason for cancellation
 * notes            │ String  │ Any staff notes
 * ──────────────────────────────────────────────────────────────────────
 *
 * Indexes  :  reservationNumber (unique), book, user, status
 *
 * Constraints (enforced in controller):
 *   • A user cannot have two active reservations for the same book
 *   • A user cannot reserve a book they currently have issued
 * ─────────────────────────────────────────────────────────────────────────────
 */
const mongoose = require('mongoose');
const Counter  = require('./Counter');

const reservationSchema = new mongoose.Schema(
  {
    reservationNumber: {
      type: String,
      unique: true,
    },

    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Book reference is required'],
      index: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },

    reservationDate: { type: Date, default: Date.now },

    expiryDate: {
      type: Date,
      required: [true, 'Expiry date is required'],
    },

    status: {
      type: String,
      enum: {
        values: ['pending', 'ready', 'collected', 'cancelled', 'expired'],
        message: 'Invalid reservation status',
      },
      default: 'pending',
      index: true,
    },

    notifiedAt:  { type: Date },
    collectedAt: { type: Date },
    cancelledAt: { type: Date },
    cancelReason:{ type: String, trim: true },
    notes:       { type: String, trim: true },
  },
  {
    timestamps: true,
    collection: 'reservations',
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

// Compound index to prevent duplicate active reservations
reservationSchema.index(
  { book: 1, user: 1, status: 1 },
  { name: 'unique_active_reservation' }
);

reservationSchema.pre('save', async function (next) {
  if (!this.isNew) return next();
  const seq              = await Counter.getNextSeq('reservation');
  const year             = new Date().getFullYear();
  this.reservationNumber = `RES-${year}-${String(seq).padStart(5, '0')}`;
  next();
});

const Reservation = mongoose.model('Reservation', reservationSchema);
module.exports = Reservation;
