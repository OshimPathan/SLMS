/**
 * ActivityLog Model
 * ─────────────────────────────────────────────────────────────────────────────
 * Collection : activity_logs
 * Immutable audit trail of every significant action taken in the system.
 * Logs are never updated or deleted — append-only.
 *
 * Fields
 * ──────────────────────────────────────────────────────────────────────
 * user        │ ObjectId│ Ref → User  (actor — null for system actions)
 * action      │ String  │ Verb:  LOGIN | LOGOUT | BOOK_CREATE | BOOK_UPDATE |
 *             │         │  ISSUE | RETURN | FINE_PAID | RESERVE | CANCEL |
 *             │         │  USER_CREATE | SETTINGS_UPDATE | REPORT_EXPORT | …
 * entity      │ String  │ Resource type: 'Book' | 'Issue' | 'User' | 'Fine' | …
 * entityId    │ String  │ Human-readable ID of the resource (e.g. LIB-0042)
 * description │ String  │ Human-readable summary  (e.g. "Issued 'Dune' to USR-0007")
 * ipAddress   │ String  │ IPv4/IPv6 of the requester
 * userAgent   │ String  │ Browser / client string
 * metadata    │ Mixed   │ Extra structured data (diff before/after, etc.)
 * ──────────────────────────────────────────────────────────────────────
 *
 * Indexes  :  user, action, entity+entityId, createdAt DESC
 * ─────────────────────────────────────────────────────────────────────────────
 */
const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },

    action: {
      type: String,
      required: [true, 'Action is required'],
      trim: true,
      uppercase: true,
      index: true,
    },

    entity: {
      type: String,
      trim: true,
      index: true,
    },

    entityId: {
      type: String,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    ipAddress: {
      type: String,
      trim: true,
    },

    userAgent: {
      type: String,
      trim: true,
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'activity_logs',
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

activityLogSchema.index({ entity: 1, entityId: 1 });
activityLogSchema.index({ createdAt: -1 });

// Convenience static – fire-and-forget log creation
activityLogSchema.statics.log = function (fields) {
  return this.create(fields).catch((err) =>
    console.error('[ActivityLog] Failed to write log:', err.message)
  );
};

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
module.exports = ActivityLog;
