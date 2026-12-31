import { Activity, Bell, CalendarClock, FileText, GitCommitHorizontal, UserPlus } from 'lucide-react';
import { Card, CardBody, CardHeader } from '../common/Card';
import { EmptyState } from '../common/EmptyState';
import { formatRelativeTime } from '../../utils/formatters';

const CATEGORY_CONFIG = {
  interview: { icon: CalendarClock, className: 'bg-[#E8F1F3] text-[#2C7A8C]' },
  status: { icon: GitCommitHorizontal, className: 'bg-[#E6F4EF] text-[#16866A]' },
  note: { icon: FileText, className: 'bg-[#FCF5E6] text-[#8F6319]' },
  candidate: { icon: UserPlus, className: 'bg-[#EEF4F8] text-[#315B7C]' },
  auth: { icon: Bell, className: 'bg-slate-100 text-slate-500' }
};

export const ActivityTimeline = ({ activities = [] }) => {
  return (
    <Card>
      <CardHeader title="Recruitment Activity" subtitle="Latest status changes, notes & scheduling updates" />
      <CardBody className="p-0">
        {activities.length === 0 ? (
          <EmptyState
            compact
            icon={Activity}
            title="No recent activity"
            description="Candidate evaluations and interview updates will appear here."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {activities.map((item) => {
              const cfg = CATEGORY_CONFIG[item.category] || CATEGORY_CONFIG.auth;
              const Icon = cfg.icon;
              return (
                <li key={item._id} className="flex items-start gap-3 px-5 py-3.5 hover:bg-slate-50/60">
                  <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${cfg.className}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-relaxed text-slate-700">{item.description}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {item.actorName} · {formatRelativeTime(item.createdAt)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardBody>
    </Card>
  );
};
