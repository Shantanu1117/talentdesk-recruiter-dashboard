import { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { Briefcase, Clock, IndianRupee, Users } from 'lucide-react';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import { ErrorState } from '../components/common/ErrorState';
import { KpiGridSkeleton, Skeleton } from '../components/common/Skeleton';
import { KpiCard } from '../components/dashboard/KpiCard';
import { StatusChart } from '../components/dashboard/StatusChart';
import { TrendChart } from '../components/dashboard/TrendChart';
import { ExperienceChart } from '../components/dashboard/ExperienceChart';
import { PipelineFunnelChart } from '../components/dashboard/PipelineFunnelChart';
import { InterviewActivityChart } from '../components/dashboard/InterviewActivityChart';
import { dashboardService } from '../services/dashboardService';
import { extractApiError, formatCTC, formatYears } from '../utils/formatters';

const DATE_RANGES = [
  { label: 'All time', value: 'all' },
  { label: '90 days', value: '90' },
  { label: '30 days', value: '30' },
  { label: '7 days', value: '7' }
];

export const AnalyticsPage = () => {
  const [daysRange, setDaysRange] = useState('all');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = daysRange !== 'all' ? { days: daysRange } : {};
      const data = await dashboardService.getAnalytics(params);
      setAnalytics(data);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load analytics.'));
    } finally {
      setLoading(false);
    }
  }, [daysRange]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading && !analytics) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <KpiGridSkeleton count={4} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !analytics) {
    return <ErrorState title="Analytics unavailable" message={error} onRetry={loadAnalytics} />;
  }

  const { averages } = analytics;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Hiring Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time metrics aggregated directly from candidates and interviews stored in MongoDB.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 self-start rounded-xl border border-slate-200 bg-white p-1 shadow-xs sm:self-auto">
          {DATE_RANGES.map((range) => (
            <button
              key={range.value}
              type="button"
              onClick={() => setDaysRange(range.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                daysRange === range.value
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Candidate Pool"
          value={averages.totalCandidates}
          subtitle="Active & archived records"
          icon={Users}
          tone="emerald"
        />
        <KpiCard
          label="Average Experience"
          value={formatYears(averages.avgExperience)}
          subtitle="Across selected range"
          icon={Briefcase}
          tone="blue"
        />
        <KpiCard
          label="Average Current CTC"
          value={formatCTC(averages.avgCurrentCTC)}
          subtitle={`Avg expected: ${formatCTC(averages.avgExpectedCTC)}`}
          icon={IndianRupee}
          tone="teal"
        />
        <KpiCard
          label="Average Current Tenure"
          value={formatYears(averages.avgTenure)}
          subtitle="Stability benchmark"
          icon={Clock}
          tone="amber"
        />
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <StatusChart data={analytics.statusDistribution} />
        <TrendChart data={analytics.applicationsOverTime} />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ExperienceChart data={analytics.experienceDistribution} />
        <PipelineFunnelChart data={analytics.pipelineFunnel} />
        <InterviewActivityChart data={analytics.interviewStatusDistribution} />
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7 flex flex-col">
          <CardHeader
            title="Candidates by Location"
            subtitle="Top talent hubs and average current CTC benchmark"
          />
          <CardBody className="flex-1 space-y-5">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.locationDistribution} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE7" vertical={false} />
                  <XAxis dataKey="location" tick={{ fontSize: 12, fill: '#4E5A56' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#687571' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value, name) =>
                      name === 'count' ? [`${value} candidates`, 'Volume'] : [`₹${value} LPA`, 'Avg CTC']
                    }
                    contentStyle={{ borderRadius: '10px', border: '1px solid #E5EAE7', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" fill="#16866A" radius={[6, 6, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {analytics.locationDistribution.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-2">Location</th>
                      <th className="px-4 py-2 text-right">Candidates</th>
                      <th className="px-4 py-2 text-right">Avg Current CTC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analytics.locationDistribution.map((loc) => (
                      <tr key={loc.location} className="hover:bg-slate-50/60">
                        <td className="px-4 py-2 font-medium text-slate-800">{loc.location}</td>
                        <td className="px-4 py-2 text-right tabular-nums text-slate-700">{loc.count}</td>
                        <td className="px-4 py-2 text-right tabular-nums font-semibold text-brand-700">
                          {formatCTC(loc.avgCTC)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>

        <Card className="xl:col-span-5 flex flex-col">
          <CardHeader
            title="Application Sources & Interview Types"
            subtitle="Where qualified candidates originate and round breakdown"
          />
          <CardBody className="flex-1 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Candidate Sources
              </p>
              {analytics.sourceDistribution.map((item) => {
                const max = Math.max(...analytics.sourceDistribution.map((s) => s.count), 1);
                return (
                  <div key={item.source} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{item.source}</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{item.count}</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100">
                      <div
                        className="h-2.5 rounded-full bg-brand-600 transition-all duration-500"
                        style={{ width: `${Math.max(5, (item.count / max) * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {analytics.interviewTypeDistribution?.length > 0 && (
              <div className="border-t border-slate-100 pt-5">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Interviews by Round Type
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {analytics.interviewTypeDistribution.map((item) => (
                    <div
                      key={item.type}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                    >
                      <span className="font-medium text-slate-700">{item.type}</span>
                      <span className="font-semibold text-brand-700 tabular-nums">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      </section>
    </div>
  );
};
