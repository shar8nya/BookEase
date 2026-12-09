import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-split-layout">
        {/* Left: Attendee Sign-In Form */}
        <div className="auth-form-card">
          <div className="auth-header">
            <span className="badge badge-primary">🎟️ CHALO, ANDAR AAO!</span>
            <h1>Welcome back, Yaar!</h1>
            <p>Sign in to view your tickets and book exciting live experiences.</p>
          </div>

          {error && (
            <div className="notice-banner error" role="alert" style={{ marginBottom: '18px' }}>
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                className="input"
                placeholder="e.g. attendee@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="login-password"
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
                  {showPassword ? (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  ) : (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-large btn-full"
              style={{ marginTop: '10px' }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In to BookEase →'}
            </button>
          </form>

          <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)' }}>
            Don't have an account yet?{' '}
            <Link to="/register" style={{ color: 'var(--rani-pink)', fontWeight: 800 }}>
              Create an account
            </Link>
          </div>

          <div style={{ marginTop: '14px', textAlign: 'center', fontSize: '12px', borderTop: '1.5px dashed var(--border)', paddingTop: '14px' }}>
            <Link to="/admin/login" style={{ color: 'var(--text-muted)' }}>
              Organizer or venue manager? <strong style={{ color: 'var(--text)' }}>Organizer Studio →</strong>
            </Link>
          </div>
        </div>

        {/* Right: Editorial Cultural Showcase Panel */}
        <div className="auth-editorial-panel">
          <div>
            <span className="auth-editorial-pill">
              ★ 100% ASLI DHAMAKA
            </span>
            <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '26px', fontWeight: 900, lineHeight: 1.25, marginTop: '12px', color: '#FFFDF7' }}>
              Full-on entertainment, zero boring plans.
            </h2>
          </div>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <div className="auth-feature-icon">✓</div>
              <div>
                <strong style={{ color: 'var(--marigold)' }}>Double-Booking Suraksha</strong>
                <p style={{ margin: '2px 0 0', opacity: 0.9, fontSize: '12px' }}>
                  MongoDB atomic compound reservations ensure you never lose your seat.
                </p>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon">✦</div>
              <div>
                <strong style={{ color: 'var(--marigold)' }}>Live Architectural Venue Maps</strong>
                <p style={{ margin: '2px 0 0', opacity: 0.9, fontSize: '12px' }}>
                  Concerts, comedy clubs, and auditoriums with interactive seat views.
                </p>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon">🎟</div>
              <div>
                <strong style={{ color: 'var(--marigold)' }}>Instant Verified Passes</strong>
                <p style={{ margin: '2px 0 0', opacity: 0.9, fontSize: '12px' }}>
                  Digital ticket passes with barcode gate credentials directly on your phone.
                </p>
              </div>
            </div>
          </div>

          <div style={{ fontSize: '11px', opacity: 0.8, fontFamily: 'var(--font-headline)', fontWeight: 800, letterSpacing: '0.8px' }}>
            BookEase V2 ★ Asli Entertainment Platform
          </div>
        </div>
      </div>
    </main>
  );
};

export default Login;

