import { Link } from 'react-router-dom';
import { CalendarClock, ChevronRight, Video } from 'lucide-react';
import { Card, CardBody, CardHeader } from '../common/Card';
import { EmptyState } from '../common/EmptyState';
import { InterviewStatusBadge } from '../interviews/InterviewStatusBadge';
import { formatDateShort, formatTime12h } from '../../utils/formatters';

export const UpcomingInterviewsCard = ({ interviews = [], onSchedule }) => {
  return (
    <Card>
      <CardHeader
        title="Upcoming Interviews"
        subtitle="Next scheduled screening & panel rounds"
        action={
          <Link to="/interviews" className="inline-flex items-center gap-0.5 text-xs font-medium text-brand-700 hover:text-brand-800">
            View all
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      <CardBody className="p-0">
        {interviews.length === 0 ? (
          <EmptyState
            compact
            icon={CalendarClock}
            title="No upcoming interviews"
            description="Schedule an interview with a shortlisted candidate."
            actionLabel={onSchedule ? 'Schedule Interview' : undefined}
            onAction={onSchedule}
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {interviews.map((interview) => (
              <li key={interview._id} className="flex items-start justify-between gap-3 px-5 py-3.5 hover:bg-slate-50/70">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/applicants/${interview.candidate?._id}`}
                      className="truncate text-sm font-medium text-slate-900 hover:text-brand-700"
                    >
                      {interview.candidate?.name || 'Candidate'}
                    </Link>
                    <InterviewStatusBadge status={interview.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {interview.type} · {interview.mode} · with {interview.interviewerName}
                  </p>
                  {interview.meetingUrl && interview.mode === 'Online' && (
                    <a
                      href={interview.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-brand-700 hover:underline"
                    >
                      <Video className="h-3 w-3" />
                      Meeting URL
                    </a>
                  )}
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p className="text-xs font-semibold text-slate-900">{formatDateShort(interview.date)}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{formatTime12h(interview.startTime)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
};
