import { useEffect, useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { projectApi } from '../api/services.js';
import { PROJECT_COLORS } from '../utils/constants.js';
import { useToast } from '../context/ToastContext.jsx';

export function ProjectModal({ open, mode = 'create', project = null, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({
    name: '',
    key: '',
    description: '',
    color: PROJECT_COLORS[0],
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    if (mode === 'edit' && project) {
      setForm({
        name: project.name || '',
        key: project.key || '',
        description: project.description || '',
        color: project.color || PROJECT_COLORS[0],
      });
    } else {
      setForm({ name: '', key: '', description: '', color: PROJECT_COLORS[0] });
    }
  }, [open, mode, project]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res =
        mode === 'edit' && project
          ? await projectApi.update(project._id, {
              name: form.name.trim(),
              description: form.description.trim(),
              color: form.color,
            })
          : await projectApi.create({
              name: form.name.trim(),
              key: form.key.trim().toUpperCase(),
              description: form.description.trim(),
              color: form.color,
            });
      toast.success(
        mode === 'edit' ? `Updated ${res.data.name}` : `Created project ${res.data.key}`
      );
      onSaved(res.data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-sm" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h3>{mode === 'edit' ? 'Edit Project' : 'New Project'}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body form-stack" id="project-modal-form">
          {error && (
            <div className="alert alert-error">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-field">
            <label htmlFor="proj-name">
              Project Name <span className="required">*</span>
            </label>
            <input
              id="proj-name"
              className="input"
              placeholder="e.g. Payment Gateway"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>

          {mode === 'create' && (
            <div className="form-field">
              <label htmlFor="proj-key">
                Project Key <span className="required">*</span>
              </label>
              <input
                id="proj-key"
                className="input"
                style={{ fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}
                placeholder="e.g. PAY"
                value={form.key}
                onChange={(e) =>
                  setForm((p) => ({ ...p, key: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') }))
                }
                maxLength={8}
                required
              />
              <span className="field-hint">2–8 uppercase characters starting with a letter (used in ticket IDs like PAY-1).</span>
            </div>
          )}

          <div className="form-field">
            <label htmlFor="proj-desc">Description</label>
            <textarea
              id="proj-desc"
              className="textarea"
              style={{ minHeight: 74 }}
              placeholder="Short summary of what this project covers..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              maxLength={500}
            />
          </div>

          <div className="form-field">
            <label>Color</label>
            <div className="color-swatches">
              {PROJECT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`color-swatch ${form.color === c ? 'selected' : ''}`}
                  style={{ background: c }}
                  onClick={() => setForm((p) => ({ ...p, color: c }))}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
          </div>
        </form>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" form="project-modal-form" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </div>
    </div>
  );
}

