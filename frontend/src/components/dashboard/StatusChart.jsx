import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardBody, CardHeader } from '../common/Card';
import { CANDIDATE_STATUS_STYLES } from '../../utils/statusConfig';

export const StatusChart = ({ data = [] }) => {
  const nonZero = data.filter((item) => item.count > 0);
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Applicant Status Distribution"
        subtitle="Live breakdown across all pipeline stages"
      />
      <CardBody className="flex flex-1 flex-col justify-center">
        {total === 0 ? (
          <p className="py-12 text-center text-xs text-slate-500">No applicant data available yet.</p>
        ) : (
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZero}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {nonZero.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={CANDIDATE_STATUS_STYLES[entry.status]?.chart || '#64748B'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [`${value} candidates`, name]}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                      boxShadow: '0 4px 12px rgba(15,23,42,0.08)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2.5">
              {data.map((item) => {
                const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
                const color = CANDIDATE_STATUS_STYLES[item.status]?.chart || '#64748B';
                return (
                  <div key={item.status} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                      <span className="truncate text-slate-700">{item.status}</span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums shrink-0">
                      <span className="font-semibold text-slate-900">{item.count}</span>
                      <span className="w-8 text-right text-slate-400">{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
};
