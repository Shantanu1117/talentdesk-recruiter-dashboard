import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Textarea } from '../common/Textarea';
import { candidateSchema } from '../../validations/candidateSchemas';
import { CANDIDATE_SOURCES, CANDIDATE_STATUSES, NOTICE_PERIODS } from '../../utils/constants';
import { candidateService } from '../../services/candidateService';
import { extractApiError } from '../../utils/formatters';

export const CandidateFormModal = ({ open, onClose, candidate = null, onSaved }) => {
  const isEditing = Boolean(candidate?._id);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(candidateSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      location: '',
      linkedinUrl: '',
      portfolioUrl: '',
      experience: 2,
      currentCompany: '',
      currentDesignation: '',
      roleApplied: 'Software Engineer',
      currentCTC: 8,
      expectedCTC: '',
      tenure: 1,
      noticePeriod: '30 Days',
      reasonForChange: '',
      skillsText: '',
      education: '',
      summary: '',
      source: 'Direct Application',
      status: 'New'
    }
  });

  useEffect(() => {
    if (!open) return;
    if (candidate) {
      reset({
        name: candidate.name || '',
        email: candidate.email || '',
        phone: candidate.phone || '',
        location: candidate.location || '',
        linkedinUrl: candidate.linkedinUrl || '',
        portfolioUrl: candidate.portfolioUrl || '',
        experience: candidate.experience ?? 0,
        currentCompany: candidate.currentCompany || '',
        currentDesignation: candidate.currentDesignation || '',
        roleApplied: candidate.roleApplied || 'Software Engineer',
        currentCTC: candidate.currentCTC ?? 0,
        expectedCTC: candidate.expectedCTC || '',
        tenure: candidate.tenure ?? 0,
        noticePeriod: candidate.noticePeriod || '30 Days',
        reasonForChange: candidate.reasonForChange || '',
        skillsText: Array.isArray(candidate.skills) ? candidate.skills.join(', ') : '',
        education: candidate.education || '',
        summary: candidate.summary || '',
        source: candidate.source || 'Direct Application',
        status: candidate.status || 'New'
      });
    } else {
      reset({
        name: '',
        email: '',
        phone: '',
        location: '',
        linkedinUrl: '',
        portfolioUrl: '',
        experience: 2,
        currentCompany: '',
        currentDesignation: '',
        roleApplied: 'Full Stack Developer',
        currentCTC: 8,
        expectedCTC: '',
        tenure: 1,
        noticePeriod: '30 Days',
        reasonForChange: '',
        skillsText: '',
        education: '',
        summary: '',
        source: 'LinkedIn',
        status: 'New'
      });
    }
  }, [open, candidate, reset]);

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const { skillsText, ...rest } = values;
      const skills = String(skillsText || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        ...rest,
        skills
      };

      const saved = isEditing
        ? await candidateService.update(candidate._id, payload)
        : await candidateService.create(payload);

      toast.success(isEditing ? 'Candidate profile updated.' : 'Candidate added to workspace.');
      onSaved?.(saved);
      onClose();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save candidate.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? `Edit ${candidate.name}` : 'Add New Candidate'}
      subtitle="All eight mandatory recruitment fields are required for structured evaluation."
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="candidate-form" loading={submitting}>
            {isEditing ? 'Save Changes' : 'Add Candidate'}
          </Button>
        </>
      }
    >
      <form id="candidate-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Personal & Contact Information
          </h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              label="Full Name"
              required
              placeholder="e.g. Rahul Sharma"
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              type="email"
              label="Email Address"
              required
              placeholder="rahul@example.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Phone Number"
              required
              placeholder="+91 98450 11234"
              error={errors.phone?.message}
              {...register('phone')}
            />
            <Input
              label="Current Location"
              required
              placeholder="e.g. Bengaluru"
              error={errors.location?.message}
              {...register('location')}
            />
            <Input
              label="LinkedIn URL"
              placeholder="https://linkedin.com/in/..."
              error={errors.linkedinUrl?.message}
              {...register('linkedinUrl')}
            />
            <Input
              label="Portfolio / GitHub URL"
              placeholder="https://..."
              error={errors.portfolioUrl?.message}
              {...register('portfolioUrl')}
            />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Current Employment & Compensation
          </h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              label="Current Company"
              required
              placeholder="e.g. Infosys"
              error={errors.currentCompany?.message}
              {...register('currentCompany')}
            />
            <Input
              label="Current Designation"
              required
              placeholder="e.g. Software Engineer"
              error={errors.currentDesignation?.message}
              {...register('currentDesignation')}
            />
            <Input
              label="Role Applied For"
              placeholder="e.g. Full Stack Developer"
              error={errors.roleApplied?.message}
              {...register('roleApplied')}
            />
            <Input
              type="number"
              step="0.1"
              label="Total Experience (yrs)"
              required
              error={errors.experience?.message}
              {...register('experience')}
            />
            <Input
              type="number"
              step="0.1"
              label="Current Tenure (yrs)"
              required
              error={errors.tenure?.message}
              {...register('tenure')}
            />
            <Select
              label="Notice Period"
              options={NOTICE_PERIODS}
              error={errors.noticePeriod?.message}
              {...register('noticePeriod')}
            />
            <Input
              type="number"
              step="0.1"
              label="Current CTC (₹ LPA)"
              required
              error={errors.currentCTC?.message}
              {...register('currentCTC')}
            />
            <Input
              type="number"
              step="0.1"
              label="Expected CTC (₹ LPA)"
              placeholder="Optional"
              error={errors.expectedCTC?.message}
              {...register('expectedCTC')}
            />
            <Select
              label="Application Status"
              options={CANDIDATE_STATUSES}
              error={errors.status?.message}
              {...register('status')}
            />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5 space-y-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Evaluation Details & Background
          </h4>
          <Textarea
            label="Reason for Job Change"
            required
            rows={2}
            placeholder="e.g. Better career growth, seeking product ownership..."
            error={errors.reasonForChange?.message}
            {...register('reasonForChange')}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Skills (comma-separated)"
              placeholder="React, Node.js, MongoDB, Tailwind CSS"
              error={errors.skillsText?.message}
              {...register('skillsText')}
            />
            <Select
              label="Source"
              options={CANDIDATE_SOURCES}
              error={errors.source?.message}
              {...register('source')}
            />
          </div>
          <Input
            label="Education"
            placeholder="e.g. B.Tech in Computer Science, NIT Kurukshetra (2023)"
            error={errors.education?.message}
            {...register('education')}
          />
          <Textarea
            label="Profile Summary"
            rows={2}
            placeholder="Concise overview of candidate strengths and background..."
            error={errors.summary?.message}
            {...register('summary')}
          />
        </div>
      </form>
    </Modal>
  );
};
