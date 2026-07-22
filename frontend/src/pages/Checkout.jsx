import React from 'react';
import { useNavigate, Navigate } from 'react-router-dom';

export default function Checkout({
  selectedMovie,
  selectedShowtime,
  selectedSeats,
  selectedFood,
  seats,
  foodItems,

  checkoutNotes,
  setCheckoutNotes,
  executeBooking
}) {
  const navigate = useNavigate();

  if (!selectedMovie || !selectedShowtime) {
    return <Navigate to="/" replace />;
  }
  const totalAmount = selectedSeats.reduce((acc, id) => {
    const seat = seats.find(s => s.id === id);
    let multiplier = 1.0;
    if (seat?.seat_type === 'VIP') multiplier = 1.2;
    else if (seat?.seat_type === 'COUPLE') multiplier = 1.5;
    return acc + (parseFloat(selectedShowtime.base_price) + parseFloat(selectedShowtime.price_surcharge || 0)) * multiplier;
  }, 0) + Object.keys(selectedFood).reduce((acc, id) => {
    const food = foodItems.find(f => f.id === parseInt(id));
    return acc + (parseFloat(food?.price || 0) * (selectedFood[id] || 0));
  }, 0);

  return (
    <div style={{ maxWidth: '650px', margin: '0 auto' }} className="glass">
      <div style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.5rem', textAlign: 'center' }}>Booking Summary</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
          <div><strong>Movie:</strong> {selectedMovie.title}</div>
          <div><strong>Showtime:</strong> {new Date(selectedShowtime.start_time).toLocaleString()}</div>
          <div><strong>Format:</strong> {selectedShowtime.format_name}</div>
          <div><strong>Cinema Room:</strong> {selectedShowtime.Room?.room_name}</div>
          <div>
            <strong>Selected Seats:</strong>{' '}
            {selectedSeats.map(id => {
              const seat = seats.find(s => s.id === id);
              return seat ? `${seat.seat_row}${seat.seat_number} (${seat.seat_type})` : '';
            }).join(', ')}
          </div>
        </div>

        {/* Concessions ordered list */}
        {Object.keys(selectedFood).some(id => selectedFood[id] > 0) && (
          <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
            <h4 style={{ marginBottom: '0.5rem' }}>Food & Snacks:</h4>
            {Object.keys(selectedFood).filter(id => selectedFood[id] > 0).map(id => {
              const food = foodItems.find(f => f.id === parseInt(id));
              return (
                <div key={id} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: '0.25rem 0' }}>
                  <span>{food?.name} x{selectedFood[id]}</span>
                  <span>{(parseFloat(food?.price || 0) * selectedFood[id]).toLocaleString()} VND</span>
                </div>
              );
            })}
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Optional Notes / Remarks:</label>
          <textarea
            value={checkoutNotes}
            onChange={(e) => setCheckoutNotes(e.target.value)}
            className="form-input"
            style={{ height: '80px', resize: 'none' }}
            placeholder="E.g., request wheel-chair assistance..."
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '1.25rem', fontWeight: 800, marginTop: '2rem', marginBottom: '2rem' }}>
          <span>Total Amount:</span>
          <span style={{ color: 'var(--color-primary)' }}>
            {totalAmount.toLocaleString()} VND
          </span>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate('/seat-selection')} className="btn btn-secondary" style={{ flex: 1 }}>
            Back to Seats
          </button>
          <button onClick={executeBooking} className="btn btn-primary" style={{ flex: 2 }}>
            Lock Seats & Book Ticket
          </button>
        </div>
      </div>
    </div>
  );
}
