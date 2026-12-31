import { getDashboardAnalytics, getDashboardOverview } from '../services/analyticsService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getOverview = asyncHandler(async (req, res) => {
  const data = await getDashboardOverview({ days: req.query.days });
  return sendSuccess(res, data, 'Dashboard overview retrieved successfully.');
});

export const getAnalytics = asyncHandler(async (req, res) => {
  const data = await getDashboardAnalytics({ days: req.query.days });
  return sendSuccess(res, data, 'Dashboard analytics retrieved successfully.');
});
