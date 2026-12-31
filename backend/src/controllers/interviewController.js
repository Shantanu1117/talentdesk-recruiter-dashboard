import { Interview } from '../models/Interview.js';
import { Candidate } from '../models/Candidate.js';
import { logActivity } from '../services/activityService.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const buildScheduledDateTime = (dateValue, startTime) => {
  const datePart = typeof dateValue === 'string' && dateValue.length >= 10
    ? dateValue.slice(0, 10)
    : new Date(dateValue).toISOString().slice(0, 10);
  const [hours, minutes] = String(startTime).split(':').map(Number);
  const [year, month, day] = datePart.split('-').map(Number);
  return new Date(year, month - 1, day, hours, minutes, 0, 0);
};

export const listInterviews = asyncHandler(async (req, res) => {
  const { status, type, mode, candidateId, scope, page = 1, limit = 50 } = req.query;
  const filter = {};

  if (status && status !== 'all') {
    filter.status = status;
  }
  if (type && type !== 'all') {
    filter.type = type;
  }
  if (mode && mode !== 'all') {
    filter.mode = mode;
  }
  if (candidateId) {
    filter.candidate = candidateId;
  }

  if (scope === 'upcoming') {
    filter.status = { $in: ['Scheduled', 'Rescheduled'] };
    filter.scheduledAt = { $gte: new Date() };
  } else if (scope === 'past') {
    filter.$or = [
      { status: { $in: ['Completed', 'Cancelled'] } },
      { scheduledAt: { $lt: new Date() } }
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));
  const skip = (pageNum - 1) * limitNum;

  const sortOrder = scope === 'upcoming' ? { scheduledAt: 1 } : { scheduledAt: -1 };

  const [interviews, total, statusCountsRaw] = await Promise.all([
    Interview.find(filter)
      .populate('candidate', 'name email phone currentCompany currentDesignation roleApplied location status')
      .populate('scheduledBy', 'name email')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Interview.countDocuments(filter),
    Interview.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
  ]);

  const counts = {
    Scheduled: 0,
    Rescheduled: 0,
    Completed: 0,
    Cancelled: 0
  };
  for (const row of statusCountsRaw) {
    if (row._id in counts) counts[row._id] = row.count;
  }

  return sendSuccess(
    res,
    { interviews, counts },
    'Interviews retrieved successfully.',
    200,
    {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum))
    }
  );
});

export const getInterviewById = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.id)
    .populate('candidate', 'name email phone currentCompany currentDesignation roleApplied location status')
    .populate('scheduledBy', 'name email')
    .lean();

  if (!interview) {
    throw new AppError('Interview not found.', 404);
  }

  return sendSuccess(res, { interview }, 'Interview retrieved successfully.');
});

export const createInterview = asyncHandler(async (req, res) => {
  const {
    candidateId,
    date,
    startTime,
    durationMinutes = 45,
    type,
    mode,
    meetingUrl = '',
    location = '',
    interviewerName,
    interviewerEmail = '',
    interviewerRole = '',
    notes = ''
  } = req.body;

  const candidate = await Candidate.findById(candidateId);
  if (!candidate) {
    throw new AppError('Selected candidate not found.', 404);
  }

  if (mode === 'Online' && !meetingUrl) {
    throw new AppError('Meeting URL is required for online interviews.', 400);
  }

  const scheduledAt = buildScheduledDateTime(date, startTime);
  if (Number.isNaN(scheduledAt.getTime()) || scheduledAt.getTime() < Date.now()) {
    throw new AppError('Interviews cannot be scheduled in the past.', 400);
  }

  const interview = await Interview.create({
    candidate: candidate._id,
    scheduledBy: req.recruiter._id,
    date: scheduledAt,
    startTime,
    durationMinutes: Number(durationMinutes) || 45,
    scheduledAt,
    type,
    mode,
    meetingUrl: mode === 'Online' ? meetingUrl : '',
    location: mode === 'Offline' ? location : '',
    interviewerName,
    interviewerEmail,
    interviewerRole,
    notes,
    status: 'Scheduled'
  });

  if (candidate.status !== 'Interview Scheduled' && candidate.status !== 'Hired') {
    const previousStatus = candidate.status;
    candidate.status = 'Interview Scheduled';
    candidate.statusHistory.push({
      status: 'Interview Scheduled',
      previousStatus,
      changedBy: req.recruiter._id,
      changedByName: req.recruiter.name,
      reason: `${type} interview scheduled with ${interviewerName}`,
      changedAt: new Date()
    });
    await candidate.save();
  }

  await logActivity({
    candidate: candidate._id,
    candidateName: candidate.name,
    actor: req.recruiter._id,
    actorName: req.recruiter.name,
    action: 'interview_scheduled',
    category: 'interview',
    description: `${req.recruiter.name} scheduled a ${type} (${mode}) interview for ${candidate.name} on ${scheduledAt.toLocaleDateString('en-IN')} at ${startTime}.`,
    metadata: { interviewId: interview._id, type, mode, scheduledAt }
  });

  const populated = await Interview.findById(interview._id)
    .populate('candidate', 'name email phone currentCompany currentDesignation roleApplied location status')
    .populate('scheduledBy', 'name email')
    .lean();

  return sendSuccess(res, { interview: populated }, 'Interview scheduled successfully.', 201);
});

export const updateInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.id).populate('candidate', 'name');
  if (!interview) {
    throw new AppError('Interview not found.', 404);
  }

  const prevScheduledTime = interview.scheduledAt.getTime();
  const prevStatus = interview.status;

  const allowedFields = [
    'durationMinutes',
    'type',
    'mode',
    'meetingUrl',
    'location',
    'interviewerName',
    'interviewerEmail',
    'interviewerRole',
    'notes',
    'feedback',
    'technicalScore',
    'communicationScore',
    'recommendation',
    'decision',
    'status'
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      interview[field] = req.body[field];
    }
  }

  const dateChanged = req.body.date !== undefined || req.body.startTime !== undefined;
  if (dateChanged) {
    const nextDate = req.body.date || interview.date;
    const nextTime = req.body.startTime || interview.startTime;
    const nextScheduledAt = buildScheduledDateTime(nextDate, nextTime);

    const isBecomingActive = (req.body.status || interview.status) !== 'Completed' && (req.body.status || interview.status) !== 'Cancelled';
    if (isBecomingActive && nextScheduledAt.getTime() < Date.now()) {
      throw new AppError('Cannot reschedule an interview to a past date or time.', 400);
    }

    interview.date = nextScheduledAt;
    interview.startTime = nextTime;
    interview.scheduledAt = nextScheduledAt;

    if (!req.body.status && nextScheduledAt.getTime() !== prevScheduledTime) {
      interview.status = 'Rescheduled';
    }
  }

  if (interview.mode === 'Online' && !interview.meetingUrl && interview.status !== 'Cancelled') {
    throw new AppError('Meeting URL is required for online interviews.', 400);
  }

  await interview.save();

  let action = 'interview_updated';
  let description = `${req.recruiter.name} updated the ${interview.type} interview for ${interview.candidate?.name || 'candidate'}.`;

  if (interview.status === 'Cancelled' && prevStatus !== 'Cancelled') {
    action = 'interview_cancelled';
    description = `${req.recruiter.name} cancelled the ${interview.type} interview for ${interview.candidate?.name || 'candidate'}.`;
  } else if (interview.status === 'Completed' && prevStatus !== 'Completed') {
    action = 'interview_completed';
    description = `${req.recruiter.name} marked the ${interview.type} interview for ${interview.candidate?.name || 'candidate'} as completed.`;
  } else if (interview.status === 'Rescheduled' && (prevStatus !== 'Rescheduled' || dateChanged)) {
    action = 'interview_rescheduled';
    description = `${req.recruiter.name} rescheduled ${interview.candidate?.name || 'candidate'}'s ${interview.type} interview to ${interview.scheduledAt.toLocaleDateString('en-IN')} at ${interview.startTime}.`;
  }

  await logActivity({
    candidate: interview.candidate?._id || interview.candidate,
    candidateName: interview.candidate?.name || '',
    actor: req.recruiter._id,
    actorName: req.recruiter.name,
    action,
    category: 'interview',
    description
  });

  const populated = await Interview.findById(interview._id)
    .populate('candidate', 'name email phone currentCompany currentDesignation roleApplied location status')
    .populate('scheduledBy', 'name email')
    .lean();

  return sendSuccess(res, { interview: populated }, 'Interview updated successfully.');
});

export const deleteInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.id).populate('candidate', 'name');
  if (!interview) {
    throw new AppError('Interview not found.', 404);
  }

  await Interview.deleteOne({ _id: interview._id });

  await logActivity({
    candidate: interview.candidate?._id || null,
    candidateName: interview.candidate?.name || '',
    actor: req.recruiter._id,
    actorName: req.recruiter.name,
    action: 'interview_deleted',
    category: 'interview',
    description: `${req.recruiter.name} deleted the ${interview.type} interview record for ${interview.candidate?.name || 'candidate'}.`
  });

  return sendSuccess(res, null, 'Interview deleted successfully.');
});
