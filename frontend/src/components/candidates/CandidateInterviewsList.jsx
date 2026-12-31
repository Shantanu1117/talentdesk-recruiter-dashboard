import { CalendarClock, ExternalLink, MapPin, Phone, Plus, UserRound } from 'lucide-react';
import { Button } from '../common/Button';
import { EmptyState } from '../common/EmptyState';
import { InterviewStatusBadge } from '../interviews/InterviewStatusBadge';
import { formatDate, formatTime12h } from '../../utils/formatters';

export const CandidateInterviewsList = ({ interviews = [], onScheduleNew, onEditInterview }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">
          {interviews.length} {interviews.length === 1 ? 'interview' : 'interviews'} recorded
        </p>
        {onScheduleNew && (
          <Button size="xs" onClick={onScheduleNew}>
            <Plus className="h-3.5 w-3.5" />
            Schedule Interview
          </Button>
        )}
      </div>

      {interviews.length === 0 ? (
        <EmptyState
          compact
          icon={CalendarClock}
          title="No interviews scheduled yet"
          description="Schedule a screening, technical, HR, or final round interview for this candidate."
          actionLabel={onScheduleNew ? 'Schedule Interview' : undefined}
          onAction={onScheduleNew}
        />
      ) : (
        <div className="space-y-3">
          {interviews.map((interview) => (
            <div key={interview._id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">{interview.type}</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {interview.mode}
                    </span>
                    <InterviewStatusBadge status={interview.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-600 tabular-nums">
                    {formatDate(interview.date)} · {formatTime12h(interview.startTime)} ({interview.durationMinutes} min)
                  </p>
                </div>
                {onEditInterview && (
                  <Button variant="secondary" size="xs" onClick={() => onEditInterview(interview)}>
                    Manage
                  </Button>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="h-3.5 w-3.5 text-slate-400" />
                  {interview.interviewerName}
                  {interview.interviewerRole ? ` (${interview.interviewerRole})` : ''}
                </span>
                {interview.mode === 'Online' && interview.meetingUrl && (
                  <a
                    href={interview.meetingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline"
                  >
                    Meeting link
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {interview.mode === 'Offline' && interview.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {interview.location}
                  </span>
                )}
                {interview.mode === 'Phone' && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    Phone call
                  </span>
                )}
              </div>

              {interview.notes && (
                <p className="mt-2.5 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  <span className="font-medium text-slate-700">Notes: </span>
                  {interview.notes}
                </p>
              )}
              {interview.feedback && (
                <p className="mt-2 rounded-md bg-emerald-50/70 px-3 py-2 text-xs text-emerald-800">
                  <span className="font-medium">Feedback: </span>
                  {interview.feedback}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
