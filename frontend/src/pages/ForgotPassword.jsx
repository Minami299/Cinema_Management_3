import React from 'react';

export default function ForgotPassword({
  authEmail,
  setAuthEmail,
  authError,
  requestForgotPassword
}) {
  return (
    <div style={{ maxWidth: '420px', margin: '4rem auto 0 auto' }} className="glass">
      <div style={{ padding: '2.5rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem', textAlign: 'center' }}>Reset Password</h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '2rem', textAlign: 'center' }}>Enter your email. A mock OTP verification code will be simulated.</p>

        {authError && <div style={{ color: 'var(--color-error)', background: 'rgba(239,68,68,0.1)', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem' }}>{authError}</div>}

        <form onSubmit={requestForgotPassword}>
          <div className="form-group">
            <label className="form-label">Registered Email</label>
            <input
              type="email"
              required
              className="form-input"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="E.g., user@domain.com"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}>
            Send Verification OTP
          </button>
        </form>
      </div>
    </div>
  );
}
