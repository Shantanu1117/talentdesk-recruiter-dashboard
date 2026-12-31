import { Star } from 'lucide-react';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { CandidateStatusBadge } from './CandidateStatusBadge';
import { StarRating } from './StarRating';
import { formatCTC, formatYears } from '../../utils/formatters';

export const CandidateCompareModal = ({ open, onClose, candidates = [], onViewProfile }) => {
  const rows = [
    {
      label: 'Status',
      keyFn: (c) => c.status,
      render: (c) => <CandidateStatusBadge status={c.status} />
    },
    {
      label: 'Rating',
      keyFn: (c) => String(c.rating || 0),
      render: (c) => (
        <div className="flex items-center gap-1.5">
          <StarRating value={c.rating || 0} size="xs" />
          <span className="text-xs font-medium text-slate-600 tabular-nums">{c.rating || 0}/5</span>
        </div>
      )
    },
    { label: 'Role Applied', keyFn: (c) => c.roleApplied || '', render: (c) => c.roleApplied || '—' },
    {
      label: 'Total Experience',
      keyFn: (c) => String(c.experience),
      render: (c) => <span className="font-semibold tabular-nums">{formatYears(c.experience)}</span>
    },
    { label: 'Current Company', keyFn: (c) => c.currentCompany, render: (c) => <span className="font-medium">{c.currentCompany}</span> },
    { label: 'Current Designation', keyFn: (c) => c.currentDesignation, render: (c) => c.currentDesignation },
    { label: 'Current Tenure', keyFn: (c) => String(c.tenure), render: (c) => <span className="tabular-nums">{formatYears(c.tenure)}</span> },
    { label: 'Location', keyFn: (c) => c.location, render: (c) => c.location },
    {
      label: 'Current CTC',
      keyFn: (c) => String(c.currentCTC),
      render: (c) => <span className="font-semibold tabular-nums">{formatCTC(c.currentCTC)}</span>
    },
    {
      label: 'Expected CTC',
      keyFn: (c) => String(c.expectedCTC || 0),
      render: (c) => <span className="tabular-nums">{c.expectedCTC ? formatCTC(c.expectedCTC) : 'Negotiable'}</span>
    },
    { label: 'Notice Period', keyFn: (c) => c.noticePeriod || '', render: (c) => c.noticePeriod || '—' },
    {
      label: 'Reason for Change',
      keyFn: (c) => c.reasonForChange,
      render: (c) => <p className="leading-relaxed text-slate-600">{c.reasonForChange}</p>
    },
    {
      label: 'Skills',
      keyFn: (c) => (c.skills || []).join(','),
      render: (c) => (
        <div className="flex flex-wrap gap-1">
          {c.skills?.length
            ? c.skills.slice(0, 6).map((skill) => (
                <span key={skill} className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-700">
                  {skill}
                </span>
              ))
            : '—'}
        </div>
      )
    },
    { label: 'Education', keyFn: (c) => c.education || '', render: (c) => c.education || '—' },
    { label: 'Source', keyFn: (c) => c.source || '', render: (c) => c.source || '—' }
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Compare Candidates"
      subtitle={`Side-by-side matrix highlighting differences across ${candidates.length} selected candidates`}
      size="xl"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close comparison
        </Button>
      }
    >
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[600px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="w-36 pb-4 pr-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Attribute
              </th>
              {candidates.map((c) => (
                <th key={c._id} className="pb-4 px-3 align-top">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={c.name} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-slate-900">{c.name}</p>
                        {c.favorite && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onViewProfile(c);
                        }}
                        className="mt-0.5 text-[11px] font-medium text-brand-700 hover:underline"
                      >
                        Open profile →
                      </button>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => {
              const uniqueValues = new Set(candidates.map(row.keyFn));
              const hasDiff = candidates.length > 1 && uniqueValues.size > 1;
              return (
                <tr key={row.label} className={hasDiff ? 'bg-brand-50/35' : ''}>
                  <td className="py-3 pr-3 font-medium text-slate-500 align-top whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span>{row.label}</span>
                      {hasDiff && <span className="h-1.5 w-1.5 rounded-full bg-brand-600" title="Values differ" />}
                    </div>
                  </td>
                  {candidates.map((c) => (
                    <td key={`${row.label}-${c._id}`} className="py-3 px-3 text-slate-800 align-top">
                      {row.render(c)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Modal>
  );
};
