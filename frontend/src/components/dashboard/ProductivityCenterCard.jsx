import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, CardBody, CardHeader } from '../common/Card';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { taskService } from '../../services/taskService';
import { TASK_PRIORITIES } from '../../utils/constants';
import { TASK_PRIORITY_STYLES } from '../../utils/statusConfig';
import { extractApiError, formatDateShort, getTodayInputValue } from '../../utils/formatters';

export const ProductivityCenterCard = ({ productivity = {}, tasks = [], onTasksChange }) => {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(getTodayInputValue());
  const [priority, setPriority] = useState('Medium');
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await taskService.create({ title: title.trim(), dueDate, priority });
      setTitle('');
      setAdding(false);
      toast.success('Follow-up task added.');
      onTasksChange?.();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to add task.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (task) => {
    try {
      await taskService.update(task._id, { completed: !task.completed });
      toast.success(task.completed ? 'Task reopened.' : 'Task completed.');
      onTasksChange?.();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update task.'));
    }
  };

  const handleDelete = async (taskId) => {
    try {
      await taskService.remove(taskId);
      toast.success('Task deleted.');
      onTasksChange?.();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete task.'));
    }
  };

  return (
    <Card>
      <CardHeader
        title="Productivity Center"
        subtitle="Pending reviews, decisions & follow-up tasks persisted in MongoDB"
        action={
          <Button variant="secondary" size="xs" onClick={() => setAdding((prev) => !prev)}>
            <Plus className="h-3.5 w-3.5" />
            {adding ? 'Close' : 'Add Task'}
          </Button>
        }
      />
      <CardBody className="space-y-4">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="text-[11px] font-medium text-slate-500">Pending Reviews</p>
            <p className="mt-1 font-display text-xl font-semibold text-slate-900 tabular-nums">
              {productivity.pendingReviews || 0}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="text-[11px] font-medium text-slate-500">Awaiting Decision</p>
            <p className="mt-1 font-display text-xl font-semibold text-[#16866A] tabular-nums">
              {productivity.awaitingDecision || 0}
            </p>
          </div>
          <div className="rounded-xl border border-[#F0C8C6] bg-[#FBECEC]/60 p-3">
            <p className="text-[11px] font-medium text-[#992F2C]">Overdue Tasks</p>
            <p className="mt-1 font-display text-xl font-semibold text-[#992F2C] tabular-nums">
              {productivity.overdueTasks || 0}
            </p>
          </div>
          <div className="rounded-xl border border-[#CFE0EC] bg-[#EEF4F8]/60 p-3">
            <p className="text-[11px] font-medium text-[#315B7C]">Open Tasks</p>
            <p className="mt-1 font-display text-xl font-semibold text-[#315B7C] tabular-nums">
              {productivity.pendingTasksCount || 0}
            </p>
          </div>
        </div>

        {adding && (
          <form onSubmit={handleAdd} className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-3">
            <Input
              label="Task Title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Follow up with candidate on joining date"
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
                <Button type="submit" size="sm" className="w-full" loading={saving}>
                  Save task
                </Button>
              </div>
            </div>
          </form>
        )}

        {tasks.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            All caught up! No pending follow-up tasks.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white">
            {tasks.map((task) => {
              const isOverdue = !task.completed && new Date(task.dueDate).getTime() < Date.now();
              const badgeClass = TASK_PRIORITY_STYLES[task.priority] || TASK_PRIORITY_STYLES.Medium;
              return (
                <li key={task._id} className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-slate-50/70">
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
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                        {task.candidate?.name && (
                          <Link
                            to={`/applicants/${task.candidate._id}`}
                            className="font-medium text-brand-700 hover:underline"
                          >
                            {task.candidate.name}
                          </Link>
                        )}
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
      </CardBody>
    </Card>
  );
};
