import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bug, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    jobTitle: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    setLoading(true);
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        jobTitle: form.jobTitle.trim() || 'Developer',
        password: form.password,
      });
      toast.success(`Account created! Welcome, ${user.name}.`);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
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
          <h1>Join your team and start resolving bugs faster.</h1>
          <p>
            Create an account to file tickets, assign teammates, move issues across the Kanban
            board, and keep every decision documented.
          </p>
        </div>
        <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.65)' }}>
          Built with MongoDB · Express.js · React.js · Node.js
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <h2>Create account</h2>
          <p className="auth-subtitle">Start tracking projects and issues in seconds.</p>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 14 }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-field">
              <label htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                className="input"
                placeholder="Jordan Lee"
                value={form.name}
                onChange={handleChange('name')}
                required
                minLength={2}
              />
            </div>

            <div className="form-field">
              <label htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                type="email"
                className="input"
                placeholder="jordan@company.com"
                value={form.email}
                onChange={handleChange('email')}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-field">
              <label htmlFor="reg-title">Role / Title</label>
              <input
                id="reg-title"
                className="input"
                placeholder="Frontend Developer"
                value={form.jobTitle}
                onChange={handleChange('jobTitle')}
                maxLength={60}
              />
            </div>

            <div className="form-field">
              <label htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                type="password"
                className="input"
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={handleChange('password')}
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

