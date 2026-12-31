const escapeCsvCell = (value) => {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const exportCandidatesToCsv = (candidates = [], filename = 'talentdesk-candidates.csv') => {
  const headers = [
    'Name',
    'Email',
    'Phone',
    'Experience (yrs)',
    'Current Company',
    'Current Designation',
    'Role Applied',
    'Location',
    'Current CTC (LPA)',
    'Expected CTC (LPA)',
    'Tenure (yrs)',
    'Notice Period',
    'Reason for Change',
    'Status',
    'Rating',
    'Source',
    'Skills',
    'Tags'
  ];

  const rows = candidates.map((c) => [
    c.name,
    c.email,
    c.phone,
    c.experience,
    c.currentCompany,
    c.currentDesignation,
    c.roleApplied || '',
    c.location,
    c.currentCTC,
    c.expectedCTC || '',
    c.tenure,
    c.noticePeriod || '',
    c.reasonForChange,
    c.status,
    c.rating || 0,
    c.source || '',
    Array.isArray(c.skills) ? c.skills.join('; ') : '',
    Array.isArray(c.tags) ? c.tags.join('; ') : ''
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
