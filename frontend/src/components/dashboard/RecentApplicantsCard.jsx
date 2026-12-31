import { Link } from 'react-router-dom';
import { ChevronRight, Users } from 'lucide-react';
import { Card, CardBody, CardHeader } from '../common/Card';
import { Avatar } from '../common/Avatar';
import { EmptyState } from '../common/EmptyState';
import { CandidateStatusBadge } from '../candidates/CandidateStatusBadge';
import { formatCTC, formatDateShort, formatYears } from '../../utils/formatters';

export const RecentApplicantsCard = ({ applicants = [] }) => {
  return (
    <Card>
      <CardHeader
        title="Recent Applicants"
        subtitle="Latest candidates added to the pipeline"
        action={
          <Link to="/applicants" className="inline-flex items-center gap-0.5 text-xs font-medium text-brand-700 hover:text-brand-800">
            View all
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      <CardBody className="p-0">
        {applicants.length === 0 ? (
          <EmptyState
            compact
            icon={Users}
            title="No applicants yet"
            description="Add your first candidate to begin tracking evaluations."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-2.5">Candidate</th>
                  <th className="px-4 py-2.5">Company</th>
                  <th className="px-4 py-2.5">Exp / CTC</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Applied</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {applicants.map((candidate) => (
                  <tr key={candidate._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3">
                      <Link to={`/applicants/${candidate._id}`} className="flex items-center gap-2.5 group">
                        <Avatar name={candidate.name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900 group-hover:text-brand-700">
                            {candidate.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">{candidate.currentDesignation}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <p className="font-medium">{candidate.currentCompany}</p>
                      <p className="text-[11px] text-slate-500">{candidate.location}</p>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-700">
                      <p className="font-medium">{formatYears(candidate.experience)}</p>
                      <p className="text-[11px] text-slate-500">{formatCTC(candidate.currentCTC)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <CandidateStatusBadge status={candidate.status} />
                    </td>
                    <td className="px-5 py-3 text-right text-slate-500 tabular-nums">
                      {formatDateShort(candidate.applicationDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardBody>
    </Card>
  );
};
