import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login({
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authError,
  authSuccess,
  executeLogin,
  setAuthError,
  setAuthSuccess
}) {
  const navigate = useNavigate();
  return (
    <div style={{ maxWidth: '420px', margin: '4rem auto 0 auto' }} className="glass">
      <div style={{ padding: '2.5rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem', textAlign: 'center' }}>Welcome Back</h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '2rem', textAlign: 'center' }}>Log in to access your bookings and tickets</p>

        {authError && <div style={{ color: 'var(--color-error)', background: 'rgba(239,68,68,0.1)', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: 500 }}>{authError}</div>}
        {authSuccess && <div style={{ color: 'var(--color-success)', background: 'rgba(16,185,129,0.1)', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: 500 }}>{authSuccess}</div>}

        <form onSubmit={executeLogin}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              required
              className="form-input"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="E.g., email@domain.com"
            />
          </div>
          <div className="form-group" style={{ marginBottom: '0.5rem' }}>
            <label className="form-label">Password</label>
            <input
              type="password"
              required
              className="form-input"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <div style={{ textAlign: 'right', marginBottom: '1.5rem' }}>
            <span onClick={() => {
              setAuthError('');
              setAuthSuccess('');
              navigate('/forgot-password');
            }} style={{ fontSize: '0.8rem', color: 'var(--color-primary)', cursor: 'pointer' }}>
              Forgot Password?
            </span>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
            Log In
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
          Don't have an account?{' '}
          <span onClick={() => {
            setAuthError('');
            navigate('/register');
          }} style={{ color: 'var(--color-primary)', fontWeight: 600, cursor: 'pointer' }}>
            Create account
          </span>
        </div>
      </div>
    </div>
  );
}
