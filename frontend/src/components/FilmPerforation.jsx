import React from 'react';

export default function FilmPerforation() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', overflow: 'hidden', pointerEvents: 'none', margin: '1.5rem 0' }} aria-hidden="true">
      {Array.from({ length: 40 }).map((_, i) => (
        <span key={i} style={{ width: 4, height: 4, borderRadius: 999, background: 'var(--color-border)', flexShrink: 0 }} />
      ))}
    </div>
  );
}
