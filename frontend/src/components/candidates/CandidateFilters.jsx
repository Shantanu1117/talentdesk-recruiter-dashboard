import { Download, LayoutGrid, RotateCcw, Search, Star, Table2 } from 'lucide-react';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { CANDIDATE_STATUSES, CTC_RANGES, EXPERIENCE_RANGES } from '../../utils/constants';

export const CandidateFilters = ({
  search,
  onSearchChange,
  status,
  onStatusChange,
  location,
  onLocationChange,
  expRange,
  onExpRangeChange,
  ctcRange,
  onCtcRangeChange,
  minRating,
  onMinRatingChange,
  favoriteOnly,
  onFavoriteOnlyChange,
  sortValue,
  onSortChange,
  viewMode = 'table',
  onViewModeChange,
  onExportCsv,
  exporting = false,
  locations = [],
  hasActiveFilters,
  onClearAll
}) => {
  return (
    <div className="border-b border-slate-100 bg-white px-5 py-4 space-y-3">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="flex-1 min-w-0">
          <Input
            icon={Search}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by candidate name, company, designation, location, skill, or tag..."
            aria-label="Search candidates"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <div className="sm:w-36">
            <Select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => onStatusChange(e.target.value)}
              options={[
                { value: 'all', label: 'All Statuses' },
                ...CANDIDATE_STATUSES.map((s) => ({ value: s, label: s }))
              ]}
            />
          </div>
          <div className="sm:w-32">
            <Select
              aria-label="Filter by location"
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              options={[
                { value: 'all', label: 'All Cities' },
                ...locations.map((loc) => ({ value: loc, label: loc }))
              ]}
            />
          </div>
          <div className="sm:w-32">
            <Select
              aria-label="Filter by experience"
              value={expRange}
              onChange={(e) => onExpRangeChange(e.target.value)}
              options={EXPERIENCE_RANGES.map((r) => ({ value: r.value, label: r.label }))}
            />
          </div>
          <div className="sm:w-32">
            <Select
              aria-label="Filter by current CTC"
              value={ctcRange}
              onChange={(e) => onCtcRangeChange(e.target.value)}
              options={CTC_RANGES.map((r) => ({ value: r.value, label: r.label }))}
            />
          </div>
          <div className="sm:w-28">
            <Select
              aria-label="Filter by rating"
              value={minRating}
              onChange={(e) => onMinRatingChange(e.target.value)}
              options={[
                { value: 'all', label: 'Any Rating' },
                { value: '3', label: '3+ Stars' },
                { value: '4', label: '4+ Stars' },
                { value: '5', label: '5 Stars' }
              ]}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {['all', ...CANDIDATE_STATUSES].map((item) => {
            const active = status === item && !favoriteOnly;
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  onFavoriteOnlyChange(false);
                  onStatusChange(item);
                }}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-brand-800 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                }`}
              >
                {item === 'all' ? 'All' : item}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onFavoriteOnlyChange(!favoriteOnly)}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
              favoriteOnly
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-amber-50/50 hover:text-amber-700'
            }`}
          >
            <Star className={`h-3 w-3 ${favoriteOnly ? 'fill-amber-400 text-amber-500' : 'text-slate-400'}`} />
            Starred
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-44">
            <Select
              aria-label="Sort candidates"
              value={sortValue}
              onChange={(e) => onSortChange(e.target.value)}
              className="h-8 text-xs"
              options={[
                { value: 'applicationDate:desc', label: 'Newest Applied' },
                { value: 'applicationDate:asc', label: 'Oldest Applied' },
                { value: 'rating:desc', label: 'Highest Rated' },
                { value: 'name:asc', label: 'Name (A–Z)' },
                { value: 'name:desc', label: 'Name (Z–A)' },
                { value: 'experience:desc', label: 'Experience (High–Low)' },
                { value: 'experience:asc', label: 'Experience (Low–High)' },
                { value: 'currentCTC:desc', label: 'CTC (High–Low)' },
                { value: 'currentCTC:asc', label: 'CTC (Low–High)' }
              ]}
            />
          </div>

          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5" role="group" aria-label="View mode">
            <button
              type="button"
              onClick={() => onViewModeChange?.('table')}
              aria-label="Table view"
              aria-pressed={viewMode === 'table'}
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-brand-800 shadow-xs'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange?.('grid')}
              aria-label="Card grid view"
              aria-pressed={viewMode === 'grid'}
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-brand-800 shadow-xs'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
          </div>

          {onExportCsv && (
            <Button variant="secondary" size="xs" onClick={onExportCsv} loading={exporting}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          )}

          {hasActiveFilters && (
            <Button variant="ghost" size="xs" onClick={onClearAll} className="text-slate-500">
              <RotateCcw className="h-3.5 w-3.5" />
              Clear filters
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
