import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-split-layout">
        {/* Left: Registration Form */}
        <div className="auth-form-card">
          <div className="auth-header">
            <span className="badge badge-primary">✦ NAYA ACCOUNT BANAYEIN</span>
            <h1>Join the BookEase Scene!</h1>
            <p>Get instant access to live concerts, comedy standups, and cultural events.</p>
          </div>

          {error && (
            <div className="notice-banner error" role="alert" style={{ marginBottom: '18px' }}>
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                type="text"
                className="input"
                placeholder="e.g. Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                type="email"
                className="input"
                placeholder="e.g. rahul@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-password">Password (min 6 characters)</label>
              <div className="password-input-wrap">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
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

            <div className="form-group">
              <label htmlFor="reg-confirm">Confirm Password</label>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                className="input"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-large btn-full"
              style={{ marginTop: '10px' }}
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create BookEase Account →'}
            </button>
          </form>

          <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--rani-pink)', fontWeight: 800 }}>
              Sign In here
            </Link>
          </div>
        </div>

        {/* Right: Editorial Cultural Showcase Panel */}
        <div className="auth-editorial-panel">
          <div>
            <span className="auth-editorial-pill">
              ★ 100% ASLI ENTERTAINMENT
            </span>
            <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '26px', fontWeight: 900, lineHeight: 1.25, marginTop: '12px', color: '#FFFDF7' }}>
              Apna next weekend plan abhi sort karo.
            </h2>
          </div>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <div className="auth-feature-icon">🛡️</div>
              <div>
                <strong style={{ color: 'var(--marigold)' }}>Double-Booking Suraksha</strong>
                <p style={{ margin: '2px 0 0', opacity: 0.9, fontSize: '12px' }}>
                  No duplicate seats or overlapping reservations under any network conditions.
                </p>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon">⚡</div>
              <div>
                <strong style={{ color: 'var(--marigold)' }}>Smart Heuristic Recommender</strong>
                <p style={{ margin: '2px 0 0', opacity: 0.9, fontSize: '12px' }}>
                  Quickly finds the best adjacent seats according to your budget and tier preference.
                </p>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon">📱</div>
              <div>
                <strong style={{ color: 'var(--marigold)' }}>Instant Admission Passes</strong>
                <p style={{ margin: '2px 0 0', opacity: 0.9, fontSize: '12px' }}>
                  Digital passes with reference barcode codes for hassle-free venue check-in.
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

export default Register;
