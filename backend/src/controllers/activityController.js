import { ActivityLog } from '../models/ActivityLog.js';
import { Candidate } from '../models/Candidate.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listActivity = asyncHandler(async (req, res) => {
  const { category, limit = 30, page = 1 } = req.query;
  const filter = {};
  if (category && category !== 'all') {
    filter.category = category;
  }

  const limitNum = Math.min(100, Math.max(1, Number(limit) || 30));
  const pageNum = Math.max(1, Number(page) || 1);
  const skip = (pageNum - 1) * limitNum;

  const [activities, total] = await Promise.all([
    ActivityLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    ActivityLog.countDocuments(filter)
  ]);

  return sendSuccess(
    res,
    { activities },
    'Activity logs retrieved successfully.',
    200,
    { page: pageNum, limit: limitNum, total, totalPages: Math.max(1, Math.ceil(total / limitNum)) }
  );
});

export const listCandidateActivity = asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id).select('_id');
  if (!candidate) {
    throw new AppError('Candidate not found.', 404);
  }

  const activities = await ActivityLog.find({ candidate: candidate._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return sendSuccess(res, { activities }, 'Candidate activity retrieved successfully.');
});
