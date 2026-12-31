import { Inbox } from 'lucide-react';
import { Button } from './Button';

export const EmptyState = ({
  icon: Icon = Inbox,
  title = 'No results found',
  description = 'Try adjusting your filters or create a new record.',
  actionLabel,
  onAction,
  compact = false
}) => (
  <div className={`flex flex-col items-center justify-center text-center ${compact ? 'py-8 px-4' : 'py-14 px-6'}`}>
    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
      <Icon className="h-5 w-5" />
    </div>
    <h3 className="mt-3.5 text-sm font-semibold text-slate-900">{title}</h3>
    <p className="mt-1 max-w-sm text-xs text-slate-500 leading-relaxed">{description}</p>
    {actionLabel && onAction && (
      <Button variant="secondary" size="sm" onClick={onAction} className="mt-4">
        {actionLabel}
      </Button>
    )}
  </div>
);
