import React from 'react';

export default function VerifyOtp({
  otpCode,
  setOtpCode,
  authError,
  authSuccess,
  executeVerifyOtp
}) {
  return (
    <div style={{ maxWidth: '420px', margin: '4rem auto 0 auto' }} className="glass">
      <div style={{ padding: '2.5rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem', textAlign: 'center' }}>Verify OTP Code</h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '2rem', textAlign: 'center' }}>We have printed the OTP in the server terminal logs!</p>

        {authError && <div style={{ color: 'var(--color-error)', background: 'rgba(239,68,68,0.1)', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem' }}>{authError}</div>}
        {authSuccess && <div style={{ color: 'var(--color-success)', background: 'rgba(16,185,129,0.1)', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem' }}>{authSuccess}</div>}

        <form onSubmit={executeVerifyOtp}>
          <div className="form-group">
            <label className="form-label">Enter 6-Digit OTP</label>
            <input
              type="text"
              required
              className="form-input"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="E.g., 583921"
              maxLength="6"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
            Verify Code
          </button>
        </form>
      </div>
    </div>
  );
}
