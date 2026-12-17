const mongoose = require('mongoose');

const APPLICATION_STATUSES = ['Applied', 'Under Review', 'Shortlisted', 'Rejected', 'Hired'];
const FINAL_STATUSES = ['Rejected', 'Hired'];

const applicationResumeSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    resume: {
      type: applicationResumeSchema,
      required: [true, 'A resume is required to apply'],
    },
    coverLetter: {
      type: String,
      trim: true,
      maxlength: [3000, 'Cover letter cannot exceed 3000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Invalid application status',
      },
      default: 'Applied',
    },
  },
  {
    timestamps: { createdAt: 'appliedAt', updatedAt: 'updatedAt' },
  }
);

// Prevent duplicate applications from the same candidate for the same job
applicationSchema.index({ candidate: 1, job: 1 }, { unique: true });
applicationSchema.index({ job: 1, status: 1, appliedAt: -1 });
applicationSchema.index({ candidate: 1, appliedAt: -1 });

module.exports = mongoose.model('Application', applicationSchema);
module.exports.APPLICATION_STATUSES = APPLICATION_STATUSES;
module.exports.FINAL_STATUSES = FINAL_STATUSES;
