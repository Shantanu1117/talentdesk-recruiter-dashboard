import { AlertCircle, RotateCw } from 'lucide-react';
import { Button } from './Button';

export const ErrorState = ({
  title = 'Unable to load data',
  message = 'Something went wrong while contacting the server.',
  onRetry
}) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-red-200/80 bg-red-50/40 px-6 py-12 text-center">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-600">
      <AlertCircle className="h-5 w-5" />
    </div>
    <h3 className="mt-3 text-sm font-semibold text-slate-900">{title}</h3>
    <p className="mt-1 max-w-md text-xs text-slate-600">{message}</p>
    {onRetry && (
      <Button variant="secondary" size="sm" onClick={onRetry} className="mt-4">
        <RotateCw className="h-3.5 w-3.5" />
        Try again
      </Button>
    )}
  </div>
);
