import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { formatVND } from '../utils/format';

export function ShowtimesList() {
  const [stList, setStList] = useState([]);

  useEffect(() => {
    api.showtimes.list()
      .then(data => setStList(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {stList.map(st => (
        <div key={st.id} className="glass" style={{ padding: '1rem', borderRadius: '0.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
          <div>
            <strong style={{ fontSize: '1rem' }}>{st.Movie?.title}</strong>
            <div>Room: {st.Room?.room_name} • Format: {st.format_name}</div>
            <div style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
              {new Date(st.start_time).toLocaleString()} to {new Date(st.end_time).toLocaleTimeString()}
            </div>
          </div>
          <div style={{ textAlign: 'right', alignSelf: 'center' }}>
            <div style={{ fontWeight: 700 }}>{formatVND(st.base_price)}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>{st.status}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
