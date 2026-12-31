import { FollowUpTask } from '../models/FollowUpTask.js';
import { Candidate } from '../models/Candidate.js';
import { logActivity } from '../services/activityService.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listTasks = asyncHandler(async (req, res) => {
  const { candidateId, status = 'all', priority = 'all', limit = 50 } = req.query;
  const filter = {};

  if (candidateId) {
    filter.candidate = candidateId;
  }
  if (priority && priority !== 'all') {
    filter.priority = priority;
  }

  const now = new Date();
  if (status === 'pending') {
    filter.completed = false;
  } else if (status === 'completed') {
    filter.completed = true;
  } else if (status === 'overdue') {
    filter.completed = false;
    filter.dueDate = { $lt: now };
  }

  const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));

  const [tasks, overdueCount, pendingCount, completedCount] = await Promise.all([
    FollowUpTask.find(filter)
      .populate('candidate', 'name currentCompany currentDesignation status')
      .sort({ completed: 1, dueDate: 1 })
      .limit(limitNum)
      .lean(),
    FollowUpTask.countDocuments({ completed: false, dueDate: { $lt: now } }),
    FollowUpTask.countDocuments({ completed: false }),
    FollowUpTask.countDocuments({ completed: true })
  ]);

  return sendSuccess(
    res,
    {
      tasks,
      counts: {
        overdue: overdueCount,
        pending: pendingCount,
        completed: completedCount
      }
    },
    'Follow-up tasks retrieved successfully.'
  );
});

export const createTask = asyncHandler(async (req, res) => {
  const { title, candidateId = null, dueDate, priority = 'Medium', notes = '' } = req.body;
  let candidate = null;

  if (candidateId) {
    candidate = await Candidate.findById(candidateId).select('_id name');
    if (!candidate) {
      throw new AppError('Referenced candidate not found.', 404);
    }
  }

  const task = await FollowUpTask.create({
    title,
    candidate: candidate ? candidate._id : null,
    dueDate: new Date(dueDate),
    priority,
    notes,
    createdBy: req.recruiter._id
  });

  if (candidate) {
    await logActivity({
      candidate: candidate._id,
      candidateName: candidate.name,
      actor: req.recruiter._id,
      actorName: req.recruiter.name,
      action: 'task_created',
      category: 'candidate',
      description: `${req.recruiter.name} added a ${priority.toLowerCase()} follow-up task for ${candidate.name}: "${title}".`
    });
  }

  const populated = await FollowUpTask.findById(task._id)
    .populate('candidate', 'name currentCompany currentDesignation status')
    .lean();

  return sendSuccess(res, { task: populated }, 'Follow-up task created.', 201);
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await FollowUpTask.findById(req.params.id);
  if (!task) {
    throw new AppError('Follow-up task not found.', 404);
  }

  if (req.body.title !== undefined) task.title = req.body.title;
  if (req.body.dueDate !== undefined) task.dueDate = new Date(req.body.dueDate);
  if (req.body.priority !== undefined) task.priority = req.body.priority;
  if (req.body.notes !== undefined) task.notes = req.body.notes;
  if (req.body.completed !== undefined) {
    task.completed = Boolean(req.body.completed);
    task.completedAt = task.completed ? new Date() : null;
  }

  await task.save();

  const populated = await FollowUpTask.findById(task._id)
    .populate('candidate', 'name currentCompany currentDesignation status')
    .lean();

  return sendSuccess(res, { task: populated }, 'Follow-up task updated.');
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await FollowUpTask.findById(req.params.id);
  if (!task) {
    throw new AppError('Follow-up task not found.', 404);
  }

  await FollowUpTask.deleteOne({ _id: task._id });
  return sendSuccess(res, null, 'Follow-up task deleted.');
});
