import { Layers, Plus, RefreshCw } from 'lucide-react';

export function Header({ health, onRefresh, onNewTask, isRefreshing }) {
  const isHealthy = health?.ok && health?.database === 'connected';

  return (
    <header className="header">
      <div className="brand">
        <div className="brand-icon" aria-hidden="true">
          <Layers size={22} />
        </div>
        <div>
          <h1>TaskFlow Build By Yash Palanpure</h1>
          <p className="subtitle">3-Tier MERN Stack (React · Express · MongoDB)</p>
        </div>
      </div>

      <div className="header-actions">
        <div
          className={`health-pill ${isHealthy ? 'health-ok' : 'health-warn'}`}
          title={`Database: ${health?.database || 'checking...'}`}
        >
          <span className="health-dot" />
          <span>
            API: {isHealthy ? 'Healthy' : health ? 'Degraded' : 'Checking...'}
          </span>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh tasks & health status"
        >
          <RefreshCw size={16} className={isRefreshing ? 'spin' : ''} />
          <span>Refresh</span>
        </button>

        <button type="button" className="btn btn-primary" onClick={onNewTask}>
          <Plus size={16} />
          <span>New Task</span>
        </button>
      </div>
    </header>
  );
}
