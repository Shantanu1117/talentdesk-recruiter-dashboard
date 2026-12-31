import { ArrowRight, PauseCircle, XCircle } from 'lucide-react';
import { Card, CardBody, CardHeader } from '../common/Card';

export const RecruitmentJourneyFlow = ({ statusCounts = {}, onSelectStatus }) => {
  const newCount = statusCounts.New || 0;
  const shortlisted = statusCounts.Shortlisted || 0;
  const interview = statusCounts['Interview Scheduled'] || 0;
  const hired = statusCounts.Hired || 0;
  const onHold = statusCounts['On Hold'] || 0;
  const rejected = statusCounts.Rejected || 0;

  const total = newCount + shortlisted + interview + hired + onHold + rejected;
  const reachedShortlist = shortlisted + interview + hired;
  const reachedInterview = interview + hired;

  const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

  const primaryStages = [
    {
      key: 'New',
      label: 'New',
      count: newCount,
      share: pct(newCount, total),
      bar: 'bg-[#477DA6]',
      ring: 'border-[#CFE0EC] bg-[#EEF4F8] text-[#315B7C]'
    },
    {
      key: 'Shortlisted',
      label: 'Shortlisted',
      count: shortlisted,
      conversion: pct(reachedShortlist, total),
      share: pct(shortlisted, total),
      bar: 'bg-[#16866A]',
      ring: 'border-[#BFDFD3] bg-[#E6F4EF] text-[#0F5E4B]'
    },
    {
      key: 'Interview Scheduled',
      label: 'Interview',
      count: interview,
      conversion: pct(reachedInterview, reachedShortlist),
      share: pct(interview, total),
      bar: 'bg-[#2C7A8C]',
      ring: 'border-[#C2DBE0] bg-[#E8F1F3] text-[#1E5663]'
    },
    {
      key: 'Hired',
      label: 'Hired',
      count: hired,
      conversion: pct(hired, reachedInterview),
      share: pct(hired, total),
      bar: 'bg-[#15803D]',
      ring: 'border-[#B6DFC8] bg-[#E3F3EA] text-[#115E3C]'
    }
  ];

  return (
    <Card className="overflow-hidden">
      <CardHeader
        title="Recruitment Journey Flow"
        subtitle="Live progression derived from current MongoDB candidate stages with Hold & Rejected branches"
        action={
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 tabular-nums">
            {total} total candidates
          </span>
        }
      />
      <CardBody className="space-y-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          {primaryStages.map((stage, idx) => (
            <div key={stage.key} className="relative flex items-stretch gap-2">
              <button
                type="button"
                onClick={() => onSelectStatus?.(stage.key)}
                className="group flex-1 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-left transition-all hover:border-brand-300 hover:bg-white hover:shadow-card"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${stage.ring}`}>
                    {stage.label}
                  </span>
                  {stage.conversion !== undefined && (
                    <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                      {stage.conversion}% conv.
                    </span>
                  )}
                </div>
                <p className="mt-3 font-display text-2xl font-semibold text-slate-900 tabular-nums">
                  {stage.count}
                </p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${stage.bar}`}
                    style={{ width: `${Math.max(stage.count > 0 ? 8 : 0, stage.share)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500 tabular-nums">
                  {stage.share}% of total pool
                </p>
              </button>

              {idx < primaryStages.length - 1 && (
                <div className="hidden md:flex items-center justify-center text-slate-300">
                  <ArrowRight className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onSelectStatus?.('On Hold')}
            className="flex items-center justify-between rounded-xl border border-[#F0DEB3] bg-[#FCF5E6]/75 px-4 py-3 text-left transition-colors hover:bg-[#FCF5E6]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D69A36]/15 text-[#8F6319]">
                <PauseCircle className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#8F6319]">On Hold Branch</p>
                <p className="text-[11px] text-slate-600">Paused pending decision or budget</p>
              </div>
            </div>
            <span className="font-display text-xl font-semibold text-[#8F6319] tabular-nums">{onHold}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectStatus?.('Rejected')}
            className="flex items-center justify-between rounded-xl border border-[#F0C8C6] bg-[#FBECEC]/75 px-4 py-3 text-left transition-colors hover:bg-[#FBECEC]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D9534F]/15 text-[#992F2C]">
                <XCircle className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#992F2C]">Rejected Branch</p>
                <p className="text-[11px] text-slate-600">Archived after evaluation</p>
              </div>
            </div>
            <span className="font-display text-xl font-semibold text-[#992F2C] tabular-nums">{rejected}</span>
          </button>
        </div>
      </CardBody>
    </Card>
  );
};
