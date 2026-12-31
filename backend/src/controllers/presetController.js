import { FilterPreset } from '../models/FilterPreset.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listPresets = asyncHandler(async (req, res) => {
  const presets = await FilterPreset.find({ owner: req.recruiter._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  return sendSuccess(res, { presets }, 'Filter presets retrieved successfully.');
});

export const createPreset = asyncHandler(async (req, res) => {
  const { name, filters = {} } = req.body;
  const preset = await FilterPreset.create({
    name,
    filters: {
      search: String(filters.search || ''),
      status: String(filters.status || 'all'),
      location: String(filters.location || 'all'),
      expRange: String(filters.expRange || 'all'),
      ctcRange: String(filters.ctcRange || 'all'),
      minRating: String(filters.minRating || 'all'),
      favoriteOnly: Boolean(filters.favoriteOnly)
    },
    owner: req.recruiter._id
  });

  return sendSuccess(res, { preset }, 'Filter preset saved.', 201);
});

export const deletePreset = asyncHandler(async (req, res) => {
  const preset = await FilterPreset.findById(req.params.id);
  if (!preset) {
    throw new AppError('Filter preset not found.', 404);
  }
  if (preset.owner.toString() !== req.recruiter._id.toString() && req.recruiter.role !== 'admin') {
    throw new AppError('You can only delete your own presets.', 403);
  }

  await FilterPreset.deleteOne({ _id: preset._id });
  return sendSuccess(res, null, 'Filter preset deleted.');
});
