import React from 'react';
import { BookingHistoryList } from '../components/BookingHistoryList';

export default function BookingHistory(props) {
  return (
    <div>
      <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Your Bookings</h2>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>View your paid tickets and scan QR code at check-in</p>
      <BookingHistoryList {...props} />
    </div>
  );
}
