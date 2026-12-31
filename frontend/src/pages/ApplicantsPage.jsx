import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  GitCompareArrows,
  KanbanSquare,
  PauseCircle,
  Plus,
  Trash2,
  Users,
  X,
  XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { Pagination } from '../components/common/Pagination';
import { TableSkeleton } from '../components/common/Skeleton';
import { Textarea } from '../components/common/Textarea';
import { CandidateFilters } from '../components/candidates/CandidateFilters';
import { CandidateTable } from '../components/candidates/CandidateTable';
import { CandidateCardGrid } from '../components/candidates/CandidateCardGrid';
import { CandidateCompareModal } from '../components/candidates/CandidateCompareModal';
import { CandidateFormModal } from '../components/candidates/CandidateFormModal';
import { CandidateProfileDrawer } from '../components/candidates/CandidateProfileDrawer';
import { InterviewFormModal } from '../components/interviews/InterviewFormModal';
import { useDebounce } from '../hooks/useDebounce';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useNotifications } from '../context/NotificationContext';
import { candidateService } from '../services/candidateService';
import { presetService } from '../services/presetService';
import { CTC_RANGES, EXPERIENCE_RANGES } from '../utils/constants';
import { exportCandidatesToCsv } from '../utils/exportCsv';
import { extractApiError } from '../utils/formatters';

export const ApplicantsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshNotifications } = useNotifications();

  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [status, setStatus] = useState(() => searchParams.get('status') || 'all');
  const [location, setLocation] = useState('all');
  const [expRange, setExpRange] = useState('all');
  const [ctcRange, setCtcRange] = useState('all');
  const [minRating, setMinRating] = useState('all');
  const [favoriteOnly, setFavoriteOnly] = useState(() => searchParams.get('favorite') === 'true');
  const [sortBy, setSortBy] = useState('applicationDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [viewMode, setViewMode] = useLocalStorage('talentdesk_applicants_view', 'table');

  const debouncedSearch = useDebounce(search, 280);

  const [candidates, setCandidates] = useState([]);
  const [availableLocations, setAvailableLocations] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  const [presets, setPresets] = useState([]);
  const [presetName, setPresetName] = useState('');
  const [savingPreset, setSavingPreset] = useState(false);

  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [drawerRefreshKey, setDrawerRefreshKey] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState(null);

  const [interviewOpen, setInterviewOpen] = useState(false);
  const [interviewCandidate, setInterviewCandidate] = useState(null);
  const [editingInterview, setEditingInterview] = useState(null);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejecting, setRejecting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadPresets = useCallback(async () => {
    try {
      const list = await presetService.list();
      setPresets(list);
    } catch {
      setPresets([]);
    }
  }, []);

  useEffect(() => {
    loadPresets();
  }, [loadPresets]);

  const handleApplyPreset = (preset) => {
    const f = preset.filters || {};
    setSearch(f.search || '');
    setStatus(f.status || 'all');
    setLocation(f.location || 'all');
    setExpRange(f.expRange || 'all');
    setCtcRange(f.ctcRange || 'all');
    setMinRating(f.minRating || 'all');
    setFavoriteOnly(Boolean(f.favoriteOnly));
    setPage(1);
    toast.success(`Applied preset "${preset.name}".`);
  };

  const handleSavePreset = async (e) => {
    e.preventDefault();
    if (!presetName.trim()) return;
    setSavingPreset(true);
    try {
      const created = await presetService.create({
        name: presetName.trim(),
        filters: { search, status, location, expRange, ctcRange, minRating, favoriteOnly }
      });
      setPresets((prev) => [created, ...prev]);
      setPresetName('');
      toast.success(`Saved preset "${created.name}".`);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save filter preset.'));
    } finally {
      setSavingPreset(false);
    }
  };

  const handleDeletePreset = async (preset) => {
    try {
      await presetService.remove(preset._id);
      setPresets((prev) => prev.filter((item) => item._id !== preset._id));
      toast.success(`Deleted preset "${preset.name}".`);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete preset.'));
    }
  };

  const buildFilterParams = useCallback(
    (overrides = {}) => {
      const expDef = EXPERIENCE_RANGES.find((r) => r.value === expRange);
      const ctcDef = CTC_RANGES.find((r) => r.value === ctcRange);
      return {
        search: debouncedSearch,
        status,
        location,
        minExp: expDef?.min,
        maxExp: expDef?.max,
        minCTC: ctcDef?.min,
        maxCTC: ctcDef?.max,
        minRating: minRating !== 'all' ? minRating : undefined,
        favorite: favoriteOnly ? 'true' : undefined,
        sortBy,
        sortOrder,
        page,
        limit,
        ...overrides
      };
    },
    [debouncedSearch, status, location, expRange, ctcRange, minRating, favoriteOnly, sortBy, sortOrder, page, limit]
  );

  const loadCandidates = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await candidateService.list(buildFilterParams());
      setCandidates(result.candidates);
      setAvailableLocations(result.filters?.locations || []);
      setMeta(result.meta || { page, limit, total: result.candidates.length, totalPages: 1 });
    } catch (err) {
      setError(extractApiError(err, 'Failed to load applicants.'));
    } finally {
      setLoading(false);
    }
  }, [buildFilterParams, page, limit]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  useEffect(() => {
    const nextParams = {};
    if (debouncedSearch) nextParams.search = debouncedSearch;
    if (status && status !== 'all') nextParams.status = status;
    if (favoriteOnly) nextParams.favorite = 'true';
    setSearchParams(nextParams, { replace: true });
  }, [debouncedSearch, status, favoriteOnly, setSearchParams]);

  const hasActiveFilters = useMemo(
    () =>
      Boolean(search.trim()) ||
      status !== 'all' ||
      location !== 'all' ||
      expRange !== 'all' ||
      ctcRange !== 'all' ||
      minRating !== 'all' ||
      favoriteOnly,
    [search, status, location, expRange, ctcRange, minRating, favoriteOnly]
  );

  const selectedCandidates = useMemo(
    () => candidates.filter((c) => selectedIds.includes(c._id)),
    [candidates, selectedIds]
  );

  const handleClearAll = () => {
    setSearch('');
    setStatus('all');
    setLocation('all');
    setExpRange('all');
    setCtcRange('all');
    setMinRating('all');
    setFavoriteOnly(false);
    setPage(1);
  };

  const handleToggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder(field === 'name' ? 'asc' : 'desc');
    }
    setPage(1);
  };

  const handleSortDropdown = (value) => {
    const [field, order] = value.split(':');
    setSortBy(field);
    setSortOrder(order);
    setPage(1);
  };

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleToggleSelectAll = () => {
    const pageIds = candidates.map((c) => c._id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...pageIds])]);
    }
  };

  const handleToggleFavorite = async (candidate) => {
    const nextVal = !candidate.favorite;
    setCandidates((prev) => prev.map((c) => (c._id === candidate._id ? { ...c, favorite: nextVal } : c)));
    try {
      await candidateService.evaluate(candidate._id, { favorite: nextVal });
      toast.success(nextVal ? `${candidate.name} starred.` : `${candidate.name} removed from starred.`);
      if (favoriteOnly && !nextVal) {
        loadCandidates();
      }
      setDrawerRefreshKey((k) => k + 1);
    } catch (err) {
      setCandidates((prev) => prev.map((c) => (c._id === candidate._id ? { ...c, favorite: !nextVal } : c)));
      toast.error(extractApiError(err, 'Failed to update star status.'));
    }
  };

  const handleRateCandidate = async (candidate, rating) => {
    const previous = candidate.rating || 0;
    setCandidates((prev) => prev.map((c) => (c._id === candidate._id ? { ...c, rating } : c)));
    try {
      await candidateService.evaluate(candidate._id, { rating });
      toast.success(rating ? `Rated ${candidate.name} ${rating}/5.` : `Cleared rating for ${candidate.name}.`);
      setDrawerRefreshKey((k) => k + 1);
      refreshNotifications();
    } catch (err) {
      setCandidates((prev) => prev.map((c) => (c._id === candidate._id ? { ...c, rating: previous } : c)));
      toast.error(extractApiError(err, 'Failed to save rating.'));
    }
  };

  const handleBulkStatus = async (targetStatus) => {
    if (selectedIds.length === 0) return;
    setBulkLoading(true);
    try {
      const result = await candidateService.bulkUpdateStatus(selectedIds, targetStatus);
      toast.success(`${result.updatedCount} candidate${result.updatedCount === 1 ? '' : 's'} moved to ${targetStatus}.`);
      setSelectedIds([]);
      await loadCandidates();
      refreshNotifications();
    } catch (err) {
      toast.error(extractApiError(err, 'Bulk status update failed.'));
    } finally {
      setBulkLoading(false);
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const result = await candidateService.list(buildFilterParams({ page: 1, limit: 100 }));
      exportCandidatesToCsv(result.candidates, `talentdesk-applicants-${new Date().toISOString().slice(0, 10)}.csv`);
      toast.success(`Exported ${result.candidates.length} candidates to CSV.`);
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to export CSV.'));
    } finally {
      setExporting(false);
    }
  };

  const executeStatusChange = async (candidate, nextStatus, reason = '') => {
    try {
      await candidateService.updateStatus(candidate._id, nextStatus, reason);
      toast.success(`${candidate.name} marked as ${nextStatus}.`);
      await loadCandidates();
      setDrawerRefreshKey((k) => k + 1);
      refreshNotifications();
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to update candidate status.'));
    }
  };

  const handleStatusAction = (candidate, nextStatus) => {
    if (nextStatus === 'Rejected') {
      setRejectReason('');
      setRejectTarget(candidate);
      return;
    }
    executeStatusChange(candidate, nextStatus);
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;
    setRejecting(true);
    try {
      await executeStatusChange(
        rejectTarget,
        'Rejected',
        rejectReason.trim() || 'Did not meet role criteria'
      );
      setRejectTarget(null);
    } finally {
      setRejecting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await candidateService.remove(deleteTarget._id);
      toast.success(`${deleteTarget.name} removed from workspace.`);
      setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget._id));
      if (selectedCandidateId === deleteTarget._id) {
        setSelectedCandidateId(null);
      }
      setDeleteTarget(null);
      await loadCandidates();
      refreshNotifications();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete candidate.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Applicants</h1>
          <p className="mt-1 text-sm text-slate-500">
            Review mandatory experience, compensation, tenure, and job change details across{' '}
            <span className="font-medium text-slate-700 tabular-nums">{meta.total}</span>{' '}
            {meta.total === 1 ? 'candidate' : 'candidates'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/pipeline">
            <Button variant="secondary">
              <KanbanSquare className="h-4 w-4" />
              Pipeline View
            </Button>
          </Link>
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

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <Bookmark className="h-3.5 w-3.5" />
            Saved Views
          </span>
          {presets.length === 0 ? (
            <span className="text-xs text-slate-400">No saved presets yet</span>
          ) : (
            presets.map((preset) => (
              <div
                key={preset._id}
                className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 pl-2.5 pr-1 py-0.5 text-xs font-medium text-slate-700 hover:border-brand-300"
              >
                <button
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="hover:text-brand-700"
                >
                  {preset.name}
                </button>
                <button
                  type="button"
                  aria-label={`Delete preset ${preset.name}`}
                  onClick={() => handleDeletePreset(preset)}
                  className="ml-1 rounded-full p-0.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSavePreset} className="flex items-center gap-2">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Name current filter..."
            className="h-7 w-40 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-brand-600 focus:bg-white"
          />
          <Button type="submit" variant="secondary" size="xs" loading={savingPreset} disabled={!presetName.trim()}>
            Save view
          </Button>
        </form>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-200 bg-brand-50/90 px-4 py-3 shadow-sm backdrop-blur-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-900">
            <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-brand-800 px-2 text-white tabular-nums">
              {selectedIds.length}
            </span>
            <span>selected</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectedCandidates.length >= 2 && selectedCandidates.length <= 3 && (
              <Button size="xs" variant="outline" onClick={() => setCompareOpen(true)}>
                <GitCompareArrows className="h-3.5 w-3.5" />
                Compare ({selectedCandidates.length})
              </Button>
            )}
            <Button size="xs" variant="secondary" loading={bulkLoading} onClick={() => handleBulkStatus('Shortlisted')}>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Shortlist
            </Button>
            <Button size="xs" variant="secondary" loading={bulkLoading} onClick={() => handleBulkStatus('On Hold')}>
              <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
              Hold
            </Button>
            <Button size="xs" variant="secondary" loading={bulkLoading} onClick={() => handleBulkStatus('Rejected')}>
              <XCircle className="h-3.5 w-3.5 text-red-600" />
              Reject
            </Button>
            <Button size="xs" variant="ghost" onClick={() => setSelectedIds([])}>
              <X className="h-3.5 w-3.5" />
              Clear
            </Button>
          </div>
        </div>
      )}

      <Card className="overflow-hidden">
        <CandidateFilters
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          status={status}
          onStatusChange={(val) => {
            setStatus(val);
            setPage(1);
          }}
          location={location}
          onLocationChange={(val) => {
            setLocation(val);
            setPage(1);
          }}
          expRange={expRange}
          onExpRangeChange={(val) => {
            setExpRange(val);
            setPage(1);
          }}
          ctcRange={ctcRange}
          onCtcRangeChange={(val) => {
            setCtcRange(val);
            setPage(1);
          }}
          minRating={minRating}
          onMinRatingChange={(val) => {
            setMinRating(val);
            setPage(1);
          }}
          favoriteOnly={favoriteOnly}
          onFavoriteOnlyChange={(val) => {
            setFavoriteOnly(val);
            setPage(1);
          }}
          sortValue={`${sortBy}:${sortOrder}`}
          onSortChange={handleSortDropdown}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onExportCsv={handleExportCsv}
          exporting={exporting}
          locations={availableLocations}
          hasActiveFilters={hasActiveFilters}
          onClearAll={handleClearAll}
        />

        {loading ? (
          <TableSkeleton rows={limit > 10 ? 10 : limit} cols={8} />
        ) : error ? (
          <div className="p-6">
            <ErrorState message={error} onRetry={loadCandidates} />
          </div>
        ) : candidates.length === 0 ? (
          <EmptyState
            icon={Users}
            title={hasActiveFilters ? 'No candidates match your filters' : 'No applicants yet'}
            description={
              hasActiveFilters
                ? 'Try clearing or loosening your search query, status, rating, experience, or CTC filters.'
                : 'Add your first candidate to start managing evaluations in TalentDesk.'
            }
            actionLabel={hasActiveFilters ? 'Clear all filters' : 'Add Candidate'}
            onAction={
              hasActiveFilters
                ? handleClearAll
                : () => {
                    setEditingCandidate(null);
                    setFormOpen(true);
                  }
            }
          />
        ) : (
          <>
            {viewMode === 'grid' ? (
              <CandidateCardGrid
                candidates={candidates}
                selectedIds={selectedIds}
                onToggleSelect={handleToggleSelect}
                onToggleFavorite={handleToggleFavorite}
                onRate={handleRateCandidate}
                onViewProfile={(candidate) => setSelectedCandidateId(candidate._id)}
                onStatusAction={handleStatusAction}
                onScheduleInterview={(candidate) => {
                  setEditingInterview(null);
                  setInterviewCandidate(candidate);
                  setInterviewOpen(true);
                }}
              />
            ) : (
              <CandidateTable
                candidates={candidates}
                sortBy={sortBy}
                sortOrder={sortOrder}
                selectedIds={selectedIds}
                onToggleSelect={handleToggleSelect}
                onToggleSelectAll={handleToggleSelectAll}
                onToggleFavorite={handleToggleFavorite}
                onRate={handleRateCandidate}
                onToggleSort={handleToggleSort}
                onViewProfile={(candidate) => setSelectedCandidateId(candidate._id)}
                onStatusAction={handleStatusAction}
                onScheduleInterview={(candidate) => {
                  setEditingInterview(null);
                  setInterviewCandidate(candidate);
                  setInterviewOpen(true);
                }}
                onEdit={(candidate) => {
                  setEditingCandidate(candidate);
                  setFormOpen(true);
                }}
                onDelete={(candidate) => setDeleteTarget(candidate)}
              />
            )}
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              limit={meta.limit}
              onPageChange={setPage}
              onLimitChange={(nextLimit) => {
                setLimit(nextLimit);
                setPage(1);
              }}
            />
          </>
        )}
      </Card>

      <CandidateCompareModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        candidates={selectedCandidates}
        onViewProfile={(candidate) => setSelectedCandidateId(candidate._id)}
      />

      <CandidateProfileDrawer
        candidateId={selectedCandidateId}
        open={Boolean(selectedCandidateId)}
        onClose={() => setSelectedCandidateId(null)}
        refreshKey={drawerRefreshKey}
        onStatusChange={handleStatusAction}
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

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirm={handleConfirmReject}
        loading={rejecting}
        title={`Reject ${rejectTarget?.name || 'candidate'}?`}
        description="This candidate will be moved to the Rejected stage and logged in their status history."
        confirmLabel="Confirm rejection"
      >
        <Textarea
          rows={2}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Optional reason (e.g. compensation mismatch, skill gap)..."
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title={`Delete ${deleteTarget?.name || 'candidate'}?`}
        description="This permanently removes the candidate profile along with all associated interviews and recruiter notes."
        confirmLabel="Delete candidate"
      />
    </div>
  );
};
