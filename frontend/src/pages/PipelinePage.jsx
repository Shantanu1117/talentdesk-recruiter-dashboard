import { useCallback, useEffect, useState } from 'react';
import { Plus, RefreshCw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { ErrorState } from '../components/common/ErrorState';
import { Skeleton } from '../components/common/Skeleton';
import { PipelineBoard } from '../components/pipeline/PipelineBoard';
import { CandidateProfileDrawer } from '../components/candidates/CandidateProfileDrawer';
import { CandidateFormModal } from '../components/candidates/CandidateFormModal';
import { InterviewFormModal } from '../components/interviews/InterviewFormModal';
import { useDebounce } from '../hooks/useDebounce';
import { useNotifications } from '../context/NotificationContext';
import { candidateService } from '../services/candidateService';
import { extractApiError } from '../utils/formatters';

export const PipelinePage = () => {
  const { refreshNotifications } = useNotifications();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);

  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [drawerRefreshKey, setDrawerRefreshKey] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState(null);

  const [interviewOpen, setInterviewOpen] = useState(false);
  const [interviewCandidate, setInterviewCandidate] = useState(null);
  const [editingInterview, setEditingInterview] = useState(null);

  const loadCandidates = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await candidateService.list({
        search: debouncedSearch,
        limit: 100,
        sortBy: 'updatedAt',
        sortOrder: 'desc'
      });
      setCandidates(result.candidates);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load recruitment pipeline.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  const handleMoveStatus = async (candidate, targetStatus) => {
    if (!candidate || candidate.status === targetStatus) return;

    const previousSnapshot = candidates;
    setUpdatingId(candidate._id);
    setCandidates((prev) =>
      prev.map((item) => (item._id === candidate._id ? { ...item, status: targetStatus } : item))
    );

    try {
      await candidateService.updateStatus(
        candidate._id,
        targetStatus,
        `Moved via pipeline board from ${candidate.status} to ${targetStatus}`
      );
      toast.success(`${candidate.name} moved to ${targetStatus}.`);
      setDrawerRefreshKey((k) => k + 1);
      refreshNotifications();
    } catch (err) {
      setCandidates(previousSnapshot);
      toast.error(extractApiError(err, 'Failed to move candidate. Changes reverted.'));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Recruitment Pipeline</h1>
          <p className="mt-1 text-sm text-slate-500">
            Drag candidate cards between stages or use the stage selector on each card. All updates sync directly with MongoDB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-56">
            <Input
              icon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter pipeline..."
              aria-label="Filter pipeline candidates"
            />
          </div>
          <Button variant="secondary" onClick={loadCandidates} aria-label="Refresh pipeline">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button
            onClick={() => {
              setEditingCandidate(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Candidate
          </Button>
        </div>
      </div>

      {!loading && !error && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-slate-500">Active Pipeline</p>
            <p className="mt-0.5 text-lg font-semibold text-slate-900 tabular-nums">
              {candidates.filter((c) => !['Rejected', 'Hired'].includes(c.status)).length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-slate-500">Starred Candidates</p>
            <p className="mt-0.5 text-lg font-semibold text-amber-600 tabular-nums">
              {candidates.filter((c) => c.favorite).length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-slate-500">Avg Experience</p>
            <p className="mt-0.5 text-lg font-semibold text-slate-900 tabular-nums">
              {candidates.length
                ? `${(candidates.reduce((sum, c) => sum + Number(c.experience || 0), 0) / candidates.length).toFixed(1)} yrs`
                : '0 yrs'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-slate-500">Avg Current CTC</p>
            <p className="mt-0.5 text-lg font-semibold text-brand-700 tabular-nums">
              {candidates.length
                ? `₹${(candidates.reduce((sum, c) => sum + Number(c.currentCTC || 0), 0) / candidates.length).toFixed(1)} LPA`
                : '₹0 LPA'}
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-[460px] min-w-[272px] flex-1 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Pipeline unavailable" message={error} onRetry={loadCandidates} />
      ) : (
        <PipelineBoard
          candidates={candidates}
          updatingId={updatingId}
          onMoveStatus={handleMoveStatus}
          onSelectCandidate={(candidate) => setSelectedCandidateId(candidate._id)}
          onScheduleInterview={(candidate) => {
            setEditingInterview(null);
            setInterviewCandidate(candidate);
            setInterviewOpen(true);
          }}
        />
      )}

      <CandidateProfileDrawer
        candidateId={selectedCandidateId}
        open={Boolean(selectedCandidateId)}
        onClose={() => setSelectedCandidateId(null)}
        refreshKey={drawerRefreshKey}
        onStatusChange={handleMoveStatus}
        onEdit={(candidate) => {
          setEditingCandidate(candidate);
          setFormOpen(true);
        }}
        onScheduleInterview={(candidate) => {
          setEditingInterview(null);
          setInterviewCandidate(candidate);
          setInterviewOpen(true);
        }}
        onEditInterview={(interview) => {
          setInterviewCandidate(null);
          setEditingInterview(interview);
          setInterviewOpen(true);
        }}
      />

      <CandidateFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        candidate={editingCandidate}
        onSaved={() => {
          loadCandidates();
          setDrawerRefreshKey((k) => k + 1);
          refreshNotifications();
        }}
      />

      <InterviewFormModal
        open={interviewOpen}
        onClose={() => setInterviewOpen(false)}
        interview={editingInterview}
        defaultCandidate={interviewCandidate}
        onSaved={() => {
          loadCandidates();
          setDrawerRefreshKey((k) => k + 1);
          refreshNotifications();
        }}
      />
    </div>
  );
};
