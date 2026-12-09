import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client';

const Ticket = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBooking = async () => {
      // First check session storage for instant display
      const sessionTicket = sessionStorage.getItem('bookease_confirmed_ticket');
      if (sessionTicket) {
        try {
          const parsed = JSON.parse(sessionTicket);
          if (parsed._id === id || !id) {
            setBooking(parsed);
            setLoading(false);
            return;
          }
        } catch {
          // ignore parsing error and fetch from backend
        }
      }

      // Fetch from API
      try {
        const data = await api.get(`/bookings/${id}`);
        setBooking(data.booking);
      } catch (err) {
        setError(err.message || 'Ticket not found.');
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [id]);

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <main className="container" style={{ padding: '60px 0' }}>
        <div className="skeleton-card" style={{ maxWidth: '680px', margin: '0 auto', height: '420px' }}>
          <div className="skeleton-shimmer" />
        </div>
      </main>
    );
  }

  if (error || !booking) {
    return (
      <main className="container" style={{ padding: '60px 0' }}>
        <div className="empty-state-editorial">
          <div className="empty-icon-circle">✕</div>
          <h2>Admission Pass Unavailable</h2>
          <p>{error || 'Unable to retrieve ticket.'}</p>
          <Link to="/events" className="btn btn-primary" style={{ marginTop: '20px' }}>
            Back to Events
          </Link>
        </div>
      </main>
    );
  }

  const { event, seats, bookingReference, total } = booking;

  return (
    <main className="container" style={{ padding: '30px 0 80px' }}>
      {/* Booking Step Progress Indicator */}
      <div className="booking-progress-bar">
        <div className="progress-step completed">
          <span className="step-number">✓</span>
          <span>Pick Seats</span>
        </div>
        <div className="progress-divider" />
        <div className="progress-step completed">
          <span className="step-number">✓</span>
          <span>Review Order</span>
        </div>
        <div className="progress-divider" />
        <div className="progress-step active">
          <span className="step-number">3</span>
          <span>Verified Pass</span>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <span className="badge badge-accent" style={{ background: 'var(--marigold)', color: 'var(--border-ink)' }}>
          ★ 100% ASLI PASS · BOOKING CONFIRMED ★
        </span>
        <h1 style={{ fontFamily: 'var(--font-headline)', fontSize: '36px', fontWeight: 900, marginTop: '8px', letterSpacing: '-1px' }}>
          Mubarak Ho! Your Pass is Ready.
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
          Show this verified digital pass at the venue entrance gate.
        </p>
      </div>

      {/* Credential Ticket Pass Card */}
      <section className="ticket-credential-card">
        <div className="ticket-header-gradient">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
            <span className="badge badge-accent">
              {event?.category || 'EXCLUSIVE PASS'}
            </span>
            <span style={{ fontFamily: 'var(--font-headline)', fontSize: '11px', fontWeight: 900, letterSpacing: '1px', textTransform: 'uppercase', background: 'rgba(0,0,0,0.25)', padding: '3px 8px', borderRadius: '4px' }}>
              OFFICIAL ENTRY PASS
            </span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '30px', fontWeight: 900, lineHeight: 1.15, marginTop: '4px' }}>
            {event?.title}
          </h2>
          <p style={{ opacity: 0.95, fontSize: '15px', fontWeight: 650, marginTop: '6px' }}>
            📍 {event?.venue}, {event?.city}
          </p>
        </div>

        {/* Perforation Cut Line */}
        <div className="ticket-perforation-line" />

        <div className="ticket-details-body">
          <div className="ticket-details-grid">
            <div className="ticket-spec-cell">
              <small>Scheduled Date</small>
              <strong>📅 {formatDate(event?.date)}</strong>
            </div>

            <div className="ticket-spec-cell">
              <small>Show Time</small>
              <strong>🕒 {event?.time}</strong>
            </div>

            <div className="ticket-spec-cell">
              <small>Allocated Seats</small>
              <strong style={{ color: 'var(--rani-pink)' }}>🎟️ {seats.map((s) => s.seatId).join(', ')}</strong>
            </div>

            <div className="ticket-spec-cell">
              <small>Seat Count</small>
              <strong>👥 {seats.length} {seats.length === 1 ? 'Attendee' : 'Attendees'}</strong>
            </div>

            <div className="ticket-spec-cell">
              <small>Booking Reference ID</small>
              <strong style={{ color: 'var(--border-ink)', fontFamily: 'monospace', fontSize: '18px' }}>
                {bookingReference}
              </strong>
            </div>

            <div className="ticket-spec-cell">
              <small>Amount Paid</small>
              <strong style={{ color: 'var(--parrot-green)' }}>₹{total?.toLocaleString('en-IN')}</strong>
            </div>
          </div>

          {/* Barcode & Security Mock */}
          <div className="ticket-barcode-mock">
            <div className="barcode-stripes">
              ||| | |||| | ||| ||||| || | |||| ||
            </div>
            <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textAlign: 'right' }}>
              <div style={{ color: 'var(--border-ink)', letterSpacing: '0.5px' }}>★ ADMIT ONE · BOOKEASE PASS ★</div>
              <div style={{ fontFamily: 'monospace', color: 'var(--text)', fontWeight: 900 }}>SEC-PASS-{bookingReference}</div>
            </div>
          </div>

          <div style={{ marginTop: '28px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/my-bookings" className="btn btn-primary">
              View All My Bookings →
            </Link>
            <Link to="/events" className="btn btn-ghost">
              Book Another Experience
            </Link>
            <button
              onClick={() => window.print()}
              className="btn btn-ghost"
              style={{ marginLeft: 'auto' }}
            >
              🖨 Print / Save Pass
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Ticket;
