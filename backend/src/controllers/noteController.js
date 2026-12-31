import { Candidate } from '../models/Candidate.js';
import { CandidateNote } from '../models/CandidateNote.js';
import { logActivity } from '../services/activityService.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listNotesByCandidate = asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id).select('_id name');
  if (!candidate) {
    throw new AppError('Candidate not found.', 404);
  }

  const notes = await CandidateNote.find({ candidate: candidate._id }).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, { notes }, 'Notes retrieved successfully.');
});

export const createNote = asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id).select('_id name');
  if (!candidate) {
    throw new AppError('Candidate not found.', 404);
  }

  const note = await CandidateNote.create({
    candidate: candidate._id,
    author: req.recruiter._id,
    authorName: req.recruiter.name,
    content: req.body.content,
    category: req.body.category || 'General',
    isPrivate: req.body.isPrivate !== undefined ? Boolean(req.body.isPrivate) : true
  });

  await logActivity({
    candidate: candidate._id,
    candidateName: candidate.name,
    actor: req.recruiter._id,
    actorName: req.recruiter.name,
    action: 'note_added',
    category: 'note',
    description: `${req.recruiter.name} added a ${note.category.toLowerCase()} note on ${candidate.name}.`
  });

  return sendSuccess(res, { note }, 'Note added successfully.', 201);
});

export const updateNote = asyncHandler(async (req, res) => {
  const note = await CandidateNote.findById(req.params.id);
  if (!note) {
    throw new AppError('Note not found.', 404);
  }

  const isOwner = note.author.toString() === req.recruiter._id.toString();
  const isAdmin = req.recruiter.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You can only edit notes that you authored.', 403);
  }

  note.content = req.body.content;
  if (req.body.category !== undefined) note.category = req.body.category;
  if (req.body.isPrivate !== undefined) note.isPrivate = Boolean(req.body.isPrivate);
  await note.save();

  return sendSuccess(res, { note }, 'Note updated successfully.');
});

export const deleteNote = asyncHandler(async (req, res) => {
  const note = await CandidateNote.findById(req.params.id);
  if (!note) {
    throw new AppError('Note not found.', 404);
  }

  const isOwner = note.author.toString() === req.recruiter._id.toString();
  const isAdmin = req.recruiter.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You can only delete notes that you authored.', 403);
  }

  await CandidateNote.deleteOne({ _id: note._id });
  return sendSuccess(res, null, 'Note deleted successfully.');
});
