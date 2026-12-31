import mongoose from 'mongoose';

export const TASK_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const followUpTaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 160
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Candidate',
      default: null,
      index: true
    },
    dueDate: {
      type: Date,
      required: true,
      index: true
    },
    priority: {
      type: String,
      enum: TASK_PRIORITIES,
      default: 'Medium'
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ''
    },
    completed: {
      type: Boolean,
      default: false,
      index: true
    },
    completedAt: {
      type: Date,
      default: null
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Recruiter',
      required: true
    }
  },
  {
    timestamps: true
  }
);

export const FollowUpTask = mongoose.model('FollowUpTask', followUpTaskSchema);
