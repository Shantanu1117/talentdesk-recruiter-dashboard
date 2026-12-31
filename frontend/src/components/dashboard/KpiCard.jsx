import { AnimatedNumber } from '../common/AnimatedNumber';
import { cn } from '../../utils/formatters';

export const KpiCard = ({ label, value, subtitle, icon: Icon, tone = 'slate', onClick }) => {
  const toneStyles = {
    emerald: { icon: 'bg-[#E6F4EF] text-[#16866A]', accent: 'bg-[#16866A]' },
    blue: { icon: 'bg-[#EEF4F8] text-[#477DA6]', accent: 'bg-[#477DA6]' },
    teal: { icon: 'bg-[#E8F1F3] text-[#2C7A8C]', accent: 'bg-[#2C7A8C]' },
    amber: { icon: 'bg-[#FCF5E6] text-[#B87E1E]', accent: 'bg-[#D69A36]' },
    red: { icon: 'bg-[#FBECEC] text-[#D9534F]', accent: 'bg-[#D9534F]' },
    green: { icon: 'bg-[#E3F3EA] text-[#15803D]', accent: 'bg-[#15803D]' },
    slate: { icon: 'bg-slate-100 text-slate-700', accent: 'bg-graphite-700' }
  };

  const styles = toneStyles[tone] || toneStyles.slate;
  const Component = onClick ? 'button' : 'div';
  const isNumeric = typeof value === 'number' || (!Number.isNaN(Number(value)) && String(value).trim() !== '');

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'td-kpi-card group relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-card transition-all duration-200',
        onClick && 'hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-elevated cursor-pointer'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] font-medium text-slate-500">{label}</p>
        {Icon && (
          <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105', styles.icon)}>
            <Icon className="h-4.5 w-4.5" />
          </div>
        )}
      </div>
      <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
        {isNumeric ? <AnimatedNumber value={Number(value)} /> : value}
      </p>
      {subtitle && (
        <div className="mt-2 flex items-center gap-2">
          <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', styles.accent)} />
          <p className="truncate text-xs text-slate-500">{subtitle}</p>
        </div>
      )}
    </Component>
  );
};
