import {
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  IndianRupee,
  MapPin,
  PauseCircle,
  Star,
  XCircle
} from 'lucide-react';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';
import { CandidateStatusBadge } from './CandidateStatusBadge';
import { StarRating } from './StarRating';
import { formatCTC, formatYears } from '../../utils/formatters';

export const CandidateCardGrid = ({
  candidates = [],
  selectedIds = [],
  onToggleSelect,
  onToggleFavorite,
  onRate,
  onViewProfile,
  onStatusAction,
  onScheduleInterview
}) => {
  return (
    <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
      {candidates.map((candidate) => {
        const selected = selectedIds.includes(candidate._id);
        return (
          <article
            key={candidate._id}
            onClick={() => onViewProfile(candidate)}
            className={`group relative flex cursor-pointer flex-col rounded-xl border bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
              selected ? 'border-brand-500 ring-2 ring-brand-500/20' : 'border-slate-200/90 hover:border-brand-200'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                  <Avatar name={candidate.name} size="lg" />
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => onToggleSelect(candidate._id)}
                    aria-label={`Select ${candidate.name}`}
                    className="absolute -left-1 -top-1 h-4 w-4 rounded border-slate-300 text-brand-700 accent-emerald-700 cursor-pointer"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-slate-900 group-hover:text-brand-700">
                    {candidate.name}
                  </h3>
                  <p className="truncate text-xs text-slate-500">{candidate.currentDesignation}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <CandidateStatusBadge status={candidate.status} />
                  </div>
                </div>
              </div>

              <button
                type="button"
                aria-label={candidate.favorite ? 'Remove star' : 'Star candidate'}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(candidate);
                }}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-amber-50 hover:text-amber-500"
              >
                <Star className={`h-4 w-4 ${candidate.favorite ? 'fill-amber-400 text-amber-400' : ''}`} />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs">
              <div className="flex items-center gap-1.5 text-slate-700 truncate">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="truncate font-medium">{candidate.currentCompany}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700 truncate">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="truncate">{candidate.location}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700 tabular-nums">
                <Briefcase className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>{formatYears(candidate.experience)} ({formatYears(candidate.tenure)} tenure)</span>
              </div>
              <div className="flex items-center gap-1.5 font-semibold text-slate-900 tabular-nums">
                <IndianRupee className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>{formatCTC(candidate.currentCTC)}</span>
              </div>
            </div>

            <p className="mt-3 line-clamp-2 text-xs text-slate-600 leading-relaxed">
              <span className="font-medium text-slate-700">Reason: </span>
              {candidate.reasonForChange}
            </p>

            {(candidate.tags?.length > 0 || candidate.skills?.length > 0) && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {candidate.tags?.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-brand-200/80 bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700"
                  >
                    {tag}
                  </span>
                ))}
                {candidate.skills?.slice(0, 3).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-slate-100 mt-4" onClick={(e) => e.stopPropagation()}>
              <StarRating value={candidate.rating || 0} onChange={(val) => onRate(candidate, val)} size="xs" />

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Shortlist"
                  disabled={candidate.status === 'Shortlisted'}
                  onClick={() => onStatusAction(candidate, 'Shortlisted')}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 disabled:opacity-35"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Put On Hold"
                  disabled={candidate.status === 'On Hold'}
                  onClick={() => onStatusAction(candidate, 'On Hold')}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-600 disabled:opacity-35"
                >
                  <PauseCircle className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Reject"
                  disabled={candidate.status === 'Rejected'}
                  onClick={() => onStatusAction(candidate, 'Rejected')}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-35"
                >
                  <XCircle className="h-3.5 w-3.5" />
                </button>
                <Button size="xs" variant="secondary" onClick={() => onScheduleInterview(candidate)}>
                  <CalendarClock className="h-3 w-3" />
                  Schedule
                </Button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};
