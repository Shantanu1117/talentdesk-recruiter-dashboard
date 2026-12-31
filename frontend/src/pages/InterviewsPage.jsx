import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, CalendarClock, CalendarDays, List, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { Select } from '../components/common/Select';
import { Skeleton } from '../components/common/Skeleton';
import { InterviewCard } from '../components/interviews/InterviewCard';
import { InterviewFormModal } from '../components/interviews/InterviewFormModal';
import { WeeklyCalendarView } from '../components/interviews/WeeklyCalendarView';
import { useNotifications } from '../context/NotificationContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { interviewService } from '../services/interviewService';
import { INTERVIEW_MODES, INTERVIEW_TYPES } from '../utils/constants';
import { extractApiError, formatDate } from '../utils/formatters';

const STATUS_TABS = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'Scheduled', label: 'Scheduled' },
  { key: 'Rescheduled', label: 'Rescheduled' },
  { key: 'Completed', label: 'Completed' },
  { key: 'Cancelled', label: 'Cancelled' },
  { key: 'all', label: 'All' }
];

export const InterviewsPage = () => {
  const { refreshNotifications } = useNotifications();

  const [tab, setTab] = useState('upcoming');
  const [typeFilter, setTypeFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [viewMode, setViewMode] = useLocalStorage('talentdesk_interviews_view', 'agenda');

  const [interviews, setInterviews] = useState([]);
  const [counts, setCounts] = useState({ Scheduled: 0, Rescheduled: 0, Completed: 0, Cancelled: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadInterviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        type: typeFilter,
        mode: modeFilter,
        limit: 100
      };
      if (tab === 'upcoming') {
        params.scope = 'upcoming';
      } else if (tab !== 'all') {
        params.status = tab;
      }

      const result = await interviewService.list(params);
      setInterviews(result.interviews);
      setCounts(result.counts || { Scheduled: 0, Rescheduled: 0, Completed: 0, Cancelled: 0 });
    } catch (err) {
      setError(extractApiError(err, 'Failed to load interviews.'));
    } finally {
      setLoading(false);
    }
  }, [tab, typeFilter, modeFilter]);

  useEffect(() => {
    loadInterviews();
  }, [loadInterviews]);

  const groupedByDay = useMemo(() => {
    const groups = new Map();
    for (const item of interviews) {
      const key = new Date(item.date).toDateString();
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          label: formatDate(item.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
          items: []
        });
      }
      groups.get(key).items.push(item);
    }
    return Array.from(groups.values());
  }, [interviews]);

  const handleMarkCompleted = async (interview) => {
    try {
      await interviewService.update(interview._id, { status: 'Completed' });
      toast.success('Interview marked as completed.');
      await loadInterviews();
      refreshNotifications();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update interview status.'));
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setActionLoading(true);
    try {
      await interviewService.update(cancelTarget._id, { status: 'Cancelled' });
      toast.success('Interview cancelled.');
      setCancelTarget(null);
      await loadInterviews();
      refreshNotifications();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to cancel interview.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await interviewService.remove(deleteTarget._id);
      toast.success('Interview record deleted.');
      setDeleteTarget(null);
      await loadInterviews();
      refreshNotifications();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete interview.'));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Interviews</h1>
          <p className="mt-1 text-sm text-slate-500">
            Internal interview scheduler for screening, technical, managerial, HR, and final rounds.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingInterview(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Schedule Interview
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <span className="absolute inset-x-0 top-0 h-[3px] bg-[#2C7A8C]" />
          <p className="text-xs font-medium text-slate-500">Scheduled</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#1E5663] tabular-nums">{counts.Scheduled}</p>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <span className="absolute inset-x-0 top-0 h-[3px] bg-[#D69A36]" />
          <p className="text-xs font-medium text-slate-500">Rescheduled</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#8F6319] tabular-nums">{counts.Rescheduled}</p>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <span className="absolute inset-x-0 top-0 h-[3px] bg-[#16866A]" />
          <p className="text-xs font-medium text-slate-500">Completed</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#0F5E4B] tabular-nums">{counts.Completed}</p>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <span className="absolute inset-x-0 top-0 h-[3px] bg-[#D9534F]" />
          <p className="text-xs font-medium text-slate-500">Cancelled</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#992F2C] tabular-nums">{counts.Cancelled}</p>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((item) => {
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-40">
              <Select
                aria-label="Filter by interview type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="h-8 text-xs"
                options={[
                  { value: 'all', label: 'All Types' },
                  ...INTERVIEW_TYPES.map((t) => ({ value: t, label: t }))
                ]}
              />
            </div>
            <div className="w-36">
              <Select
                aria-label="Filter by interview mode"
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value)}
                className="h-8 text-xs"
                options={[
                  { value: 'all', label: 'All Modes' },
                  ...INTERVIEW_MODES.map((m) => ({ value: m, label: m }))
                ]}
              />
            </div>
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                aria-label="Calendar view"
                aria-pressed={viewMode === 'calendar'}
                className={`rounded-md p-1.5 transition-colors ${
                  viewMode === 'calendar' ? 'bg-white text-brand-700 shadow-xs' : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('agenda')}
                aria-label="Agenda view"
                aria-pressed={viewMode === 'agenda'}
                className={`rounded-md p-1.5 transition-colors ${
                  viewMode === 'agenda' ? 'bg-white text-brand-700 shadow-xs' : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                <CalendarDays className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                className={`rounded-md p-1.5 transition-colors ${
                  viewMode === 'list' ? 'bg-white text-brand-700 shadow-xs' : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadInterviews} />
      ) : viewMode === 'calendar' ? (
        <WeeklyCalendarView
          interviews={interviews}
          onSelectInterview={(item) => {
            setEditingInterview(item);
            setModalOpen(true);
          }}
        />
      ) : interviews.length === 0 ? (
        <Card>
          <EmptyState
            icon={CalendarClock}
            title="No interviews found"
            description="No interviews match the selected view or filters. Schedule a new round to get started."
            actionLabel="Schedule Interview"
            onAction={() => {
              setEditingInterview(null);
              setModalOpen(true);
            }}
          />
        </Card>
      ) : viewMode === 'agenda' ? (
        <div className="space-y-6">
          {groupedByDay.map((group) => (
            <section key={group.key} className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-600 ring-4 ring-brand-100" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                  {group.label}
                </h3>
                <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-600 tabular-nums">
                  {group.items.length}
                </span>
              </div>
              <div className="space-y-3 border-l-2 border-slate-200 pl-5 ml-1">
                {group.items.map((interview) => (
                  <InterviewCard
                    key={interview._id}
                    interview={interview}
                    onEdit={(item) => {
                      setEditingInterview(item);
                      setModalOpen(true);
                    }}
                    onMarkCompleted={handleMarkCompleted}
                    onCancel={(item) => setCancelTarget(item)}
                    onDelete={(item) => setDeleteTarget(item)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {interviews.map((interview) => (
            <InterviewCard
              key={interview._id}
              interview={interview}
              onEdit={(item) => {
                setEditingInterview(item);
                setModalOpen(true);
              }}
              onMarkCompleted={handleMarkCompleted}
              onCancel={(item) => setCancelTarget(item)}
              onDelete={(item) => setDeleteTarget(item)}
            />
          ))}
        </div>
      )}

      <InterviewFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        interview={editingInterview}
        onSaved={() => {
          loadInterviews();
          refreshNotifications();
        }}
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        loading={actionLoading}
        title="Cancel interview?"
        description={`Are you sure you want to cancel the ${cancelTarget?.type || ''} interview for ${cancelTarget?.candidate?.name || 'this candidate'}?`}
        confirmLabel="Cancel interview"
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={actionLoading}
        title="Delete interview record?"
        description="This permanently removes the interview record from TalentDesk."
        confirmLabel="Delete record"
      />
    </div>
  );
};
