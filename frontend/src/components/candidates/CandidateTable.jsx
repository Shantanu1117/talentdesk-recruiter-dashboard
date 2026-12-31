import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CalendarClock,
  CheckCircle2,
  Eye,
  MoreHorizontal,
  PauseCircle,
  Pencil,
  Star,
  Trash2,
  XCircle
} from 'lucide-react';
import { Avatar } from '../common/Avatar';
import { DropdownMenu } from '../common/DropdownMenu';
import { CandidateStatusBadge } from './CandidateStatusBadge';
import { StarRating } from './StarRating';
import { formatCTC, formatDateShort, formatYears } from '../../utils/formatters';

const SortIcon = ({ field, sortBy, sortOrder }) => {
  if (sortBy !== field) return <ArrowUpDown className="h-3 w-3 text-slate-300" />;
  return sortOrder === 'asc' ? (
    <ArrowUp className="h-3 w-3 text-brand-700" />
  ) : (
    <ArrowDown className="h-3 w-3 text-brand-700" />
  );
};

export const CandidateTable = ({
  candidates = [],
  sortBy,
  sortOrder,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  onToggleFavorite,
  onRate,
  onToggleSort,
  onViewProfile,
  onStatusAction,
  onScheduleInterview,
  onEdit,
  onDelete
}) => {
  const allSelected = candidates.length > 0 && candidates.every((c) => selectedIds.includes(c._id));
  const hasSelectionSupport = Boolean(onToggleSelect);

  return (
    <div className="overflow-x-auto scrollbar-thin">
      <table className="w-full min-w-[1260px] border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <th className="sticky left-0 z-10 bg-slate-50/95 px-4 py-3 shadow-[1px_0_0_0_#e2e8f0]">
              <div className="flex items-center gap-3">
                {hasSelectionSupport && (
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={() => onToggleSelectAll?.()}
                    aria-label="Select all candidates on page"
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-emerald-700 cursor-pointer"
                  />
                )}
                <button
                  type="button"
                  onClick={() => onToggleSort('name')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-800"
                >
                  Candidate
                  <SortIcon field="name" sortBy={sortBy} sortOrder={sortOrder} />
                </button>
              </div>
            </th>
            <th className="px-4 py-3 whitespace-nowrap">
              <button
                type="button"
                onClick={() => onToggleSort('experience')}
                className="inline-flex items-center gap-1.5 hover:text-slate-800"
              >
                Experience
                <SortIcon field="experience" sortBy={sortBy} sortOrder={sortOrder} />
              </button>
            </th>
            <th className="px-4 py-3 whitespace-nowrap">Current Company</th>
            <th className="px-4 py-3 whitespace-nowrap">Current Designation</th>
            <th className="px-4 py-3 whitespace-nowrap">Location</th>
            <th className="px-4 py-3 whitespace-nowrap text-right">
              <button
                type="button"
                onClick={() => onToggleSort('currentCTC')}
                className="inline-flex items-center justify-end gap-1.5 hover:text-slate-800"
              >
                Current CTC
                <SortIcon field="currentCTC" sortBy={sortBy} sortOrder={sortOrder} />
              </button>
            </th>
            <th className="px-4 py-3 whitespace-nowrap">Tenure</th>
            <th className="px-4 py-3 whitespace-nowrap">Reason for Change</th>
            <th className="px-4 py-3 whitespace-nowrap">
              <button
                type="button"
                onClick={() => onToggleSort('rating')}
                className="inline-flex items-center gap-1.5 hover:text-slate-800"
              >
                Rating
                <SortIcon field="rating" sortBy={sortBy} sortOrder={sortOrder} />
              </button>
            </th>
            <th className="px-4 py-3 whitespace-nowrap">Application Status</th>
            <th className="px-4 py-3 text-right whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white text-sm">
          {candidates.map((candidate) => {
            const selected = selectedIds.includes(candidate._id);
            return (
              <tr
                key={candidate._id}
                onClick={() => onViewProfile(candidate)}
                className={`group cursor-pointer transition-colors ${
                  selected ? 'bg-brand-50/45' : 'hover:bg-slate-50/90'
                }`}
              >
                <td className="sticky left-0 z-10 bg-white px-4 py-3.5 shadow-[1px_0_0_0_#f1f5f9] group-hover:bg-slate-50/95">
                  <div className="flex items-center gap-2.5 min-w-[225px]">
                    {hasSelectionSupport && (
                      <input
                        type="checkbox"
                        checked={selected}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => onToggleSelect(candidate._id)}
                        aria-label={`Select ${candidate.name}`}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-emerald-700 cursor-pointer shrink-0"
                      />
                    )}
                    {onToggleFavorite && (
                      <button
                        type="button"
                        aria-label={candidate.favorite ? `Unstar ${candidate.name}` : `Star ${candidate.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(candidate);
                        }}
                        className="rounded p-0.5 text-slate-300 hover:text-amber-500 shrink-0"
                      >
                        <Star className={`h-3.5 w-3.5 ${candidate.favorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                      </button>
                    )}
                    <Avatar name={candidate.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900 group-hover:text-brand-800">
                        {candidate.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {candidate.roleApplied || candidate.email} · {formatDateShort(candidate.applicationDate)}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-slate-700 tabular-nums">
                  {formatYears(candidate.experience)}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-slate-800">
                  {candidate.currentCompany}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-600 max-w-[165px] truncate" title={candidate.currentDesignation}>
                  {candidate.currentDesignation}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-600">
                  {candidate.location}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-right text-xs font-semibold text-slate-800 tabular-nums">
                  {formatCTC(candidate.currentCTC)}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-600 tabular-nums">
                  {formatYears(candidate.tenure)}
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-600 max-w-[190px]">
                  <p className="truncate" title={candidate.reasonForChange}>
                    {candidate.reasonForChange}
                  </p>
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                  <StarRating
                    value={candidate.rating || 0}
                    size="xs"
                    onChange={onRate ? (val) => onRate(candidate, val) : undefined}
                  />
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <CandidateStatusBadge status={candidate.status} />
                </td>
                <td className="px-4 py-3.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu
                    ariaLabel={`Actions for ${candidate.name}`}
                    trigger={
                      <button
                        type="button"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    }
                    items={[
                      {
                        label: 'View Profile',
                        icon: Eye,
                        onClick: () => onViewProfile(candidate)
                      },
                      {
                        label: 'Schedule Interview',
                        icon: CalendarClock,
                        iconClass: 'text-brand-600',
                        onClick: () => onScheduleInterview(candidate)
                      },
                      {
                        label: 'Edit Candidate',
                        icon: Pencil,
                        onClick: () => onEdit(candidate)
                      },
                      { divider: true },
                      {
                        label: 'Shortlist',
                        icon: CheckCircle2,
                        iconClass: 'text-emerald-600',
                        disabled: candidate.status === 'Shortlisted',
                        onClick: () => onStatusAction(candidate, 'Shortlisted')
                      },
                      {
                        label: 'Put On Hold',
                        icon: PauseCircle,
                        iconClass: 'text-amber-600',
                        disabled: candidate.status === 'On Hold',
                        onClick: () => onStatusAction(candidate, 'On Hold')
                      },
                      {
                        label: 'Reject',
                        icon: XCircle,
                        danger: true,
                        disabled: candidate.status === 'Rejected',
                        onClick: () => onStatusAction(candidate, 'Rejected')
                      },
                      { divider: true },
                      {
                        label: 'Delete Candidate',
                        icon: Trash2,
                        danger: true,
                        onClick: () => onDelete(candidate)
                      }
                    ]}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
