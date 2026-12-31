import { useState } from 'react';
import { Plus, Tag, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { TALENT_TAGS } from '../../utils/constants';
import { candidateService } from '../../services/candidateService';
import { extractApiError } from '../../utils/formatters';

export const CandidateTagsEditor = ({ candidate, onUpdated }) => {
  const [customTag, setCustomTag] = useState('');
  const [saving, setSaving] = useState(false);

  const currentTags = Array.isArray(candidate?.tags) ? candidate.tags : [];

  const updateTags = async (nextTags) => {
    setSaving(true);
    try {
      const updated = await candidateService.evaluate(candidate._id, { tags: nextTags });
      onUpdated?.(updated);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update tags.'));
    } finally {
      setSaving(false);
    }
  };

  const toggleTag = (tag) => {
    if (currentTags.includes(tag)) {
      updateTags(currentTags.filter((t) => t !== tag));
    } else if (currentTags.length < 8) {
      updateTags([...currentTags, tag]);
    } else {
      toast.error('Maximum 8 tags per candidate.');
    }
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    const trimmed = customTag.trim();
    if (!trimmed) return;
    if (currentTags.includes(trimmed)) {
      setCustomTag('');
      return;
    }
    updateTags([...currentTags, trimmed].slice(0, 8));
    setCustomTag('');
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
        <Tag className="h-3.5 w-3.5" />
        <span>Talent Tags</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {currentTags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800"
          >
            {tag}
            <button
              type="button"
              disabled={saving}
              onClick={() => toggleTag(tag)}
              aria-label={`Remove tag ${tag}`}
              className="rounded-full p-0.5 hover:bg-brand-100"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        {currentTags.length === 0 && (
          <span className="text-xs text-slate-400">No tags assigned yet.</span>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 pt-1">
        {TALENT_TAGS.filter((t) => !currentTags.includes(t)).map((tag) => (
          <button
            key={tag}
            type="button"
            disabled={saving}
            onClick={() => toggleTag(tag)}
            className="inline-flex items-center gap-1 rounded-full border border-dashed border-slate-300 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 transition-colors hover:border-brand-400 hover:text-brand-700"
          >
            <Plus className="h-2.5 w-2.5" />
            {tag}
          </button>
        ))}
      </div>

      <form onSubmit={handleAddCustom} className="flex items-center gap-2 pt-1">
        <input
          type="text"
          value={customTag}
          onChange={(e) => setCustomTag(e.target.value)}
          placeholder="Add custom tag..."
          className="h-8 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
        />
        <button
          type="submit"
          disabled={saving || !customTag.trim()}
          className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Add
        </button>
      </form>
    </div>
  );
};
