import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const data = await api.get('/bookings/my-bookings');
        setBookings(data.bookings || []);
      } catch (err) {
        setError(err.message || 'Failed to load booking history.');
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <main className="container" style={{ padding: '40px 0 80px' }}>
      <div className="section-header-editorial" style={{ borderBottom: 'none', marginBottom: '24px' }}>
        <div>
          <span className="badge badge-accent" style={{ marginBottom: '8px' }}>
            🎟️ AAPKI TICKETS · YOUR PASSES
          </span>
          <h1 style={{ fontFamily: 'var(--font-headline)', fontSize: 'clamp(32px, 3.5vw, 44px)', fontWeight: 900, letterSpacing: '-1.2px' }}>
            My Booking History
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '15px', marginTop: '4px' }}>
            All confirmed event passes and verified seat reservations under your account.
          </p>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gap: '16px' }}>
          <div className="skeleton-card" style={{ height: '140px' }}><div className="skeleton-shimmer" /></div>
          <div className="skeleton-card" style={{ height: '140px' }}><div className="skeleton-shimmer" /></div>
        </div>
      ) : error ? (
        <div className="notice-banner error">{error}</div>
      ) : bookings.length === 0 ? (
        <div className="empty-state-editorial">
          <div className="empty-icon-circle">🎟</div>
          <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '24px', fontWeight: 900, marginBottom: '8px' }}>No reservations yet, Yaar!</h2>
          <p>You haven't reserved any tickets yet. Explore live Bollywood, concerts, comedy, and theatre.</p>
          <Link to="/events" className="btn btn-primary" style={{ marginTop: '20px' }}>
            CHALO, EXPLORE UPCOMING EVENTS →
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '20px' }}>
          {bookings.map((b) => (
            <article
              key={b._id}
              style={{
                background: 'var(--surface)',
                border: '2.5px solid var(--border-ink)',
                borderRadius: 'var(--radius-lg)',
                padding: '24px',
                boxShadow: '4px 4px 0px var(--border-ink)',
                transition: 'transform 0.18s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <span className="badge badge-primary" style={{ marginBottom: '8px' }}>
                    {b.event?.category || 'CONFIRMED'}
                  </span>
                  <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '24px', fontWeight: 900 }}>{b.event?.title || 'Event Booking'}</h2>
                </div>

                <Link to={`/booking/ticket/${b._id}`} className="btn btn-primary btn-small">
                  View Admission Pass →
                </Link>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginTop: '18px', padding: '16px 20px', background: 'var(--surface-raised)', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-ink)', boxShadow: '2px 2px 0px var(--border-ink)' }}>
                <div>
                  <small style={{ fontFamily: 'var(--font-headline)', fontSize: '11px', fontWeight: 850, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                    Venue
                  </small>
                  <strong style={{ display: 'block', fontSize: '14.5px', marginTop: '3px' }}>
                    📍 {b.event?.venue}, {b.event?.city}
                  </strong>
                </div>

                <div>
                  <small style={{ fontFamily: 'var(--font-headline)', fontSize: '11px', fontWeight: 850, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                    Date &amp; Time
                  </small>
                  <strong style={{ display: 'block', fontSize: '14.5px', marginTop: '3px' }}>
                    📅 {formatDate(b.event?.date)} · 🕒 {b.event?.time}
                  </strong>
                </div>

                <div>
                  <small style={{ fontFamily: 'var(--font-headline)', fontSize: '11px', fontWeight: 850, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                    Allocated Seats ({b.seats.length})
                  </small>
                  <strong style={{ display: 'block', fontSize: '14.5px', marginTop: '3px', color: 'var(--rani-pink)' }}>
                    🎟️ {b.seats.map((s) => s.seatId).join(', ')}
                  </strong>
                </div>

                <div>
                  <small style={{ fontFamily: 'var(--font-headline)', fontSize: '11px', fontWeight: 850, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                    Amount Paid
                  </small>
                  <strong style={{ display: 'block', fontSize: '16px', marginTop: '3px', color: 'var(--parrot-green)' }}>
                    ₹{b.total.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>

              <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)' }}>
                <span>Booking Reference: <strong style={{ color: 'var(--text)', fontFamily: 'monospace' }}>{b.bookingReference}</strong></span>
                <span>Status: <strong style={{ color: 'var(--parrot-green)', textTransform: 'uppercase' }}>✓ {b.status}</strong></span>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default MyBookings;
