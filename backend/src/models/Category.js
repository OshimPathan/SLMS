/**
 * Category Model
 * ─────────────────────────────────────────────────────────────────────────────
 * Collection : categories
 *
 * Fields
 * ──────────────────────────────────────────────────────────────────────
 * name       │ String  │ Unique display name  (e.g. "Computer Science")
 * slug       │ String  │ URL-safe identifier  (e.g. "computer-science")
 * description│ String  │ Short description
 * color      │ String  │ Hex colour for UI badge   e.g. "#3b82f6"
 * icon       │ String  │ Lucide-react icon name    e.g. "Monitor"
 * bookCount  │ Number  │ Denormalised count (updated on book add/remove)
 * isActive   │ Boolean │ Soft-delete flag
 * createdBy  │ ObjectId│ Ref → User who created the category
 * ──────────────────────────────────────────────────────────────────────
 *
 * Indexes  :  name (unique), slug (unique)
 * ─────────────────────────────────────────────────────────────────────────────
 */
const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },

    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: { type: String, trim: true },

    color: {
      type: String,
      default: '#6366f1',
      match: [/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex code'],
    },

    icon: { type: String, default: 'Book', trim: true },

    bookCount: { type: Number, default: 0, min: 0 },

    isActive: { type: Boolean, default: true },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    collection: 'categories',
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

// Auto-generate slug from name before first save
categorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  }
  next();
});

const Category = mongoose.model('Category', categorySchema);
module.exports = Category;
