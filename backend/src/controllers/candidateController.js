import { Candidate } from '../models/Candidate.js';
import { Interview } from '../models/Interview.js';
import { CandidateNote } from '../models/CandidateNote.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { FollowUpTask } from '../models/FollowUpTask.js';
import { logActivity } from '../services/activityService.js';
import { generateCandidateResumePdf } from '../utils/resumeGenerator.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const pickCandidateFields = (body) => {
  const allowed = [
    'name',
    'email',
    'phone',
    'location',
    'linkedinUrl',
    'portfolioUrl',
    'experience',
    'currentCompany',
    'currentDesignation',
    'roleApplied',
    'currentCTC',
    'expectedCTC',
    'tenure',
    'noticePeriod',
    'reasonForChange',
    'skills',
    'education',
    'summary',
    'resumeUrl',
    'source',
    'status',
    'rating',
    'favorite',
    'tags',
    'applicationDate'
  ];

  const payload = {};
  for (const field of allowed) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }

  if (Array.isArray(payload.skills)) {
    payload.skills = [...new Set(payload.skills.map((s) => String(s).trim()).filter(Boolean))];
  }

  if (Array.isArray(payload.tags)) {
    payload.tags = [...new Set(payload.tags.map((t) => String(t).trim()).filter(Boolean))];
  }

  return payload;
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const listCandidates = asyncHandler(async (req, res) => {
  const {
    search = '',
    status = '',
    location = '',
    source = '',
    role = '',
    favorite = '',
    minRating,
    minExp,
    maxExp,
    minCTC,
    maxCTC,
    sortBy = 'applicationDate',
    sortOrder = 'desc',
    page = 1,
    limit = 10
  } = req.query;

  const filter = {};

  if (search && String(search).trim()) {
    const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [
      { name: regex },
      { email: regex },
      { currentCompany: regex },
      { currentDesignation: regex },
      { location: regex },
      { roleApplied: regex },
      { skills: regex },
      { tags: regex }
    ];
  }

  if (status && status !== 'all') {
    const statuses = String(status).split(',').map((s) => s.trim()).filter(Boolean);
    filter.status = statuses.length === 1 ? statuses[0] : { $in: statuses };
  }

  if (location && location !== 'all') {
    filter.location = new RegExp(`^${escapeRegex(String(location).trim())}$`, 'i');
  }

  if (source && source !== 'all') {
    filter.source = String(source).trim();
  }

  if (role && role !== 'all') {
    filter.roleApplied = new RegExp(escapeRegex(String(role).trim()), 'i');
  }

  if (favorite === 'true') {
    filter.favorite = true;
  }

  if (minRating !== undefined && minRating !== '' && Number(minRating) > 0) {
    filter.rating = { $gte: Number(minRating) };
  }

  if (minExp !== undefined && minExp !== '') {
    filter.experience = { ...(filter.experience || {}), $gte: Number(minExp) };
  }
  if (maxExp !== undefined && maxExp !== '') {
    filter.experience = { ...(filter.experience || {}), $lte: Number(maxExp) };
  }

  if (minCTC !== undefined && minCTC !== '') {
    filter.currentCTC = { ...(filter.currentCTC || {}), $gte: Number(minCTC) };
  }
  if (maxCTC !== undefined && maxCTC !== '') {
    filter.currentCTC = { ...(filter.currentCTC || {}), $lte: Number(maxCTC) };
  }

  const sortAllowList = {
    name: 'name',
    experience: 'experience',
    currentCTC: 'currentCTC',
    tenure: 'tenure',
    rating: 'rating',
    applicationDate: 'applicationDate',
    updatedAt: 'updatedAt',
    status: 'status'
  };

  const sortField = sortAllowList[sortBy] || 'applicationDate';
  const sortDir = sortOrder === 'asc' ? 1 : -1;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [candidates, total, distinctLocations, distinctRoles] = await Promise.all([
    Candidate.find(filter)
      .sort({ [sortField]: sortDir, _id: 1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Candidate.countDocuments(filter),
    Candidate.distinct('location'),
    Candidate.distinct('roleApplied')
  ]);

  return sendSuccess(
    res,
    {
      candidates,
      filters: {
        locations: distinctLocations.filter(Boolean).sort(),
        roles: distinctRoles.filter(Boolean).sort()
      }
    },
    'Candidates retrieved successfully.',
    200,
    {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum))
    }
  );
});

export const getCandidateById = asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id).lean();
  if (!candidate) {
    throw new AppError('Candidate not found.', 404);
  }

  const [interviews, notes, activities, tasks] = await Promise.all([
    Interview.find({ candidate: candidate._id }).sort({ scheduledAt: -1 }).lean(),
    CandidateNote.find({ candidate: candidate._id }).sort({ createdAt: -1 }).lean(),
    ActivityLog.find({ candidate: candidate._id }).sort({ createdAt: -1 }).limit(30).lean(),
    FollowUpTask.find({ candidate: candidate._id }).sort({ completed: 1, dueDate: 1 }).lean()
  ]);

  return sendSuccess(
    res,
    { candidate, interviews, notes, activities, tasks },
    'Candidate profile retrieved successfully.'
  );
});

export const createCandidate = asyncHandler(async (req, res) => {
  const payload = pickCandidateFields(req.body);
  const initialStatus = payload.status || 'New';

  const candidate = await Candidate.create({
    ...payload,
    status: initialStatus,
    applicationDate: payload.applicationDate || new Date(),
    createdBy: req.recruiter._id,
    statusHistory: [
      {
        status: initialStatus,
        previousStatus: null,
        changedBy: req.recruiter._id,
        changedByName: req.recruiter.name,
        reason: 'Candidate added to workspace',
        changedAt: new Date()
      }
    ]
  });

  await logActivity({
    candidate: candidate._id,
    candidateName: candidate.name,
    actor: req.recruiter._id,
    actorName: req.recruiter.name,
    action: 'candidate_added',
    category: 'candidate',
    description: `${req.recruiter.name} added ${candidate.name} (${candidate.currentDesignation} at ${candidate.currentCompany}).`,
    metadata: { status: initialStatus }
  });

  return sendSuccess(res, { candidate }, 'Candidate added successfully.', 201);
});

export const updateCandidate = asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id);
  if (!candidate) {
    throw new AppError('Candidate not found.', 404);
  }

  const previousStatus = candidate.status;
  const payload = pickCandidateFields(req.body);

  Object.assign(candidate, payload);

  if (payload.status && payload.status !== previousStatus) {
    candidate.statusHistory.push({
      status: payload.status,
      previousStatus,
      changedBy: req.recruiter._id,
      changedByName: req.recruiter.name,
      reason: req.body.statusReason || 'Status updated during profile edit',
      changedAt: new Date()
    });
  }

  await candidate.save();

  await logActivity({
    candidate: candidate._id,
    candidateName: candidate.name,
    actor: req.recruiter._id,
    actorName: req.recruiter.name,
    action: payload.status && payload.status !== previousStatus ? 'status_changed' : 'candidate_updated',
    category: payload.status && payload.status !== previousStatus ? 'status' : 'candidate',
    description:
      payload.status && payload.status !== previousStatus
        ? `${req.recruiter.name} updated ${candidate.name} and changed status from ${previousStatus} to ${candidate.status}.`
        : `${req.recruiter.name} updated ${candidate.name}'s profile details.`
  });

  return sendSuccess(res, { candidate }, 'Candidate updated successfully.');
});

export const updateCandidateStatus = asyncHandler(async (req, res) => {
  const { status, reason = '' } = req.body;
  const candidate = await Candidate.findById(req.params.id);

  if (!candidate) {
    throw new AppError('Candidate not found.', 404);
  }

  const previousStatus = candidate.status;
  if (previousStatus === status) {
    return sendSuccess(res, { candidate }, `Candidate is already marked as ${status}.`);
  }

  candidate.status = status;
  candidate.statusHistory.push({
    status,
    previousStatus,
    changedBy: req.recruiter._id,
    changedByName: req.recruiter.name,
    reason: reason || `Moved from ${previousStatus} to ${status}`,
    changedAt: new Date()
  });

  await candidate.save();

  const statusActionLabels = {
    Shortlisted: 'candidate_shortlisted',
    'On Hold': 'candidate_on_hold',
    Rejected: 'candidate_rejected',
    Hired: 'candidate_hired',
    'Interview Scheduled': 'candidate_interview_stage',
    New: 'candidate_moved_to_new'
  };

  await logActivity({
    candidate: candidate._id,
    candidateName: candidate.name,
    actor: req.recruiter._id,
    actorName: req.recruiter.name,
    action: statusActionLabels[status] || 'status_changed',
    category: 'status',
    description: `${req.recruiter.name} moved ${candidate.name} from ${previousStatus} to ${status}${reason ? ` — ${reason}` : '.'}`,
    metadata: { previousStatus, newStatus: status, reason }
  });

  return sendSuccess(res, { candidate }, `Candidate status updated to ${status}.`);
});

export const deleteCandidate = asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id);
  if (!candidate) {
    throw new AppError('Candidate not found.', 404);
  }

  const candidateName = candidate.name;
  await Promise.all([
    Candidate.deleteOne({ _id: candidate._id }),
    Interview.deleteMany({ candidate: candidate._id }),
    CandidateNote.deleteMany({ candidate: candidate._id }),
    FollowUpTask.deleteMany({ candidate: candidate._id })
  ]);

  await logActivity({
    candidate: null,
    candidateName,
    actor: req.recruiter._id,
    actorName: req.recruiter.name,
    action: 'candidate_deleted',
    category: 'candidate',
    description: `${req.recruiter.name} removed ${candidateName} from the workspace.`
  });

  return sendSuccess(res, null, 'Candidate deleted successfully.');
});

export const downloadCandidateResume = asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id).lean();
  if (!candidate) {
    throw new AppError('Candidate not found.', 404);
  }

  const pdfBuffer = generateCandidateResumePdf(candidate);
  const safeFileName = candidate.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const disposition = req.query.inline === 'true' ? 'inline' : 'attachment';

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `${disposition}; filename="${safeFileName}-resume.pdf"`);
  res.setHeader('Content-Length', pdfBuffer.length);
  return res.end(pdfBuffer);
});

export const evaluateCandidate = asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id);
  if (!candidate) {
    throw new AppError('Candidate not found.', 404);
  }

  const { rating, favorite, tags } = req.body;
  const changes = [];

  if (rating !== undefined) {
    candidate.rating = Number(rating);
    changes.push(`rated ${candidate.rating}/5`);
  }
  if (favorite !== undefined) {
    candidate.favorite = Boolean(favorite);
    changes.push(candidate.favorite ? 'starred' : 'unstarred');
  }
  if (Array.isArray(tags)) {
    candidate.tags = [...new Set(tags.map((t) => String(t).trim()).filter(Boolean))].slice(0, 8);
    changes.push('updated tags');
  }

  await candidate.save();

  if (changes.length > 0 && rating !== undefined) {
    await logActivity({
      candidate: candidate._id,
      candidateName: candidate.name,
      actor: req.recruiter._id,
      actorName: req.recruiter.name,
      action: 'candidate_evaluated',
      category: 'candidate',
      description: `${req.recruiter.name} ${changes.join(', ')} for ${candidate.name}.`
    });
  }

  return sendSuccess(res, { candidate }, 'Candidate evaluation saved.');
});

export const bulkUpdateCandidateStatus = asyncHandler(async (req, res) => {
  const { ids, status, reason = '' } = req.body;
  const candidates = await Candidate.find({ _id: { $in: ids } });

  if (candidates.length === 0) {
    throw new AppError('No matching candidates found.', 404);
  }

  let updatedCount = 0;
  for (const candidate of candidates) {
    if (candidate.status === status) continue;
    const previousStatus = candidate.status;
    candidate.status = status;
    candidate.statusHistory.push({
      status,
      previousStatus,
      changedBy: req.recruiter._id,
      changedByName: req.recruiter.name,
      reason: reason || `Bulk action moved candidate to ${status}`,
      changedAt: new Date()
    });
    await candidate.save();
    updatedCount += 1;
  }

  if (updatedCount > 0) {
    await logActivity({
      actor: req.recruiter._id,
      actorName: req.recruiter.name,
      action: 'bulk_status_update',
      category: 'status',
      description: `${req.recruiter.name} moved ${updatedCount} candidate${updatedCount === 1 ? '' : 's'} to ${status}.`,
      metadata: { count: updatedCount, status }
    });
  }

  return sendSuccess(
    res,
    { updatedCount, status },
    `${updatedCount} candidate${updatedCount === 1 ? '' : 's'} updated to ${status}.`
  );
});

export const updateCandidateScorecard = asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id);
  if (!candidate) {
    throw new AppError('Candidate not found.', 404);
  }

  const prev = candidate.scorecard || {};
  const next = {
    technicalSkills: req.body.technicalSkills !== undefined ? Number(req.body.technicalSkills) : prev.technicalSkills || 0,
    communication: req.body.communication !== undefined ? Number(req.body.communication) : prev.communication || 0,
    relevantExperience: req.body.relevantExperience !== undefined ? Number(req.body.relevantExperience) : prev.relevantExperience || 0,
    problemSolving: req.body.problemSolving !== undefined ? Number(req.body.problemSolving) : prev.problemSolving || 0,
    overallFit: req.body.overallFit !== undefined ? Number(req.body.overallFit) : prev.overallFit || 0,
    recommendation: req.body.recommendation !== undefined ? req.body.recommendation : prev.recommendation || '',
    summary: req.body.summary !== undefined ? req.body.summary : prev.summary || '',
    updatedBy: req.recruiter._id,
    updatedByName: req.recruiter.name,
    updatedAt: new Date()
  };

  candidate.scorecard = next;
  const scores = [next.technicalSkills, next.communication, next.relevantExperience, next.problemSolving, next.overallFit].filter((v) => v > 0);
  if (scores.length > 0) {
    candidate.rating = Math.round(scores.reduce((sum, v) => sum + v, 0) / scores.length);
  }

  await candidate.save();

  await logActivity({
    candidate: candidate._id,
    candidateName: candidate.name,
    actor: req.recruiter._id,
    actorName: req.recruiter.name,
    action: 'scorecard_updated',
    category: 'candidate',
    description: `${req.recruiter.name} updated the structured evaluation scorecard for ${candidate.name}${next.recommendation ? ` (${next.recommendation})` : ''}.`
  });

  return sendSuccess(res, { candidate }, 'Evaluation scorecard saved.');
});


