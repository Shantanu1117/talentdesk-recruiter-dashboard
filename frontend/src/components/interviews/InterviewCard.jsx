import { Link } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  MapPin,
  MoreHorizontal,
  Pencil,
  Phone,
  Trash2,
  UserRound,
  Video,
  XCircle
} from 'lucide-react';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';
import { DropdownMenu } from '../common/DropdownMenu';
import { InterviewStatusBadge } from './InterviewStatusBadge';
import { formatDate, formatTime12h } from '../../utils/formatters';

export const InterviewCard = ({
  interview,
  onEdit,
  onMarkCompleted,
  onCancel,
  onDelete
}) => {
  const candidate = interview.candidate;
  const isActive = interview.status === 'Scheduled' || interview.status === 'Rescheduled';

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-card transition-colors hover:border-slate-300">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5 min-w-0">
          <Avatar name={candidate?.name || 'Candidate'} size="md" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {candidate?._id ? (
                <Link
                  to={`/applicants/${candidate._id}`}
                  className="text-sm font-semibold text-slate-900 hover:text-brand-700"
                >
                  {candidate.name}
                </Link>
              ) : (
                <span className="text-sm font-semibold text-slate-900">Candidate</span>
              )}
              <InterviewStatusBadge status={interview.status} />
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {candidate?.currentDesignation} at {candidate?.currentCompany}
              {candidate?.location ? ` · ${candidate.location}` : ''}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 tabular-nums">
                <CalendarClock className="h-3.5 w-3.5 text-brand-600" />
                {formatDate(interview.date)} · {formatTime12h(interview.startTime)} ({interview.durationMinutes} min)
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                {interview.type}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-600">
                {interview.mode === 'Online' && <Video className="h-3.5 w-3.5 text-[#2C7A8C]" />}
                {interview.mode === 'Phone' && <Phone className="h-3.5 w-3.5 text-emerald-600" />}
                {interview.mode === 'Offline' && <MapPin className="h-3.5 w-3.5 text-amber-600" />}
                {interview.mode}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-600">
                <UserRound className="h-3.5 w-3.5 text-slate-400" />
                {interview.interviewerName}
                {interview.interviewerRole ? ` (${interview.interviewerRole})` : ''}
              </span>
            </div>

            {interview.mode === 'Online' && interview.meetingUrl && (
              <a
                href={interview.meetingUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
              >
                {interview.meetingUrl}
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {interview.mode === 'Offline' && interview.location && (
              <p className="mt-2 text-xs text-slate-500">Location: {interview.location}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isActive && (
            <Button variant="secondary" size="xs" onClick={() => onEdit(interview)}>
              <Pencil className="h-3 w-3" />
              Reschedule
            </Button>
          )}
          <DropdownMenu
            ariaLabel="Interview actions"
            trigger={
              <button
                type="button"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            }
            items={[
              {
                label: 'Edit / Reschedule',
                icon: Pencil,
                onClick: () => onEdit(interview)
              },
              {
                label: 'Mark Completed',
                icon: CheckCircle2,
                iconClass: 'text-emerald-600',
                disabled: interview.status === 'Completed',
                onClick: () => onMarkCompleted(interview)
              },
              {
                label: 'Cancel Interview',
                icon: XCircle,
                danger: true,
                disabled: interview.status === 'Cancelled',
                onClick: () => onCancel(interview)
              },
              { divider: true },
              {
                label: 'Delete Record',
                icon: Trash2,
                danger: true,
                onClick: () => onDelete(interview)
              }
            ]}
          />
        </div>
      </div>

      {(interview.notes || interview.feedback) && (
        <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-3.5 sm:grid-cols-2">
          {interview.notes && (
            <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-700">Notes: </span>
              {interview.notes}
            </div>
          )}
          {interview.feedback && (
            <div className="rounded-lg bg-emerald-50/70 px-3 py-2 text-xs text-emerald-800">
              <span className="font-semibold">Feedback: </span>
              {interview.feedback}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
