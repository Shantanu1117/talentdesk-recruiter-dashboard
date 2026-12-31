import { cn } from '../../utils/formatters';

export const Skeleton = ({ className = '' }) => (
  <div className={cn('animate-pulse rounded-md bg-slate-200/75', className)} />
);

export const TableSkeleton = ({ rows = 6, cols = 8 }) => (
  <div className="divide-y divide-slate-100">
    {Array.from({ length: rows }).map((_, rowIdx) => (
      <div key={rowIdx} className="flex items-center gap-4 px-5 py-3.5">
        {Array.from({ length: cols }).map((__, colIdx) => (
          <Skeleton
            key={colIdx}
            className={cn('h-4', colIdx === 0 ? 'w-44' : colIdx === cols - 1 ? 'w-16' : 'flex-1')}
          />
        ))}
      </div>
    ))}
  </div>
);

export const KpiGridSkeleton = ({ count = 4 }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="rounded-xl border border-slate-200 bg-white p-5">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="mt-3 h-7 w-16" />
        <Skeleton className="mt-2.5 h-3 w-32" />
      </div>
    ))}
  </div>
);
