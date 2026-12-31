import mongoose from 'mongoose';

export const INTERVIEW_TYPES = ['Screening', 'Technical', 'HR', 'Managerial', 'Final Round'];
export const INTERVIEW_MODES = ['Online', 'Offline', 'Phone'];
export const INTERVIEW_STATUSES = ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'];

const interviewSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Candidate',
      required: true,
      index: true
    },
    scheduledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Recruiter',
      required: true
    },
    date: {
      type: Date,
      required: true,
      index: true
    },
    startTime: {
      type: String,
      required: true,
      trim: true
    },
    durationMinutes: {
      type: Number,
      default: 45,
      min: 15,
      max: 240
    },
    scheduledAt: {
      type: Date,
      required: true,
      index: true
    },
    type: {
      type: String,
      enum: INTERVIEW_TYPES,
      required: true
    },
    mode: {
      type: String,
      enum: INTERVIEW_MODES,
      required: true
    },
    meetingUrl: {
      type: String,
      trim: true,
      default: ''
    },
    location: {
      type: String,
      trim: true,
      default: ''
    },
    interviewerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    interviewerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: ''
    },
    interviewerRole: {
      type: String,
      trim: true,
      maxlength: 100,
      default: ''
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ''
    },
    feedback: {
      type: String,
      trim: true,
      maxlength: 1500,
      default: ''
    },
    technicalScore: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    communicationScore: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    recommendation: {
      type: String,
      enum: ['Strong Hire', 'Hire', 'Hold', 'No Hire', ''],
      default: ''
    },
    decision: {
      type: String,
      enum: ['Pending', 'Advance', 'Hold', 'Reject', ''],
      default: ''
    },
    status: {
      type: String,
      enum: INTERVIEW_STATUSES,
      default: 'Scheduled',
      index: true
    }
  },
  {
    timestamps: true
  }
);

export const Interview = mongoose.model('Interview', interviewSchema);
