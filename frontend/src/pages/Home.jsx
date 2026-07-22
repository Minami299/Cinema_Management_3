import React from 'react';
import FilmPerforation from '../components/FilmPerforation';
import { Icons } from '../components/Icons';

export default function Home({
  movies = [],
  searchTerm,
  setSearchTerm,
  categoryFilter,
  setCategoryFilter,
  statusFilter,
  setStatusFilter,
  navigateToMovieDetail,
  favorites = [],
  toggleFavorite
}) {
  const GENRES = ["Action", "Fantasy", "Animation", "Comedy"];
  const nowShowing = movies.filter(m => m.status === 'SHOWING');
  const comingSoon = movies.filter(m => m.status === 'COMING_SOON');
  const heroMovie = movies.find(m => m.status === 'SHOWING') || movies[0];

  return (
    <div>
      {/* Marquee Hero Banner */}
      {heroMovie && (
        <div style={{ position: 'relative', overflow: 'hidden', borderBottom: '1px solid var(--color-border)', marginTop: '-2rem', paddingBottom: '2.5rem' }}>
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(232, 184, 75, 0.08), transparent 70%)',
            pointerEvents: 'none'
          }} />
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2.5rem 1.5rem 0 1.5rem', position: 'relative' }}>
            <div style={{ display: 'flex', flexDirection: 'row', gap: '3rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '300px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
                  {Array.from({ length: 7 }).map((_, i) => (
                    <span key={i} style={{ width: 6, height: 6, borderRadius: 999, background: i % 2 === 0 ? 'var(--color-primary)' : 'transparent', border: '1px solid var(--color-primary)' }} />
                  ))}
                  <span className="font-mono" style={{ fontSize: '11px', color: 'var(--color-primary)', marginLeft: 6, letterSpacing: '0.15em', fontWeight: 600 }}>NOW ON THE MARQUEE</span>
                </div>
                <h1 className="font-display" style={{ fontSize: '4.5rem', lineHeight: '0.95', color: 'var(--color-text)', margin: '0 0 1rem 0' }}>
                  {heroMovie.title}
                </h1>
                <p style={{ fontSize: '14.5px', color: 'var(--color-text-muted)', lineHeight: '1.6', maxWidth: '500px', margin: '0 0 1.5rem 0' }}>
                  {heroMovie.description || "Experience the magic of blockbusters in our state-of-the-art cinema branches. Select your preferred seat and concession combos now."}
                </p>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button onClick={() => navigateToMovieDetail(heroMovie)} className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Icons.Ticket /> Book Tickets
                  </button>
                </div>
              </div>
              <div style={{ width: '220px', flexShrink: 0, display: 'none', md: 'block' }} className="hero-poster-container">
                <div style={{
                  aspectRatio: '2/3',
                  borderRadius: '12px',
                  background: `linear-gradient(155deg, #15141C, #1D1B26)`,
                  border: '1px solid var(--color-border)',
                  boxShadow: '0 20px 60px -20px rgba(232, 184, 75, 0.15)',
                  overflow: 'hidden',
                  height: '300px'
                }}>
                  <img src={heroMovie.poster_url} alt={heroMovie.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CSS injection for responsive display helper */}
      <style>{`
        @media (min-width: 768px) {
          .hero-poster-container { display: block !important; }
        }
      `}</style>

      <FilmPerforation />

      {/* Main Catalog */}
      <div style={{ padding: '1rem 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <div className="font-mono" style={{ fontSize: '11px', color: 'var(--color-primary)', letterSpacing: '0.15em', fontWeight: 600 }}>FE-01 / FE-02</div>
            <h2 className="font-display" style={{ fontSize: '2.25rem', color: 'var(--color-text)', margin: '0.25rem 0 0 0' }}>Now Showing</h2>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div className="glass" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 1rem', borderRadius: '0.5rem' }}>
              <Icons.Search />
              <input
                type="text"
                placeholder="Search movies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--color-text)', fontSize: '0.9rem' }}
              />
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
          <button
            onClick={() => setCategoryFilter('')}
            className="btn"
            style={{
              padding: '0.4rem 1.25rem',
              borderRadius: '999px',
              fontSize: '13px',
              background: categoryFilter === '' ? 'var(--color-primary)' : 'transparent',
              color: categoryFilter === '' ? '#000' : 'var(--color-text-muted)',
              border: `1px solid ${categoryFilter === '' ? 'var(--color-primary)' : 'var(--color-border)'}`
            }}
          >
            All Genres
          </button>
          {GENRES.map(g => (
            <button
              key={g}
              onClick={() => setCategoryFilter(g)}
              className="btn"
              style={{
                padding: '0.4rem 1.25rem',
                borderRadius: '999px',
                fontSize: '13px',
                background: categoryFilter === g ? 'var(--color-primary)' : 'transparent',
                color: categoryFilter === g ? '#000' : 'var(--color-text-muted)',
                border: `1px solid ${categoryFilter === g ? 'var(--color-primary)' : 'var(--color-border)'}`
              }}
            >
              {g}
            </button>
          ))}
        </div>

        {/* Movie cards list */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.75rem' }}>
          {nowShowing.map(movie => {
            const isFav = favorites.some(f => f.id === movie.id);
            return (
              <div
                key={movie.id}
                className="glass"
                style={{
                  borderRadius: '12px',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  position: 'relative'
                }}
                onClick={() => navigateToMovieDetail(movie)}
              >
                <div style={{ height: '320px', overflow: 'hidden', position: 'relative' }}>
                  <img src={movie.poster_url} alt={movie.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', zIndex: 10 }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(movie.id);
                      }}
                      style={{
                        background: 'rgba(11, 11, 16, 0.6)',
                        border: 'none',
                        borderRadius: '50%',
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <Icons.Heart filled={isFav} />
                    </button>
                  </div>
                </div>
                <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 700, textTransform: 'uppercase' }}>{movie.categories}</div>
                    <h3 className="font-display" style={{ fontSize: '1.4rem', color: 'var(--color-text)', margin: '0.2rem 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{movie.title}</h3>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Duration: {movie.duration} mins · Rated: {movie.age_rating}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <FilmPerforation />

      {/* Coming Soon */}
      {comingSoon.length > 0 && (
        <div style={{ padding: '1rem 0' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <div className="font-mono" style={{ fontSize: '11px', color: 'var(--color-primary)', letterSpacing: '0.15em', fontWeight: 600 }}>COMING SOON</div>
            <h2 className="font-display" style={{ fontSize: '2.25rem', color: 'var(--color-text)', margin: '0.25rem 0 0 0' }}>Coming Soon</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.75rem' }}>
            {comingSoon.map(movie => {
              const isFav = favorites.some(f => f.id === movie.id);
              return (
                <div
                  key={movie.id}
                  className="glass"
                  style={{
                    borderRadius: '12px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer',
                    position: 'relative'
                  }}
                  onClick={() => navigateToMovieDetail(movie)}
                >
                  <div style={{ height: '320px', overflow: 'hidden', position: 'relative' }}>
                    <img src={movie.poster_url} alt={movie.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', zIndex: 10 }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(movie.id);
                        }}
                        style={{
                          background: 'rgba(11, 11, 16, 0.6)',
                          border: 'none',
                          borderRadius: '50%',
                          width: '32px',
                          height: '32px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <Icons.Heart filled={isFav} />
                      </button>
                    </div>
                  </div>
                  <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--color-accent)', fontWeight: 700, textTransform: 'uppercase' }}>Coming Soon</div>
                      <h3 className="font-display" style={{ fontSize: '1.4rem', color: 'var(--color-text)', margin: '0.2rem 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{movie.title}</h3>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Duration: {movie.duration} mins · Rated: {movie.age_rating}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
