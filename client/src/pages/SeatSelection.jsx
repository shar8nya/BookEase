import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import SmartRecommender from '../components/SmartRecommender';

const SeatSelection = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [layoutConfig, setLayoutConfig] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [validationMsg, setValidationMsg] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const eventRes = await api.get(`/events/${eventId}`);
      setEvent(eventRes.event);
      setLayoutConfig(eventRes.layoutConfig);

      const seatsRes = await api.get(`/bookings/event/${eventId}/seats`);
      setBookedSeats(seatsRes.bookedSeats || []);
    } catch (err) {
      setError(err.message || 'Failed to load event seating.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [eventId]);

  const toggleSeat = (seatId, row, col) => {
    setValidationMsg('');
    if (bookedSeats.includes(seatId)) return;

    const exists = selectedSeats.find((s) => s.seatId === seatId);
    if (exists) {
      setSelectedSeats(selectedSeats.filter((s) => s.seatId !== seatId));
    } else {
      const isVip = layoutConfig?.vipRows?.includes(row);
      const price = isVip ? event.vipPrice : event.regularPrice;
      const tier = isVip ? 'VIP' : 'Regular';

      setSelectedSeats([
        ...selectedSeats,
        { seatId, row, col, tier, price }
      ]);
    }
  };

  const handleApplyRecommendation = (recommendedSeats) => {
    // Safety verification: ensure none of the recommended seats were booked concurrently
    const bookedSet = new Set(bookedSeats.map((s) => s.toUpperCase()));
    const unavailable = recommendedSeats.filter((s) => bookedSet.has(s.seatId.toUpperCase()));

    if (unavailable.length > 0) {
      setValidationMsg(`⚠️ Seat(s) ${unavailable.map((s) => s.seatId).join(', ')} were just reserved by another guest. Please re-run the assistant.`);
      return;
    }

    setSelectedSeats(recommendedSeats);
    const seatNames = recommendedSeats.map((s) => s.seatId).join(', ');
    const secName = recommendedSeats[0]?.sectionName ? ` in ${recommendedSeats[0].sectionName}` : '';
    setValidationMsg(`✓ Applied ${recommendedSeats.length} seats: ${seatNames}${secName}.`);
  };

  const handleProceed = () => {
    if (selectedSeats.length === 0) {
      setValidationMsg('Please select at least one seat to continue.');
      return;
    }

    sessionStorage.setItem(
      'bookease_booking_draft',
      JSON.stringify({
        event,
        seats: selectedSeats
      })
    );

    navigate('/booking/review');
  };

  if (loading) {
    return (
      <main className="container" style={{ padding: '60px 0' }}>
        <div className="skeleton-card" style={{ height: '400px' }}>
          <div className="skeleton-shimmer" />
        </div>
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="container" style={{ padding: '60px 0' }}>
        <div className="empty-state-editorial">
          <div className="empty-icon-circle">✕</div>
          <h2>Unable to Load Venue Layout</h2>
          <p>{error || 'Event not found.'}</p>
          <Link to="/events" className="btn btn-primary" style={{ marginTop: '20px' }}>
            Back to Events
          </Link>
        </div>
      </main>
    );
  }

  const { rows, cols, vipRows = ['A'] } = layoutConfig || { rows: 8, cols: 12, vipRows: ['A', 'B'] };
  const layoutType = layoutConfig?.layoutType || event.layout || 'concert';
  const stageTitle = layoutConfig?.stageTitle || 'STAGE / SCREEN VIEW';
  const stageSubtitle = layoutConfig?.stageSubtitle || '';
  const aisles = layoutConfig?.aisles || (cols > 8 ? [Math.ceil(cols / 2)] : []);
  const sections = layoutConfig?.sections || [];
  const hasVIPBarrier = layoutConfig?.hasVIPBarrier;
  const isAuditoriumCurve = layoutConfig?.isAuditoriumCurve;
  const isTableLayout = layoutConfig?.isTableLayout;

  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(0, rows).split('');

  const subtotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const fee = Math.round(subtotal * 0.05);
  const total = subtotal + fee;

  return (
    <main className="container" style={{ padding: '30px 0 80px' }}>
      {/* Booking Step Progress Indicator */}
      <div className="booking-progress-bar">
        <div className="progress-step active">
          <span className="step-number">1</span>
          <span>Pick Seats</span>
        </div>
        <div className="progress-divider" />
        <div className="progress-step">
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
        <Link to={`/events/${event._id}`} className="btn btn-ghost btn-small">
          ← Back to Event
        </Link>
        <span className="badge badge-outline">{event.city} · {event.venue}</span>
      </div>

      <div className="seating-layout-grid">
        {/* Left: Venue Seating Map */}
        <section style={{ background: 'var(--surface)', border: '2.5px solid var(--border-ink)', borderRadius: 'var(--radius-lg)', padding: '28px', boxShadow: '5px 5px 0px var(--border-ink)' }}>
          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <span className="badge badge-primary">{event.category}</span>
            <h1 style={{ fontFamily: 'var(--font-headline)', fontSize: '28px', fontWeight: 900, marginTop: '8px' }}>{event.title}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px', fontWeight: 600 }}>
              {event.venue} — {layoutConfig?.description}
            </p>
          </div>

          {/* Distinct Architectural Stage Display */}
          <div className={`stage-display stage-${layoutType}`}>
            <span className="stage-title">{stageTitle}</span>
            {stageSubtitle && <span className="stage-subtitle">{stageSubtitle}</span>}
          </div>

          {/* Section Headers Strip */}
          {sections.length > 0 && (
            <div className="seat-section-headers">
              {sections.map((sec, idx) => (
                <span key={idx} className="seat-section-label">
                  {sec.name} (Cols {sec.startCol}–{sec.endCol})
                </span>
              ))}
            </div>
          )}

          <div className="seat-map-container">
            {letters.map((rowLetter, ri) => {
              const isFirstVip = ri === 0 && vipRows.includes(rowLetter);
              const isLastVip = vipRows.includes(rowLetter) && (ri === letters.length - 1 || !vipRows.includes(letters[ri + 1]));

              return (
                <React.Fragment key={rowLetter}>
                  {/* Golden Circle Pit Header for Concert Layout */}
                  {layoutType === 'concert' && isFirstVip && (
                    <div style={{ textAlign: 'center', margin: '6px 0 2px' }}>
                      <span className="golden-circle-badge">★ GOLDEN CIRCLE VIP PIT ★</span>
                    </div>
                  )}

                  {/* Conference Table Desk for Seminar Layout */}
                  {isTableLayout && (ri === 0 || ri === 2) && (
                    <div className="conference-desk-line" />
                  )}

                  <div
                    className="seat-row"
                    style={
                      isAuditoriumCurve
                        ? {
                            transform: `translateY(${Math.abs(ri - (rows - 1) / 2) * 2}px)`
                          }
                        : undefined
                    }
                  >
                    <span className="row-label">{rowLetter}</span>
                    {Array.from({ length: cols }, (_, ci) => {
                      const colNum = ci + 1;
                      const seatId = `${rowLetter}${colNum}`;
                      const isBooked = bookedSeats.includes(seatId);
                      const isSelected = selectedSeats.some((s) => s.seatId === seatId);
                      const isVip = vipRows.includes(rowLetter);

                      let seatClass = 'seat-btn';
                      if (isBooked) seatClass += ' booked';
                      else if (isSelected) seatClass += ' selected';
                      else if (isVip) seatClass += ' vip';
                      else seatClass += ' available';

                      const hasAisle = aisles.includes(colNum);

                      return (
                        <React.Fragment key={seatId}>
                          <button
                            type="button"
                            className={seatClass}
                            disabled={isBooked}
                            onClick={() => toggleSeat(seatId, rowLetter, colNum)}
                            title={`${seatId} (${isVip ? 'VIP' : 'Regular'} - ₹${isVip ? event.vipPrice : event.regularPrice})`}
                          >
                            {colNum}
                          </button>
                          {hasAisle && <div className="seat-aisle-gap" />}
                        </React.Fragment>
                      );
                    })}
                    <span className="row-label">{rowLetter}</span>
                  </div>

                  {/* VIP Acoustic Barrier for Concert */}
                  {hasVIPBarrier && isLastVip && (
                    <div className="acoustic-barrier">
                      ✦ Acoustic Barrier & Audio Engineering Booth ✦
                    </div>
                  )}

                  {/* Center Walkway Gap for Stadium and Other Layouts */}
                  {!hasVIPBarrier && ri === Math.floor(rows / 2) - 1 && (
                    <div className="seat-walkway-gap" />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="seat-legend">
            <span className="legend-item"><i className="legend-swatch available" /> Regular (₹{event.regularPrice})</span>
            <span className="legend-item"><i className="legend-swatch vip" /> VIP Tier (₹{event.vipPrice})</span>
            <span className="legend-item"><i className="legend-swatch selected" /> Selected</span>
            <span className="legend-item"><i className="legend-swatch booked" /> Booked</span>
          </div>
        </section>

        {/* Right: Order Summary & Smart Recommender */}
        <aside>
          <div className="order-summary-panel">
            <h3>Your Selection</h3>

            <div className="summary-data-row">
              <span>Selected Seats</span>
              <strong>
                {selectedSeats.length > 0
                  ? selectedSeats.map((s) => s.seatId).join(', ')
                  : 'None selected'}
              </strong>
            </div>

            <div className="summary-data-row">
              <span>Ticket Count</span>
              <strong>{selectedSeats.length} {selectedSeats.length === 1 ? 'Seat' : 'Seats'}</strong>
            </div>

            <div className="summary-data-row">
              <span>Ticket Subtotal</span>
              <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
            </div>

            <div className="summary-data-row">
              <span>Convenience Fee (5%)</span>
              <strong>₹{fee.toLocaleString('en-IN')}</strong>
            </div>

            <div className="summary-data-row total-row">
              <span>Estimated Total</span>
              <strong style={{ color: 'var(--primary)' }}>₹{total.toLocaleString('en-IN')}</strong>
            </div>

            {validationMsg && (
              <div className="notice-banner" style={{ background: 'var(--surface-raised)', fontSize: '13px', marginTop: '14px' }}>
                {validationMsg}
              </div>
            )}

            <button
              onClick={handleProceed}
              disabled={selectedSeats.length === 0}
              className="btn btn-primary btn-large btn-full"
              style={{ marginTop: '18px' }}
            >
              Continue to Review (Aage Badho) →
            </button>
          </div>

          <SmartRecommender
            layoutConfig={layoutConfig}
            bookedSeats={bookedSeats}
            regularPrice={event.regularPrice}
            vipPrice={event.vipPrice}
            selectedSeats={selectedSeats}
            onApplyRecommendation={handleApplyRecommendation}
          />
        </aside>
      </div>
    </main>
  );
};

export default SeatSelection;
