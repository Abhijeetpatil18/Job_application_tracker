const mongoose = require('mongoose');

// Allowed application statuses — single source of truth, reused by controllers/routes.
const STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

const jobApplicationSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [100, 'Job role cannot exceed 100 characters'],
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Job description cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: 'Status must be one of: Applied, Interview, Selected, Rejected',
      },
      default: 'Applied',
      required: [true, 'Application status is required'],
    },
  },
  {
    timestamps: true, // adds createdAt / updatedAt
  }
);

// Speeds up search/filter queries and keeps the list sorted newest-first.
jobApplicationSchema.index({ owner: 1, appliedDate: -1 });

// Reuse the model if it was already registered (avoids OverwriteModelError on reload).
const JobApplication =
  mongoose.models.JobApplication ||
  mongoose.model('JobApplication', jobApplicationSchema);

module.exports = { JobApplication, STATUSES, jobApplicationSchema };
