import { Star } from 'lucide-react';
import { cn } from '../../utils/formatters';

export const StarRating = ({ value = 0, onChange, size = 'sm', disabled = false }) => {
  const iconSize = size === 'xs' ? 'h-3 w-3' : size === 'md' ? 'h-4.5 w-4.5' : 'h-3.5 w-3.5';
  const interactive = Boolean(onChange) && !disabled;

  return (
    <div
      className="inline-flex items-center gap-0.5"
      role={interactive ? 'group' : undefined}
      aria-label={`Candidate rating: ${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;
        if (!interactive) {
          return (
            <Star
              key={star}
              className={cn(
                iconSize,
                filled ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
              )}
            />
          );
        }
        return (
          <button
            key={star}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange(star === value ? 0 : star);
            }}
            aria-label={`Rate ${star} ${star === 1 ? 'star' : 'stars'}`}
            className="rounded p-0.5 transition-transform hover:scale-110"
          >
            <Star
              className={cn(
                iconSize,
                filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300 hover:text-amber-300'
              )}
            />
          </button>
        );
      })}
    </div>
  );
};
