import { ArrowRight, History } from 'lucide-react';
import { CandidateStatusBadge } from './CandidateStatusBadge';
import { EmptyState } from '../common/EmptyState';
import { formatDate, formatRelativeTime } from '../../utils/formatters';

export const CandidateStatusHistory = ({ history = [] }) => {
  if (history.length === 0) {
    return (
      <EmptyState
        compact
        icon={History}
        title="No status transitions yet"
        description="Status updates will be tracked chronologically here."
      />
    );
  }

  const ordered = [...history].reverse();

  return (
    <ol className="relative space-y-4 border-l border-slate-200 pl-5 ml-2">
      {ordered.map((entry, idx) => (
        <li key={`${entry.changedAt}-${idx}`} className="relative">
          <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-600 ring-1 ring-slate-200" />
          <div className="flex flex-wrap items-center gap-2">
            {entry.previousStatus && (
              <>
                <CandidateStatusBadge status={entry.previousStatus} />
                <ArrowRight className="h-3 w-3 text-slate-400" />
              </>
            )}
            <CandidateStatusBadge status={entry.status} />
          </div>
          {entry.reason && <p className="mt-1.5 text-xs text-slate-600">{entry.reason}</p>}
          <p className="mt-1 text-[11px] text-slate-400">
            {entry.changedByName || 'System'} · {formatDate(entry.changedAt)} ({formatRelativeTime(entry.changedAt)})
          </p>
        </li>
      ))}
    </ol>
  );
};
