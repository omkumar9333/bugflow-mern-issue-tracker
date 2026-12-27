import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { projectApi, userApi } from './api/services.js';
import { AppLayout } from './components/AppLayout.jsx';
import { IssueModal } from './components/IssueModal.jsx';
import { LoadingSpinner } from './components/Feedback.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { IssuesPage } from './pages/IssuesPage.jsx';
import { BoardPage } from './pages/BoardPage.jsx';
import { IssueDetailPage } from './pages/IssueDetailPage.jsx';
import { ProjectsPage } from './pages/ProjectsPage.jsx';
import { TeamPage } from './pages/TeamPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

function AuthenticatedWorkspace() {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState('open');

  const fetchMeta = useCallback(async () => {
    try {
      const [projRes, userRes] = await Promise.all([projectApi.list(), userApi.list()]);
      setProjects(projRes.data);
      setUsers(userRes.data);
    } catch {
      // Handled gracefully by individual pages
    }
  }, []);

  useEffect(() => {
    fetchMeta();
  }, [fetchMeta, refreshKey]);

  const bumpRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const openNewIssue = (status = 'open') => {
    setDefaultStatus(status);
    setIssueModalOpen(true);
  };

  return (
    <AppLayout onNewIssue={() => openNewIssue('open')}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage refreshKey={refreshKey} />} />
        <Route
          path="/issues"
          element={
            <IssuesPage
              projects={projects}
              users={users}
              refreshKey={refreshKey}
              onNewIssue={() => openNewIssue('open')}
            />
          }
        />
        <Route
          path="/issues/:id"
          element={
            <IssueDetailPage
              projects={projects}
              users={users}
              onDataChanged={bumpRefresh}
            />
          }
        />
        <Route
          path="/board"
          element={
            <BoardPage
              projects={projects}
              refreshKey={refreshKey}
              onNewIssueWithStatus={openNewIssue}
            />
          }
        />
        <Route
          path="/projects"
          element={<ProjectsPage projects={projects} onProjectsChanged={bumpRefresh} />}
        />
        <Route path="/team" element={<TeamPage users={users} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <IssueModal
        open={issueModalOpen}
        mode="create"
        defaultStatus={defaultStatus}
        projects={projects}
        users={users}
        onClose={() => setIssueModalOpen(false)}
        onSaved={bumpRefresh}
      />
    </AppLayout>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <LoadingSpinner label="Starting BugFlow..." />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route
        path="/register"
        element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage />}
      />
      <Route
        path="/*"
        element={user ? <AuthenticatedWorkspace /> : <Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

