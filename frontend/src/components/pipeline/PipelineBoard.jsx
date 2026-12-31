import { PipelineColumn } from './PipelineColumn';
import { CANDIDATE_STATUSES } from '../../utils/constants';

export const PipelineBoard = ({
  candidates = [],
  updatingId,
  onMoveStatus,
  onSelectCandidate,
  onScheduleInterview
}) => {
  const grouped = CANDIDATE_STATUSES.reduce((acc, status) => {
    acc[status] = [];
    return acc;
  }, {});

  for (const candidate of candidates) {
    if (grouped[candidate.status]) {
      grouped[candidate.status].push(candidate);
    } else {
      grouped.New.push(candidate);
    }
  }

  const handleDropCandidate = (candidateId, targetStatus) => {
    const found = candidates.find((c) => c._id === candidateId);
    if (!found || found.status === targetStatus) return;
    onMoveStatus(found, targetStatus);
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
      {CANDIDATE_STATUSES.map((status) => (
        <PipelineColumn
          key={status}
          status={status}
          candidates={grouped[status]}
          updatingId={updatingId}
          onDropCandidate={handleDropCandidate}
          onSelectCandidate={onSelectCandidate}
          onMoveStatus={onMoveStatus}
          onScheduleInterview={onScheduleInterview}
        />
      ))}
    </div>
  );
};
