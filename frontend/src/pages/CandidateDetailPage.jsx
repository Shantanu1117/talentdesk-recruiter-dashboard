import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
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
  Trash2,
  XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Avatar } from '../components/common/Avatar';
import { Button } from '../components/common/Button';
import { Card, CardBody, CardHeader } from '../components/common/Card';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { ErrorState } from '../components/common/ErrorState';
import { Skeleton } from '../components/common/Skeleton';
import { Textarea } from '../components/common/Textarea';
import { CandidateStatusBadge } from '../components/candidates/CandidateStatusBadge';
import { CandidateFormModal } from '../components/candidates/CandidateFormModal';
import { CandidateNotesPanel } from '../components/candidates/CandidateNotesPanel';
import { CandidateScorecardPanel } from '../components/candidates/CandidateScorecardPanel';
import { CandidateTasksPanel } from '../components/candidates/CandidateTasksPanel';
import { CandidateTagsEditor } from '../components/candidates/CandidateTagsEditor';
import { CandidateStatusHistory } from '../components/candidates/CandidateStatusHistory';
import { CandidateActivityList } from '../components/candidates/CandidateActivityList';
import { CandidateInterviewsList } from '../components/candidates/CandidateInterviewsList';
import { ResumePreviewModal } from '../components/candidates/ResumePreviewModal';
import { InterviewFormModal } from '../components/interviews/InterviewFormModal';
import { candidateService } from '../services/candidateService';
import { useNotifications } from '../context/NotificationContext';
import { extractApiError, formatCTC, formatDate, formatYears } from '../utils/formatters';

export const CandidateDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshNotifications } = useNotifications();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [interviewOpen, setInterviewOpen] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [statusLoading, setStatusLoading] = useState(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadCandidate = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await candidateService.getById(id);
      setData(response);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load candidate details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCandidate();
  }, [loadCandidate]);

  const handleStatusUpdate = async (status, reason = '') => {
    if (!data?.candidate) return;
    setStatusLoading(status);
    try {
      await candidateService.updateStatus(data.candidate._id, status, reason);
      toast.success(`${data.candidate.name} marked as ${status}.`);
      await loadCandidate();
      refreshNotifications();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update status.'));
    } finally {
      setStatusLoading(null);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await candidateService.remove(id);
      toast.success('Candidate deleted.');
      refreshNotifications();
      navigate('/applicants', { replace: true });
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete candidate.'));
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-36 w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-96 lg:col-span-2 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !data?.candidate) {
    return (
      <div className="space-y-4">
        <Link to="/applicants" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Applicants
        </Link>
        <ErrorState title="Candidate not found" message={error} onRetry={loadCandidate} />
      </div>
    );
  }

  const { candidate, interviews = [], notes = [], activities = [], tasks = [] } = data;

  return (
    <div className="space-y-6">
      <Link
        to="/applicants"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Applicants
      </Link>

      <Card>
        <CardBody className="p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4 min-w-0">
              <Avatar name={candidate.name} size="xl" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                    {candidate.name}
                  </h1>
                  <CandidateStatusBadge status={candidate.status} />
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {candidate.currentDesignation} at{' '}
                  <span className="font-medium text-slate-900">{candidate.currentCompany}</span> ·{' '}
                  {candidate.location}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                  <span>Applied for: <strong className="text-slate-700">{candidate.roleApplied}</strong></span>
                  <span>Source: <strong className="text-slate-700">{candidate.source}</strong></span>
                  <span>Applied on: <strong className="text-slate-700">{formatDate(candidate.applicationDate)}</strong></span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setResumeOpen(true)}>
                <FileText className="h-3.5 w-3.5" />
                Resume PDF
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                <Pencil className="h-3.5 w-3.5" />
                Edit Profile
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setEditingInterview(null);
                  setInterviewOpen(true);
                }}
              >
                <CalendarClock className="h-3.5 w-3.5" />
                Schedule Interview
              </Button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="xs"
                variant={candidate.status === 'Shortlisted' ? 'success' : 'secondary'}
                loading={statusLoading === 'Shortlisted'}
                disabled={candidate.status === 'Shortlisted'}
                onClick={() => handleStatusUpdate('Shortlisted')}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Shortlist
              </Button>
              <Button
                size="xs"
                variant="secondary"
                loading={statusLoading === 'On Hold'}
                disabled={candidate.status === 'On Hold'}
                onClick={() => handleStatusUpdate('On Hold')}
              >
                <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
                Put On Hold
              </Button>
              <Button
                size="xs"
                variant="secondary"
                disabled={candidate.status === 'Rejected'}
                onClick={() => {
                  setRejectReason('');
                  setRejectOpen(true);
                }}
              >
                <XCircle className="h-3.5 w-3.5 text-red-600" />
                Reject
              </Button>
              <Button
                size="xs"
                variant="outline"
                loading={statusLoading === 'Hired'}
                disabled={candidate.status === 'Hired'}
                onClick={() => handleStatusUpdate('Hired', 'Offer accepted')}
              >
                Mark Hired
              </Button>
            </div>

            <Button variant="ghost" size="xs" className="text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" />
              Delete Candidate
            </Button>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-slate-500">Total Experience</p>
          <p className="mt-1.5 text-xl font-semibold text-slate-900 tabular-nums">{formatYears(candidate.experience)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-slate-500">Current CTC</p>
          <p className="mt-1.5 text-xl font-semibold text-slate-900 tabular-nums">{formatCTC(candidate.currentCTC)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-slate-500">Current Tenure</p>
          <p className="mt-1.5 text-xl font-semibold text-slate-900 tabular-nums">{formatYears(candidate.tenure)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-medium text-slate-500">Notice Period</p>
          <p className="mt-1.5 text-xl font-semibold text-slate-900">{candidate.noticePeriod || '—'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader title="Professional Overview" />
            <CardBody className="space-y-5">
              <div className="rounded-lg border border-brand-100 bg-brand-50/60 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">
                  Reason for Job Change
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-800">{candidate.reasonForChange}</p>
              </div>

              {candidate.summary && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Summary</h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{candidate.summary}</p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 border-t border-slate-100 pt-5">
                <dl className="space-y-3 text-xs">
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                    <a href={`mailto:${candidate.email}`} className="hover:text-brand-700 hover:underline">
                      {candidate.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                    <span className="tabular-nums">{candidate.phone}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>{candidate.location}</span>
                  </div>
                  {candidate.linkedinUrl && (
                    <div className="flex items-center gap-2.5">
                      <Linkedin className="h-4 w-4 text-slate-400 shrink-0" />
                      <a href={candidate.linkedinUrl} target="_blank" rel="noreferrer" className="font-medium text-brand-700 hover:underline">
                        {candidate.linkedinUrl}
                      </a>
                    </div>
                  )}
                  {candidate.portfolioUrl && (
                    <div className="flex items-center gap-2.5">
                      <Globe className="h-4 w-4 text-slate-400 shrink-0" />
                      <a href={candidate.portfolioUrl} target="_blank" rel="noreferrer" className="font-medium text-brand-700 hover:underline">
                        {candidate.portfolioUrl}
                      </a>
                    </div>
                  )}
                </dl>

                <dl className="space-y-3 text-xs">
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>{candidate.currentCompany}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Briefcase className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>{candidate.currentDesignation}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <IndianRupee className="h-4 w-4 text-slate-400 shrink-0" />
                    <span className="tabular-nums">
                      Expected CTC: {candidate.expectedCTC ? formatCTC(candidate.expectedCTC) : 'Negotiable'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>Last updated {formatDate(candidate.updatedAt)}</span>
                  </div>
                  {candidate.education && (
                    <div className="flex items-start gap-2.5 text-slate-700">
                      <GraduationCap className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" />
                      <span>{candidate.education}</span>
                    </div>
                  )}
                </dl>
              </div>

              {candidate.skills?.length > 0 && (
                <div className="border-t border-slate-100 pt-5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Skills</h4>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {candidate.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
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
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Structured Evaluation Scorecard"
              subtitle="Recruiter-entered ratings across core hiring dimensions"
            />
            <CardBody>
              <CandidateScorecardPanel
                candidate={candidate}
                onSaved={(updated) => setData((prev) => ({ ...prev, candidate: updated }))}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Interview History" subtitle="Scheduled, completed, and cancelled rounds" />
            <CardBody>
              <CandidateInterviewsList
                interviews={interviews}
                onScheduleNew={() => {
                  setEditingInterview(null);
                  setInterviewOpen(true);
                }}
                onEditInterview={(interview) => {
                  setEditingInterview(interview);
                  setInterviewOpen(true);
                }}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Recruiter Notes" subtitle="Private evaluation commentary saved to MongoDB" />
            <CardBody>
              <CandidateNotesPanel
                candidateId={candidate._id}
                notes={notes}
                onChange={(updatedNotes) =>
                  setData((prev) => ({ ...prev, notes: updatedNotes }))
                }
              />
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Follow-Up Tasks" subtitle="Action items linked to this candidate" />
            <CardBody>
              <CandidateTasksPanel
                candidateId={candidate._id}
                tasks={tasks}
                onChange={(updatedTasks) => setData((prev) => ({ ...prev, tasks: updatedTasks }))}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Status History" />
            <CardBody>
              <CandidateStatusHistory history={candidate.statusHistory || []} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Activity Timeline" />
            <CardBody>
              <CandidateActivityList activities={activities} />
            </CardBody>
          </Card>
        </div>
      </div>

      <CandidateFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        candidate={candidate}
        onSaved={() => {
          loadCandidate();
          refreshNotifications();
        }}
      />

      <InterviewFormModal
        open={interviewOpen}
        onClose={() => setInterviewOpen(false)}
        interview={editingInterview}
        defaultCandidate={editingInterview ? null : candidate}
        onSaved={() => {
          loadCandidate();
          refreshNotifications();
        }}
      />

      <ResumePreviewModal open={resumeOpen} onClose={() => setResumeOpen(false)} candidate={candidate} />

      <ConfirmDialog
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        onConfirm={async () => {
          await handleStatusUpdate('Rejected', rejectReason.trim() || 'Did not meet role criteria');
          setRejectOpen(false);
        }}
        loading={statusLoading === 'Rejected'}
        title={`Reject ${candidate.name}?`}
        description="This updates the candidate's status to Rejected and appends the decision to history."
        confirmLabel="Confirm rejection"
      >
        <Textarea
          rows={2}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Optional reason..."
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title={`Delete ${candidate.name}?`}
        description="This permanently deletes the candidate profile along with all associated interviews and notes."
        confirmLabel="Delete candidate"
      />
    </div>
  );
};
