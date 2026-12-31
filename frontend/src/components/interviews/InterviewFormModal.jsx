import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Textarea } from '../common/Textarea';
import { interviewSchema } from '../../validations/interviewSchemas';
import { INTERVIEW_MODES, INTERVIEW_STATUSES, INTERVIEW_TYPES } from '../../utils/constants';
import { interviewService } from '../../services/interviewService';
import { candidateService } from '../../services/candidateService';
import { extractApiError, getTodayInputValue, toDateInputValue } from '../../utils/formatters';

const getTomorrowInputValue = () => {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return toDateInputValue(d);
};

export const InterviewFormModal = ({
  open,
  onClose,
  interview = null,
  defaultCandidate = null,
  onSaved
}) => {
  const isEditing = Boolean(interview?._id);
  const [candidates, setCandidates] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(interviewSchema),
    defaultValues: {
      candidateId: '',
      date: getTomorrowInputValue(),
      startTime: '11:00',
      durationMinutes: 45,
      type: 'Technical',
      mode: 'Online',
      meetingUrl: '',
      location: '',
      interviewerName: '',
      interviewerEmail: '',
      interviewerRole: '',
      notes: '',
      feedback: '',
      technicalScore: 0,
      communicationScore: 0,
      recommendation: '',
      decision: '',
      status: 'Scheduled'
    }
  });

  const selectedMode = watch('mode');
  const selectedStatus = watch('status');

  useEffect(() => {
    if (!open) return;
    const loadCandidates = async () => {
      try {
        const { candidates: list } = await candidateService.list({ limit: 100, sortBy: 'name', sortOrder: 'asc' });
        setCandidates(list);
      } catch {
        setCandidates([]);
      }
    };
    loadCandidates();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (interview) {
      reset({
        candidateId: interview.candidate?._id || interview.candidate || '',
        date: toDateInputValue(interview.date),
        startTime: interview.startTime || '11:00',
        durationMinutes: interview.durationMinutes || 45,
        type: interview.type || 'Technical',
        mode: interview.mode || 'Online',
        meetingUrl: interview.meetingUrl || '',
        location: interview.location || '',
        interviewerName: interview.interviewerName || '',
        interviewerEmail: interview.interviewerEmail || '',
        interviewerRole: interview.interviewerRole || '',
        notes: interview.notes || '',
        feedback: interview.feedback || '',
        technicalScore: interview.technicalScore || 0,
        communicationScore: interview.communicationScore || 0,
        recommendation: interview.recommendation || '',
        decision: interview.decision || '',
        status: interview.status || 'Scheduled'
      });
    } else {
      reset({
        candidateId: defaultCandidate?._id || '',
        date: getTomorrowInputValue(),
        startTime: '11:00',
        durationMinutes: 45,
        type: 'Screening',
        mode: 'Online',
        meetingUrl: 'https://meet.google.com/',
        location: '',
        interviewerName: '',
        interviewerEmail: '',
        interviewerRole: '',
        notes: '',
        feedback: '',
        technicalScore: 0,
        communicationScore: 0,
        recommendation: '',
        decision: '',
        status: 'Scheduled'
      });
    }
  }, [open, interview, defaultCandidate, reset]);

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        durationMinutes: Number(values.durationMinutes) || 45,
        technicalScore: Number(values.technicalScore) || 0,
        communicationScore: Number(values.communicationScore) || 0
      };
      if (!isEditing) {
        delete payload.status;
        delete payload.feedback;
        delete payload.technicalScore;
        delete payload.communicationScore;
        delete payload.recommendation;
        delete payload.decision;
      }

      const saved = isEditing
        ? await interviewService.update(interview._id, payload)
        : await interviewService.create(payload);

      toast.success(isEditing ? 'Interview updated.' : 'Interview scheduled.');
      onSaved?.(saved);
      onClose();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save interview.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Manage / Reschedule Interview' : 'Schedule Interview'}
      subtitle="Internal TalentDesk scheduling — external calendar invites are not automatically sent."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="interview-form" loading={submitting}>
            {isEditing ? 'Save Changes' : 'Schedule Interview'}
          </Button>
        </>
      }
    >
      <form id="interview-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Candidate"
            required
            disabled={isEditing || Boolean(defaultCandidate)}
            placeholder="Select a candidate"
            options={candidates.map((c) => ({
              value: c._id,
              label: `${c.name} — ${c.currentCompany}`
            }))}
            error={errors.candidateId?.message}
            {...register('candidateId')}
          />

          {isEditing ? (
            <Select
              label="Interview Status"
              required
              options={INTERVIEW_STATUSES}
              error={errors.status?.message}
              {...register('status')}
            />
          ) : (
            <Select
              label="Interview Type"
              required
              options={INTERVIEW_TYPES}
              error={errors.type?.message}
              {...register('type')}
            />
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            type="date"
            label="Date"
            required
            min={isEditing && (selectedStatus === 'Completed' || selectedStatus === 'Cancelled') ? undefined : getTodayInputValue()}
            error={errors.date?.message}
            {...register('date')}
          />
          <Input
            type="time"
            label="Start Time"
            required
            error={errors.startTime?.message}
            {...register('startTime')}
          />
          <Select
            label="Duration"
            options={[
              { value: 30, label: '30 minutes' },
              { value: 45, label: '45 minutes' },
              { value: 60, label: '60 minutes' },
              { value: 90, label: '90 minutes' }
            ]}
            error={errors.durationMinutes?.message}
            {...register('durationMinutes')}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {isEditing && (
            <Select
              label="Interview Type"
              required
              options={INTERVIEW_TYPES}
              error={errors.type?.message}
              {...register('type')}
            />
          )}
          <Select
            label="Interview Mode"
            required
            options={INTERVIEW_MODES}
            error={errors.mode?.message}
            {...register('mode')}
          />
          {selectedMode === 'Online' && (
            <Input
              label="Meeting URL"
              required
              placeholder="https://meet.google.com/..."
              error={errors.meetingUrl?.message}
              {...register('meetingUrl')}
            />
          )}
          {selectedMode === 'Offline' && (
            <Input
              label="Office Location / Room"
              placeholder="Bengaluru Office — Room 4B"
              error={errors.location?.message}
              {...register('location')}
            />
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Interviewer Name"
            required
            placeholder="e.g. Vikramaditya Rao"
            error={errors.interviewerName?.message}
            {...register('interviewerName')}
          />
          <Input
            label="Interviewer Role"
            placeholder="e.g. Hiring Manager"
            error={errors.interviewerRole?.message}
            {...register('interviewerRole')}
          />
          <Input
            type="email"
            label="Interviewer Email"
            placeholder="name@company.com"
            error={errors.interviewerEmail?.message}
            {...register('interviewerEmail')}
          />
        </div>

        <Textarea
          label="Preparation Notes"
          rows={2}
          placeholder="Topics to cover, focus areas, or instructions..."
          error={errors.notes?.message}
          {...register('notes')}
        />

        {isEditing && (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-semibold text-slate-800">Structured Interview Feedback</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Select
                label="Technical Score"
                options={[
                  { value: 0, label: 'Not scored' },
                  { value: 1, label: '1 / 5' },
                  { value: 2, label: '2 / 5' },
                  { value: 3, label: '3 / 5' },
                  { value: 4, label: '4 / 5' },
                  { value: 5, label: '5 / 5' }
                ]}
                {...register('technicalScore')}
              />
              <Select
                label="Communication"
                options={[
                  { value: 0, label: 'Not scored' },
                  { value: 1, label: '1 / 5' },
                  { value: 2, label: '2 / 5' },
                  { value: 3, label: '3 / 5' },
                  { value: 4, label: '4 / 5' },
                  { value: 5, label: '5 / 5' }
                ]}
                {...register('communicationScore')}
              />
              <Select
                label="Recommendation"
                placeholder="Select..."
                options={['Strong Hire', 'Hire', 'Hold', 'No Hire']}
                {...register('recommendation')}
              />
              <Select
                label="Final Decision"
                placeholder="Select..."
                options={['Pending', 'Advance', 'Hold', 'Reject']}
                {...register('decision')}
              />
            </div>
            <Textarea
              label="Detailed Feedback"
              rows={2}
              placeholder="Summary of candidate performance and recommendation..."
              error={errors.feedback?.message}
              {...register('feedback')}
            />
          </div>
        )}
      </form>
    </Modal>
  );
};
