import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Video, Phone, MapPin } from 'lucide-react';
import { Button } from '../common/Button';
import { formatTime12h } from '../../utils/formatters';
import { INTERVIEW_STATUS_STYLES } from '../../utils/statusConfig';

const startOfWeek = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const diff = d.getDay() === 0 ? -6 : 1 - d.getDay();
  d.setDate(d.getDate() + diff);
  return d;
};

export const WeeklyCalendarView = ({ interviews = [], onSelectInterview }) => {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));

  const days = useMemo(() => {
    return Array.from({ length: 7 }).map((_, idx) => {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + idx);
      const isToday = d.toDateString() === new Date().toDateString();
      const dayKey = d.toDateString();
      const items = interviews
        .filter((iv) => new Date(iv.date).toDateString() === dayKey)
        .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)));
      return { date: d, isToday, items };
    });
  }, [weekStart, interviews]);

  const shiftWeek = (delta) => {
    const next = new Date(weekStart);
    next.setDate(weekStart.getDate() + delta * 7);
    setWeekStart(next);
  };

  const rangeLabel = `${days[0].date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – ${days[6].date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Weekly Interview Calendar</h3>
          <p className="text-xs text-slate-500 tabular-nums">{rangeLabel}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="secondary" size="xs" onClick={() => shiftWeek(-1)} aria-label="Previous week">
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <Button variant="secondary" size="xs" onClick={() => setWeekStart(startOfWeek(new Date()))}>
            Today
          </Button>
          <Button variant="secondary" size="xs" onClick={() => shiftWeek(1)} aria-label="Next week">
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 lg:grid-cols-7 lg:divide-x lg:divide-y-0">
        {days.map((day) => (
          <div key={day.date.toISOString()} className={`min-h-[210px] p-3 ${day.isToday ? 'bg-brand-50/35' : 'bg-white'}`}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {day.date.toLocaleDateString('en-IN', { weekday: 'short' })}
              </span>
              <span
                className={`inline-flex h-6 min-w-[24px] items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums ${
                  day.isToday ? 'bg-brand-600 text-white' : 'text-slate-700'
                }`}
              >
                {day.date.getDate()}
              </span>
            </div>

            {day.items.length === 0 ? (
              <p className="py-6 text-center text-[11px] text-slate-400">No rounds</p>
            ) : (
              <div className="space-y-2">
                {day.items.map((iv) => {
                  const style = INTERVIEW_STATUS_STYLES[iv.status] || INTERVIEW_STATUS_STYLES.Scheduled;
                  return (
                    <button
                      key={iv._id}
                      type="button"
                      onClick={() => onSelectInterview?.(iv)}
                      className={`w-full rounded-lg border p-2.5 text-left transition-all hover:shadow-xs ${style.bg} ${style.border}`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-semibold tabular-nums">
                        <span className={style.text}>{formatTime12h(iv.startTime)}</span>
                        {iv.mode === 'Online' && <Video className="h-3 w-3 text-[#2C7A8C]" />}
                        {iv.mode === 'Phone' && <Phone className="h-3 w-3 text-[#16866A]" />}
                        {iv.mode === 'Offline' && <MapPin className="h-3 w-3 text-[#D69A36]" />}
                      </div>
                      <p className="mt-1 truncate text-xs font-semibold text-slate-900">
                        {iv.candidate?.name || 'Candidate'}
                      </p>
                      <p className="truncate text-[10px] text-slate-600">{iv.type}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
