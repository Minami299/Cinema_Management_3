import React from 'react';
import { Navigate } from 'react-router-dom';
import { formatVND } from '../utils/format';

export default function SeatSelection({
  selectedMovie,
  selectedShowtime,
  navigateToMovieDetail,
  selectedSeats,
  setSelectedSeats,
  selectedFood,
  setSelectedFood,
  seats,
  foodItems,
  navigateToCheckout
}) {
  if (!selectedMovie || !selectedShowtime) {
    return <Navigate to="/" replace />;
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Back button */}
      <button
        onClick={() => navigateToMovieDetail(selectedMovie)}
        className="btn btn-secondary"
        style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
      >
        ← Back to Movie
      </button>

      {/* Screen Title */}
      <div style={{ textAlign: 'center' }}>
        <div className="font-mono" style={{ fontSize: '11px', color: 'var(--color-primary)', letterSpacing: '0.15em', fontWeight: 600 }}>UC-30 · UC-38</div>
        <h2 className="font-display" style={{ fontSize: '2.25rem', color: 'var(--color-text)', margin: '0.25rem 0 0 0' }}>Select Your Seats</h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '13.5px', marginTop: '0.25rem' }}>
          {selectedMovie.title} · {selectedShowtime.Room?.room_name} · {new Date(selectedShowtime.start_time).toLocaleString()}
        </p>
      </div>

      {/* Signature: glowing proscenium screen */}
      <div className="glass" style={{ padding: '2.5rem 1.5rem', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
        <div style={{ position: 'relative', marginBottom: '2rem', display: 'flex', justifyContent: 'center' }}>
          <div style={{
            width: '88%',
            height: '8px',
            borderRadius: '50% 50% 0 0 / 100% 100% 0 0',
            background: 'var(--color-primary)',
            boxShadow: '0 0 50px 12px rgba(232, 184, 75, 0.35), 0 0 120px 40px rgba(232, 184, 75, 0.15)'
          }} />
        </div>
        <div className="font-mono" style={{ textAlign: 'center', fontSize: '10px', color: 'var(--color-text-muted)', letterSpacing: '0.3em', marginBottom: '2.5rem' }}>
          SCREEN
        </div>

        {/* Seat grid mapping */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', alignItems: 'center', overflowX: 'auto', paddingBottom: '1rem' }}>
          {Array.from(new Set(seats.map(s => s.seat_row))).sort().map(row => (
            <div key={row} style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              <span className="font-mono" style={{ fontSize: '11px', color: 'var(--color-text-muted)', width: '18px', display: 'block' }}>{row}</span>
              {seats.filter(s => s.seat_row === row).sort((a, b) => a.seat_number - b.seat_number).map(seat => {
                const isSelected = selectedSeats.includes(seat.id);
                const isReserved = seat.status === 'RESERVED';

                let border = 'var(--color-border)';
                let bg = 'transparent';
                if (isReserved) {
                  border = 'transparent';
                  bg = 'var(--color-text-muted)';
                } else if (isSelected) {
                  border = 'var(--color-primary)';
                  bg = 'var(--color-primary)';
                } else {
                  if (seat.seat_type === 'VIP') {
                    border = 'var(--color-vip)';
                  } else if (seat.seat_type === 'COUPLE') {
                    border = 'var(--color-couple)';
                  }
                }

                return (
                  <button
                    key={seat.id}
                    disabled={isReserved}
                    onClick={() => {
                      if (isSelected) {
                        setSelectedSeats(selectedSeats.filter(id => id !== seat.id));
                      } else {
                        setSelectedSeats([...selectedSeats, seat.id]);
                      }
                    }}
                    style={{
                      width: seat.seat_type === 'COUPLE' ? '54px' : '36px',
                      height: '30px',
                      borderRadius: '4px',
                      background: bg,
                      border: `1.5px solid ${border}`,
                      color: isSelected ? '#000' : 'var(--color-text)',
                      fontWeight: 700,
                      fontSize: '11px',
                      cursor: isReserved ? 'not-allowed' : 'pointer',
                      opacity: isReserved ? 0.35 : 1,
                      flexShrink: 0
                    }}
                    title={`Seat ${seat.seat_row}${seat.seat_number} (${seat.seat_type})`}
                  >
                    {seat.seat_row}{seat.seat_number}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap', marginTop: '2.5rem', fontSize: '12px', color: 'var(--color-text-muted)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '16px', height: '14px', borderRadius: '3px', border: '1.5px solid var(--color-border)', display: 'inline-block' }} /> Standard
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '16px', height: '14px', borderRadius: '3px', border: '1.5px solid var(--color-vip)', display: 'inline-block' }} /> VIP (+20%)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '24px', height: '14px', borderRadius: '3px', border: '1.5px solid var(--color-couple)', display: 'inline-block' }} /> Couple (+50%)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '16px', height: '14px', borderRadius: '3px', background: 'var(--color-primary)', display: 'inline-block' }} /> Selected
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '16px', height: '14px', borderRadius: '3px', background: 'var(--color-text-muted)', opacity: 0.35, display: 'inline-block' }} /> Booked
          </span>
        </div>
      </div>

      {/* Select Concessions (F&B) */}
      <div className="glass" style={{ padding: '2rem', borderRadius: '12px' }}>
        <div className="font-mono" style={{ fontSize: '11px', color: 'var(--color-primary)', letterSpacing: '0.15em', fontWeight: 600 }}>UC-08 · UC-34 · UC-35</div>
        <h3 className="font-display" style={{ fontSize: '1.8rem', color: 'var(--color-text)', margin: '0.25rem 0 1.25rem 0' }}> popcorn & drinks concessions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {foodItems.map(food => (
            <div key={food.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '14px' }}>{food.name}</div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '0.15rem' }}>{food.description}</div>
                <div className="font-mono" style={{ color: 'var(--color-primary)', fontWeight: 700, fontSize: '13px', marginTop: '0.25rem' }}>{formatVND(food.price)}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <button
                  onClick={() => setSelectedFood({ ...selectedFood, [food.id]: Math.max(0, (selectedFood[food.id] || 0) - 1) })}
                  className="btn btn-secondary"
                  style={{ padding: '0.25rem 0.6rem', fontSize: '12px' }}
                >
                  -
                </button>
                <strong className="font-mono" style={{ width: '20px', textAlign: 'center', fontSize: '13.5px' }}>{selectedFood[food.id] || 0}</strong>
                <button
                  onClick={() => setSelectedFood({ ...selectedFood, [food.id]: (selectedFood[food.id] || 0) + 1 })}
                  className="btn btn-secondary"
                  style={{ padding: '0.25rem 0.6rem', fontSize: '12px' }}
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={navigateToCheckout}
        disabled={selectedSeats.length === 0}
        className="btn btn-primary"
        style={{ padding: '1rem 2.5rem', fontSize: '1.05rem', alignSelf: 'center', marginTop: '1rem' }}
      >
        Confirm Seats & Food Options →
      </button>
    </div>
  );
}
