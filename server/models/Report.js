const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      required: [true, 'Please provide a reason for reporting'],
      trim: true,
      maxlength: [300, 'Reason cannot exceed 300 characters'],
    },
    details: {
      type: String,
      trim: true,
      maxlength: [800, 'Details cannot exceed 800 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Reviewed', 'Dismissed'],
      default: 'Pending',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

reportSchema.index({ book: 1, user: 1 });

module.exports = mongoose.model('Report', reportSchema);
