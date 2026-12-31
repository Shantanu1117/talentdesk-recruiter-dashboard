export const CANDIDATE_STATUSES = [
  'New',
  'Shortlisted',
  'On Hold',
  'Interview Scheduled',
  'Hired',
  'Rejected'
];

export const CANDIDATE_SOURCES = [
  'Direct Application',
  'LinkedIn',
  'Referral',
  'Job Board',
  'Career Network',
  'Agency'
];

export const INTERVIEW_TYPES = ['Screening', 'Technical', 'HR', 'Managerial', 'Final Round'];
export const INTERVIEW_MODES = ['Online', 'Offline', 'Phone'];
export const INTERVIEW_STATUSES = ['Scheduled', 'Rescheduled', 'Completed', 'Cancelled'];
export const NOTE_CATEGORIES = ['General', 'Screening', 'Technical', 'Compensation', 'Culture Fit'];
export const NOTICE_PERIODS = ['Immediate', '15 Days', '30 Days', '45 Days', '60 Days', '90 Days'];

export const EXPERIENCE_RANGES = [
  { label: 'All Experience', value: 'all', min: '', max: '' },
  { label: '0 – 2 yrs', value: '0-2', min: 0, max: 2 },
  { label: '2 – 4 yrs', value: '2-4', min: 2, max: 4 },
  { label: '4 – 6 yrs', value: '4-6', min: 4, max: 6 },
  { label: '6 – 9 yrs', value: '6-9', min: 6, max: 9 },
  { label: '9+ yrs', value: '9+', min: 9, max: '' }
];

export const CTC_RANGES = [
  { label: 'All CTC', value: 'all', min: '', max: '' },
  { label: 'Under ₹10 LPA', value: '0-10', min: 0, max: 10 },
  { label: '₹10 – 20 LPA', value: '10-20', min: 10, max: 20 },
  { label: '₹20 – 30 LPA', value: '20-30', min: 20, max: 30 },
  { label: '₹30+ LPA', value: '30+', min: 30, max: '' }
];

export const TALENT_TAGS = [
  'High Priority',
  'Strong Technical Skills',
  'Immediate Joiner',
  'Good Communication',
  'Leadership Potential',
  'Culture Add',
  'Referral Pick'
];

export const TASK_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

export const SCORECARD_DIMENSIONS = [
  { key: 'technicalSkills', label: 'Technical Skills' },
  { key: 'communication', label: 'Communication' },
  { key: 'relevantExperience', label: 'Relevant Experience' },
  { key: 'problemSolving', label: 'Problem Solving' },
  { key: 'overallFit', label: 'Overall Fit' }
];

export const SCORECARD_RECOMMENDATIONS = ['Strong Yes', 'Yes', 'Neutral', 'No', 'Strong No'];
export const INTERVIEW_RECOMMENDATIONS = ['Strong Hire', 'Hire', 'Hold', 'No Hire'];
export const INTERVIEW_DECISIONS = ['Pending', 'Advance', 'Hold', 'Reject'];

