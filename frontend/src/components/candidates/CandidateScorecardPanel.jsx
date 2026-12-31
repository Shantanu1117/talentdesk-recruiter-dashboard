import { useEffect, useState } from 'react';
import { ClipboardCheck, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../common/Button';
import { Select } from '../common/Select';
import { Textarea } from '../common/Textarea';
import { StarRating } from './StarRating';
import { SCORECARD_DIMENSIONS, SCORECARD_RECOMMENDATIONS } from '../../utils/constants';
import { candidateService } from '../../services/candidateService';
import { extractApiError, formatDate } from '../../utils/formatters';

export const CandidateScorecardPanel = ({ candidate, onSaved }) => {
  const [scores, setScores] = useState({
    technicalSkills: 0,
    communication: 0,
    relevantExperience: 0,
    problemSolving: 0,
    overallFit: 0
  });
  const [recommendation, setRecommendation] = useState('');
  const [summary, setSummary] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const sc = candidate?.scorecard || {};
    setScores({
      technicalSkills: sc.technicalSkills || 0,
      communication: sc.communication || 0,
      relevantExperience: sc.relevantExperience || 0,
      problemSolving: sc.problemSolving || 0,
      overallFit: sc.overallFit || 0
    });
    setRecommendation(sc.recommendation || '');
    setSummary(sc.summary || '');
  }, [candidate?._id, candidate?.scorecard]);

  const filledScores = Object.values(scores).filter((v) => v > 0);
  const average = filledScores.length
    ? (filledScores.reduce((sum, v) => sum + v, 0) / filledScores.length).toFixed(1)
    : '—';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await candidateService.saveScorecard(candidate._id, {
        ...scores,
        recommendation,
        summary
      });
      toast.success('Structured evaluation saved.');
      onSaved?.(updated);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save scorecard.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-brand-600" />
          <div>
            <h4 className="text-xs font-semibold text-slate-900">Structured Evaluation Scorecard</h4>
            <p className="text-[11px] text-slate-500">
              Recruiter-entered assessment (stored in MongoDB)
            </p>
          </div>
        </div>
        <div className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800 tabular-nums">
          Avg: {average} / 5
        </div>
      </div>

      <div className="divide-y divide-slate-200/70 rounded-lg border border-slate-200 bg-white">
        {SCORECARD_DIMENSIONS.map((dim) => (
          <div key={dim.key} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <span className="text-xs font-medium text-slate-700">{dim.label}</span>
            <div className="flex items-center gap-2.5">
              <StarRating
                value={scores[dim.key]}
                size="sm"
                onChange={(val) => setScores((prev) => ({ ...prev, [dim.key]: val }))}
              />
              <span className="w-7 text-right text-xs font-semibold text-slate-600 tabular-nums">
                {scores[dim.key]}/5
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Select
          label="Overall Recommendation"
          placeholder="Select recommendation"
          value={recommendation}
          onChange={(e) => setRecommendation(e.target.value)}
          options={SCORECARD_RECOMMENDATIONS}
        />
        {candidate?.scorecard?.updatedByName && (
          <div className="flex flex-col justify-end pb-1 text-[11px] text-slate-500">
            <span>Last saved by <strong className="text-slate-700">{candidate.scorecard.updatedByName}</strong></span>
            {candidate.scorecard.updatedAt && <span>{formatDate(candidate.scorecard.updatedAt)}</span>}
          </div>
        )}
      </div>

      <Textarea
        label="Evaluation Summary"
        rows={2}
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        placeholder="Key strengths, potential risks, and hiring recommendation rationale..."
      />

      <div className="flex justify-end">
        <Button type="submit" size="sm" loading={saving}>
          <Save className="h-3.5 w-3.5" />
          Save Scorecard
        </Button>
      </div>
    </form>
  );
};
