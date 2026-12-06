import { Calendar, Pencil, Trash2 } from 'lucide-react';

const STATUS_LABELS = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
};

const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

function formatDate(dateValue) {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function TaskCard({ task, onStatusChange, onEdit, onDelete }) {
  const formattedDue = formatDate(task.dueDate);

  return (
    <article className={`task-card status-${task.status}`}>
      <div className="task-card-top">
        <div className="badges">
          <span className={`badge badge-priority-${task.priority}`}>
            {PRIORITY_LABELS[task.priority] || task.priority}
          </span>
          <span className={`badge badge-status-${task.status}`}>
            {STATUS_LABELS[task.status] || task.status}
          </span>
        </div>

        <div className="task-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            title="Edit task"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-danger"
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
            title="Delete task"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <h3 className="task-title">{task.title}</h3>
      {task.description ? (
        <p className="task-description">{task.description}</p>
      ) : (
        <p className="task-description muted">No description provided.</p>
      )}

      <div className="task-footer">
        <div className="task-due">
          {formattedDue ? (
            <>
              <Calendar size={14} />
              <span>Due {formattedDue}</span>
            </>
          ) : (
            <span className="muted">No due date</span>
          )}
        </div>

        <select
          className="status-select"
          value={task.status}
          aria-label={`Change status for ${task.title}`}
          onChange={(e) => onStatusChange(task, e.target.value)}
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>
    </article>
  );
}
