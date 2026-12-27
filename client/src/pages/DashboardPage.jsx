import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  CheckCircle2,
  FolderKanban,
  Clock,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { dashboardApi } from '../api/services.js';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../utils/constants.js';
import { formatDate, formatRelativeTime } from '../utils/formatters.js';
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { EmptyState, LoadingSpinner } from '../components/Feedback.jsx';

export function DashboardPage({ refreshKey }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    dashboardApi
      .stats()
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  if (loading) return <LoadingSpinner label="Loading workspace overview..." />;
  if (error) {
    return (
      <div className="alert alert-error">
        <AlertCircle size={16} />
        <span>{error}</span>
      </div>
    );
  }

  const { summary, byStatus, byPriority, recentIssues, urgentIssues } = data;
  const total = Math.max(1, summary.totalIssues);

  return (
    <div>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Active Issues</div>
            <div className="kpi-value">{summary.openCount}</div>
            <div className="kpi-sub">{summary.inProgressCount} in progress</div>
          </div>
          <div className="kpi-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
            <Clock size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Critical Open</div>
            <div className="kpi-value" style={{ color: summary.criticalOpen > 0 ? '#dc2626' : 'inherit' }}>
              {summary.criticalOpen}
            </div>
            <div className="kpi-sub">Needs immediate attention</div>
          </div>
          <div className="kpi-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>
            <AlertOctagon size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Resolved (7d)</div>
            <div className="kpi-value" style={{ color: '#059669' }}>
              {summary.resolvedThisWeek}
            </div>
            <div className="kpi-sub">of {summary.totalIssues} total issues</div>
          </div>
          <div className="kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <CheckCircle2 size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Assigned to Me</div>
            <div className="kpi-value">{summary.assignedToMe}</div>
            <div className="kpi-sub">across {summary.totalProjects} projects</div>
          </div>
          <div className="kpi-icon" style={{ background: '#f0f9ff', color: '#0284c7' }}>
            <FolderKanban size={20} />
          </div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Issues by Status</h2>
            <Link to="/board" className="btn btn-ghost btn-sm">
              Open Board <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body">
            <div className="bar-list">
              {STATUS_OPTIONS.map((opt) => {
                const count = byStatus[opt.value] || 0;
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={opt.value} className="bar-row">
                    <div className="bar-meta">
                      <span>{opt.label}</span>
                      <span>
                        {count} ({summary.totalIssues ? pct : 0}%)
                      </span>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${summary.totalIssues ? pct : 0}%`, background: opt.bar }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Issues by Priority</h2>
            <Link to="/issues" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body">
            <div className="bar-list">
              {PRIORITY_OPTIONS.map((opt) => {
                const count = byPriority[opt.value] || 0;
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={opt.value} className="bar-row">
                    <div className="bar-meta">
                      <span>{opt.label}</span>
                      <span>
                        {count} ({summary.totalIssues ? pct : 0}%)
                      </span>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${summary.totalIssues ? pct : 0}%`, background: opt.bar }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">High-Priority Queue</h2>
          </div>
          {urgentIssues.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="All clear!"
              description="No open critical or high-priority issues right now."
            />
          ) : (
            <div className="compact-list">
              {urgentIssues.map((item) => (
                <Link key={item._id} to={`/issues/${item.key}`} className="compact-item">
                  <div className="compact-item-main">
                    <div className="compact-item-title">{item.title}</div>
                    <div className="compact-item-meta">
                      <span className="issue-key">{item.key}</span>
                      {item.dueDate && <span>Due {formatDate(item.dueDate)}</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <PriorityBadge priority={item.priority} />
                    <Avatar user={item.assignee} size={26} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recently Updated</h2>
          </div>
          {recentIssues.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No issues yet"
              description="Create your first issue to see workspace activity here."
            />
          ) : (
            <div className="compact-list">
              {recentIssues.map((item) => (
                <Link key={item._id} to={`/issues/${item.key}`} className="compact-item">
                  <div className="compact-item-main">
                    <div className="compact-item-title">{item.title}</div>
                    <div className="compact-item-meta">
                      <span className="issue-key">{item.key}</span>
                      <span>Updated {formatRelativeTime(item.updatedAt)}</span>
                    </div>
                  </div>
                  <StatusBadge status={item.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

