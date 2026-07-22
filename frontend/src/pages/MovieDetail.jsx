import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Icons } from '../components/Icons';
import { formatVND } from '../utils/format';

export default function MovieDetail({
  selectedMovie,
  showtimes = [],
  user,
  favorites = [],
  toggleFavorite,
  navigateToSeatSelection,
  movieReviews = [],
  handlePostReview,
  reviewRating,
  setReviewRating,
  reviewComment,
  setReviewComment
}) {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const pageSize = 6;

  if (!selectedMovie) {
    return <Navigate to="/" replace />;
  }

  const isFav = favorites.some(f => f.id === selectedMovie.id);

  // Filter out past showtimes and full room showtimes
  const activeShowtimes = showtimes.filter(st => {
    const isPast = new Date(st.start_time) < new Date();
    const isFull = st.is_full || (st.available_seats !== undefined && st.available_seats <= 0);
    return !isPast && !isFull;
  });

  // Calculate pagination on active showtimes
  const totalPages = Math.ceil(activeShowtimes.length / pageSize) || 1;
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginatedShowtimes = activeShowtimes.slice(startIndex, startIndex + pageSize);

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      {/* Back button link */}
      <button
        onClick={() => navigate('/')}
        className="btn btn-secondary"
        style={{ alignSelf: 'flex-start', marginBottom: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
      >
        ← Back to Movies
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem', alignItems: 'start' }}>
        {/* Left Column: Movie Poster */}
        <div style={{ width: '100%', maxWidth: '320px', margin: '0 auto' }}>
          <div className="glass" style={{ borderRadius: '12px', overflow: 'hidden', aspectRatio: '2/3', border: '1px solid var(--color-border)', boxShadow: '0 15px 40px rgba(0,0,0,0.5)', marginBottom: '1.25rem' }}>
            <img src={selectedMovie.poster_url} alt={selectedMovie.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          {user && (
            <button
              onClick={() => toggleFavorite(selectedMovie.id)}
              className="btn btn-secondary"
              style={{ width: '100%', padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontWeight: 600 }}
            >
              <Icons.Heart filled={isFav} />
              {isFav ? 'Saved to Favorites' : 'Add to Favorites'}
            </button>
          )}
        </div>

        {/* Right Column: Descriptions & Showtimes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <div>
            <span className="badge badge-showing" style={{ marginBottom: '0.75rem' }}>{selectedMovie.status}</span>
            <h1 className="font-display" style={{ fontSize: '3.5rem', color: 'var(--color-text)', margin: '0 0 0.5rem 0', lineHeight: '1.0' }}>
              {selectedMovie.title}
            </h1>
            <div style={{ display: 'flex', gap: '1rem', color: 'var(--color-text-muted)', fontSize: '13px', flexWrap: 'wrap' }}>
              <span>{selectedMovie.categories}</span>
              <span>·</span>
              <span>{selectedMovie.duration} Mins</span>
              <span>·</span>
              <span>Rated: {selectedMovie.age_rating}</span>
            </div>
          </div>

          <div className="glass" style={{ padding: '1.5rem', borderRadius: '12px' }}>
            <h3 className="font-display" style={{ fontSize: '1.5rem', color: 'var(--color-primary)', margin: '0 0 0.5rem 0' }}>Synopsis</h3>
            <p style={{ color: 'var(--color-text-muted)', lineHeight: '1.6', fontSize: '14.5px', margin: 0 }}>
              {selectedMovie.description}
            </p>
            <div style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '13px' }}>
              <div><strong>Director:</strong> <span style={{ color: 'var(--color-text-muted)' }}>{selectedMovie.director}</span></div>
              <div><strong>Language:</strong> <span style={{ color: 'var(--color-text-muted)' }}>{selectedMovie.language}</span></div>
              <div style={{ gridColumn: '1 / -1' }}><strong>Cast:</strong> <span style={{ color: 'var(--color-text-muted)' }}>{selectedMovie.cast}</span></div>
            </div>
          </div>

          {/* Showtimes Scheduler */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
              <h3 className="font-display" style={{ fontSize: '1.6rem', color: 'var(--color-text)', margin: 0 }}>Select Screening Showtime</h3>
              {activeShowtimes.length > 0 && (
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>
                  Showing {paginatedShowtimes.length} of {activeShowtimes.length} showtimes (Page {safePage}/{totalPages})
                </div>
              )}
            </div>

            {/* Showtime Cards List */}
            {paginatedShowtimes.length > 0 ? (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
                  {paginatedShowtimes.map(st => {
                    const isPast = new Date(st.start_time) < new Date();
                    return (
                      <div
                        key={st.id}
                        className="glass"
                        style={{
                          padding: '1.25rem',
                          borderRadius: '10px',
                          cursor: isPast ? 'not-allowed' : 'pointer',
                          border: isPast ? '1px dashed var(--color-border)' : '1px solid var(--color-border)',
                          opacity: isPast ? 0.5 : 1,
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.25rem',
                          position: 'relative',
                          background: isPast ? 'rgba(0,0,0,0.2)' : undefined
                        }}
                        onClick={() => {
                          if (!isPast) {
                            navigateToSeatSelection(st);
                          }
                        }}
                      >
                        <div className="font-mono" style={{ fontWeight: 800, fontSize: '1.25rem', color: isPast ? 'var(--color-text-muted)' : 'var(--color-primary)' }}>
                          {new Date(st.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: 600 }}>{st.Room?.room_name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                          Format: {st.format_name} · Base: {formatVND(st.base_price)}
                        </div>
                        {isPast && (
                          <div style={{
                            marginTop: '0.25rem',
                            fontSize: '11px',
                            fontWeight: 700,
                            color: 'var(--color-error)',
                            textTransform: 'uppercase'
                          }}>
                            Showtime Passed
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Pagination Bar */}
                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
                    <button
                      disabled={safePage <= 1}
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      className="btn btn-secondary"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '12px', opacity: safePage <= 1 ? 0.4 : 1 }}
                    >
                      ← Prev
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(pNum => (
                      <button
                        key={pNum}
                        onClick={() => setPage(pNum)}
                        className="btn"
                        style={{
                          width: '32px',
                          height: '32px',
                          padding: 0,
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 700,
                          background: pNum === safePage ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                          color: pNum === safePage ? '#000' : 'var(--color-text)',
                          border: `1px solid ${pNum === safePage ? 'var(--color-primary)' : 'var(--color-border)'}`
                        }}
                      >
                        {pNum}
                      </button>
                    ))}

                    <button
                      disabled={safePage >= totalPages}
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      className="btn btn-secondary"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '12px', opacity: safePage >= totalPages ? 0.4 : 1 }}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div style={{ color: 'var(--color-text-muted)', fontStyle: 'italic', fontSize: '14px' }}>
                No screening showtimes available currently.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="glass" style={{ padding: '2rem', borderRadius: '12px', marginTop: '3rem' }}>
        <h3 className="font-display" style={{ fontSize: '2rem', color: 'var(--color-primary)', margin: '0 0 1.5rem 0' }}>Customer Reviews</h3>

        {user && (
          <form onSubmit={handlePostReview} style={{ marginBottom: '2.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '2rem' }}>
            <h4 style={{ fontWeight: 700, marginBottom: '1rem' }}>Write a Review</h4>
            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <label className="form-label" style={{ marginBottom: 0 }}>Rating:</label>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <span
                    key={star}
                    onClick={() => setReviewRating(star)}
                    style={{ cursor: 'pointer' }}
                  >
                    <Icons.Star filled={star <= reviewRating} />
                  </span>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Comment</label>
              <textarea
                required
                value={reviewComment}
                onChange={e => setReviewComment(e.target.value)}
                className="form-input"
                placeholder="Share your thoughts about this movie..."
                style={{ height: '80px', resize: 'none' }}
              />
            </div>
            <button type="submit" className="btn btn-primary">Submit Review</button>
          </form>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {movieReviews.length > 0 ? (
            movieReviews.map(rev => (
              <div key={rev.id} style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1.25rem' }}>
                <div style={{
                  width: '45px',
                  height: '45px',
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '1rem',
                  color: 'var(--color-primary)'
                }}>
                  {rev.User?.full_name?.charAt(0) || 'U'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <strong style={{ fontSize: '14px' }}>{rev.User?.full_name || 'Anonymous User'}</strong>
                    <div style={{ display: 'flex', gap: '0.1rem' }}>
                      {[1, 2, 3, 4, 5].map(star => (
                        <Icons.Star key={star} filled={star <= rev.rating} />
                      ))}
                    </div>
                  </div>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '13.5px', lineHeight: '1.4', margin: '0.25rem 0' }}>{rev.comment}</p>
                  <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)' }}>{new Date(rev.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))
          ) : (
            <div style={{ color: 'var(--color-text-muted)', fontStyle: 'italic', fontSize: '13.5px' }}>
              No reviews posted for this movie yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
