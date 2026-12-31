import { Card, CardBody, CardHeader } from '../common/Card';

const BAR_COLORS = ['bg-[#477DA6]', 'bg-[#16866A]', 'bg-[#2C7A8C]', 'bg-[#15803D]'];

export const PipelineFunnelChart = ({ data = [] }) => {
  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Pipeline Conversion Funnel"
        subtitle="Stage-to-stage progression derived from current statuses"
      />
      <CardBody className="flex-1 flex flex-col justify-center space-y-5">
        {data.map((item, idx) => {
          const widthPct = Math.max(5, Math.round((item.count / max) * 100));
          const conversion =
            idx === 0 || data[idx - 1].count === 0
              ? '100%'
              : `${Math.round((item.count / data[idx - 1].count) * 100)}%`;

          return (
            <div key={item.stage}>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">{item.stage}</span>
                <div className="flex items-center gap-2.5 tabular-nums">
                  <span className="font-semibold text-slate-900">{item.count}</span>
                  {idx > 0 && (
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {conversion} conv.
                    </span>
                  )}
                </div>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[idx] || 'bg-[#16866A]'}`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardBody>
    </Card>
  );
};
