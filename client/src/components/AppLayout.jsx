import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bug,
  LayoutDashboard,
  ListTodo,
  Kanban,
  FolderKanban,
  Users,
  Plus,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { Avatar } from './Avatar.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/issues', label: 'Issues', icon: ListTodo },
  { to: '/board', label: 'Kanban Board', icon: Kanban },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/team', label: 'Team', icon: Users },
];

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/issues': 'Issues',
  '/board': 'Kanban Board',
  '/projects': 'Projects',
  '/team': 'Team Directory',
};

export function AppLayout({ children, onNewIssue }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const title = location.pathname.startsWith('/issues/')
    ? 'Issue Details'
    : PAGE_TITLES[location.pathname] || 'BugFlow';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <NavLink to="/dashboard" className="logo-mark" onClick={() => setSidebarOpen(false)}>
            <span className="logo-badge">
              <Bug size={17} />
            </span>
            BugFlow
          </NavLink>
          <button
            type="button"
            className="logout-btn"
            style={{ display: sidebarOpen ? 'grid' : 'none' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          <span className="nav-section-label">Workspace</span>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <Avatar user={user} size={34} />
            <div className="user-chip-info">
              <div className="user-chip-name">{user?.name}</div>
              <div className="user-chip-role">{user?.jobTitle || user?.email}</div>
            </div>
            <button
              type="button"
              className="logout-btn"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="page-title">{title}</h1>
          </div>

          <div className="topbar-actions">
            {onNewIssue && (
              <button type="button" className="btn btn-primary" onClick={onNewIssue}>
                <Plus size={16} />
                New Issue
              </button>
            )}
          </div>
        </header>

        <main className="content">{children}</main>
      </div>
    </div>
  );
}

