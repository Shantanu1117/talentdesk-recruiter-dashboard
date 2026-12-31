import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/formatters';

export const DropdownMenu = ({ trigger, items = [], align = 'right', ariaLabel = 'Actions menu' }) => {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const menuWidth = 200;
      const estimatedHeight = Math.min(items.length * 36 + 16, 300);
      const spaceBelow = window.innerHeight - rect.bottom;
      const top = spaceBelow < estimatedHeight ? Math.max(8, rect.top - estimatedHeight - 4) : rect.bottom + 4;
      const left =
        align === 'right'
          ? Math.max(8, Math.min(window.innerWidth - menuWidth - 8, rect.right - menuWidth))
          : Math.max(8, Math.min(window.innerWidth - menuWidth - 8, rect.left));
      setPosition({ top, left });
    }
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const handleScroll = () => setOpen(false);
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [open, align, items.length]);

  return (
    <>
      <div
        ref={triggerRef}
        className="inline-flex"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        {trigger}
      </div>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ top: position.top, left: position.left, width: 200 }}
            className="fixed z-[70] rounded-lg border border-slate-200 bg-white py-1 shadow-dropdown"
            onClick={(e) => e.stopPropagation()}
          >
            {items.map((item, idx) => {
              if (item.divider) {
                return <div key={`divider-${idx}`} className="my-1 border-t border-slate-100" />;
              }
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    setOpen(false);
                    item.onClick?.();
                  }}
                  className={cn(
                    'flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed',
                    item.danger
                      ? 'text-red-600 hover:bg-red-50'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  )}
                >
                  {Icon && <Icon className={cn('h-3.5 w-3.5 shrink-0', item.danger ? 'text-red-500' : item.iconClass || 'text-slate-400')} />}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
};
