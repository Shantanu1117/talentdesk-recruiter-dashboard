import { ActivityLog } from '../models/ActivityLog.js';

export const logActivity = async ({
  candidate = null,
  candidateName = '',
  actor = null,
  actorName = 'System',
  action,
  category = 'candidate',
  description,
  metadata = {}
}) => {
  try {
    return await ActivityLog.create({
      candidate,
      candidateName,
      actor,
      actorName,
      action,
      category,
      description,
      metadata
    });
  } catch {
    return null;
  }
};
