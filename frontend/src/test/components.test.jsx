import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { CandidateStatusBadge } from '../components/candidates/CandidateStatusBadge';
import { CandidateTable } from '../components/candidates/CandidateTable';
import { Pagination } from '../components/common/Pagination';
import { formatCTC, formatYears } from '../utils/formatters';

const sampleCandidates = [
  {
    _id: 'cand-1',
    name: 'Rahul Sharma',
    email: 'rahul.sharma@example.com',
    experience: 3,
    currentCompany: 'Infosys',
    currentDesignation: 'Software Engineer',
    roleApplied: 'Full Stack Developer',
    location: 'Bengaluru',
    currentCTC: 8,
    tenure: 2,
    reasonForChange: 'Better career growth',
    status: 'Shortlisted',
    applicationDate: '2026-12-20T00:00:00.000Z'
  },
  {
    _id: 'cand-2',
    name: 'Priya Verma',
    email: 'priya.verma@example.com',
    experience: 2.5,
    currentCompany: 'TCS',
    currentDesignation: 'Frontend Developer',
    roleApplied: 'Frontend Engineer',
    location: 'Noida',
    currentCTC: 7,
    tenure: 1.5,
    reasonForChange: 'New technical opportunities',
    status: 'New',
    applicationDate: '2026-12-22T00:00:00.000Z'
  }
];

describe('TalentDesk Frontend Unit & Component Tests', () => {
  it('formats CTC and experience/tenure values accurately', () => {
    expect(formatCTC(8)).toBe('₹8 LPA');
    expect(formatCTC(16.5)).toBe('₹16.5 LPA');
    expect(formatYears(1)).toBe('1 yr');
    expect(formatYears(2.5)).toBe('2.5 yrs');
    expect(formatYears(0)).toBe('Fresher');
  });

  it('renders CandidateStatusBadge for every supported status', () => {
    const statuses = ['New', 'Shortlisted', 'On Hold', 'Interview Scheduled', 'Hired', 'Rejected'];
    const { rerender } = render(<CandidateStatusBadge status="New" />);
    for (const status of statuses) {
      rerender(<CandidateStatusBadge status={status} />);
      expect(screen.getByText(status)).toBeInTheDocument();
    }
  });

  it('renders all mandatory candidate columns and rows inside CandidateTable', () => {
    const onViewProfile = vi.fn();
    const onToggleSort = vi.fn();

    render(
      <BrowserRouter>
        <CandidateTable
          candidates={sampleCandidates}
          sortBy="applicationDate"
          sortOrder="desc"
          onToggleSort={onToggleSort}
          onViewProfile={onViewProfile}
          onStatusAction={vi.fn()}
          onScheduleInterview={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      </BrowserRouter>
    );

    expect(screen.getByText('Rahul Sharma')).toBeInTheDocument();
    expect(screen.getByText('Infosys')).toBeInTheDocument();
    expect(screen.getByText('Software Engineer')).toBeInTheDocument();
    expect(screen.getByText('Bengaluru')).toBeInTheDocument();
    expect(screen.getByText('₹8 LPA')).toBeInTheDocument();
    expect(screen.getByText('Better career growth')).toBeInTheDocument();

    expect(screen.getByText('Priya Verma')).toBeInTheDocument();
    expect(screen.getByText('TCS')).toBeInTheDocument();
    expect(screen.getByText('Noida')).toBeInTheDocument();
    expect(screen.getByText('₹7 LPA')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Rahul Sharma'));
    expect(onViewProfile).toHaveBeenCalledWith(sampleCandidates[0]);

    fireEvent.click(screen.getByRole('button', { name: /experience/i }));
    expect(onToggleSort).toHaveBeenCalledWith('experience');
  });

  it('handles pagination controls properly', () => {
    const onPageChange = vi.fn();
    const onLimitChange = vi.fn();

    render(
      <Pagination
        page={2}
        totalPages={4}
        total={32}
        limit={10}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /previous page/i }));
    expect(onPageChange).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByRole('button', { name: /next page/i }));
    expect(onPageChange).toHaveBeenCalledWith(3);

    fireEvent.change(screen.getByLabelText('Rows per page'), { target: { value: '20' } });
    expect(onLimitChange).toHaveBeenCalledWith(20);
  });
});
