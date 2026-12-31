import { useState } from 'react';
import { Lock, Pencil, Send, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../common/Button';
import { Textarea } from '../common/Textarea';
import { Select } from '../common/Select';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';
import { NOTE_CATEGORIES } from '../../utils/constants';
import { NOTE_CATEGORY_STYLES } from '../../utils/statusConfig';
import { noteService } from '../../services/noteService';
import { useAuth } from '../../context/AuthContext';
import { extractApiError, formatRelativeTime } from '../../utils/formatters';

export const CandidateNotesPanel = ({ candidateId, notes = [], onChange }) => {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editingContent, setEditingContent] = useState('');
  const [editingCategory, setEditingCategory] = useState('General');
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const note = await noteService.create(candidateId, {
        content: content.trim(),
        category,
        isPrivate: true
      });
      setContent('');
      setCategory('General');
      toast.success('Recruiter note added.');
      onChange?.([note, ...notes]);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save note.'));
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (note) => {
    setEditingId(note._id);
    setEditingContent(note.content);
    setEditingCategory(note.category || 'General');
  };

  const handleSaveEdit = async (noteId) => {
    if (!editingContent.trim()) return;
    setSavingEdit(true);
    try {
      const updated = await noteService.update(noteId, {
        content: editingContent.trim(),
        category: editingCategory
      });
      setEditingId(null);
      toast.success('Note updated.');
      onChange?.(notes.map((n) => (n._id === noteId ? updated : n)));
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update note.'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await noteService.remove(deleteTarget._id);
      toast.success('Note deleted.');
      onChange?.(notes.filter((n) => n._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete note.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleAddNote} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Lock className="h-3.5 w-3.5 text-slate-400" />
            <span>Private recruiter note</span>
          </div>
          <div className="w-36">
            <Select
              aria-label="Note category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={NOTE_CATEGORIES}
              className="h-8 text-xs"
            />
          </div>
        </div>
        <Textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Document evaluation impressions, compensation expectations, or follow-up questions..."
        />
        <div className="flex justify-end">
          <Button type="submit" size="sm" loading={submitting} disabled={!content.trim()}>
            <Send className="h-3.5 w-3.5" />
            Add Note
          </Button>
        </div>
      </form>

      {notes.length === 0 ? (
        <EmptyState
          compact
          title="No recruiter notes yet"
          description="Add private evaluation notes so hiring decisions stay well-documented."
        />
      ) : (
        <div className="space-y-3">
          {notes.map((note) => {
            const canModify = user && (note.author === user.id || user.role === 'admin');
            const isEditing = editingId === note._id;
            const categoryClass = NOTE_CATEGORY_STYLES[note.category] || NOTE_CATEGORY_STYLES.General;

            return (
              <div key={note._id} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900">{note.authorName}</span>
                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${categoryClass}`}>
                      {note.category}
                    </span>
                    <span className="text-[11px] text-slate-400">{formatRelativeTime(note.createdAt)}</span>
                  </div>
                  {canModify && !isEditing && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(note)}
                        aria-label="Edit note"
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(note)}
                        aria-label="Delete note"
                        className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-3 space-y-2.5">
                    <div className="w-40">
                      <Select
                        value={editingCategory}
                        onChange={(e) => setEditingCategory(e.target.value)}
                        options={NOTE_CATEGORIES}
                        className="h-8 text-xs"
                      />
                    </div>
                    <Textarea
                      rows={3}
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                      <Button variant="secondary" size="xs" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                      <Button size="xs" loading={savingEdit} onClick={() => handleSaveEdit(note._id)}>
                        Save changes
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {note.content}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete recruiter note"
        description="This note will be permanently removed from the candidate profile."
        confirmLabel="Delete note"
      />
    </div>
  );
};
