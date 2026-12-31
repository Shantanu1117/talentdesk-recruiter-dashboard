import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  IndianRupee,
  Linkedin,
  Mail,
  MapPin,
  PauseCircle,
  Pencil,
  Phone,
  Star,
  XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Drawer } from '../common/Drawer';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';
import { Skeleton } from '../common/Skeleton';
import { CandidateStatusBadge } from './CandidateStatusBadge';
import { StarRating } from './StarRating';
import { CandidateTagsEditor } from './CandidateTagsEditor';
import { CandidateScorecardPanel } from './CandidateScorecardPanel';
import { CandidateTasksPanel } from './CandidateTasksPanel';
import { CandidateNotesPanel } from './CandidateNotesPanel';
import { CandidateStatusHistory } from './CandidateStatusHistory';
import { CandidateActivityList } from './CandidateActivityList';
import { CandidateInterviewsList } from './CandidateInterviewsList';
import { ResumePreviewModal } from './ResumePreviewModal';
import { candidateService } from '../../services/candidateService';
import { extractApiError, formatCTC, formatDate, formatYears } from '../../utils/formatters';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'evaluation', label: 'Evaluation' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'interviews', label: 'Interviews' },
  { id: 'notes', label: 'Notes' },
  { id: 'history', label: 'History' }
];

const computeProfileCompletion = (candidate) => {
  if (!candidate) return 0;
  const checks = [
    candidate.name,
    candidate.email,
    candidate.phone,
    candidate.location,
    candidate.linkedinUrl,
    candidate.portfolioUrl,
    candidate.currentCompany,
    candidate.currentDesignation,
    candidate.expectedCTC > 0,
    candidate.reasonForChange,
    candidate.skills?.length > 0,
    candidate.education,
    candidate.summary
  ];
  const filled = checks.filter(Boolean).length;
  return Math.round((filled / checks.length) * 100);
};

export const CandidateProfileDrawer = ({
  candidateId,
  open,
  onClose,
  onEdit,
  onScheduleInterview,
  onEditInterview,
  onStatusChange,
  refreshKey = 0
}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [resumeOpen, setResumeOpen] = useState(false);
  const [statusLoading, setStatusLoading] = useState(null);

  const loadProfile = useCallback(async () => {
    if (!candidateId || !open) return;
    setLoading(true);
    try {
      const response = await candidateService.getById(candidateId);
      setData(response);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load candidate profile.'));
    } finally {
      setLoading(false);
    }
  }, [candidateId, open]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile, refreshKey]);

  useEffect(() => {
    if (!open) setActiveTab('overview');
  }, [open, candidateId]);

  const handleQuickStatus = async (status) => {
    if (!data?.candidate) return;
    setStatusLoading(status);
    try {
      await onStatusChange?.(data.candidate, status);
      await loadProfile();
    } finally {
      setStatusLoading(null);
    }
  };

  const handleEvaluate = async (patch) => {
    if (!data?.candidate) return;
    try {
      const updated = await candidateService.evaluate(data.candidate._id, patch);
      setData((prev) => ({ ...prev, candidate: updated }));
      if (patch.favorite !== undefined) {
        toast.success(updated.favorite ? 'Candidate starred.' : 'Removed from starred.');
      } else if (patch.rating !== undefined) {
        toast.success(updated.rating ? `Rated ${updated.rating}/5.` : 'Rating cleared.');
      }
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save evaluation.'));
    }
  };

  const candidate = data?.candidate;
  const completionPct = computeProfileCompletion(candidate);

  return (
    <>
      <Drawer
        open={open}
        onClose={onClose}
        width="xl"
        title={
          candidate ? (
            <div className="flex items-center gap-3 min-w-0">
              <Avatar name={candidate.name} size="lg" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate font-display text-base font-semibold text-slate-900">
                    {candidate.name}
                  </h2>
                  <button
                    type="button"
                    aria-label={candidate.favorite ? 'Unstar candidate' : 'Star candidate'}
                    onClick={() => handleEvaluate({ favorite: !candidate.favorite })}
                    className="rounded p-0.5 text-slate-400 hover:text-amber-500"
                  >
                    <Star className={`h-4 w-4 ${candidate.favorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                  <CandidateStatusBadge status={candidate.status} />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="truncate">
                    {candidate.currentDesignation} at {candidate.currentCompany} · {candidate.location}
                  </span>
                  <StarRating
                    value={candidate.rating || 0}
                    size="xs"
                    onChange={(rating) => handleEvaluate({ rating })}
                  />
                </div>
              </div>
            </div>
          ) : (
            'Candidate Profile'
          )
        }
        headerExtra={
          candidate && (
            <Link
              to={`/applicants/${candidate._id}`}
              onClick={onClose}
              className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              Full view
              <ExternalLink className="h-3 w-3" />
            </Link>
          )
        }
      >
        {loading || !candidate ? (
          <div className="p-6 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : (
          <div>
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-6 py-3">
              <Button
                size="xs"
                variant={candidate.status === 'Shortlisted' ? 'success' : 'secondary'}
                loading={statusLoading === 'Shortlisted'}
                disabled={candidate.status === 'Shortlisted'}
                onClick={() => handleQuickStatus('Shortlisted')}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Shortlist
              </Button>
              <Button
                size="xs"
                variant="secondary"
                loading={statusLoading === 'On Hold'}
                disabled={candidate.status === 'On Hold'}
                onClick={() => handleQuickStatus('On Hold')}
              >
                <PauseCircle className="h-3.5 w-3.5 text-[#D69A36]" />
                Hold
              </Button>
              <Button
                size="xs"
                variant="secondary"
                loading={statusLoading === 'Rejected'}
                disabled={candidate.status === 'Rejected'}
                onClick={() => handleQuickStatus('Rejected')}
              >
                <XCircle className="h-3.5 w-3.5 text-[#D9534F]" />
                Reject
              </Button>
              <div className="flex-1" />
              <Button size="xs" variant="secondary" onClick={() => setResumeOpen(true)}>
                <FileText className="h-3.5 w-3.5" />
                Resume
              </Button>
              <Button size="xs" variant="secondary" onClick={() => onEdit?.(candidate)}>
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button size="xs" onClick={() => onScheduleInterview?.(candidate)}>
                <CalendarClock className="h-3.5 w-3.5" />
                Schedule
              </Button>
            </div>

            <div className="flex overflow-x-auto border-b border-slate-200 px-6 gap-5 scrollbar-thin">
              {TABS.map((tab) => {
                const count =
                  tab.id === 'interviews'
                    ? data.interviews?.length
                    : tab.id === 'notes'
                    ? data.notes?.length
                    : tab.id === 'tasks'
                    ? data.tasks?.filter((t) => !t.completed).length
                    : undefined;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 whitespace-nowrap border-b-2 py-3 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-brand-600 text-brand-700'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab.label}
                    {count !== undefined && count > 0 && (
                      <>
                        {' '}
                        <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] ${active ? 'bg-brand-100 text-brand-800' : 'bg-slate-100 text-slate-600'}`}>
                          {count}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="p-6">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-600">Profile Completeness</span>
                      <span className="font-semibold text-brand-700 tabular-nums">{completionPct}%</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
                      <div
                        className="h-full rounded-full bg-brand-600 transition-all duration-500"
                        style={{ width: `${completionPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                      <p className="text-[11px] font-medium text-slate-500">Experience</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                        {formatYears(candidate.experience)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                      <p className="text-[11px] font-medium text-slate-500">Current CTC</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                        {formatCTC(candidate.currentCTC)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                      <p className="text-[11px] font-medium text-slate-500">Current Tenure</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                        {formatYears(candidate.tenure)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                      <p className="text-[11px] font-medium text-slate-500">Notice Period</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {candidate.noticePeriod || '—'}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-brand-100 bg-brand-50/70 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-800">
                      Reason for Job Change
                    </p>
                    <p className="mt-1.5 text-sm text-slate-800 leading-relaxed">
                      {candidate.reasonForChange}
                    </p>
                  </div>

                  {candidate.summary && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Summary</h4>
                      <p className="mt-2 text-sm leading-relaxed text-slate-700">{candidate.summary}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="space-y-3">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Personal & Contact
                      </h4>
                      <dl className="space-y-2.5 text-xs">
                        <div className="flex items-center gap-2.5 text-slate-700">
                          <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <a href={`mailto:${candidate.email}`} className="truncate hover:text-brand-700 hover:underline">
                            {candidate.email}
                          </a>
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-700">
                          <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="tabular-nums">{candidate.phone}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-700">
                          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{candidate.location}</span>
                        </div>
                        {candidate.linkedinUrl && (
                          <div className="flex items-center gap-2.5">
                            <Linkedin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <a
                              href={candidate.linkedinUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="truncate font-medium text-brand-700 hover:underline"
                            >
                              LinkedIn Profile
                            </a>
                          </div>
                        )}
                        {candidate.portfolioUrl && (
                          <div className="flex items-center gap-2.5">
                            <Globe className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <a
                              href={candidate.portfolioUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="truncate font-medium text-brand-700 hover:underline"
                            >
                              Portfolio / Website
                            </a>
                          </div>
                        )}
                      </dl>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Role & Compensation
                      </h4>
                      <dl className="space-y-2.5 text-xs">
                        <div className="flex items-center gap-2.5 text-slate-700">
                          <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{candidate.currentCompany}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-700">
                          <Briefcase className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{candidate.currentDesignation}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-700">
                          <IndianRupee className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="tabular-nums">
                            Current {formatCTC(candidate.currentCTC)} · Expected{' '}
                            {candidate.expectedCTC ? formatCTC(candidate.expectedCTC) : 'Negotiable'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-700">
                          <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>Applied {formatDate(candidate.applicationDate)} · {candidate.source}</span>
                        </div>
                        {candidate.education && (
                          <div className="flex items-start gap-2.5 text-slate-700">
                            <GraduationCap className="mt-0.5 h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span>{candidate.education}</span>
                          </div>
                        )}
                      </dl>
                    </div>
                  </div>

                  {candidate.skills?.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Skills</h4>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {candidate.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="border-t border-slate-100 pt-5">
                    <CandidateTagsEditor
                      candidate={candidate}
                      onUpdated={(updated) => setData((prev) => ({ ...prev, candidate: updated }))}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'evaluation' && (
                <CandidateScorecardPanel
                  candidate={candidate}
                  onSaved={(updated) => setData((prev) => ({ ...prev, candidate: updated }))}
                />
              )}

              {activeTab === 'tasks' && (
                <CandidateTasksPanel
                  candidateId={candidate._id}
                  tasks={data.tasks || []}
                  onChange={(updatedTasks) => setData((prev) => ({ ...prev, tasks: updatedTasks }))}
                />
              )}

              {activeTab === 'interviews' && (
                <CandidateInterviewsList
                  interviews={data.interviews || []}
                  onScheduleNew={() => onScheduleInterview?.(candidate)}
                  onEditInterview={onEditInterview}
                />
              )}

              {activeTab === 'notes' && (
                <CandidateNotesPanel
                  candidateId={candidate._id}
                  notes={data.notes || []}
                  onChange={(updatedNotes) =>
                    setData((prev) => ({ ...prev, notes: updatedNotes }))
                  }
                />
              )}

              {activeTab === 'history' && (
                <div className="space-y-8">
                  <div>
                    <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Status History
                    </h4>
                    <CandidateStatusHistory history={candidate.statusHistory || []} />
                  </div>
                  <div className="border-t border-slate-100 pt-6">
                    <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Activity Timeline
                    </h4>
                    <CandidateActivityList activities={data.activities || []} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>

      <ResumePreviewModal open={resumeOpen} onClose={() => setResumeOpen(false)} candidate={candidate} />
    </>
  );
};
