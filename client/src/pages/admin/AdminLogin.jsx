import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role !== 'admin') {
        setError('Access denied. Administrator privileges are required for Organizer Studio.');
        return;
      }
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Invalid administrator credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="organizer-auth-box">
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <span className="organizer-tag-badge">
            🛡️ ORGANIZER STUDIO · RESTRICTED ACCESS
          </span>
          <h1 style={{ fontSize: '26px', fontWeight: 900, letterSpacing: '-0.8px', marginTop: '6px' }}>
            Event Organizer Portal
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
            Authenticate with verified administrative credentials to create events, manage venues, and view sales.
          </p>
        </div>

        {error && (
          <div className="notice-banner error" role="alert" style={{ marginBottom: '20px' }}>
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="admin-email">Admin Email Address</label>
            <input
              id="admin-email"
              type="email"
              className="input"
              placeholder="admin@bookease.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="admin-password">Administrative Password</label>
            <div className="password-input-wrap">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️' : '🔒'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-large btn-full"
            style={{ marginTop: '10px' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Enter Organizer Studio →'}
          </button>

          <div className="organizer-viva-hint">
            <strong>Viva Demo Credentials:</strong> <code>admin@bookease.com</code> / <code>admin123</code>
          </div>

          <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '13px' }}>
            <Link to="/login" style={{ color: 'var(--text-muted)' }}>
              ← Return to Attendee Login
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
};

export default AdminLogin;

