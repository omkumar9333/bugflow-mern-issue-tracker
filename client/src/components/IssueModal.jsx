import { useEffect, useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { issueApi } from '../api/services.js';
import { PRIORITY_OPTIONS, STATUS_OPTIONS, TYPE_OPTIONS } from '../utils/constants.js';
import { toDateInputValue } from '../utils/formatters.js';
import { useToast } from '../context/ToastContext.jsx';

export function IssueModal({
  open,
  mode = 'create',
  issue = null,
  defaultStatus = 'open',
  defaultProject = '',
  projects = [],
  users = [],
  onClose,
  onSaved,
}) {
  const toast = useToast();
  const [form, setForm] = useState({
    project: '',
    title: '',
    description: '',
    reproSteps: '',
    type: 'bug',
    status: 'open',
    priority: 'medium',
    assignee: '',
    labelsText: '',
    dueDate: '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setFieldErrors({});
    if (mode === 'edit' && issue) {
      setForm({
        project: issue.project?._id || issue.project || '',
        title: issue.title || '',
        description: issue.description || '',
        reproSteps: issue.reproSteps || '',
        type: issue.type || 'bug',
        status: issue.status || 'open',
        priority: issue.priority || 'medium',
        assignee: issue.assignee?._id || issue.assignee || '',
        labelsText: (issue.labels || []).join(', '),
        dueDate: toDateInputValue(issue.dueDate),
      });
    } else {
      setForm({
        project: defaultProject || projects[0]?._id || '',
        title: '',
        description: '',
        reproSteps: '',
        type: 'bug',
        status: defaultStatus || 'open',
        priority: 'medium',
        assignee: '',
        labelsText: '',
        dueDate: '',
      });
    }
  }, [open, mode, issue, defaultStatus, defaultProject, projects]);

  if (!open) return null;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (mode === 'create' && !form.project) {
      setFieldErrors({ project: 'Please select a project.' });
      return;
    }
    if (form.title.trim().length < 3) {
      setFieldErrors({ title: 'Title must be at least 3 characters.' });
      return;
    }

    const labels = form.labelsText
      .split(',')
      .map((l) => l.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 10);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      reproSteps: form.reproSteps.trim(),
      type: form.type,
      status: form.status,
      priority: form.priority,
      assignee: form.assignee || null,
      labels,
      dueDate: form.dueDate || null,
    };

    if (mode === 'create') {
      payload.project = form.project;
    }

    setSubmitting(true);
    try {
      const res =
        mode === 'edit' && issue
          ? await issueApi.update(issue._id, payload)
          : await issueApi.create(payload);
      toast.success(
        mode === 'edit'
          ? `Updated ${res.data.key}`
          : `Created issue ${res.data.key}`
      );
      onSaved(res.data);
      onClose();
    } catch (err) {
      setError(err.message);
      if (err.details) {
        const next = {};
        for (const d of err.details) next[d.field] = d.message;
        setFieldErrors(next);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h3>{mode === 'edit' ? `Edit ${issue?.key || 'Issue'}` : 'Create New Issue'}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body form-stack" id="issue-modal-form">
          {error && (
            <div className="alert alert-error">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          {mode === 'create' && (
            <div className="form-field">
              <label htmlFor="issue-project">
                Project <span className="required">*</span>
              </label>
              <select
                id="issue-project"
                className="select"
                value={form.project}
                onChange={handleChange('project')}
                required
              >
                <option value="">Select a project...</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.key} — {p.name}
                  </option>
                ))}
              </select>
              {fieldErrors.project && <span className="field-error">{fieldErrors.project}</span>}
            </div>
          )}

          <div className="form-field">
            <label htmlFor="issue-title">
              Title <span className="required">*</span>
            </label>
            <input
              id="issue-title"
              className="input"
              placeholder="e.g. Login button stays disabled after password reset"
              value={form.title}
              onChange={handleChange('title')}
              maxLength={160}
              required
            />
            {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label htmlFor="issue-type">Type</label>
              <select id="issue-type" className="select" value={form.type} onChange={handleChange('type')}>
                {TYPE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="issue-status">Status</label>
              <select id="issue-status" className="select" value={form.status} onChange={handleChange('status')}>
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="issue-priority">Priority</label>
              <select
                id="issue-priority"
                className="select"
                value={form.priority}
                onChange={handleChange('priority')}
              >
                {PRIORITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="issue-desc">Description</label>
            <textarea
              id="issue-desc"
              className="textarea"
              placeholder="Describe the issue, expected vs. actual behavior, and impact..."
              value={form.description}
              onChange={handleChange('description')}
              maxLength={5000}
            />
          </div>

          {form.type === 'bug' && (
            <div className="form-field">
              <label htmlFor="issue-repro">Steps to Reproduce</label>
              <textarea
                id="issue-repro"
                className="textarea"
                style={{ minHeight: 74 }}
                placeholder={'1. Go to...\n2. Click on...\n3. Observe...'}
                value={form.reproSteps}
                onChange={handleChange('reproSteps')}
                maxLength={3000}
              />
            </div>
          )}

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="issue-assignee">Assignee</label>
              <select
                id="issue-assignee"
                className="select"
                value={form.assignee}
                onChange={handleChange('assignee')}
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="issue-due">Due Date</label>
              <input
                id="issue-due"
                type="date"
                className="input"
                value={form.dueDate}
                onChange={handleChange('dueDate')}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="issue-labels">Labels</label>
            <input
              id="issue-labels"
              className="input"
              placeholder="frontend, auth, regression (comma-separated)"
              value={form.labelsText}
              onChange={handleChange('labelsText')}
            />
            <span className="field-hint">Separate tags with commas (up to 10 labels).</span>
          </div>
        </form>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button
            type="submit"
            form="issue-modal-form"
            className="btn btn-primary"
            disabled={submitting || (mode === 'create' && projects.length === 0)}
          >
            {submitting
              ? 'Saving...'
              : mode === 'edit'
                ? 'Save Changes'
                : 'Create Issue'}
          </button>
        </div>
      </div>
    </div>
  );
}

