import React from 'react';

export default function ResetPassword({
  authPassword,
  setAuthPassword,
  authConfirmPass,
  setAuthConfirmPass,
  authError,
  authSuccess,
  executeResetPass
}) {
  return (
    <div style={{ maxWidth: '420px', margin: '4rem auto 0 auto' }} className="glass">
      <div style={{ padding: '2.5rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem', textAlign: 'center' }}>New Password</h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '2rem', textAlign: 'center' }}>Create a strong password for your account</p>

        {authError && <div style={{ color: 'var(--color-error)', background: 'rgba(239,68,68,0.1)', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem' }}>{authError}</div>}
        {authSuccess && <div style={{ color: 'var(--color-success)', background: 'rgba(16,185,129,0.1)', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem' }}>{authSuccess}</div>}

        <form onSubmit={executeResetPass}>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password"
              required
              className="form-input"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder="Min 6 characters"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input
              type="password"
              required
              className="form-input"
              value={authConfirmPass}
              onChange={(e) => setAuthConfirmPass(e.target.value)}
              placeholder="Re-enter password"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
