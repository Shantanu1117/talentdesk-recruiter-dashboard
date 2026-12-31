import mongoose from 'mongoose';

const filterPresetSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60
    },
    filters: {
      search: { type: String, default: '' },
      status: { type: String, default: 'all' },
      location: { type: String, default: 'all' },
      expRange: { type: String, default: 'all' },
      ctcRange: { type: String, default: 'all' },
      minRating: { type: String, default: 'all' },
      favoriteOnly: { type: Boolean, default: false }
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Recruiter',
      required: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

export const FilterPreset = mongoose.model('FilterPreset', filterPresetSchema);
