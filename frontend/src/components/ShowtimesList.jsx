import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { formatVND } from '../utils/format';

export function ShowtimesList() {
  const [stList, setStList] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ base_price: '', price_surcharge: '', status: '' });
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const fetchShowtimes = () => {
    api.showtimes.list()
      .then(data => setStList(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchShowtimes();
  }, []);

  const totalPages = Math.ceil(stList.length / pageSize) || 1;
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginatedList = stList.slice(startIndex, startIndex + pageSize);

  const handleEditClick = (st) => {
    setEditingId(st.id);
    setEditForm({
      base_price: st.base_price,
      price_surcharge: st.price_surcharge,
      status: st.status
    });
  };

  const handleSave = (id) => {
    api.showtimes.update(id, {
      base_price: parseFloat(editForm.base_price),
      price_surcharge: parseFloat(editForm.price_surcharge),
      status: editForm.status
    })
      .then(() => {
        alert('Showtime updated successfully');
        setEditingId(null);
        fetchShowtimes();
      })
      .catch(err => alert(err.message));
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete/cancel this showtime?')) {
      api.showtimes.delete(id)
        .then(res => {
          alert(res.message);
          fetchShowtimes();
        })
        .catch(err => alert(err.message));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
        <span>Total Showtimes: {stList.length}</span>
        <span>Page {safePage} of {totalPages}</span>
      </div>

      {paginatedList.map(st => (
        <div key={st.id} className="glass" style={{ padding: '1rem', borderRadius: '0.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', flexWrap: 'wrap', gap: '1rem' }}>
          {editingId === st.id ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%' }}>
              <strong>Editing Showtime #{st.id} ({st.Movie?.title})</strong>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', display: 'block', marginBottom: '0.2rem' }}>Base Price (VND)</label>
                  <input type="number" className="form-input" style={{ padding: '0.25rem' }} value={editForm.base_price} onChange={e => setEditForm({ ...editForm, base_price: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', display: 'block', marginBottom: '0.2rem' }}>Surcharge (VND)</label>
                  <input type="number" className="form-input" style={{ padding: '0.25rem' }} value={editForm.price_surcharge} onChange={e => setEditForm({ ...editForm, price_surcharge: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', display: 'block', marginBottom: '0.2rem' }}>Status</label>
                  <select className="form-input" style={{ padding: '0.25rem' }} value={editForm.status} onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                    <option value="SCHEDULED">SCHEDULED</option>
                    <option value="ONGOING">ONGOING</option>
                    <option value="FINISHED">FINISHED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button onClick={() => handleSave(st.id)} className="btn btn-primary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>Save</button>
                <button onClick={() => setEditingId(null)} className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>Cancel</button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <strong style={{ fontSize: '1rem' }}>{st.Movie?.title}</strong>
                <div>Room: {st.Room?.room_name} • Format: {st.format_name}</div>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                  {new Date(st.start_time).toLocaleString()} to {new Date(st.end_time).toLocaleTimeString()}
                </div>
              </div>
              <div style={{ textAlign: 'right', alignSelf: 'center', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div style={{ fontWeight: 700 }}>{formatVND(st.base_price)}</div>
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: st.status === 'SCHEDULED' ? 'var(--color-primary)' : st.status === 'CANCELLED' ? 'var(--color-error)' : 'var(--color-success)'
                }}>{st.status}</span>
                <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.25rem' }}>
                  <button onClick={() => handleEditClick(st)} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>Edit</button>
                  <button onClick={() => handleDelete(st.id)} className="btn btn-danger" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>Delete</button>
                </div>
              </div>
            </>
          )}
        </div>
      ))}

      {/* Manager Pagination Bar */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
          <button
            disabled={safePage <= 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="btn btn-secondary"
            style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem', opacity: safePage <= 1 ? 0.4 : 1 }}
          >
            ← Prev
          </button>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            Page {safePage} of {totalPages}
          </span>
          <button
            disabled={safePage >= totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            className="btn btn-secondary"
            style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem', opacity: safePage >= totalPages ? 0.4 : 1 }}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
