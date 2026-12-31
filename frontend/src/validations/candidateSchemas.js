import { z } from 'zod';
import { CANDIDATE_SOURCES, CANDIDATE_STATUSES } from '../utils/constants';

const optionalUrl = z
  .string()
  .trim()
  .refine((val) => !val || /^https?:\/\/.+/.test(val), 'URL must start with http:// or https://')
  .optional()
  .default('');

export const candidateSchema = z.object({
  name: z.string().trim().min(2, 'Candidate name is required (min 2 chars).').max(120),
  email: z.string().trim().email('Enter a valid email address.'),
  phone: z.string().trim().min(7, 'Enter a valid phone number.').max(30),
  location: z.string().trim().min(2, 'Current location is required.').max(100),
  linkedinUrl: optionalUrl,
  portfolioUrl: optionalUrl,
  experience: z.coerce.number({ invalid_type_error: 'Enter total years of experience.' }).min(0, 'Cannot be negative.').max(50, 'Max 50 years.'),
  currentCompany: z.string().trim().min(1, 'Current company is required.').max(120),
  currentDesignation: z.string().trim().min(2, 'Current designation is required.').max(120),
  roleApplied: z.string().trim().max(120).optional().default('Software Engineer'),
  currentCTC: z.coerce.number({ invalid_type_error: 'Enter current CTC in LPA.' }).min(0, 'Cannot be negative.').max(500),
  expectedCTC: z
    .union([z.literal(''), z.coerce.number().min(0).max(600)])
    .optional()
    .transform((v) => (v === '' || v === undefined ? 0 : Number(v))),
  tenure: z.coerce.number({ invalid_type_error: 'Enter current company tenure.' }).min(0, 'Cannot be negative.').max(40),
  noticePeriod: z.string().trim().max(60).optional().default('30 Days'),
  reasonForChange: z.string().trim().min(3, 'Reason for job change is required.').max(500),
  skillsText: z.string().optional().default(''),
  education: z.string().trim().max(200).optional().default(''),
  summary: z.string().trim().max(1500).optional().default(''),
  source: z.enum(CANDIDATE_SOURCES).default('Direct Application'),
  status: z.enum(CANDIDATE_STATUSES).default('New')
});
