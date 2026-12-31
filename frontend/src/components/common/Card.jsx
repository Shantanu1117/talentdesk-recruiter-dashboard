import { cn } from '../../utils/formatters';

export const Card = ({ className = '', children, ...props }) => (
  <div
    className={cn('rounded-xl border border-slate-200/90 bg-white shadow-card', className)}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader = ({ title, subtitle, action, className = '' }) => (
  <div className={cn('flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4', className)}>
    <div className="min-w-0">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const CardBody = ({ className = '', children }) => (
  <div className={cn('p-5', className)}>{children}</div>
);
