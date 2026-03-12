const mongoose = require('mongoose');
const Counter  = require('./Counter');

const bookSuggestionSchema = new mongoose.Schema(
  {
    suggestionNumber: {
      type: String,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      maxlength: [255, 'Title too long'],
    },
    author: {
      type: String,
      trim: true,
      maxlength: [255, 'Author field too long'],
    },
    isbn: {
      type: String,
      trim: true,
    },
    publisher: {
      type: String,
      trim: true,
    },
    reason: {
      type: String,
      trim: true,
      maxlength: [1000, 'Reason too long'],
    },
    category: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'approved', 'purchased', 'rejected'],
        message: 'Status must be pending, approved, purchased, or rejected',
      },
      default: 'pending',
      index: true,
    },
    adminNotes: {
      type: String,
      trim: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: { type: Date },
    purchasedAt: { type: Date },
    // Link to actual book once purchased/added
    fulfilledBook: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    upvotes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    upvoteCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    collection: 'book_suggestions',
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

bookSuggestionSchema.pre('save', async function (next) {
  if (!this.isNew) return next();
  const seq = await Counter.getNextSeq('suggestion');
  const year = new Date().getFullYear();
  this.suggestionNumber = `SUG-${year}-${String(seq).padStart(5, '0')}`;
  next();
});

bookSuggestionSchema.index({ status: 1, createdAt: -1 });
bookSuggestionSchema.index({ user: 1, status: 1 });

const BookSuggestion = mongoose.model('BookSuggestion', bookSuggestionSchema);
module.exports = BookSuggestion;
