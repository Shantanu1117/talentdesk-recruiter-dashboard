import { cn } from '../../utils/formatters';

export const Badge = ({ children, dotColor, className = '' }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium',
      className
    )}
  >
    {dotColor && <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', dotColor)} />}
    {children}
  </span>
);
