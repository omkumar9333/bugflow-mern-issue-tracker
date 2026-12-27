import { Link } from 'react-router-dom';
import { Users, ArrowRight } from 'lucide-react';
import { Avatar } from '../components/Avatar.jsx';
import { EmptyState } from '../components/Feedback.jsx';

export function TeamPage({ users }) {
  if (!users || users.length === 0) {
    return (
      <div className="card">
        <EmptyState
          icon={Users}
          title="No team members yet"
          description="Register additional accounts to collaborate and assign tickets."
        />
      </div>
    );
  }

  return (
    <div>
      <p style={{ margin: '0 0 18px', color: 'var(--text-muted)' }}>
        Workload distribution across active BugFlow workspace members.
      </p>

      <div className="card-grid">
        {users.map((member) => {
          const active =
            (member.issueCounts?.open || 0) +
            (member.issueCounts?.in_progress || 0) +
            (member.issueCounts?.in_review || 0);
          const done =
            (member.issueCounts?.resolved || 0) + (member.issueCounts?.closed || 0);

          return (
            <div key={member._id} className="card team-card">
              <div className="team-header">
                <Avatar user={member} size={44} />
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ margin: 0, fontSize: 15.5 }}>{member.name}</h3>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {member.jobTitle || 'Developer'}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-muted)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {member.email}
                  </div>
                </div>
              </div>

              <div className="project-stats">
                <div className="mini-stat">
                  <div className="mini-stat-value">{active}</div>
                  <div className="mini-stat-label">Active</div>
                </div>
                <div className="mini-stat">
                  <div className="mini-stat-value" style={{ color: '#b45309' }}>
                    {member.issueCounts?.in_progress ?? 0}
                  </div>
                  <div className="mini-stat-label">In Progress</div>
                </div>
                <div className="mini-stat">
                  <div className="mini-stat-value" style={{ color: '#059669' }}>
                    {done}
                  </div>
                  <div className="mini-stat-label">Completed</div>
                </div>
              </div>

              <Link
                to={`/issues?assignee=${member._id}`}
                className="btn btn-secondary btn-sm btn-full"
              >
                View Assigned Issues <ArrowRight size={14} />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

