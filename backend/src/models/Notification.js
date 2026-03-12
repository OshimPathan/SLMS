/**
 * Notification Model
 * ─────────────────────────────────────────────────────────────────────────────
 * Collection : notifications
 * In-app alert messages delivered to individual users.
 *
 * Fields
 * ──────────────────────────────────────────────────────────────────────
 * user         │ ObjectId│ Ref → User  (recipient)
 * title        │ String  │ Short heading  (e.g. "📚 Book Issued")
 * message      │ String  │ Full notification body (may contain \n)
 * type         │ Enum    │ issued|due_soon|overdue|returned|reserved|fine|general
 * relatedBook  │ ObjectId│ Ref → Book  (optional — the book this is about)
 * relatedIssue │ ObjectId│ Ref → Issue (optional — the issue this is about)
 * isRead       │ Boolean │ Has the user opened/acknowledged this notification?
 * readAt       │ Date    │ Timestamp when it was marked read
 * ──────────────────────────────────────────────────────────────────────
 *
 * Indexes  :  user + isRead (compound), user + createdAt DESC
 * ─────────────────────────────────────────────────────────────────────────────
 */
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recipient user is required'],
      index: true,
    },

    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [255, 'Title too long'],
    },

    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
    },

    type: {
      type: String,
      enum: {
        values: ['issued', 'due_soon', 'overdue', 'returned', 'reserved', 'fine', 'general', 'suggestion'],
        message: 'Invalid notification type',
      },
      default: 'general',
    },

    relatedBook:  { type: mongoose.Schema.Types.ObjectId, ref: 'Book',  default: null },
    relatedIssue: { type: mongoose.Schema.Types.ObjectId, ref: 'Issue', default: null },

    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
  },
  {
    timestamps: true,
    collection: 'notifications',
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

notificationSchema.index({ user: 1, isRead:   1 });
notificationSchema.index({ user: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
module.exports = Notification;
