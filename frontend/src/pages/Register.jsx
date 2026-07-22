import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Register({
  authFullName,
  setAuthFullName,
  authEmail,
  setAuthEmail,
  authPhone,
  setAuthPhone,
  authPassword,
  setAuthPassword,
  authError,
  executeRegister,
  setAuthError
}) {
  const navigate = useNavigate();
  return (
    <div style={{ maxWidth: '450px', margin: '2rem auto 0 auto' }} className="glass">
      <div style={{ padding: '2.5rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem', textAlign: 'center' }}>Create Account</h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '2rem', textAlign: 'center' }}>Sign up to book tickets and order concessions</p>

        {authError && <div style={{ color: 'var(--color-error)', background: 'rgba(239,68,68,0.1)', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: 500 }}>{authError}</div>}

        <form onSubmit={executeRegister}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              required
              className="form-input"
              value={authFullName}
              onChange={(e) => setAuthFullName(e.target.value)}
              placeholder="John Doe"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              required
              className="form-input"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="john@example.com"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="text"
              required
              className="form-input"
              value={authPhone}
              onChange={(e) => setAuthPhone(e.target.value)}
              placeholder="0912345678"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              required
              className="form-input"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder="Min 6 characters"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}>
            Register Account
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
          Already have an account?{' '}
          <span onClick={() => {
            setAuthError('');
            navigate('/login');
          }} style={{ color: 'var(--color-primary)', fontWeight: 600, cursor: 'pointer' }}>
            Login here
          </span>
        </div>
      </div>
    </div>
  );
}
