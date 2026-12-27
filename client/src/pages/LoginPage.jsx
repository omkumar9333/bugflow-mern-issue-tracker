import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bug, CheckCircle2, AlertCircle, Kanban, ShieldCheck, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const DEMO_EMAIL = 'alex@bugflow.dev';
const DEMO_PASSWORD = 'Password123!';

export function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitCredentials = async (creds) => {
    setError('');
    setLoading(true);
    try {
      const user = await login(creds);
      toast.success(`Welcome back, ${user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitCredentials({ email: email.trim(), password });
  };

  const handleDemoLogin = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    submitCredentials({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
  };

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="auth-brand">
          <span className="auth-brand-icon">
            <Bug size={20} />
          </span>
          BugFlow
        </div>

        <div>
          <h1>Ship cleaner software with structured issue tracking.</h1>
          <p>
            Organize bugs, tasks, and feature requests in one clean MERN workspace with Kanban
            boards, priority filtering, comments, and real-time activity logs.
          </p>
          <div className="auth-features">
            <div className="auth-feature-item">
              <span className="auth-feature-dot"><Kanban size={14} /></span>
              Drag-and-drop Kanban board &amp; searchable list views
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-dot"><MessageSquare size={14} /></span>
              Threaded comments with full ticket activity history
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-dot"><ShieldCheck size={14} /></span>
              JWT auth, Zod validation &amp; MongoDB persistence
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.65)' }}>
          Built with MongoDB · Express.js · React.js · Node.js
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <h2>Sign in</h2>
          <p className="auth-subtitle">Access your team&apos;s BugFlow workspace.</p>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 14 }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-field">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                className="input"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                className="input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="auth-divider">or try the seeded demo</div>

          <button
            type="button"
            className="btn btn-secondary btn-full"
            onClick={handleDemoLogin}
            disabled={loading}
          >
            <CheckCircle2 size={15} color="#4f46e5" />
            Sign in as Demo Admin (Alex)
          </button>

          <div className="demo-hint">
            Demo account: <strong>{DEMO_EMAIL}</strong> / <strong>{DEMO_PASSWORD}</strong>
            <br />
            (Run <code>npm run seed</code> in <code>server/</code> first to load sample data.)
          </div>

          <div className="auth-footer">
            New to BugFlow? <Link to="/register">Create an account</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

