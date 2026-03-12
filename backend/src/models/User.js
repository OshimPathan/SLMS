/**
 * User Model
 * ─────────────────────────────────────────────────────────────────────────────
 * Collection : users
 *
 * Fields
 * ──────────────────────────────────────────────────────────────────────
 * userId       │ String  │ Human-readable ID  : USR-0001, USR-0042
 * name         │ String  │ Full display name
 * email        │ String  │ Unique login email
 * passwordHash │ String  │ bcrypt-hashed password
 * role         │ Enum    │ admin | staff | student
 * studentId    │ String  │ Unique, only for students  (e.g. STU-2024-001)
 * staffId      │ String  │ Unique, only for staff / admin (e.g. STF-001)
 * department   │ String  │ Academic department
 * phone        │ String  │ Contact phone
 * address      │ String  │ Mailing address
 * avatarUrl    │ String  │ Profile picture URL
 * isActive     │ Boolean │ Soft-delete / deactivation flag
 * emailVerified│ Boolean │ Whether email has been verified
 * lastLogin    │ Date    │ Timestamp of last successful login
 * ──────────────────────────────────────────────────────────────────────
 *
 * Indexes  :  email (unique), role, studentId (sparse), staffId (sparse)
 * ─────────────────────────────────────────────────────────────────────────────
 */
const mongoose = require('mongoose');
const Counter  = require('./Counter');

const userSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      unique: true,
      // auto-populated in pre('save') below
    },

    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [150, 'Name cannot exceed 150 characters'],
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
    },

    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,          // never returned in queries by default
    },

    role: {
      type: String,
      enum: {
        values: ['admin', 'staff', 'student'],
        message: 'Role must be admin, staff, or student',
      },
      default: 'student',
      index: true,
    },

    // ── Identifiers ──────────────────────────────────────────────────
    studentId: {
      type: String,
      unique: true,
      sparse: true,           // allows multiple null values
      trim: true,
      uppercase: true,
    },

    staffId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      uppercase: true,
    },

    // ── Profile ──────────────────────────────────────────────────────
    department:    { type: String, trim: true },
    phone:         { type: String, trim: true },
    address:       { type: String, trim: true },
    avatarUrl:     { type: String, trim: true },

    // ── Account flags ────────────────────────────────────────────────
    isActive:      { type: Boolean, default: true, index: true },
    emailVerified: { type: Boolean, default: false },
    lastLogin:     { type: Date },
  },
  {
    timestamps: true,           // adds createdAt + updatedAt
    collection: 'users',
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

// ── Auto-generate userId before first save ───────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isNew) return next();
  const seq  = await Counter.getNextSeq('user');
  this.userId = `USR-${String(seq).padStart(4, '0')}`;
  next();
});

// ── Text index for search ────────────────────────────────────────────────────
userSchema.index({ name: 'text', email: 'text' });

const User = mongoose.model('User', userSchema);
module.exports = User;
