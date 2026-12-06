import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import {
  createTask,
  deleteTask,
  fetchHealth,
  fetchTasks,
  updateTask,
} from './api/tasksApi';
import { Header } from './components/Header';
import { SummaryCards } from './components/SummaryCards';
import { TaskCard } from './components/TaskCard';
import { TaskFormModal } from './components/TaskFormModal';

const DEFAULT_SUMMARY = {
  total: 0,
  todo: 0,
  inProgress: 0,
  done: 0,
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(DEFAULT_SUMMARY);
  const [health, setHealth] = useState(null);

  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError('');

      try {
        const [taskData, healthData] = await Promise.all([
          fetchTasks({
            status: statusFilter,
            priority: priorityFilter,
            search: searchQuery,
          }),
          fetchHealth().catch(() => ({ ok: false, database: 'unreachable' })),
        ]);

        setTasks(taskData.tasks || []);
        setSummary(taskData.summary || DEFAULT_SUMMARY);
        setHealth(healthData);
      } catch (err) {
        setError(err.message || 'Failed to load tasks from the server.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [statusFilter, priorityFilter, searchQuery]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    setIsSubmitting(true);
    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
      } else {
        await createTask(payload);
      }
      setModalOpen(false);
      setEditingTask(null);
      await loadData({ silent: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (task, nextStatus) => {
    try {
      await updateTask(task._id, { status: nextStatus });
      await loadData({ silent: true });
    } catch (err) {
      setError(err.message || 'Unable to update task status.');
    }
  };

  const handleDeleteTask = async (task) => {
    try {
      await deleteTask(task._id);
      await loadData({ silent: true });
    } catch (err) {
      setError(err.message || 'Unable to delete task.');
    }
  };

  return (
    <div className="app-shell">
      <div className="container">
        <Header
          health={health}
          onRefresh={() => loadData({ silent: true })}
          onNewTask={handleOpenCreate}
          isRefreshing={isRefreshing}
        />

        <SummaryCards summary={summary} />

        <section className="toolbar" aria-label="Task filters">
          <div className="search-box">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search tasks by title or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>
        </section>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="empty-state">Loading tasks from API...</div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks match the current filters.</p>
            <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
              Create your first task
            </button>
          </div>
        ) : (
          <section className="task-grid" aria-label="Task list">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onStatusChange={handleStatusChange}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteTask}
              />
            ))}
          </section>
        )}
      </div>

      <TaskFormModal
        isOpen={modalOpen}
        initialTask={editingTask}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
