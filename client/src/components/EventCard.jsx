import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import CategoryPosterArtwork from './CategoryPosterArtwork';

const getCategoryColor = (category) => {
  switch (category) {
    case 'Music Concert':
      return { bg: 'var(--rani-pink)', color: '#ffffff' };
    case 'Comedy':
      return { bg: 'var(--marigold)', color: 'var(--border-ink)' };
    case 'Theatre':
      return { bg: '#8B5CF6', color: '#ffffff' };
    case 'Conference':
      return { bg: '#06B6D4', color: '#ffffff' };
    case 'Sports':
      return { bg: 'var(--parrot-green)', color: 'var(--border-ink)' };
    case 'College Events':
      return { bg: 'var(--chilli-orange)', color: '#ffffff' };
    default:
      return { bg: 'var(--marigold)', color: 'var(--border-ink)' };
  }
};

const EventCard = ({ event, format = 'poster' }) => {
  const [imageFailed, setImageFailed] = useState(false);

  const formatDate = (dateStr) => {
    try {
      const d = new Date(dateStr + 'T00:00:00');
      return {
        month: d.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase(),
        day: d.getDate(),
        weekday: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        full: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      };
    } catch {
      return { month: 'DATE', day: '—', weekday: '—', full: dateStr };
    }
  };

  const dateObj = formatDate(event.date);
  const catTheme = getCategoryColor(event.category);

  // If format is wide backdrop, prefer backdropUrl, otherwise posterUrl
  const imageUrl = format === 'backdrop'
    ? (event.backdropUrl || event.posterUrl)
    : (event.posterUrl || event.backdropUrl);

  if (format === 'backdrop') {
    return (
      <article className="cinematic-backdrop-card">
        <Link to={`/events/${event._id}`} className="card-link-wrapper" aria-label={`View details for ${event.title}`}>
          <div className="card-media-box">
            {imageUrl && !imageFailed ? (
              <img
                src={imageUrl}
                alt={event.title}
                className="card-media-img"
                onError={() => setImageFailed(true)}
                loading="lazy"
              />
            ) : (
              <CategoryPosterArtwork category={event.category} size="hero" />
            )}
            <div className="card-gradient-overlay" />
            <div className="card-top-badges">
              <span
                className="card-category-badge"
                style={{ background: catTheme.bg, color: catTheme.color }}
              >
                {event.category}
              </span>
              <span className="card-city-badge">📍 {event.city}</span>
            </div>
          </div>

          <div className="card-body-box">
            <h3 className="card-title-text">{event.title}</h3>
            <div className="card-meta-line">
              <span>📅 {dateObj.weekday}, {dateObj.day} {dateObj.month}</span>
              <span>•</span>
              <span>{event.venue}</span>
            </div>
            <div className="card-footer-line">
              <div className="card-price-block">
                <small>Tickets from</small>
                <strong>₹{event.regularPrice?.toLocaleString('en-IN')}</strong>
              </div>
              <span className="card-cta-action">Book Seats →</span>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  // Default: Tall 2:3 Vertical Retro Poster Card
  return (
    <article className="cinematic-poster-card">
      <Link to={`/events/${event._id}`} className="poster-link-wrapper" aria-label={`View details for ${event.title}`}>
        <div className="poster-media-box">
          {imageUrl && !imageFailed ? (
            <img
              src={imageUrl}
              alt={event.title}
              className="poster-media-img"
              onError={() => setImageFailed(true)}
              loading="lazy"
            />
          ) : (
            <CategoryPosterArtwork category={event.category} size="card" />
          )}
          <div className="poster-gradient-overlay" />
          
          <div className="poster-date-badge">
            <span className="poster-date-day">{dateObj.day}</span>
            <span className="poster-date-mon">{dateObj.month}</span>
          </div>

          <div className="poster-bottom-badge">
            <span
              className="poster-cat-pill"
              style={{ background: catTheme.bg, color: catTheme.color }}
            >
              {event.category}
            </span>
          </div>
        </div>

        <div className="poster-body-box">
          <span className="poster-location-text">📍 {event.city} · {event.venue}</span>
          <h3 className="poster-title-text">{event.title}</h3>
          
          <div className="poster-footer-line">
            <div className="poster-price-block">
              <small>Tickets from</small>
              <strong>₹{event.regularPrice?.toLocaleString('en-IN')}</strong>
            </div>
            <span className="poster-cta-btn">Book →</span>
          </div>
        </div>
      </Link>
    </article>
  );
};

export default EventCard;
