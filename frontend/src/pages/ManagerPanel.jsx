import React from 'react';
import { ShowtimesList } from '../components/ShowtimesList';

export default function ManagerPanel({
  user,
  dashboardTab,
  setDashboardTab,
  loadUsers,
  movieForm,
  setMovieForm,
  handleCreateMovie,
  handleUpdateMovieStatus,
  handleDeleteMovie,
  movies,
  allMovies,
  showtimeForm,
  setShowtimeForm,
  handleCreateShowtime,
  foodForm,
  setFoodForm,
  handleCreateFood,
  handleDeleteFood,
  handleUpdateFoodPrice,
  foodItems,
  repStart,
  setRepStart,
  repEnd,
  setRepEnd,
  loadManagerReports,
  revenueReport,
  adminReport,
  userList,
  handleUpdateUserRole,
  handleUpdateUserStatus
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0, minHeight: '80vh' }}>
      {/* Dashboard Header */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(239,68,68,0.08) 100%)',
        border: '1px solid rgba(245,158,11,0.2)',
        borderRadius: '1.25rem',
        padding: '2rem 2.5rem',
        marginBottom: '2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '1.75rem' }}>🎬</span>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 800, background: 'linear-gradient(90deg,#f59e0b,#ef4444)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Management Center
            </h2>
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            Manage movies, showtimes, concessions, revenue reports, and user accounts.
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Logged in as</div>
          <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{user?.full_name}</div>
          <span style={{
            display: 'inline-block',
            marginTop: '0.35rem',
            padding: '0.2rem 0.75rem',
            borderRadius: '9999px',
            fontSize: '0.72rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            background: user?.role === 'ADMIN' ? 'rgba(168,85,247,0.2)' : 'rgba(245,158,11,0.15)',
            color: user?.role === 'ADMIN' ? '#a855f7' : 'var(--color-primary)',
            border: `1px solid ${user?.role === 'ADMIN' ? 'rgba(168,85,247,0.4)' : 'rgba(245,158,11,0.3)'}`,
          }}>
            {user?.role}
          </span>
        </div>
      </div>

      {/* Tab Navigation + Content layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '1.75rem', alignItems: 'start' }}>
        {/* Sidebar Nav */}
        <div className="glass" style={{ borderRadius: '1rem', padding: '0.75rem', position: 'sticky', top: '6rem' }}>
          {[
            { key: 'movies', icon: '🎥', label: 'Movies' },
            { key: 'showtimes', icon: '🕐', label: 'Showtimes' },
            { key: 'concessions', icon: '🍿', label: 'Concessions' },
            { key: 'reports', icon: '📊', label: 'Reports' },
            ...(user?.role === 'ADMIN' ? [{ key: 'users', icon: '👥', label: 'Users', action: loadUsers }] : []),
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => { if (tab.action) tab.action(); setDashboardTab(tab.key); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                width: '100%',
                padding: '0.8rem 1rem',
                borderRadius: '0.625rem',
                border: 'none',
                cursor: 'pointer',
                marginBottom: '0.25rem',
                fontWeight: 600,
                fontSize: '0.9rem',
                transition: 'all 0.2s ease',
                background: dashboardTab === tab.key
                  ? 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(239,68,68,0.12))'
                  : 'transparent',
                color: dashboardTab === tab.key ? 'var(--color-primary)' : 'var(--color-text-muted)',
                borderLeft: dashboardTab === tab.key ? '3px solid var(--color-primary)' : '3px solid transparent',
              }}
            >
              <span style={{ fontSize: '1.1rem' }}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div>

          {/* TAB CONTENT: MOVIES */}
          {dashboardTab === 'movies' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.75rem' }}>
              {/* Add Movie Form */}
              <form onSubmit={handleCreateMovie} className="glass" style={{ padding: '1.75rem', borderRadius: '1rem', height: 'fit-content' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '1.25rem' }}>➕</span>
                  <h4 style={{ fontWeight: 700, fontSize: '1.05rem' }}>Add New Movie</h4>
                </div>
                <div className="form-group">
                  <label className="form-label">Movie Title</label>
                  <input type="text" required className="form-input" value={movieForm.title} onChange={e => setMovieForm({ ...movieForm, title: e.target.value })} placeholder="Enter movie title..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Genres (comma-separated)</label>
                  <input type="text" className="form-input" value={movieForm.categories} onChange={e => setMovieForm({ ...movieForm, categories: e.target.value })} placeholder="Action, Adventure" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Duration (min)</label>
                    <input type="number" required className="form-input" value={movieForm.duration} onChange={e => setMovieForm({ ...movieForm, duration: parseInt(e.target.value) })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Age Rating</label>
                    <select className="form-input" value={movieForm.age_rating} onChange={e => setMovieForm({ ...movieForm, age_rating: e.target.value })}>
                      <option value="P">P (General)</option>
                      <option value="K">K (Kids)</option>
                      <option value="T13">T13 (13+)</option>
                      <option value="T16">T16 (16+)</option>
                      <option value="T18">T18 (18+)</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-input" value={movieForm.status} onChange={e => setMovieForm({ ...movieForm, status: e.target.value })}>
                    <option value="COMING_SOON">Coming Soon</option>
                    <option value="SHOWING">Now Showing</option>
                    <option value="ENDED">Ended</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Poster URL</label>
                  <input type="text" className="form-input" value={movieForm.poster_url} onChange={e => setMovieForm({ ...movieForm, poster_url: e.target.value })} placeholder="https://..." />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                  🎬 Create Movie
                </button>
              </form>

              {/* Movies Table */}
              <div className="glass" style={{ borderRadius: '1rem', padding: '1.75rem', overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h4 style={{ fontWeight: 700, fontSize: '1.05rem' }}>Movies Library</h4>
                  <span style={{
                    background: 'rgba(245,158,11,0.15)', color: 'var(--color-primary)',
                    padding: '0.2rem 0.75rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 700
                  }}>{movies.length} titles</span>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                        {['ID', 'Title', 'Genres', 'Duration', 'Status', 'Actions'].map(h => (
                          <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontWeight: 600, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {movies.map(m => (
                        <tr key={m.id} style={{ borderBottom: '1px solid var(--color-border)', transition: 'background 0.15s' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                          <td style={{ padding: '0.875rem 1rem', color: 'var(--color-text-muted)', fontFamily: 'monospace', fontSize: '0.8rem' }}>#{m.id}</td>
                          <td style={{ padding: '0.875rem 1rem', fontWeight: 600, maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.title}</td>
                          <td style={{ padding: '0.875rem 1rem', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>{m.categories || '—'}</td>
                          <td style={{ padding: '0.875rem 1rem', color: 'var(--color-text-muted)' }}>{m.duration}m</td>
                          <td style={{ padding: '0.875rem 1rem' }}>
                            <select
                              value={m.status}
                              onChange={e => handleUpdateMovieStatus(m.id, e.target.value)}
                              style={{
                                padding: '0.3rem 0.5rem',
                                borderRadius: '0.4rem',
                                border: '1px solid var(--color-border)',
                                background: m.status === 'SHOWING' ? 'rgba(16,185,129,0.12)' : m.status === 'COMING_SOON' ? 'rgba(245,158,11,0.12)' : 'rgba(156,163,175,0.1)',
                                color: m.status === 'SHOWING' ? 'var(--color-success)' : m.status === 'COMING_SOON' ? 'var(--color-primary)' : 'var(--color-text-muted)',
                                fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer',
                              }}
                            >
                              <option value="COMING_SOON">Coming Soon</option>
                              <option value="SHOWING">Now Showing</option>
                              <option value="ENDED">Ended</option>
                            </select>
                          </td>
                          <td style={{ padding: '0.875rem 1rem' }}>
                            <button onClick={() => handleDeleteMovie(m.id)} className="btn btn-danger" style={{ padding: '0.3rem 0.7rem', fontSize: '0.75rem', gap: '0.25rem' }}>
                              🗑 Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: SHOWTIMES */}
          {dashboardTab === 'showtimes' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.75rem' }}>
              <form onSubmit={handleCreateShowtime} className="glass" style={{ padding: '1.75rem', borderRadius: '1rem', height: 'fit-content' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '1.25rem' }}>🕐</span>
                  <h4 style={{ fontWeight: 700, fontSize: '1.05rem' }}>Schedule Showtime</h4>
                </div>
                <div className="form-group">
                  <label className="form-label">Movie</label>
                  <select required className="form-input" value={showtimeForm.movie_id || ''} onChange={e => setShowtimeForm({ ...showtimeForm, movie_id: e.target.value ? parseInt(e.target.value) : '' })}>
                    <option value="">— Select Movie —</option>
                    {allMovies.map(m => (
                      <option key={m.id} value={m.id}>{m.title}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Room ID</label>
                    <input type="number" required className="form-input" value={showtimeForm.room_id} onChange={e => setShowtimeForm({ ...showtimeForm, room_id: parseInt(e.target.value) })} placeholder="e.g. 1" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Format</label>
                    <select className="form-input" value={showtimeForm.format_name} onChange={e => setShowtimeForm({ ...showtimeForm, format_name: e.target.value })}>
                      <option value="2D">2D</option>
                      <option value="3D">3D</option>
                      <option value="IMAX">IMAX</option>
                      <option value="4DX">4DX</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Base Price (VND)</label>
                    <input type="number" className="form-input" value={showtimeForm.base_price} onChange={e => setShowtimeForm({ ...showtimeForm, base_price: parseFloat(e.target.value) })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Surcharge (VND)</label>
                    <input type="number" className="form-input" value={showtimeForm.price_surcharge} onChange={e => setShowtimeForm({ ...showtimeForm, price_surcharge: parseFloat(e.target.value) })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Start Date & Time</label>
                  <input type="datetime-local" required className="form-input" value={showtimeForm.start_time} onChange={e => setShowtimeForm({ ...showtimeForm, start_time: e.target.value })} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                  📅 Schedule Showtime
                </button>
              </form>

              <div className="glass" style={{ borderRadius: '1rem', padding: '1.75rem' }}>
                <div style={{ marginBottom: '1.25rem' }}>
                  <h4 style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: '0.4rem' }}>Scheduled Showtimes</h4>
                  <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>Conflict checks prevent overlapping screenings in the same room.</p>
                </div>
                <ShowtimesList />
              </div>
            </div>
          )}

          {/* TAB CONTENT: CONCESSIONS */}
          {dashboardTab === 'concessions' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.75rem' }}>
              <form onSubmit={handleCreateFood} className="glass" style={{ padding: '1.75rem', borderRadius: '1rem', height: 'fit-content' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '1.25rem' }}>🍿</span>
                  <h4 style={{ fontWeight: 700, fontSize: '1.05rem' }}>Add Concession Item</h4>
                </div>
                <div className="form-group">
                  <label className="form-label">Item Name</label>
                  <input type="text" required className="form-input" value={foodForm.name} onChange={e => setFoodForm({ ...foodForm, name: e.target.value })} placeholder="e.g. Large Popcorn" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-input" value={foodForm.type} onChange={e => setFoodForm({ ...foodForm, type: e.target.value })}>
                      <option value="FOOD">🍔 Food</option>
                      <option value="DRINK">🥤 Drink</option>
                      <option value="COMBO">🎁 Combo</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price (VND)</label>
                    <input type="number" required className="form-input" value={foodForm.price} onChange={e => setFoodForm({ ...foodForm, price: parseFloat(e.target.value) })} />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                  ➕ Add Item
                </button>
              </form>

              <div className="glass" style={{ borderRadius: '1rem', padding: '1.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h4 style={{ fontWeight: 700, fontSize: '1.05rem' }}>Concessions Catalog</h4>
                  <span style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--color-primary)', padding: '0.2rem 0.75rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 700 }}>
                    {foodItems.length} items
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
                  {foodItems.map(f => (
                    <div key={f.id} style={{
                      padding: '1rem 1.25rem',
                      borderRadius: '0.75rem',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}>
                      <div>
                        <div style={{ fontWeight: 600, marginBottom: '0.2rem' }}>{f.name}</div>
                        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                          <span style={{
                            fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '9999px',
                            background: f.type === 'FOOD' ? 'rgba(245,158,11,0.15)' : f.type === 'DRINK' ? 'rgba(16,185,129,0.15)' : 'rgba(168,85,247,0.15)',
                            color: f.type === 'FOOD' ? 'var(--color-primary)' : f.type === 'DRINK' ? 'var(--color-success)' : '#a855f7',
                          }}>{f.type === 'FOOD' ? '🍔 Food' : f.type === 'DRINK' ? '🥤 Drink' : '🎁 Combo'}</span>
                          <button onClick={() => handleDeleteFood(f.id)} style={{
                            background: 'none', border: 'none', color: 'var(--color-error)', cursor: 'pointer', fontSize: '0.75rem', padding: '0 0.25rem', fontWeight: 600
                          }}>🗑 Delete</button>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                        <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--color-primary)', whiteSpace: 'nowrap' }}>
                          {parseFloat(f.price).toLocaleString()}đ
                        </div>
                        <button onClick={() => {
                          const newPrice = prompt(`Enter new price for ${f.name}:`, f.price);
                          if (newPrice !== null && !isNaN(parseFloat(newPrice))) {
                            handleUpdateFoodPrice(f.id, newPrice);
                          }
                        }} style={{
                          background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontSize: '0.75rem', padding: 0, textDecoration: 'underline'
                        }}>Edit Price</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: REPORTS */}
          {dashboardTab === 'reports' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              {/* Revenue Report Card */}
              <div className="glass" style={{ padding: '1.75rem', borderRadius: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '1.25rem' }}>💰</span>
                  <h3 style={{ fontWeight: 800, fontSize: '1.15rem' }}>Branch Revenue Report</h3>
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                  <div>
                    <label className="form-label">Start Date</label>
                    <input type="date" className="form-input" style={{ width: 'auto' }} value={repStart} onChange={e => setRepStart(e.target.value)} />
                  </div>
                  <div>
                    <label className="form-label">End Date</label>
                    <input type="date" className="form-input" style={{ width: 'auto' }} value={repEnd} onChange={e => setRepEnd(e.target.value)} />
                  </div>
                  <button onClick={loadManagerReports} className="btn btn-primary">📊 Generate Report</button>
                </div>

                {revenueReport && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }}>
                    {[
                      { label: 'Ticket Revenue', value: `${parseFloat(revenueReport.summary.ticket_booking_revenue).toLocaleString()}đ`, icon: '🎟', color: 'var(--color-primary)' },
                      { label: 'Concessions Revenue', value: `${parseFloat(revenueReport.summary.standalone_concessions_revenue).toLocaleString()}đ`, icon: '🍿', color: '#a855f7' },
                      { label: 'Total Revenue', value: `${parseFloat(revenueReport.summary.total_revenue).toLocaleString()}đ`, icon: '💵', color: 'var(--color-success)', big: true },
                      { label: 'Paid Orders', value: revenueReport.summary.paid_bookings_count + revenueReport.summary.paid_standalone_food_orders_count, icon: '✅', color: 'var(--color-success)' },
                    ].map((stat, i) => (
                      <div key={i} style={{
                        padding: '1.25rem',
                        borderRadius: '0.875rem',
                        background: `linear-gradient(135deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))`,
                        border: `1px solid ${stat.color}33`,
                        textAlign: 'center',
                      }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{stat.icon}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.4rem', fontWeight: 500 }}>{stat.label}</div>
                        <div style={{ fontSize: stat.big ? '1.4rem' : '1.15rem', fontWeight: 800, color: stat.color }}>{stat.value}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* System Diagnostics */}
              {adminReport && (
                <div className="glass" style={{ padding: '1.75rem', borderRadius: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
                    <span style={{ fontSize: '1.25rem' }}>🖥</span>
                    <h3 style={{ fontWeight: 800, fontSize: '1.15rem' }}>System Diagnostics</h3>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
                    {[
                      {
                        title: '👤 Users', color: 'var(--color-primary)',
                        items: [
                          { label: 'Customers', value: adminReport.users.customers },
                          { label: 'Staff', value: adminReport.users.staff },
                          { label: 'Managers', value: adminReport.users.managers },
                        ]
                      },
                      {
                        title: '🎫 Bookings', color: 'var(--color-success)',
                        items: [
                          { label: 'Paid', value: adminReport.bookings.paid, color: 'var(--color-success)' },
                          { label: 'Pending', value: adminReport.bookings.pending, color: 'var(--color-primary)' },
                          { label: 'Cancelled', value: adminReport.bookings.cancelled, color: 'var(--color-error)' },
                        ]
                      },
                      {
                        title: '📽 Catalog', color: '#a855f7',
                        items: [
                          { label: 'Movies', value: adminReport.catalog.movies },
                          { label: 'Showtimes', value: adminReport.catalog.showtimes },
                        ]
                      },
                    ].map((group, i) => (
                      <div key={i} style={{ padding: '1.25rem', borderRadius: '0.875rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)' }}>
                        <div style={{ fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.6rem', borderBottom: '1px solid var(--color-border)', color: group.color }}>{group.title}</div>
                        {group.items.map((item, j) => ( group &&
                          <div key={j} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0' }}>
                            <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{item.label}</span>
                            <span style={{ fontWeight: 700, fontSize: '1rem', color: item.color || group.color }}>{item.value}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: USER ACCOUNTS (ADMIN ONLY) */}
          {dashboardTab === 'users' && user?.role === 'ADMIN' && (
            <div className="glass" style={{ borderRadius: '1rem', padding: '1.75rem', overflow: 'hidden' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ fontSize: '1.25rem' }}>👥</span>
                  <h4 style={{ fontWeight: 700, fontSize: '1.05rem' }}>User Accounts & Role Management</h4>
                </div>
                <span style={{ background: 'rgba(168,85,247,0.15)', color: '#a855f7', padding: '0.2rem 0.75rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 700 }}>
                  {userList.length} accounts
                </span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                      {['ID', 'Name', 'Email', 'Phone', 'Role', 'Status', 'Actions'].map(h => (
                        <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', color: 'var(--color-text-muted)', fontWeight: 600, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {userList.map(u => (
                      <tr key={u.user_id} style={{ borderBottom: '1px solid var(--color-border)', transition: 'background 0.15s' }}>
                        <td style={{ padding: '0.875rem 1rem', color: 'var(--color-text-muted)', fontFamily: 'monospace', fontSize: '0.8rem' }}>#{u.user_id}</td>
                        <td style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>{u.full_name}</td>
                        <td style={{ padding: '0.875rem 1rem', color: 'var(--color-text-muted)' }}>{u.email}</td>
                        <td style={{ padding: '0.875rem 1rem', color: 'var(--color-text-muted)' }}>{u.phone}</td>
                        <td style={{ padding: '0.875rem 1rem' }}>
                          <select
                            value={u.role}
                            onChange={e => handleUpdateUserRole(u.user_id, e.target.value)}
                            style={{
                              padding: '0.3rem 0.5rem', borderRadius: '0.4rem',
                              border: '1px solid var(--color-border)',
                              background: 'rgba(255,255,255,0.05)',
                              color: 'var(--color-text)', fontSize: '0.8rem', cursor: 'pointer'
                            }}
                          >
                            <option value="CUSTOMER">Customer</option>
                            <option value="STAFF">Staff</option>
                            <option value="MANAGER">Manager</option>
                            <option value="ADMIN">Admin</option>
                          </select>
                        </td>
                        <td style={{ padding: '0.875rem 1rem' }}>
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                            padding: '0.2rem 0.6rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700,
                            background: u.status === 'ACTIVE' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                            color: u.status === 'ACTIVE' ? 'var(--color-success)' : 'var(--color-error)',
                          }}>
                            {u.status === 'ACTIVE' ? '✓' : '✕'} {u.status}
                          </span>
                        </td>
                        <td style={{ padding: '0.875rem 1rem' }}>
                          <button
                            onClick={() => handleUpdateUserStatus(u.user_id, u.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE')}
                            className={`btn ${u.status === 'ACTIVE' ? 'btn-danger' : 'btn-primary'}`}
                            style={{ padding: '0.3rem 0.7rem', fontSize: '0.75rem' }}
                          >
                            {u.status === 'ACTIVE' ? '🔒 Lock' : '🔓 Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
