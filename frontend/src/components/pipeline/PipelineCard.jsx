import { Building2, CalendarClock, MapPin, MoreHorizontal } from 'lucide-react';
import { Avatar } from '../common/Avatar';
import { DropdownMenu } from '../common/DropdownMenu';
import { CANDIDATE_STATUSES } from '../../utils/constants';
import { formatCTC, formatYears } from '../../utils/formatters';

export const PipelineCard = ({
  candidate,
  onSelect,
  onMoveStatus,
  onScheduleInterview,
  isUpdating = false
}) => {
  const handleDragStart = (event) => {
    event.dataTransfer.setData('text/plain', candidate._id);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <article
      draggable={!isUpdating}
      onDragStart={handleDragStart}
      onClick={() => onSelect(candidate)}
      className={`group cursor-pointer rounded-lg border border-slate-200/90 bg-white p-3.5 shadow-xs transition-all duration-150 hover:border-brand-200 hover:shadow-sm ${
        isUpdating ? 'opacity-60 pointer-events-none' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar name={candidate.name} size="sm" />
          <div className="min-w-0">
            <h4 className="truncate text-xs font-semibold text-slate-900 group-hover:text-brand-800">
              {candidate.name}
            </h4>
            <p className="truncate text-[11px] text-slate-500">{candidate.currentDesignation}</p>
          </div>
        </div>

        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu
            ariaLabel={`Move ${candidate.name} to another stage`}
            trigger={
              <button
                type="button"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
              </button>
            }
            items={[
              {
                label: 'Schedule Interview',
                icon: CalendarClock,
                iconClass: 'text-brand-600',
                onClick: () => onScheduleInterview(candidate)
              },
              { divider: true },
              ...CANDIDATE_STATUSES.filter((s) => s !== candidate.status).map((target) => ({
                label: `Move to ${target}`,
                onClick: () => onMoveStatus(candidate, target)
              }))
            ]}
          />
        </div>
      </div>

      <div className="mt-3 space-y-1.5 text-[11px] text-slate-600">
        <div className="flex items-center gap-1.5 truncate">
          <Building2 className="h-3 w-3 shrink-0 text-slate-400" />
          <span className="truncate font-medium text-slate-700">{candidate.currentCompany}</span>
        </div>
        <div className="flex items-center gap-1.5 truncate">
          <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
          <span className="truncate">{candidate.location}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] tabular-nums">
        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
          {formatYears(candidate.experience)}
        </span>
        <span className="font-semibold text-slate-800">{formatCTC(candidate.currentCTC)}</span>
      </div>

      <div className="mt-2.5" onClick={(e) => e.stopPropagation()}>
        <select
          aria-label={`Change stage for ${candidate.name}`}
          value={candidate.status}
          disabled={isUpdating}
          onChange={(e) => onMoveStatus(candidate, e.target.value)}
          className="h-7 w-full rounded-md border border-slate-200 bg-slate-50 px-2 text-[11px] font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-brand-600 focus:bg-white"
        >
          {CANDIDATE_STATUSES.map((stage) => (
            <option key={stage} value={stage}>
              Stage: {stage}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
};
