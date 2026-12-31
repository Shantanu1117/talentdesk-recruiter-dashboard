import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Candidate',
      default: null,
      index: true
    },
    candidateName: {
      type: String,
      trim: true,
      default: ''
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Recruiter',
      default: null
    },
    actorName: {
      type: String,
      trim: true,
      default: 'System'
    },
    action: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      enum: ['candidate', 'status', 'interview', 'note', 'auth'],
      default: 'candidate',
      index: true
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

activityLogSchema.index({ createdAt: -1 });

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
