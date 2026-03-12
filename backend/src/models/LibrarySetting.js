/**
 * LibrarySetting Model
 * ─────────────────────────────────────────────────────────────────────────────
 * Collection : library_settings
 * Key-value store for runtime-configurable library rules.
 * All values are stored as strings; the application layer casts them.
 *
 * Default settings seeded by seed.js:
 * ─────────────────────────────────────────────────────────────────────────────
 * Key                      │ Default │ Description
 * ─────────────────────────┼─────────┼──────────────────────────────────────
 * fine_per_day             │ 0.50    │ Fine amount (USD) charged per overdue day
 * max_borrow_days          │ 14      │ Default loan period in days
 * max_renewals             │ 2       │ How many times a patron can renew a book
 * renewal_days             │ 7       │ Days added per renewal
 * reservation_expiry_days  │ 3       │ Days before an uncollected reservation expires
 * max_books_per_student    │ 3       │ Max simultaneous borrows for students
 * max_books_per_staff      │ 5       │ Max simultaneous borrows for staff
 * overdue_reminder_days    │ 1       │ Days before due date to send reminder
 * library_name             │ SmartLib│ Display name used in notifications/reports
 * library_email            │ (empty) │ Reply-to address for notification mails
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Fields
 * ──────────────────────────────────────────────────────────────────────
 * settingKey   │ String  │ Unique snake_case key   (e.g. fine_per_day)
 * settingValue │ String  │ Value stored as string  (cast in app code)
 * description  │ String  │ Human-readable explanation
 * updatedBy    │ ObjectId│ Ref → User  (last admin who changed this)
 * ──────────────────────────────────────────────────────────────────────
 * ─────────────────────────────────────────────────────────────────────────────
 */
const mongoose = require('mongoose');

const librarySettingSchema = new mongoose.Schema(
  {
    settingKey: {
      type: String,
      required: [true, 'Setting key is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },

    settingValue: {
      type: String,
      required: [true, 'Setting value is required'],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'library_settings',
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

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Get a setting value by key.
 * Returns the string value or `defaultValue` if not found.
 */
librarySettingSchema.statics.get = async function (key, defaultValue = null) {
  const doc = await this.findOne({ settingKey: key }).lean();
  return doc ? doc.settingValue : defaultValue;
};

/**
 * Get a numeric setting.
 */
librarySettingSchema.statics.getNumber = async function (key, defaultValue = 0) {
  const val = await this.get(key, String(defaultValue));
  return parseFloat(val);
};

/**
 * Set / upsert a setting value.
 */
librarySettingSchema.statics.set = async function (key, value, updatedBy = null) {
  return this.findOneAndUpdate(
    { settingKey: key },
    { settingValue: String(value), updatedBy },
    { new: true, upsert: true, runValidators: true }
  );
};

const LibrarySetting = mongoose.model('LibrarySetting', librarySettingSchema);
module.exports = LibrarySetting;
