import mongoose from 'mongoose';

export const NOTE_CATEGORIES = ['General', 'Screening', 'Technical', 'Compensation', 'Culture Fit'];

const candidateNoteSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Candidate',
      required: true,
      index: true
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Recruiter',
      required: true
    },
    authorName: {
      type: String,
      required: true,
      trim: true
    },
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 2000
    },
    category: {
      type: String,
      enum: NOTE_CATEGORIES,
      default: 'General'
    },
    isPrivate: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

export const CandidateNote = mongoose.model('CandidateNote', candidateNoteSchema);
