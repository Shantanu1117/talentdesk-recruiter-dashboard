import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, MapPin, Search, User } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Avatar } from '../common/Avatar';
import { CandidateStatusBadge } from '../candidates/CandidateStatusBadge';
import { useDebounce } from '../../hooks/useDebounce';
import { candidateService } from '../../services/candidateService';
import { formatCTC, formatYears } from '../../utils/formatters';

export const GlobalSearchModal = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 220);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults([]);
      return;
    }
    let active = true;
    const fetchResults = async () => {
      setLoading(true);
      try {
        const { candidates } = await candidateService.list({
          search: debouncedQuery,
          limit: 8,
          sortBy: 'updatedAt',
          sortOrder: 'desc'
        });
        if (active) setResults(candidates);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchResults();
    return () => {
      active = false;
    };
  }, [open, debouncedQuery]);

  const handleSelect = (candidateId) => {
    onClose();
    navigate(`/applicants/${candidateId}`);
  };

  return (
    <Modal open={open} onClose={onClose} title="Search Workspace" subtitle="Find candidates by name, company, designation, location, or skill" size="md">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search candidates, e.g. Rahul, Infosys, React, Bengaluru..."
          className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
        />
      </div>

      <div className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-200/80">
        {loading ? (
          <div className="p-6 text-center text-xs text-slate-500">Searching candidates...</div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <User className="h-6 w-6 text-slate-300" />
            <p className="mt-2 text-xs font-medium text-slate-700">No matching candidates</p>
            <p className="mt-0.5 text-xs text-slate-500">Try a different name, company, or skill.</p>
          </div>
        ) : (
          results.map((candidate) => (
            <button
              key={candidate._id}
              type="button"
              onClick={() => handleSelect(candidate._id)}
              className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-slate-50"
            >
              <Avatar name={candidate.name} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-medium text-slate-900">{candidate.name}</p>
                  <CandidateStatusBadge status={candidate.status} />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3 w-3" />
                    {candidate.currentCompany}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {candidate.location}
                  </span>
                  <span className="tabular-nums">{formatYears(candidate.experience)}</span>
                  <span className="tabular-nums">{formatCTC(candidate.currentCTC)}</span>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-300" />
            </button>
          ))
        )}
      </div>

      {results.length > 0 && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(`/applicants${query ? `?search=${encodeURIComponent(query)}` : ''}`);
            }}
            className="text-xs font-medium text-brand-700 hover:text-brand-800"
          >
            View all results in Applicants table →
          </button>
        </div>
      )}
    </Modal>
  );
};
