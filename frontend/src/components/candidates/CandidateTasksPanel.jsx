import { useState } from 'react';
import { AlertCircle, CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { EmptyState } from '../common/EmptyState';
import { taskService } from '../../services/taskService';
import { TASK_PRIORITIES } from '../../utils/constants';
import { TASK_PRIORITY_STYLES } from '../../utils/statusConfig';
import { extractApiError, formatDateShort, getTodayInputValue } from '../../utils/formatters';

export const CandidateTasksPanel = ({ candidateId, tasks = [], onChange }) => {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(getTodayInputValue());
  const [priority, setPriority] = useState('Medium');
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const created = await taskService.create({
        title: title.trim(),
        candidateId,
        dueDate,
        priority
      });
      setTitle('');
      toast.success('Follow-up task created.');
      onChange?.([created, ...tasks]);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to create task.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (task) => {
    try {
      const updated = await taskService.update(task._id, { completed: !task.completed });
      onChange?.(tasks.map((t) => (t._id === task._id ? updated : t)));
      toast.success(updated.completed ? 'Task marked complete.' : 'Task reopened.');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update task.'));
    }
  };

  const handleDelete = async (taskId) => {
    try {
      await taskService.remove(taskId);
      onChange?.(tasks.filter((t) => t._id !== taskId));
      toast.success('Task deleted.');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete task.'));
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleCreate} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        <Input
          label="New Follow-Up Task"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Confirm interview slot or share feedback"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Input
            type="date"
            label="Due Date"
            required
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <Select
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            options={TASK_PRIORITIES}
          />
          <div className="flex items-end">
            <Button type="submit" size="sm" className="w-full" loading={submitting}>
              <Plus className="h-3.5 w-3.5" />
              Add Task
            </Button>
          </div>
        </div>
      </form>

      {tasks.length === 0 ? (
        <EmptyState
          compact
          title="No follow-up tasks yet"
          description="Keep hiring momentum high by tracking next steps for this candidate."
        />
      ) : (
        <ul className="space-y-2.5">
          {tasks.map((task) => {
            const isOverdue = !task.completed && new Date(task.dueDate).getTime() < Date.now();
            const badgeClass = TASK_PRIORITY_STYLES[task.priority] || TASK_PRIORITY_STYLES.Medium;
            return (
              <li
                key={task._id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleToggle(task)}
                    aria-label={task.completed ? 'Reopen task' : 'Complete task'}
                    className="mt-0.5 text-slate-400 hover:text-brand-600 shrink-0"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-brand-600" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p className={`text-sm font-medium ${task.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                      {task.title}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 font-medium ${badgeClass}`}>
                        {task.priority}
                      </span>
                      <span className={`inline-flex items-center gap-1 tabular-nums ${isOverdue ? 'font-semibold text-[#D9534F]' : 'text-slate-500'}`}>
                        {isOverdue && <AlertCircle className="h-3 w-3" />}
                        {isOverdue ? 'Overdue · ' : 'Due '}
                        {formatDateShort(task.dueDate)}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(task._id)}
                  aria-label="Delete task"
                  className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
