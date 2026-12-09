import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const ReviewBooking = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [loading, setLoading] = useState(false);
  const [conflictError, setConflictError] = useState(null);

  const draftStr = sessionStorage.getItem('bookease_booking_draft');
  const draft = draftStr ? JSON.parse(draftStr) : null;

  if (!draft || !draft.event || !draft.seats || draft.seats.length === 0) {
    return (
      <main className="container" style={{ padding: '60px 0' }}>
        <div className="empty-state-editorial">
          <div className="empty-icon-circle">🎟</div>
          <h2>No Order in Progress</h2>
          <p>Please browse experiences and select seats first.</p>
          <Link to="/events" className="btn btn-primary" style={{ marginTop: '20px' }}>
            Browse All Events
          </Link>
        </div>
      </main>
    );
  }

  const { event, seats } = draft;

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

  const subtotal = seats.reduce((sum, s) => sum + s.price, 0);
  const fee = Math.round(subtotal * 0.05);
  const total = subtotal + fee;

  const handleConfirm = async () => {
    setConflictError(null);

    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/booking/review' } } });
      return;
    }

    setLoading(true);

    try {
      const payload = {
        eventId: event._id,
        seatIds: seats.map((s) => s.seatId)
      };

      const res = await api.post('/bookings', payload);

      sessionStorage.setItem('bookease_confirmed_ticket', JSON.stringify(res.booking));
      sessionStorage.removeItem('bookease_booking_draft');

      navigate(`/booking/ticket/${res.booking._id}`);
    } catch (err) {
      if (err.conflict) {
        setConflictError(
          'Seat Conflict: One or more of your chosen seats were just reserved by another attendee. Please return to the seating map to pick available seats.'
        );
      } else {
        setConflictError(err.message || 'Failed to complete booking. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container" style={{ padding: '30px 0 80px' }}>
      {/* Booking Step Progress Indicator */}
      <div className="booking-progress-bar">
        <div className="progress-step completed">
          <span className="step-number">✓</span>
          <span>Pick Seats</span>
        </div>
        <div className="progress-divider" />
        <div className="progress-step active">
          <span className="step-number">2</span>
          <span>Review Order</span>
        </div>
        <div className="progress-divider" />
        <div className="progress-step">
          <span className="step-number">3</span>
          <span>Verified Pass</span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <Link to={`/booking/seats/${event._id}`} className="btn btn-ghost btn-small">
          ← Change Seats
        </Link>
        <span className="badge badge-outline">Order Breakdown</span>
      </div>

      {conflictError && (
        <div className="notice-banner error" style={{ marginBottom: '24px' }}>
          <div>{conflictError}</div>
          <Link to={`/booking/seats/${event._id}`} className="btn btn-ghost btn-small" style={{ flexShrink: 0 }}>
            ↺ Return to Seat Map
          </Link>
        </div>
      )}

      <div className="seating-layout-grid">
        {/* Left: Event Details & Selected Seats List */}
        <section style={{ background: 'var(--surface)', border: '2.5px solid var(--border-ink)', borderRadius: 'var(--radius-lg)', padding: '28px', boxShadow: '5px 5px 0px var(--border-ink)' }}>
          <span className="badge badge-primary">{event.category}</span>
          <h1 style={{ fontFamily: 'var(--font-headline)', fontSize: '30px', fontWeight: 900, marginTop: '8px' }}>{event.title}</h1>

          <div style={{ display: 'flex', gap: '20px', color: 'var(--text-muted)', fontSize: '14px', margin: '14px 0 24px', flexWrap: 'wrap' }}>
            <span>📍 {event.venue}, {event.city}</span>
            <span>📅 {formatDate(event.date)} · 🕒 {event.time}</span>
          </div>

          <h3 style={{ fontFamily: 'var(--font-headline)', fontSize: '19px', fontWeight: 900, marginBottom: '14px', borderTop: '2px dashed var(--border-ink)', paddingTop: '20px' }}>
            Reserved Seats ({seats.length})
          </h3>

          <div style={{ display: 'grid', gap: '10px' }}>
            {seats.map((seat) => (
              <div
                key={seat.seatId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '14px 18px',
                  background: 'var(--surface-raised)',
                  borderRadius: 'var(--radius-md)',
                  border: '1.5px solid var(--border-ink)',
                  boxShadow: '2px 2px 0px var(--border-ink)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span className="badge badge-accent">
                    {seat.seatId}
                  </span>
                  <span style={{ fontSize: '14px', fontWeight: 750 }}>
                    Row {seat.row}, Seat {seat.col} ({seat.tier} Tier)
                  </span>
                </div>

                <strong style={{ fontSize: '16px', color: 'var(--rani-pink)' }}>
                  ₹{seat.price.toLocaleString('en-IN')}
                </strong>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '24px', padding: '14px 18px', background: 'var(--marigold)', color: 'var(--border-ink)', borderRadius: 'var(--radius-md)', border: '2px solid var(--border-ink)', boxShadow: '2.5px 2.5px 0px var(--border-ink)', fontSize: '13px', fontWeight: 700 }}>
            🛡️ <strong>Simulated Demo Booking:</strong> No real bank card payment is charged. Your seat allocation is locked with MongoDB compound unique indexes to prevent double booking.
          </div>
        </section>

        {/* Right: Payment Breakdown Summary */}
        <aside>
          <div className="order-summary-panel">
            <h3>Order Breakdown</h3>

            <div className="summary-data-row">
              <span>Tickets ({seats.length})</span>
              <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
            </div>

            <div className="summary-data-row">
              <span>Convenience Fee (5%)</span>
              <strong>₹{fee.toLocaleString('en-IN')}</strong>
            </div>

            <div className="summary-data-row total-row">
              <span>Final Total</span>
              <strong style={{ color: 'var(--rani-pink)' }}>₹{total.toLocaleString('en-IN')}</strong>
            </div>

            <button
              onClick={handleConfirm}
              disabled={loading}
              className="btn btn-primary btn-large btn-full"
              style={{ marginTop: '24px' }}
            >
              {loading
                ? 'Reserving Seats in MongoDB...'
                : isAuthenticated
                ? 'CHALO, TICKETS CONFIRM KARO →'
                : 'Sign In to Confirm Booking →'}
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
};

export default ReviewBooking;
