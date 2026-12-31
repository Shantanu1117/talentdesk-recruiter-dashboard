import { z } from 'zod';
import { INTERVIEW_MODES, INTERVIEW_STATUSES, INTERVIEW_TYPES } from '../utils/constants';

export const interviewSchema = z
  .object({
    candidateId: z.string().min(1, 'Please select a candidate.'),
    date: z.string().min(1, 'Interview date is required.'),
    startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Choose a valid interview time.'),
    durationMinutes: z.coerce.number().min(15).max(240).default(45),
    type: z.enum(INTERVIEW_TYPES),
    mode: z.enum(INTERVIEW_MODES),
    meetingUrl: z.string().trim().optional().default(''),
    location: z.string().trim().max(200).optional().default(''),
    interviewerName: z.string().trim().min(2, 'Interviewer name is required.').max(120),
    interviewerEmail: z
      .string()
      .trim()
      .refine((v) => !v || z.string().email().safeParse(v).success, 'Enter a valid interviewer email.')
      .optional()
      .default(''),
    interviewerRole: z.string().trim().max(100).optional().default(''),
    notes: z.string().trim().max(1000).optional().default(''),
    feedback: z.string().trim().max(1500).optional().default(''),
    technicalScore: z.coerce.number().min(0).max(5).optional().default(0),
    communicationScore: z.coerce.number().min(0).max(5).optional().default(0),
    recommendation: z.string().optional().default(''),
    decision: z.string().optional().default(''),
    status: z.enum(INTERVIEW_STATUSES).optional()
  })
  .superRefine((data, ctx) => {
    if (data.mode === 'Online' && data.status !== 'Cancelled') {
      if (!data.meetingUrl || !/^https?:\/\/.+/.test(data.meetingUrl)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['meetingUrl'],
          message: 'Online interviews require a valid meeting URL (https://...).'
        });
      }
    }

    if (data.date && data.startTime && data.status !== 'Completed' && data.status !== 'Cancelled') {
      const [year, month, day] = data.date.split('-').map(Number);
      const [hours, minutes] = data.startTime.split(':').map(Number);
      const scheduled = new Date(year, month - 1, day, hours, minutes, 0, 0);
      if (scheduled.getTime() < Date.now()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['date'],
          message: 'Cannot schedule an interview in the past.'
        });
      }
    }
  });
