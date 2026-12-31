import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { Card, CardBody, CardHeader } from '../common/Card';

const STATUS_COLORS = {
  Scheduled: '#2C7A8C',
  Rescheduled: '#D69A36',
  Completed: '#16866A',
  Cancelled: '#D9534F'
};

export const InterviewActivityChart = ({ data = [] }) => {
  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Interview Activity"
        subtitle="Count of scheduled, rescheduled, completed & cancelled sessions"
      />
      <CardBody className="flex-1">
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 18, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE7" horizontal={false} />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 12, fill: '#687571' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="status"
                width={90}
                tick={{ fontSize: 12, fill: '#36413E' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => [`${value} interviews`, 'Total']}
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #E5EAE7',
                  fontSize: '12px',
                  boxShadow: '0 8px 20px rgba(23,33,31,0.08)'
                }}
              />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={28}>
                {data.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#687571'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  );
};
