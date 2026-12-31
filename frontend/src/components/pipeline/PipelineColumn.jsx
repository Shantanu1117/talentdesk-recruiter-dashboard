import { useState } from 'react';
import { PipelineCard } from './PipelineCard';
import { CANDIDATE_STATUS_STYLES } from '../../utils/statusConfig';

export const PipelineColumn = ({
  status,
  candidates = [],
  updatingId,
  onDropCandidate,
  onSelectCandidate,
  onMoveStatus,
  onScheduleInterview
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const style = CANDIDATE_STATUS_STYLES[status] || CANDIDATE_STATUS_STYLES.New;

  const handleDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragOver(false);
    const candidateId = event.dataTransfer.getData('text/plain');
    if (candidateId) {
      onDropCandidate(candidateId, status);
    }
  };

  return (
    <section
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-label={`${status} column with ${candidates.length} candidates`}
      className={`flex min-w-[240px] flex-1 flex-col rounded-xl border border-t-4 bg-slate-100/70 transition-colors ${style.columnAccent} ${
        isDragOver ? 'border-brand-400 bg-brand-50/70 ring-2 ring-brand-500/20' : 'border-slate-200/80'
      }`}
    >
      <div className="flex items-center justify-between px-3.5 py-3">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${style.dot}`} />
          <h3 className="text-xs font-semibold text-slate-800">{status}</h3>
        </div>
        <span className="inline-flex h-5 min-w-[22px] items-center justify-center rounded-full border border-slate-200 bg-white px-1.5 text-[11px] font-semibold text-slate-600 tabular-nums">
          {candidates.length}
        </span>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto px-2.5 pb-3 max-h-[calc(100vh-260px)] scrollbar-thin">
        {candidates.length === 0 ? (
          <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-slate-300/80 bg-white/50 px-3 text-center text-[11px] text-slate-400">
            Drop candidates here
          </div>
        ) : (
          candidates.map((candidate) => (
            <PipelineCard
              key={candidate._id}
              candidate={candidate}
              isUpdating={updatingId === candidate._id}
              onSelect={onSelectCandidate}
              onMoveStatus={onMoveStatus}
              onScheduleInterview={onScheduleInterview}
            />
          ))
        )}
      </div>
    </section>
  );
};
