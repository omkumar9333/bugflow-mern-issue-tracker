import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, FolderKanban, ArrowRight } from 'lucide-react';
import { projectApi } from '../api/services.js';
import { useToast } from '../context/ToastContext.jsx';
import { EmptyState } from '../components/Feedback.jsx';
import { ProjectModal } from '../components/ProjectModal.jsx';
import { ConfirmModal } from '../components/ConfirmModal.jsx';

export function ProjectsPage({ projects, onProjectsChanged }) {
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await projectApi.remove(deleteTarget._id);
      toast.success(
        `Deleted ${deleteTarget.key} (${res.data.deletedIssues} issue${res.data.deletedIssues === 1 ? '' : 's'} removed)`
      );
      setDeleteTarget(null);
      onProjectsChanged();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 18,
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>
          Organize tickets into dedicated projects with automatic sequential keys.
        </p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus size={16} /> New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            description="Create your first project to start filing and tracking bugs."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
              >
                Create Project
              </button>
            }
          />
        </div>
      ) : (
        <div className="card-grid">
          {projects.map((project) => (
            <div key={project._id} className="card project-card">
              <div className="project-card-top">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <div
                    className="project-badge"
                    style={{ background: project.color || '#4F46E5' }}
                  >
                    {project.key}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h3
                      style={{
                        margin: 0,
                        fontSize: 16,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {project.name}
                    </h3>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Lead: {project.owner?.name || 'Team'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 2 }}>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => {
                      setEditing(project);
                      setModalOpen(true);
                    }}
                    aria-label={`Edit ${project.name}`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => setDeleteTarget(project)}
                    aria-label={`Delete ${project.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: 13.5,
                  color: 'var(--text-secondary)',
                  flex: 1,
                  minHeight: 40,
                }}
              >
                {project.description || 'No description provided.'}
              </p>

              <div className="project-stats">
                <div className="mini-stat">
                  <div className="mini-stat-value">{project.stats?.open ?? 0}</div>
                  <div className="mini-stat-label">Active</div>
                </div>
                <div className="mini-stat">
                  <div
                    className="mini-stat-value"
                    style={{ color: (project.stats?.critical ?? 0) > 0 ? '#dc2626' : 'inherit' }}
                  >
                    {project.stats?.critical ?? 0}
                  </div>
                  <div className="mini-stat-label">Critical</div>
                </div>
                <div className="mini-stat">
                  <div className="mini-stat-value" style={{ color: '#059669' }}>
                    {project.stats?.resolved ?? 0}
                  </div>
                  <div className="mini-stat-label">Resolved</div>
                </div>
              </div>

              <Link
                to={`/issues?project=${project._id}`}
                className="btn btn-secondary btn-sm btn-full"
              >
                View Issues <ArrowRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      )}

      <ProjectModal
        open={modalOpen}
        mode={editing ? 'edit' : 'create'}
        project={editing}
        onClose={() => setModalOpen(false)}
        onSaved={() => onProjectsChanged()}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name}?`}
        message={`Deleting project ${deleteTarget?.key} will permanently remove all of its issues and comments.`}
        confirmLabel="Delete Project"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

