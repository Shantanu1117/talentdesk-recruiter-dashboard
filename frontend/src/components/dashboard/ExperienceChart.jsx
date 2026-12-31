import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { Card, CardBody, CardHeader } from '../common/Card';

export const ExperienceChart = ({ data = [] }) => {
  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Candidate Experience Distribution"
        subtitle="Applicant volume grouped by total years of experience"
      />
      <CardBody className="flex-1">
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE7" vertical={false} />
              <XAxis
                dataKey="range"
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
                formatter={(value, name) =>
                  name === 'count' ? [`${value} candidates`, 'Count'] : [`₹${value} LPA`, 'Avg CTC']
                }
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #E5EAE7',
                  fontSize: '12px',
                  boxShadow: '0 8px 20px rgba(23,33,31,0.08)'
                }}
              />
              <Bar dataKey="count" fill="#2C7A8C" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  );
};
