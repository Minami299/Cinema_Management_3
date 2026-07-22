import React from 'react';

export default function Favorites({ favorites, toggleFavorite, navigateToMovieDetail }) {
  return (
    <div style={{ minHeight: '60vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
        <span style={{ fontSize: '2rem' }}>❤️</span>
        <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>My Favorite Movies</h2>
      </div>

      {favorites.length === 0 ? (
        <div className="glass" style={{ padding: '3rem', borderRadius: '1rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          <p style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>You haven't added any movies to your favorites yet.</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '1.75rem'
        }}>
          {favorites.map(movie => (
            <div key={movie.id} className="movie-card glass" style={{
              borderRadius: '1rem',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              cursor: 'pointer',
              position: 'relative'
            }}>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(movie.id);
                }} 
                style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  background: 'rgba(0,0,0,0.6)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.1rem',
                  zIndex: 2
                }}
              >
                ❤️
              </button>
              <div 
                onClick={() => navigateToMovieDetail(movie)}
                style={{ position: 'relative', paddingTop: '150%', overflow: 'hidden' }}
              >
                <img 
                  src={movie.poster_url || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500"} 
                  alt={movie.title}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
              </div>
              <div 
                onClick={() => navigateToMovieDetail(movie)}
                style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}
              >
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.5rem', lineHeight: '1.4' }}>{movie.title}</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                  <span>{movie.duration} min</span>
                  <span style={{
                    padding: '0.15rem 0.5rem',
                    borderRadius: '4px',
                    background: 'rgba(255,255,255,0.05)',
                    color: 'var(--color-primary)',
                    fontWeight: 700
                  }}>{movie.age_rating || 'P'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
