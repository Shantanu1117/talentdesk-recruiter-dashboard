import { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export const ThemeSwitcherPopover = () => {
  const { theme, setTheme, themes } = useTheme();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Switch workspace theme"
        title="Theme Studio"
        className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
      >
        <Palette className="h-4 w-4" />
        <span className="hidden md:inline">Theme</span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2.5 shadow-dropdown z-50">
          <div className="px-2 pb-2 pt-1">
            <p className="text-xs font-semibold text-slate-900">Theme Studio</p>
            <p className="text-[11px] text-slate-500">Pick your workspace atmosphere</p>
          </div>
          <div className="space-y-1">
            {themes.map((item) => {
              const active = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTheme(item.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg border p-2.5 text-left transition-all ${
                    active
                      ? 'border-brand-500 bg-brand-50/70'
                      : 'border-transparent hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 shadow-xs"
                    style={{ background: item.swatchBg }}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full ring-2 ring-white/80"
                      style={{ backgroundColor: item.swatchAccent }}
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-semibold text-slate-900">{item.name}</span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-slate-500">
                        {item.mode}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">{item.description}</p>
                  </div>
                  {active && <Check className="h-4 w-4 shrink-0 text-brand-700" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
