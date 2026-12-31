import { Activity, CalendarClock, FileText, GitCommitHorizontal, UserPlus } from 'lucide-react';
import { EmptyState } from '../common/EmptyState';
import { formatRelativeTime } from '../../utils/formatters';

const ICONS = {
  interview: CalendarClock,
  note: FileText,
  status: GitCommitHorizontal,
  candidate: UserPlus
};

export const CandidateActivityList = ({ activities = [] }) => {
  if (activities.length === 0) {
    return (
      <EmptyState
        compact
        icon={Activity}
        title="No activity recorded"
        description="Updates, notes, status changes, and interviews appear here."
      />
    );
  }

  return (
    <div className="space-y-3">
      {activities.map((item) => {
        const Icon = ICONS[item.category] || Activity;
        return (
          <div key={item._id} className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600">
              <Icon className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs leading-relaxed text-slate-700">{item.description}</p>
              <p className="mt-1 text-[11px] text-slate-400">
                {item.actorName} · {formatRelativeTime(item.createdAt)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
