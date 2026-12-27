import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  MessageSquare,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  ListTodo,
  AlertCircle,
} from 'lucide-react';
import { issueApi } from '../api/services.js';
import { PRIORITY_OPTIONS, STATUS_OPTIONS, TYPE_OPTIONS } from '../utils/constants.js';
import { formatRelativeTime } from '../utils/formatters.js';
import { PriorityBadge, StatusBadge, TypeBadge } from '../components/Badges.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { EmptyState, LoadingSpinner } from '../components/Feedback.jsx';

export function IssuesPage({ projects, users, refreshKey, onNewIssue }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') || '';
  const project = searchParams.get('project') || '';
  const status = searchParams.get('status') || '';
  const priority = searchParams.get('priority') || '';
  const type = searchParams.get('type') || '';
  const assignee = searchParams.get('assignee') || '';
  const sort = searchParams.get('sort') || 'updated';
  const page = Number(searchParams.get('page')) || 1;

  const [searchInput, setSearchInput] = useState(search);
  const [issues, setIssues] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        updateParam('search', searchInput);
      }
    }, 280);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    issueApi
      .list({ search, project, status, priority, type, assignee, sort, page, limit: 12 })
      .then((res) => {
        if (!active) return;
        setIssues(res.data);
        setPagination(res.pagination);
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
  }, [search, project, status, priority, type, assignee, sort, page, refreshKey]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const hasFilters = Boolean(search || project || status || priority || type || assignee);

  return (
    <div>
      <div className="toolbar">
        <div className="search-wrap">
          <Search size={15} />
          <input
            className="input"
            placeholder="Search by key, title, description, or label..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search issues"
          />
        </div>

        <select
          className="select"
          value={project}
          onChange={(e) => updateParam('project', e.target.value)}
          aria-label="Filter by project"
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.key} — {p.name}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={status}
          onChange={(e) => updateParam('status', e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={priority}
          onChange={(e) => updateParam('priority', e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="">All Priorities</option>
          {PRIORITY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={type}
          onChange={(e) => updateParam('type', e.target.value)}
          aria-label="Filter by type"
        >
          <option value="">All Types</option>
          {TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={assignee}
          onChange={(e) => updateParam('assignee', e.target.value)}
          aria-label="Filter by assignee"
        >
          <option value="">All Assignees</option>
          <option value="me">Assigned to Me</option>
          <option value="unassigned">Unassigned</option>
          {users.map((u) => (
            <option key={u._id} value={u._id}>
              {u.name}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={sort}
          onChange={(e) => updateParam('sort', e.target.value)}
          aria-label="Sort issues"
        >
          <option value="updated">Sort: Recently Updated</option>
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="priority">Sort: Highest Priority</option>
          <option value="dueDate">Sort: Due Date</option>
        </select>

        {hasFilters && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
            <RotateCcw size={14} /> Clear
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 14 }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="card">
        {loading ? (
          <LoadingSpinner label="Fetching issues..." />
        ) : issues.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title={hasFilters ? 'No matching issues' : 'No issues yet'}
            description={
              hasFilters
                ? 'Try adjusting or clearing your active search and filters.'
                : 'Log your first bug or task to start tracking work.'
            }
            action={
              hasFilters ? (
                <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                  Clear filters
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={onNewIssue}>
                  Create Issue
                </button>
              )
            }
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Key</th>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Assignee</th>
                    <th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {issues.map((issue) => (
                    <tr key={issue._id}>
                      <td>
                        <Link to={`/issues/${issue.key}`} className="issue-key">
                          {issue.key}
                        </Link>
                      </td>
                      <td className="issue-title-cell">
                        <Link to={`/issues/${issue.key}`} className="issue-title-link">
                          {issue.title}
                        </Link>
                        {(issue.labels?.length > 0 || issue.commentCount > 0) && (
                          <div className="issue-labels-row">
                            {issue.labels?.slice(0, 3).map((label) => (
                              <button
                                key={label}
                                type="button"
                                className="label-pill"
                                onClick={() => setSearchInput(label)}
                              >
                                {label}
                              </button>
                            ))}
                            {issue.commentCount > 0 && (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 3,
                                  fontSize: 11.5,
                                  color: 'var(--text-muted)',
                                  marginLeft: 4,
                                }}
                              >
                                <MessageSquare size={12} /> {issue.commentCount}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td>
                        <TypeBadge type={issue.type} />
                      </td>
                      <td>
                        <StatusBadge status={issue.status} />
                      </td>
                      <td>
                        <PriorityBadge priority={issue.priority} />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Avatar user={issue.assignee} size={26} />
                          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                            {issue.assignee?.name || 'Unassigned'}
                          </span>
                        </div>
                      </td>
                      <td style={{ fontSize: 12.5, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {formatRelativeTime(issue.updatedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <span>
                Showing {issues.length} of {pagination.total} issue{pagination.total === 1 ? '' : 's'}
              </span>
              <div className="pagination-controls">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page <= 1}
                  onClick={() => updateParam('page', String(pagination.page - 1))}
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                <span style={{ fontSize: 12.5, fontWeight: 600 }}>
                  Page {pagination.page} / {pagination.totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => updateParam('page', String(pagination.page + 1))}
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

