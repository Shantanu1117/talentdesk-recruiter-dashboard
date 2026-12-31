import { forwardRef } from 'react';
import { cn } from '../../utils/formatters';

export const Textarea = forwardRef(function Textarea(
  { label, error, helperText, className = '', wrapperClassName = '', id, required, rows = 3, ...props },
  ref
) {
  const textareaId = id || props.name;
  return (
    <div className={cn('w-full', wrapperClassName)}>
      {label && (
        <label htmlFor={textareaId} className="mb-1.5 block text-xs font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        className={cn(
          'w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150',
          error
            ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
            : 'border-slate-200 hover:border-slate-300 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20',
          'disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed',
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {!error && helperText && <p className="mt-1 text-xs text-slate-500">{helperText}</p>}
    </div>
  );
});
