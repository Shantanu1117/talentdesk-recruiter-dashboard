import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  PauseCircle,
  Plus,
  Sparkles,
  Star,
  UserCheck,
  Users,
  XCircle
} from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import { ErrorState } from '../components/common/ErrorState';
import { KpiGridSkeleton, Skeleton } from '../components/common/Skeleton';
import { KpiCard } from '../components/dashboard/KpiCard';
import { RecruitmentJourneyFlow } from '../components/dashboard/RecruitmentJourneyFlow';
import { ProductivityCenterCard } from '../components/dashboard/ProductivityCenterCard';
import { StatusChart } from '../components/dashboard/StatusChart';
import { TrendChart } from '../components/dashboard/TrendChart';
import { ExperienceChart } from '../components/dashboard/ExperienceChart';
import { PipelineFunnelChart } from '../components/dashboard/PipelineFunnelChart';
import { InterviewActivityChart } from '../components/dashboard/InterviewActivityChart';
import { RecentApplicantsCard } from '../components/dashboard/RecentApplicantsCard';
import { UpcomingInterviewsCard } from '../components/dashboard/UpcomingInterviewsCard';
import { ActivityTimeline } from '../components/dashboard/ActivityTimeline';
import { CandidateFormModal } from '../components/candidates/CandidateFormModal';
import { InterviewFormModal } from '../components/interviews/InterviewFormModal';
import { CandidateStatusBadge } from '../components/candidates/CandidateStatusBadge';
import { dashboardService } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { extractApiError, formatCTC, formatRelativeTime, formatYears } from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

const DATE_RANGES = [
  { label: 'All time', value: 'all' },
  { label: '90 days', value: '90' },
  { label: '30 days', value: '30' },
  { label: '7 days', value: '7' }
];

const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export const DashboardPage = () => {
  const { user } = useAuth();
  const { refreshNotifications } = useNotifications();
  const navigate = useNavigate();
  const pageRef = useRef(null);

  const [daysRange, setDaysRange] = useState('all');
  const [overview, setOverview] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [candidateModalOpen, setCandidateModalOpen] = useState(false);
  const [interviewModalOpen, setInterviewModalOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = daysRange !== 'all' ? { days: daysRange } : {};
      const [overviewRes, analyticsRes] = await Promise.all([
        dashboardService.getOverview(params),
        dashboardService.getAnalytics(params)
      ]);
      setOverview(overviewRes);
      setAnalytics(analyticsRes);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load dashboard metrics.'));
    } finally {
      setLoading(false);
    }
  }, [daysRange]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (loading || !overview || !pageRef.current) return undefined;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.td-hero-reveal', {
        y: 16,
        opacity: 0,
        duration: 0.55,
        ease: 'power2.out',
        clearProps: 'transform'
      });

      gsap.from('.td-kpi-card', {
        y: 14,
        opacity: 0,
        duration: 0.45,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform'
      });

      gsap.utils.toArray('.td-scroll-section').forEach((section) => {
        gsap.from(section, {
          y: 18,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: section,
            start: 'top 90%',
            once: true
          }
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, [loading, overview]);

  const handleSaved = () => {
    loadDashboard();
    refreshNotifications();
  };

  if (loading && !overview) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-44 w-full rounded-2xl" />
        <KpiGridSkeleton count={7} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !overview || !analytics) {
    return <ErrorState title="Dashboard unavailable" message={error} onRetry={loadDashboard} />;
  }

  const { kpis, topCandidates = [], productivity = {}, pendingTasks = [] } = overview;

  return (
    <div ref={pageRef} className="space-y-6">
      <section className="td-hero-reveal td-hero-surface relative overflow-hidden rounded-2xl px-6 py-7 text-white shadow-elevated sm:px-9 sm:py-8">
        <div className="pointer-events-none absolute inset-0 td-grid-overlay opacity-50" />
        <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/12 px-3 py-1 text-xs font-medium text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Live Pipeline Pulse · {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
            <h1 className="mt-3.5 font-display text-2xl font-semibold tracking-tight sm:text-3xl xl:text-4xl">
              {getTimeGreeting()}, {user?.name?.split(' ')[0] || 'Recruiter'}
            </h1>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-200/90 leading-relaxed">
              <strong className="text-white">{kpis.newApplicants} new applicants</strong> awaiting review,{' '}
              <strong className="text-white">{kpis.upcomingInterviewsCount} upcoming interviews</strong>, and{' '}
              <strong className="text-white">{productivity.overdueTasks || 0} overdue follow-ups</strong> across your active pipeline.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => navigate('/applicants?favorite=true')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3.5 py-2 font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                Starred picks ({kpis.starredCount || 0})
              </button>
              <button
                type="button"
                onClick={() => navigate('/pipeline')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3.5 py-2 font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                Progression rate: {kpis.shortlistRate}%
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <div className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/20 p-1">
                {DATE_RANGES.map((range) => (
                  <button
                    key={range.value}
                    type="button"
                    onClick={() => setDaysRange(range.value)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      daysRange === range.value
                        ? 'bg-[#16866A] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setInterviewModalOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <CalendarClock className="h-4 w-4" />
              Schedule Interview
            </button>
            <button
              type="button"
              onClick={() => setCandidateModalOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#16866A] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1E9B7B]"
            >
              <Plus className="h-4 w-4" />
              Add Candidate
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7" aria-label="Key recruitment metrics">
        <KpiCard
          label="Total Applicants"
          value={kpis.totalApplicants}
          subtitle={`${kpis.shortlistRate}% progressed`}
          icon={Users}
          tone="slate"
          onClick={() => navigate('/applicants')}
        />
        <KpiCard
          label="New Applicants"
          value={kpis.newApplicants}
          subtitle="Awaiting review"
          icon={Sparkles}
          tone="blue"
          onClick={() => navigate('/applicants?status=New')}
        />
        <KpiCard
          label="Shortlisted"
          value={kpis.shortlisted}
          subtitle="Ready for rounds"
          icon={CheckCircle2}
          tone="emerald"
          onClick={() => navigate('/applicants?status=Shortlisted')}
        />
        <KpiCard
          label="On Hold"
          value={kpis.onHold}
          subtitle="Pending decision"
          icon={PauseCircle}
          tone="amber"
          onClick={() => navigate('/applicants?status=On+Hold')}
        />
        <KpiCard
          label="Interviews"
          value={kpis.interviewsScheduled}
          subtitle={`${kpis.upcomingInterviewsCount} upcoming`}
          icon={CalendarClock}
          tone="teal"
          onClick={() => navigate('/interviews')}
        />
        <KpiCard
          label="Hired"
          value={kpis.hired}
          subtitle="Closed offers"
          icon={UserCheck}
          tone="green"
          onClick={() => navigate('/applicants?status=Hired')}
        />
        <KpiCard
          label="Rejected"
          value={kpis.rejected}
          subtitle="Archived profiles"
          icon={XCircle}
          tone="red"
          onClick={() => navigate('/applicants?status=Rejected')}
        />
      </section>

      <section className="td-scroll-section">
        <RecruitmentJourneyFlow
          statusCounts={overview.statusCounts}
          onSelectStatus={(status) => navigate(`/applicants?status=${encodeURIComponent(status)}`)}
        />
      </section>

      <section className="td-scroll-section grid grid-cols-1 gap-6 xl:grid-cols-2">
        <StatusChart data={analytics.statusDistribution} />
        <TrendChart data={analytics.applicationsOverTime} />
      </section>

      <section className="td-scroll-section grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ExperienceChart data={analytics.experienceDistribution} />
        <PipelineFunnelChart data={analytics.pipelineFunnel} />
        <InterviewActivityChart data={analytics.interviewStatusDistribution} />
      </section>

      <section className="td-scroll-section grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7 space-y-6">
          <RecentApplicantsCard applicants={overview.recentApplicants} />

          <Card>
            <CardHeader
              title="Top Candidates Spotlight"
              subtitle="Starred & highest-rated talent in your active pool"
              action={
                <Link to="/applicants?favorite=true" className="text-xs font-medium text-brand-700 hover:text-brand-800">
                  View starred →
                </Link>
              }
            />
            <CardBody className="p-0">
              {topCandidates.length === 0 ? (
                <p className="px-5 py-8 text-center text-xs text-slate-500">
                  Star or rate candidates to spotlight them here.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {topCandidates.map((item) => (
                    <li key={item._id}>
                      <Link
                        to={`/applicants/${item._id}`}
                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50/70 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar name={item.name} size="sm" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
                              {item.favorite && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />}
                            </div>
                            <p className="truncate text-xs text-slate-500">
                              {item.currentDesignation} at {item.currentCompany} · {formatYears(item.experience)} · {formatCTC(item.currentCTC)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          {item.rating > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#FCF5E6] px-2 py-0.5 text-[11px] font-semibold text-[#8F6319] border border-[#F0DEB3] tabular-nums">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              {item.rating}.0
                            </span>
                          )}
                          <CandidateStatusBadge status={item.status} />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Recently Updated Candidates"
              subtitle="Latest profile and status modifications"
              action={
                <Link to="/pipeline" className="text-xs font-medium text-brand-700 hover:text-brand-800">
                  Open pipeline →
                </Link>
              }
            />
            <CardBody className="p-0">
              <ul className="divide-y divide-slate-100">
                {overview.recentlyUpdated.map((item) => (
                  <li key={item._id}>
                    <Link
                      to={`/applicants/${item._id}`}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50/70"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
                        <p className="truncate text-xs text-slate-500">
                          {item.currentDesignation} at {item.currentCompany}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <CandidateStatusBadge status={item.status} />
                        <span className="hidden sm:inline text-[11px] text-slate-400 tabular-nums w-14 text-right">
                          {formatRelativeTime(item.updatedAt)}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        </div>

        <div className="xl:col-span-5 space-y-6">
          <ProductivityCenterCard
            productivity={productivity}
            tasks={pendingTasks}
            onTasksChange={loadDashboard}
          />
          <UpcomingInterviewsCard
            interviews={overview.upcomingInterviews}
            onSchedule={() => setInterviewModalOpen(true)}
          />
          <ActivityTimeline activities={overview.recentActivity} />
        </div>
      </section>

      <CandidateFormModal
        open={candidateModalOpen}
        onClose={() => setCandidateModalOpen(false)}
        onSaved={handleSaved}
      />

      <InterviewFormModal
        open={interviewModalOpen}
        onClose={() => setInterviewModalOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
};
