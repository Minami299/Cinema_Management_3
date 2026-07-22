import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { formatVND } from '../utils/format';

export function BookingHistoryList({ onCancel, showConfirm, showAlert, navigateToPaymentGateway }) {
  const [history, setHistory] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const loadHistory = () => {
    api.bookings.getMyBookings()
      .then(data => setHistory(data))
      .catch(err => console.error(err));
  };

  const handleCancelBooking = (bookingId) => {
    const doCancel = () => {
      api.bookings.cancel(bookingId)
        .then(() => {
          if (showAlert) showAlert('Cancelled', 'Booking has been cancelled.', 'info');
          loadHistory();
        })
        .catch(err => {
          if (showAlert) showAlert('Error', err.message, 'error');
          console.error(err);
        });
    };

    if (showConfirm) {
      showConfirm('Cancel Booking', 'Are you sure you want to cancel this booking hold?', doCancel);
    } else {
      doCancel();
    }
  };

  useEffect(() => {
    const paymentStatus = searchParams.get('payment');
    const bookingId = searchParams.get('booking_id');

    if ((paymentStatus === 'cancel' || paymentStatus === 'error') && bookingId) {
      api.bookings.cancel(bookingId)
        .then(() => {
          searchParams.delete('payment');
          searchParams.delete('booking_id');
          setSearchParams(searchParams, { replace: true });
          loadHistory();
        })
        .catch(err => {
          console.error('Auto-cancel booking error:', err);
          searchParams.delete('payment');
          searchParams.delete('booking_id');
          setSearchParams(searchParams, { replace: true });
          loadHistory();
        });
    } else {
      if (paymentStatus) {
        searchParams.delete('payment');
        searchParams.delete('booking_id');
        setSearchParams(searchParams, { replace: true });
      }
      loadHistory();
    }
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {history.length > 0 ? (
        history.map(b => (
          <div key={b.id} className="glass" style={{ padding: '1.5rem', borderRadius: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 700 }}>
                BOOKING ID: #{b.id} • {new Date(b.booking_date).toLocaleString()}
              </div>
              <h3 style={{ margin: '0.25rem 0 0.5rem 0', fontSize: '1.25rem' }}>{b.Showtime?.Movie?.title}</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                Time: {new Date(b.Showtime?.start_time).toLocaleTimeString()} | Room: {b.Showtime?.Room?.room_name} | Seats:{' '}
                <strong>{b.TicketDetails?.map(t => `${t.Seat?.seat_row}${t.Seat?.seat_number}`).join(', ')}</strong>
              </p>
              <div style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
                Status:{' '}
                <span style={{
                  fontWeight: 700,
                  color: b.status === 'PAID' ? 'var(--color-success)' : b.status === 'PENDING' ? 'var(--color-primary)' : 'var(--color-error)'
                }}>
                  {b.status}
                </span>
                {b.status === 'PENDING' && (
                  <span style={{ marginLeft: '1rem', color: 'var(--color-text-muted)' }}>
                    (Holds until: {new Date(b.expired_at).toLocaleTimeString()})
                  </span>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
              <div style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--color-primary)' }}>
                {formatVND(b.total_price)}
              </div>

              {/* If PAID, display real scannable QR code & button */}
              {b.status === 'PAID' && (
                <div 
                  onClick={() => setSelectedBooking(b)}
                  title="Click to view full E-Ticket Details"
                  style={{ 
                    padding: '0.5rem', 
                    background: '#fff', 
                    borderRadius: '8px', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    cursor: 'pointer',
                    transition: 'transform 0.2s',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.3)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=TICKET_VALID_${b.id}`}
                    alt={`Ticket QR ${b.id}`}
                    style={{ width: '90px', height: '90px', display: 'block' }}
                  />
                  <div style={{ fontSize: '9px', color: '#000', fontWeight: 800, textAlign: 'center', marginTop: '4px', fontFamily: 'monospace' }}>
                    🔍 CLICK FOR TICKET
                  </div>
                </div>
              )}

              {b.status === 'PENDING' && (
                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                  Please complete payment.
                </span>
              )}

              {/* Pay Now & Cancel Hold Buttons */}
              {b.status === 'PENDING' && (
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  {navigateToPaymentGateway && (
                    <button
                      onClick={() => navigateToPaymentGateway(b)}
                      className="btn btn-primary"
                      style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem', fontWeight: 700 }}
                    >
                      💳 Pay Now
                    </button>
                  )}
                  <button
                    onClick={() => handleCancelBooking(b.id)}
                    className="btn btn-danger"
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                  >
                    Cancel Hold
                  </button>
                </div>
              )}
            </div>
          </div>
        ))
      ) : (
        <div style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
          No previous movie ticket reservations found.
        </div>
      )}

      {/* E-Ticket Details Modal */}
      {selectedBooking && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '1rem'
        }} onClick={() => setSelectedBooking(null)}>
          <div style={{
            background: '#111827',
            border: '1px solid var(--color-primary)',
            borderRadius: '1.25rem',
            width: '100%',
            maxWidth: '480px',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.7)',
            position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            
            {/* Ticket Header Banner */}
            <div style={{ background: 'linear-gradient(135deg, var(--color-primary), #4f46e5)', padding: '1.5rem', textAlign: 'center', color: '#fff', position: 'relative' }}>
              <button onClick={() => setSelectedBooking(null)} style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'rgba(0,0,0,0.3)',
                border: 'none',
                color: '#fff',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                cursor: 'pointer',
                fontSize: '1.2rem',
                fontWeight: 'bold'
              }}>✕</button>
              <div style={{ fontSize: '0.75rem', letterSpacing: '2px', textTransform: 'uppercase', opacity: 0.9, fontWeight: 700 }}>Cinema Admission E-Ticket</div>
              <h2 style={{ fontSize: '1.5rem', margin: '0.5rem 0 0 0', fontWeight: 800 }}>{selectedBooking.Showtime?.Movie?.title}</h2>
            </div>

            {/* Ticket Content */}
            <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem' }}>
                <div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Show Date & Time</div>
                  <strong style={{ color: '#fff' }}>{new Date(selectedBooking.Showtime?.start_time).toLocaleString()}</strong>
                </div>
                <div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Screen Room</div>
                  <strong style={{ color: '#fff' }}>{selectedBooking.Showtime?.Room?.room_name || 'Room 1'}</strong>
                </div>
                <div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Seats Selected</div>
                  <strong style={{ color: 'var(--color-primary)', fontSize: '1.1rem' }}>
                    {selectedBooking.TicketDetails?.map(t => `${t.Seat?.seat_row}${t.Seat?.seat_number}`).join(', ')}
                  </strong>
                </div>
                <div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Format / Rating</div>
                  <strong style={{ color: '#fff' }}>{selectedBooking.Showtime?.format_name || '2D'} • {selectedBooking.Showtime?.Movie?.age_rating || 'P'}</strong>
                </div>
              </div>

              <div style={{ borderTop: '1px dashed rgba(255,255,255,0.15)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>Total Amount Paid</div>
                  <div style={{ color: 'var(--color-success)', fontWeight: 800, fontSize: '1.25rem' }}>{formatVND(selectedBooking.total_price)}</div>
                </div>
                <div style={{ background: 'rgba(16,185,129,0.2)', border: '1px solid var(--color-success)', color: 'var(--color-success)', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 800 }}>
                  ✓ PAID & VALID
                </div>
              </div>

              {/* Scannable Gate QR Code */}
              <div style={{ background: '#fff', padding: '1.25rem', borderRadius: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 8px 25px rgba(0,0,0,0.5)' }}>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=TICKET_VALID_${selectedBooking.id}`}
                  alt={`Scannable Ticket QR ${selectedBooking.id}`}
                  style={{ width: '160px', height: '160px', display: 'block' }}
                />
                <div style={{ color: '#111827', fontWeight: 800, fontSize: '0.85rem', marginTop: '0.5rem', fontFamily: 'monospace', letterSpacing: '1px' }}>
                  TICKET_VALID_{selectedBooking.id}
                </div>
                <div style={{ color: '#6b7280', fontSize: '0.7rem', marginTop: '0.25rem', fontWeight: 600 }}>
                  Show this QR code at cinema gate scanner for admission
                </div>
              </div>

              <button onClick={() => setSelectedBooking(null)} className="btn btn-primary" style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}>
                Close Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
