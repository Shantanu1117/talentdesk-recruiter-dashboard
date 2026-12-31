import { cn, getAvatarTone, getInitials } from '../../utils/formatters';

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-11 w-11 text-sm',
  xl: 'h-14 w-14 text-base'
};

export const Avatar = ({ name = '', size = 'md', className = '', style }) => {
  return (
    <div
      style={style}
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold',
        !style && getAvatarTone(name),
        SIZES[size] || SIZES.md,
        className
      )}
    >
      {getInitials(name) || '?'}
    </div>
  );
};
