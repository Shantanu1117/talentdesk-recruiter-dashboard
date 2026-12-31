import mongoose from 'mongoose';

export const CANDIDATE_STATUSES = [
  'New',
  'Shortlisted',
  'On Hold',
  'Interview Scheduled',
  'Hired',
  'Rejected'
];

export const CANDIDATE_SOURCES = [
  'Direct Application',
  'LinkedIn',
  'Referral',
  'Job Board',
  'Career Network',
  'Agency'
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: CANDIDATE_STATUSES,
      required: true
    },
    previousStatus: {
      type: String,
      default: null
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Recruiter'
    },
    changedByName: {
      type: String,
      default: 'System'
    },
    reason: {
      type: String,
      trim: true,
      maxlength: 300,
      default: ''
    },
    changedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const candidateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
      index: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      index: true
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: ''
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: ''
    },
    experience: {
      type: Number,
      required: true,
      min: 0,
      max: 50,
      index: true
    },
    currentCompany: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      index: true
    },
    currentDesignation: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    roleApplied: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Software Engineer',
      index: true
    },
    currentCTC: {
      type: Number,
      required: true,
      min: 0,
      max: 500,
      index: true
    },
    expectedCTC: {
      type: Number,
      min: 0,
      max: 600,
      default: 0
    },
    tenure: {
      type: Number,
      required: true,
      min: 0,
      max: 40
    },
    noticePeriod: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '30 Days'
    },
    reasonForChange: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },
    skills: {
      type: [String],
      default: []
    },
    education: {
      type: String,
      trim: true,
      maxlength: 200,
      default: ''
    },
    summary: {
      type: String,
      trim: true,
      maxlength: 1500,
      default: ''
    },
    resumeUrl: {
      type: String,
      trim: true,
      default: ''
    },
    source: {
      type: String,
      enum: CANDIDATE_SOURCES,
      default: 'Direct Application'
    },
    status: {
      type: String,
      enum: CANDIDATE_STATUSES,
      default: 'New',
      index: true
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
      index: true
    },
    favorite: {
      type: Boolean,
      default: false,
      index: true
    },
    tags: {
      type: [String],
      default: []
    },
    scorecard: {
      technicalSkills: { type: Number, min: 0, max: 5, default: 0 },
      communication: { type: Number, min: 0, max: 5, default: 0 },
      relevantExperience: { type: Number, min: 0, max: 5, default: 0 },
      problemSolving: { type: Number, min: 0, max: 5, default: 0 },
      overallFit: { type: Number, min: 0, max: 5, default: 0 },
      recommendation: {
        type: String,
        enum: ['Strong Yes', 'Yes', 'Neutral', 'No', 'Strong No', ''],
        default: ''
      },
      summary: { type: String, trim: true, maxlength: 1000, default: '' },
      updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Recruiter', default: null },
      updatedByName: { type: String, default: '' },
      updatedAt: { type: Date, default: null }
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: []
    },
    applicationDate: {
      type: Date,
      default: Date.now,
      index: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Recruiter'
    }
  },
  {
    timestamps: true
  }
);

candidateSchema.index({ name: 'text', currentCompany: 'text', currentDesignation: 'text', location: 'text', roleApplied: 'text' });

export const Candidate = mongoose.model('Candidate', candidateSchema);
