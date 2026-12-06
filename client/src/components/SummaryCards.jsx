import { CheckCircle2, Clock, ListTodo, Sparkles } from 'lucide-react';

export function SummaryCards({ summary }) {
  const items = [
    {
      label: 'Total Tasks',
      value: summary.total,
      icon: Sparkles,
      tone: 'tone-total',
    },
    {
      label: 'To Do',
      value: summary.todo,
      icon: ListTodo,
      tone: 'tone-todo',
    },
    {
      label: 'In Progress',
      value: summary.inProgress,
      icon: Clock,
      tone: 'tone-progress',
    },
    {
      label: 'Completed',
      value: summary.done,
      icon: CheckCircle2,
      tone: 'tone-done',
    },
  ];

  return (
    <section className="summary-grid" aria-label="Task summary">
      {items.map(({ label, value, icon: Icon, tone }) => (
        <article key={label} className={`summary-card ${tone}`}>
          <div className="summary-meta">
            <span className="summary-label">{label}</span>
            <strong className="summary-value">{value}</strong>
          </div>
          <div className="summary-icon" aria-hidden="true">
            <Icon size={20} />
          </div>
        </article>
      ))}
    </section>
  );
}
