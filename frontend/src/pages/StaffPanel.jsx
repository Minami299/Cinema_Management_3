import React from 'react';

export default function StaffPanel({
  ticketSearchCode,
  setTicketSearchCode,
  validationResult,
  validationError,
  handleTicketValidation,
  foodItems,
  posCart,
  setPosCart,
  posCustomerEmail,
  setPosCustomerEmail,
  executePosSale
}) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>

      {/* Ticket validator */}
      <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', height: 'fit-content' }}>
        <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Gate Ticket Validator</h3>

        <form onSubmit={handleTicketValidation} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <input
            type="text"
            placeholder="Scan QR or Enter Ticket Code..."
            value={ticketSearchCode}
            onChange={(e) => setTicketSearchCode(e.target.value)}
            className="form-input"
            required
          />
          <button type="submit" className="btn btn-primary">Validate</button>
        </form>

        {validationError && (
          <div style={{ color: 'var(--color-error)', background: 'rgba(239,68,68,0.1)', padding: '1rem', borderRadius: '0.5rem', fontSize: '0.9rem', fontWeight: 600 }}>
            ❌ {validationError}
          </div>
        )}

        {validationResult && (
          <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid var(--color-success)', padding: '1.5rem', borderRadius: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ color: 'var(--color-success)', fontWeight: 800, fontSize: '1.1rem' }}>
              ✅ TICKET VALIDATED SUCCESSFULLY
            </div>
            <div><strong>Movie:</strong> {validationResult.ticket.movie_title}</div>
            <div><strong>Time:</strong> {new Date(validationResult.ticket.start_time).toLocaleString()}</div>
            <div><strong>Room:</strong> {validationResult.ticket.room_name}</div>
            <div><strong>Holder:</strong> {validationResult.ticket.customer_name}</div>
            <div><strong>Price:</strong> {parseFloat(validationResult.ticket.final_price).toLocaleString()} VND</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Ticket ID: #{validationResult.ticket.id} • Status: USED</div>
          </div>
        )}
      </div>

      {/* Counter snacks sales */}
      <div className="glass" style={{ padding: '2rem', borderRadius: '1rem' }}>
        <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Counter Concessions POS</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
          {foodItems.map(food => (
            <div key={food.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600 }}>{food.name}</div>
                <div style={{ color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 700 }}>{parseFloat(food.price).toLocaleString()} VND</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button onClick={() => setPosCart({ ...posCart, [food.id]: Math.max(0, (posCart[food.id] || 0) - 1) })} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }}>-</button>
                <strong>{posCart[food.id] || 0}</strong>
                <button onClick={() => setPosCart({ ...posCart, [food.id]: (posCart[food.id] || 0) + 1 })} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }}>+</button>
              </div>
            </div>
          ))}
        </div>

        <div className="form-group">
          <label className="form-label">Customer Email (Optional):</label>
          <input
            type="email"
            className="form-input"
            placeholder="customer@email.com"
            value={posCustomerEmail}
            onChange={(e) => setPosCustomerEmail(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.2rem', margin: '1.5rem 0' }}>
          <span>Subtotal:</span>
          <span style={{ color: 'var(--color-primary)' }}>
            {Object.keys(posCart).reduce((acc, id) => {
              const food = foodItems.find(f => f.id === parseInt(id));
              return acc + (parseFloat(food?.price || 0) * (posCart[id] || 0));
            }, 0).toLocaleString()} VND
          </span>
        </div>

        <button onClick={executePosSale} className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
          Process Payment & Print Receipt
        </button>
      </div>
    </div>
  );
}
