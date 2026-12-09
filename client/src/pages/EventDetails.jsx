import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client';
import CategoryPosterArtwork from '../components/CategoryPosterArtwork';

const EventDetails = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [layoutConfig, setLayoutConfig] = useState(null);
  const [posterFailed, setPosterFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const data = await api.get(`/events/${id}`);
        setEvent(data.event);
        setLayoutConfig(data.layoutConfig);
      } catch (err) {
        setError(err.message || 'Event not found.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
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
        <div className="skeleton-card" style={{ height: '540px', borderRadius: 'var(--radius-lg)' }}>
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
          <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>Experience Not Found</h2>
          <p>{error || 'This experience may have ended or been moved.'}</p>
          <Link to="/events" className="btn btn-primary" style={{ marginTop: '20px' }}>
            ← Browse All Events
          </Link>
        </div>
      </main>
    );
  }

  const posterImage = event.posterUrl || event.backdropUrl;
  const backdropImage = event.backdropUrl || event.posterUrl;

  return (
    <main className="cinematic-detail-page">
      {/* Immersive Blurred Photographic Hero Backdrop */}
      <div
        className="detail-ambient-backdrop"
        style={{ backgroundImage: `url('${backdropImage}')` }}
      >
        <div className="detail-backdrop-overlay" />
      </div>

      <div className="container detail-content-container">
        <div className="detail-breadcrumb-bar">
          <Link to="/events" className="btn btn-ghost btn-small">
            ← Wapas Experiences Par Chalo
          </Link>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="badge badge-accent">★ 100% ASLI DHAMAKA</span>
            <span className="badge badge-surface">📍 {event.city} · {event.venue}</span>
          </div>
        </div>

        <div className="cinematic-detail-grid">
          {/* Left Column: Prominent High-Contrast Poster Frame */}
          <div className="detail-poster-col">
            <div
              className="detail-poster-card"
              style={posterImage && !posterFailed ? { backgroundImage: `url('${posterImage}')` } : undefined}
            >
              {posterImage && (
                <img
                  src={posterImage}
                  alt={event.title}
                  style={{ display: 'none' }}
                  onError={() => setPosterFailed(true)}
                />
              )}
              {(!posterImage || posterFailed) && (
                <CategoryPosterArtwork category={event.category} size="detail" />
              )}
              <div className="detail-poster-badge">
                <span>{event.category}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Title, Metadata, Description & Sticky Booking Panel */}
          <div className="detail-info-col">
            <div className="detail-main-header">
              <div className="detail-category-row">
                <span className="badge badge-primary">{event.category}</span>
                <span className="badge badge-accent">✦ SEATING: {event.layout.toUpperCase()}</span>
                <span className="badge badge-outline">VERIFIED LIVE SHOW</span>
              </div>

              <h1 className="detail-event-title">{event.title}</h1>

              {/* Compact Structured Metadata Grid */}
              <div className="detail-specs-grid">
                <div className="spec-card">
                  <small>Schedule &amp; Date</small>
                  <strong>📅 {formatDate(event.date)}</strong>
                </div>

                <div className="spec-card">
                  <small>Showtime &amp; Duration</small>
                  <strong>🕒 {event.time} ({event.duration || '2 Hours'})</strong>
                </div>

                <div className="spec-card">
                  <small>Venue &amp; Location</small>
                  <strong>📍 {event.venue}, {event.city}</strong>
                </div>

                <div className="spec-card">
                  <small>Language &amp; Layout</small>
                  <strong>🗣 {event.language || 'Hindi / English'} ({layoutConfig?.description || event.layout})</strong>
                </div>
              </div>
            </div>

            {/* Event Description */}
            <div className="detail-about-section">
              <h3>About This Experience</h3>
              <p className="detail-description-body">{event.description}</p>
            </div>

            {/* Guaranteed Reservation Security Box */}
            <div className="detail-guarantee-box">
              <span className="guarantee-icon">🛡️</span>
              <div>
                <strong>Double-Booking Suraksha Guaranteed</strong>
                <p>MongoDB atomic compound unique index locks your seats instantly without overlap risk.</p>
              </div>
            </div>

            {/* Sticky Pricing & Booking Action Card */}
            <div className="detail-booking-card">
              <div className="tier-prices-wrap">
                <div className="tier-col">
                  <small>Regular Tier</small>
                  <strong>₹{event.regularPrice?.toLocaleString('en-IN')}</strong>
                </div>
                <div className="tier-divider" />
                <div className="tier-col">
                  <small>VIP Golden Circle</small>
                  <strong className="vip-highlight">₹{event.vipPrice?.toLocaleString('en-IN')}</strong>
                </div>
              </div>

              <Link
                to={`/booking/seats/${event._id}`}
                className="btn btn-primary btn-large btn-cinema-glow"
                style={{ padding: '15px 32px' }}
              >
                Choose Seats &amp; Book Now (Seats Chuno) →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default EventDetails;
