import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronRight,
  Pencil,
  Trash2,
  Send,
  History,
  MessageSquare,
  AlertCircle,
  Check,
  X,
} from 'lucide-react';
import { issueApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { PRIORITY_OPTIONS, STATUS_OPTIONS, TYPE_OPTIONS } from '../utils/constants.js';
import { formatDate, formatRelativeTime } from '../utils/formatters.js';
import { TypeBadge } from '../components/Badges.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { LoadingSpinner } from '../components/Feedback.jsx';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { IssueModal } from '../components/IssueModal.jsx';

export function IssueDetailPage({ projects, users, onDataChanged }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [commentBody, setCommentBody] = useState('');
  const [postingComment, setPostingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentBody, setEditingCommentBody] = useState('');

  const loadIssue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await issueApi.get(id);
      setIssue(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadIssue();
  }, [loadIssue]);

  const handleQuickUpdate = async (patch) => {
    if (!issue) return;
    try {
      const res = await issueApi.update(issue._id, patch);
      setIssue((prev) => ({ ...res.data, comments: prev.comments || [] }));
      onDataChanged?.();
      toast.success(`Updated ${issue.key}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteIssue = async () => {
    if (!issue) return;
    setDeleting(true);
    try {
      await issueApi.remove(issue._id);
      toast.success(`Deleted ${issue.key}`);
      onDataChanged?.();
      navigate('/issues');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    const trimmed = commentBody.trim();
    if (!trimmed || !issue) return;

    setPostingComment(true);
    try {
      await issueApi.addComment(issue._id, { body: trimmed });
      setCommentBody('');
      await loadIssue();
      toast.success('Comment posted');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPostingComment(false);
    }
  };

  const handleSaveComment = async (commentId) => {
    const trimmed = editingCommentBody.trim();
    if (!trimmed) return;
    try {
      const res = await issueApi.updateComment(commentId, { body: trimmed });
      setIssue((prev) => ({
        ...prev,
        comments: prev.comments.map((c) => (c._id === commentId ? res.data : c)),
      }));
      setEditingCommentId(null);
      toast.success('Comment updated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await issueApi.deleteComment(commentId);
      setIssue((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c._id !== commentId),
      }));
      toast.success('Comment deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading issue..." />;
  if (error || !issue) {
    return (
      <div className="card card-body">
        <div className="alert alert-error" style={{ marginBottom: 14 }}>
          <AlertCircle size={16} />
          <span>{error || 'Issue not found.'}</span>
        </div>
        <Link to="/issues" className="btn btn-secondary">
          Back to Issues
        </Link>
      </div>
    );
  }

  return (
    <div>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/issues">Issues</Link>
        <ChevronRight size={14} />
        <span className="issue-key">{issue.key}</span>
      </nav>

      <div className="detail-layout">
        <div className="form-stack" style={{ gap: 18 }}>
          <div className="card">
            <div className="card-body">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="project-pill">
                    <span
                      className="project-dot"
                      style={{ background: issue.project?.color || '#4F46E5' }}
                    />
                    {issue.project?.name}
                  </span>
                  <span className="issue-key">{issue.key}</span>
                  <TypeBadge type={issue.type} />
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setEditOpen(true)}
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => setDeleteOpen(true)}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>

              <h2 className="detail-header-title">{issue.title}</h2>

              <div style={{ marginTop: 18 }}>
                <div className="meta-label" style={{ marginBottom: 6 }}>
                  Description
                </div>
                <p className="prose-block">
                  {issue.description || 'No description provided.'}
                </p>
              </div>

              {issue.reproSteps && (
                <div style={{ marginTop: 18 }}>
                  <div className="meta-label" style={{ marginBottom: 6 }}>
                    Steps to Reproduce
                  </div>
                  <div className="repro-box">{issue.reproSteps}</div>
                </div>
              )}

              {issue.labels?.length > 0 && (
                <div style={{ marginTop: 18 }}>
                  <div className="meta-label" style={{ marginBottom: 6 }}>
                    Labels
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {issue.labels.map((label) => (
                      <span key={label} className="label-pill">
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MessageSquare size={16} />
                Comments ({issue.comments?.length || 0})
              </h3>
            </div>
            <div className="card-body form-stack" style={{ gap: 16 }}>
              {issue.comments?.length === 0 ? (
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13.5 }}>
                  No comments yet. Share an update or ask a question below.
                </p>
              ) : (
                <div className="comment-list">
                  {issue.comments.map((comment) => {
                    const canModify =
                      String(comment.author?._id) === String(user?._id) || user?.role === 'admin';
                    const isEditing = editingCommentId === comment._id;

                    return (
                      <div key={comment._id} className="comment-item">
                        <div className="comment-head">
                          <div className="comment-author">
                            <Avatar user={comment.author} size={24} />
                            <strong>{comment.author?.name || 'Unknown'}</strong>
                            <span className="comment-time">
                              {formatRelativeTime(comment.createdAt)}
                              {comment.edited ? ' · edited' : ''}
                            </span>
                          </div>

                          {canModify && !isEditing && (
                            <div style={{ display: 'flex', gap: 4 }}>
                              <button
                                type="button"
                                className="icon-btn"
                                style={{ width: 26, height: 26 }}
                                onClick={() => {
                                  setEditingCommentId(comment._id);
                                  setEditingCommentBody(comment.body);
                                }}
                                aria-label="Edit comment"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                className="icon-btn danger"
                                style={{ width: 26, height: 26 }}
                                onClick={() => handleDeleteComment(comment._id)}
                                aria-label="Delete comment"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          )}
                        </div>

                        {isEditing ? (
                          <div className="form-stack" style={{ gap: 8 }}>
                            <textarea
                              className="textarea"
                              style={{ minHeight: 70 }}
                              value={editingCommentBody}
                              onChange={(e) => setEditingCommentBody(e.target.value)}
                            />
                            <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setEditingCommentId(null)}
                              >
                                <X size={13} /> Cancel
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleSaveComment(comment._id)}
                              >
                                <Check size={13} /> Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="prose-block" style={{ fontSize: 13.5 }}>
                            {comment.body}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <form onSubmit={handlePostComment} className="form-stack" style={{ gap: 10 }}>
                <textarea
                  className="textarea"
                  style={{ minHeight: 80 }}
                  placeholder="Write a comment..."
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  maxLength={2000}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={postingComment || !commentBody.trim()}
                  >
                    <Send size={13} />
                    {postingComment ? 'Posting...' : 'Post Comment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <aside className="form-stack" style={{ gap: 16 }}>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Details</h3>
            </div>
            <div className="card-body" style={{ paddingTop: 6, paddingBottom: 6 }}>
              <div className="meta-row">
                <label className="meta-label" htmlFor="detail-status">Status</label>
                <select
                  id="detail-status"
                  className="select"
                  value={issue.status}
                  onChange={(e) => handleQuickUpdate({ status: e.target.value })}
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="meta-row">
                <label className="meta-label" htmlFor="detail-priority">Priority</label>
                <select
                  id="detail-priority"
                  className="select"
                  value={issue.priority}
                  onChange={(e) => handleQuickUpdate({ priority: e.target.value })}
                >
                  {PRIORITY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="meta-row">
                <label className="meta-label" htmlFor="detail-type">Type</label>
                <select
                  id="detail-type"
                  className="select"
                  value={issue.type}
                  onChange={(e) => handleQuickUpdate({ type: e.target.value })}
                >
                  {TYPE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="meta-row">
                <label className="meta-label" htmlFor="detail-assignee">Assignee</label>
                <select
                  id="detail-assignee"
                  className="select"
                  value={issue.assignee?._id || ''}
                  onChange={(e) => handleQuickUpdate({ assignee: e.target.value || null })}
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="meta-row">
                <span className="meta-label">Reporter</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 2 }}>
                  <Avatar user={issue.reporter} size={24} />
                  <span style={{ fontSize: 13.5 }}>{issue.reporter?.name || 'Unknown'}</span>
                </div>
              </div>

              <div className="meta-row">
                <span className="meta-label">Due Date</span>
                <span style={{ fontSize: 13.5 }}>{formatDate(issue.dueDate)}</span>
              </div>

              <div className="meta-row">
                <span className="meta-label">Created</span>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  {formatRelativeTime(issue.createdAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <History size={15} /> Activity
              </h3>
            </div>
            <div className="card-body">
              {issue.activity?.length === 0 ? (
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-muted)' }}>
                  No recorded activity yet.
                </p>
              ) : (
                <div className="activity-list">
                  {[...issue.activity].reverse().slice(0, 12).map((act) => (
                    <div key={act._id} className="activity-item">
                      <Avatar user={act.actor} size={22} />
                      <div style={{ flex: 1 }}>
                        <div>
                          <strong>{act.actor?.name || 'Someone'}</strong> {act.action}
                          {act.fromValue && act.toValue && (
                            <>
                              {' '}from <strong>{act.fromValue}</strong> to{' '}
                              <strong>{act.toValue}</strong>
                            </>
                          )}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          {formatRelativeTime(act.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <IssueModal
        open={editOpen}
        mode="edit"
        issue={issue}
        projects={projects}
        users={users}
        onClose={() => setEditOpen(false)}
        onSaved={(updated) => {
          setIssue((prev) => ({ ...updated, comments: prev.comments || [] }));
          onDataChanged?.();
        }}
      />

      <ConfirmModal
        open={deleteOpen}
        title={`Delete ${issue.key}?`}
        message="This will permanently delete the issue and all associated comments. This action cannot be undone."
        confirmLabel="Delete Issue"
        loading={deleting}
        onConfirm={handleDeleteIssue}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}

