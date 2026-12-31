import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { Card, CardBody, CardHeader } from '../common/Card';

export const TrendChart = ({ data = [] }) => {
  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Applications Received Over Time"
        subtitle="Monthly inflow grouped by application date"
      />
      <CardBody className="flex-1">
        {data.length === 0 ? (
          <p className="py-12 text-center text-xs text-slate-500">No trend data available for this range.</p>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 14, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="applicationsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16866A" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#16866A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE7" vertical={false} />
                <XAxis
                  dataKey="period"
                  tick={{ fontSize: 12, fill: '#687571' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#687571' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [`${value} applications`, 'Received']}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E5EAE7',
                    fontSize: '12px',
                    boxShadow: '0 8px 20px rgba(23,33,31,0.08)'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="applications"
                  stroke="#16866A"
                  strokeWidth={2.5}
                  fill="url(#applicationsGradient)"
                  dot={{ r: 4, fill: '#16866A', strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#0F5E4B' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardBody>
    </Card>
  );
};
