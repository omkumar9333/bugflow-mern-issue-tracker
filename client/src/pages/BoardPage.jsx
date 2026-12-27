import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, MessageSquare, AlertCircle } from 'lucide-react';
import { issueApi } from '../api/services.js';
import { STATUS_OPTIONS } from '../utils/constants.js';
import { useToast } from '../context/ToastContext.jsx';
import { PriorityBadge } from '../components/Badges.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { LoadingSpinner } from '../components/Feedback.jsx';

export function BoardPage({ projects, refreshKey, onNewIssueWithStatus }) {
  const toast = useToast();
  const [issues, setIssues] = useState([]);
  const [projectFilter, setProjectFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    issueApi
      .list({ project: projectFilter, limit: 100, sort: 'priority' })
      .then((res) => {
        if (active) setIssues(res.data);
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
  }, [projectFilter, refreshKey]);

  const grouped = useMemo(() => {
    const map = Object.fromEntries(STATUS_OPTIONS.map((s) => [s.value, []]));
    for (const item of issues) {
      if (map[item.status]) map[item.status].push(item);
    }
    return map;
  }, [issues]);

  const moveIssue = async (issueId, newStatus) => {
    const target = issues.find((i) => i._id === issueId);
    if (!target || target.status === newStatus) return;

    const prevStatus = target.status;
    setIssues((prev) =>
      prev.map((i) => (i._id === issueId ? { ...i, status: newStatus } : i))
    );

    try {
      await issueApi.update(issueId, { status: newStatus });
      const label = STATUS_OPTIONS.find((s) => s.value === newStatus)?.label || newStatus;
      toast.success(`Moved ${target.key} to ${label}`);
    } catch (err) {
      setIssues((prev) =>
        prev.map((i) => (i._id === issueId ? { ...i, status: prevStatus } : i))
      );
      toast.error(err.message);
    }
  };

  const handleDrop = (e, statusValue) => {
    e.preventDefault();
    setDragOverCol(null);
    const id = e.dataTransfer.getData('text/plain') || draggingId;
    setDraggingId(null);
    if (id) moveIssue(id, statusValue);
  };

  return (
    <div>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <select
            className="select"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            aria-label="Filter board by project"
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.key} — {p.name}
              </option>
            ))}
          </select>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Drag cards between columns or use the quick-move selector.
          </span>
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
          {issues.length} issue{issues.length === 1 ? '' : 's'}
        </span>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 14 }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading Kanban board..." />
      ) : (
        <div className="board-grid">
          {STATUS_OPTIONS.map((col) => {
            const colIssues = grouped[col.value] || [];
            return (
              <div
                key={col.value}
                className={`board-col ${dragOverCol === col.value ? 'drag-over' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol(col.value);
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => handleDrop(e, col.value)}
              >
                <div className="board-col-header">
                  <div className="board-col-title">
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: '50%',
                        background: col.bar,
                      }}
                    />
                    {col.label}
                    <span className="board-count">{colIssues.length}</span>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 26, height: 26 }}
                    title={`Add issue to ${col.label}`}
                    onClick={() => onNewIssueWithStatus(col.value)}
                  >
                    <Plus size={15} />
                  </button>
                </div>

                {colIssues.length === 0 ? (
                  <div
                    style={{
                      padding: '24px 10px',
                      textAlign: 'center',
                      fontSize: 12.5,
                      color: 'var(--text-muted)',
                      border: '1px dashed var(--border-strong)',
                      borderRadius: 10,
                    }}
                  >
                    Drop issues here
                  </div>
                ) : (
                  colIssues.map((issue) => (
                    <div
                      key={issue._id}
                      className="kanban-card"
                      draggable
                      onDragStart={(e) => {
                        setDraggingId(issue._id);
                        e.dataTransfer.setData('text/plain', issue._id);
                      }}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDragOverCol(null);
                      }}
                    >
                      <div className="kanban-card-top">
                        <span className="issue-key">{issue.key}</span>
                        <PriorityBadge priority={issue.priority} />
                      </div>

                      <Link to={`/issues/${issue.key}`} className="kanban-card-title">
                        {issue.title}
                      </Link>

                      {issue.labels?.length > 0 && (
                        <div className="issue-labels-row" style={{ marginTop: 0 }}>
                          {issue.labels.slice(0, 2).map((l) => (
                            <span key={l} className="label-pill">
                              {l}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="kanban-card-footer">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Avatar user={issue.assignee} size={24} />
                          {issue.commentCount > 0 && (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                                fontSize: 11.5,
                                color: 'var(--text-muted)',
                              }}
                            >
                              <MessageSquare size={12} />
                              {issue.commentCount}
                            </span>
                          )}
                        </div>

                        <select
                          className="kanban-move-select"
                          value={issue.status}
                          onChange={(e) => moveIssue(issue._id, e.target.value)}
                          aria-label={`Move ${issue.key} status`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

