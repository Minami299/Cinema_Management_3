import React, { useState } from 'react';
import { formatVND } from '../utils/format';
import { api } from '../services/api';

export default function PaymentGateway({
  bookingDetails,
  executePayment,
  setCurrentPage,
  onCancel
}) {
  const [loadingSepay, setLoadingSepay] = useState(false);

  if (!bookingDetails) {
    return (
      <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <h3>No booking selected for payment.</h3>
        <button onClick={() => setCurrentPage('home')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Back to Home
        </button>
      </div>
    );
  }

  // Handle SePay Official Gateway Checkout Form submission
  const handleSepayCheckout = async () => {
    try {
      setLoadingSepay(true);
      const data = await api.payments.createSepayCheckoutForm(bookingDetails.booking_id);

      if (data && data.success && data.checkoutURL && data.orderedFields) {
        // Dynamically create and submit HTML POST Form
        // Using orderedFields to ensure exact field order per SePay docs
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = data.checkoutURL;
        form.target = '_self';

        data.orderedFields.forEach(({ name, value }) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = name;
          input.value = value;
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
      } else {
        alert('Error generating SePay checkout form: ' + (data?.error || 'Unknown error'));
        setLoadingSepay(false);
      }
    } catch (err) {
      console.error('SePay Checkout Error:', err);
      alert('Failed to connect to SePay Payment Gateway: ' + err.message);
      setLoadingSepay(false);
    }
  };

  return (
    <div className="container" style={{ padding: '3rem 1rem', maxWidth: '640px' }}>
      <div className="card" style={{ padding: '2rem', borderRadius: '16px', background: 'var(--color-surface)', border: '1px solid var(--color-surface-hover)', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, background: 'linear-gradient(135deg, #38bdf8, #3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem' }}>
            SEPAY PAYMENT GATEWAY
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
            Choose your preferred method to complete payment for Booking #{bookingDetails.booking_id}
          </p>
        </div>

        {/* Order Summary Card */}
        <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '12px', marginBottom: '2rem', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>Booking ID:</span>
            <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>#{bookingDetails.booking_id}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>Movie:</span>
            <span style={{ fontWeight: 600 }}>{bookingDetails.Showtime?.Movie?.title || 'Cinema Ticket'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px border-dashed rgba(255,255,255,0.1)' }}>
            <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>Total Payable:</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#38bdf8' }}>
              {formatVND(bookingDetails.total_price)}
            </span>
          </div>
        </div>

        {/* Payment Options */}
        <h4 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Select Payment Method
        </h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          {/* Main SePay Official Gateway Button */}
          <button 
            onClick={handleSepayCheckout} 
            disabled={loadingSepay}
            className="btn" 
            style={{ 
              background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)', 
              border: 'none', 
              color: '#ffffff', 
              display: 'flex', 
              justify: 'space-between', 
              alignItems: 'center', 
              padding: '1.1rem 1.5rem', 
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '1.05rem',
              boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.4)',
              cursor: loadingSepay ? 'wait' : 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.3rem' }}>🌐</span>
              <div style={{ textAlign: 'left' }}>
                <div>SePay Payment Gateway (Portal)</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.85, fontWeight: 400 }}>Quét mã QR / Chuyển khoản Ngân hàng / Thẻ qua pay.sepay.vn</div>
              </div>
            </div>
            <span>{loadingSepay ? '⏳ Connecting...' : '➔'}</span>
          </button>

          {/* MoMo Button */}
          <button 
            onClick={() => executePayment('MOMO')} 
            className="btn" 
            style={{ 
              background: '#a50064', 
              border: 'none', 
              color: '#fff', 
              display: 'flex', 
              justify: 'space-between', 
              alignItems: 'center',
              padding: '1rem 1.5rem',
              borderRadius: '12px',
              fontWeight: 600 
            }}
          >
            <span>💳 Pay with MoMo Wallet</span>
            <span>➔</span>
          </button>

          {/* Stripe Button */}
          <button 
            onClick={() => executePayment('STRIPE')} 
            className="btn" 
            style={{ 
              background: '#635bff', 
              border: 'none', 
              color: '#fff', 
              display: 'flex', 
              justify: 'space-between', 
              alignItems: 'center',
              padding: '1rem 1.5rem',
              borderRadius: '12px',
              fontWeight: 600 
            }}
          >
            <span>💳 Pay with Stripe / Credit Card</span>
            <span>➔</span>
          </button>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.25rem' }}>
            <button 
              onClick={() => setCurrentPage('home')} 
              className="btn btn-secondary" 
              style={{ flex: 1, padding: '0.85rem', borderRadius: '10px', fontWeight: 600 }}
              title="Keep seat hold locked and pay later from booking history"
            >
              Pay Later (Keep Hold)
            </button>
            <button 
              onClick={() => onCancel(bookingDetails.booking_id)} 
              className="btn btn-danger" 
              style={{ flex: 1, padding: '0.85rem', borderRadius: '10px', fontWeight: 600 }}
              title="Release selected seats immediately and cancel order"
            >
              Cancel Order
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
