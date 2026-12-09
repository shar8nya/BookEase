import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import EventCard from '../components/EventCard';
import CategoryPosterArtwork from '../components/CategoryPosterArtwork';

const CITIES_DATA = [
  { name: 'Mumbai', image: '/uploads/city-mumbai.svg', tag: 'Marine Drive & Skyline Arenas', venueCount: 3 },
  { name: 'Delhi', image: '/uploads/city-delhi.svg', tag: 'Stadium Finals & Grand Theatres', venueCount: 3 },
  { name: 'Pune', image: '/uploads/city-pune.svg', tag: 'Tech Summits & Phoenix Live Arena', venueCount: 3 },
  { name: 'Bengaluru', image: '/uploads/city-bengaluru.svg', tag: 'Royal Theatres & Indie Rock Fests', venueCount: 3 }
];

const VIBES_DATA = [
  {
    name: 'Live Music Concerts',
    category: 'Music Concert',
    icon: '🎸',
    desc: 'Stadium tours, synthwave nights, and indie open-airs',
    bg: 'var(--rani-pink)',
    color: '#ffffff'
  },
  {
    name: 'Stand-Up Comedy',
    category: 'Comedy',
    icon: '🎙️',
    desc: 'Unfiltered crowd work, comedy specials, and roast galas',
    bg: 'var(--marigold)',
    color: 'var(--border-ink)'
  },
  {
    name: 'Grand Theatre & Drama',
    category: 'Theatre',
    icon: '🎭',
    desc: 'Broadway adaptations, classic prosceniums, and musicals',
    bg: '#8B5CF6',
    color: '#ffffff'
  },
  {
    name: 'Tech & Summits',
    category: 'Conference',
    icon: '💡',
    desc: 'Developer keynotes, cloud architecture, and founder summits',
    bg: '#06B6D4',
    color: '#ffffff'
  },
  {
    name: 'Sports & Stadiums',
    category: 'Sports',
    icon: '🏏',
    desc: 'High-voltage collegiate finals, rivalries, and grandstands',
    bg: 'var(--parrot-green)',
    color: 'var(--border-ink)'
  },
  {
    name: 'Campus Cultural Fests',
    category: 'College Events',
    icon: '🎪',
    desc: 'Inter-college battle of the bands, street theatre, and art jams',
    bg: 'var(--chilli-orange)',
    color: '#ffffff'
  }
];

const Home = () => {
  const [events, setEvents] = useState([]);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [showcaseImgFailed, setShowcaseImgFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dbUnavailable, setDbUnavailable] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const blockbustersRailRef = useRef(null);

  useEffect(() => {
    setShowcaseImgFailed(false);
  }, [featuredIndex]);

  const fetchEvents = async () => {
    setLoading(true);
    setDbUnavailable(false);
    setErrorMsg(null);

    try {
      const data = await api.get('/events');
      setEvents(data.events || []);
    } catch (err) {
      if (err.isDatabaseUnavailable || err.status === 503) {
        setDbUnavailable(true);
      } else {
        setErrorMsg(err.message || 'Unable to load events at this moment.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const scrollRail = (ref, offset) => {
    if (ref.current) {
      ref.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  const formatDate = (dateStr) => {
    try {
      const d = new Date(dateStr + 'T00:00:00');
      return {
        weekday: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        day: d.getDate(),
        month: d.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase(),
        full: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      };
    } catch {
      return { weekday: '—', day: '—', month: '—', full: dateStr };
    }
  };

  // Top featured pool for showcase carousel
  const featuredPool = events.slice(0, 4);
  const currentHero = featuredPool[featuredIndex] || events[0] || null;
  const heroDate = currentHero ? formatDate(currentHero.date) : null;
  const heroBackdrop = currentHero ? (currentHero.backdropUrl || currentHero.posterUrl) : '';

  return (
    <main className="cinematic-homepage">
      {/* 1. Clean, Impactful Centred Hero Section */}
      <section className="hero-section-maximalist">
        <div className="container">
          {/* Centred Headline without sticker clutter or blank yellow box */}
          <div className="hero-centred-header">
            <h1 className="hero-headline-bricolage">
              <span className="hero-line-1">GHAR PE KYUN?</span>
              <span className="hero-line-2">BAHAR CHALO!</span>
            </h1>

            <p className="hero-subtext-clean">
              Apna next scene dhoondo. Tickets book karo. Yaadein banao.
            </p>

            <div className="hero-actions-row" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link to="/scene" className="btn btn-primary btn-large hero-cta-btn" style={{ fontWeight: 800 }}>
                ✨ AAJ KYA SCENE HAI? →
              </Link>
              <Link to="/plans" className="btn btn-ghost btn-large hero-cta-btn" style={{ fontWeight: 750 }}>
                👥 PLAN WITH YOUR GANG
              </Link>
              <Link to="/events" className="btn btn-ghost btn-large hero-cta-btn">
                Explore All Shows ↓
              </Link>
            </div>
          </div>

          {/* Database Disconnection Warning */}
          {dbUnavailable && (
            <div className="notice-banner error" style={{ maxWidth: '800px', margin: '0 auto 24px' }}>
              <span>⚠️ Local MongoDB is offline. Please start MongoDB Community Edition on port 27017.</span>
              <button type="button" onClick={fetchEvents} className="btn btn-small btn-ghost">
                Retry Connection
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="notice-banner error" style={{ maxWidth: '800px', margin: '0 auto 24px' }}>
              <span>⚠️ {errorMsg}</span>
              <button type="button" onClick={fetchEvents} className="btn btn-small btn-ghost">
                Retry
              </button>
            </div>
          )}

          {/* Connected Featured Event Showcase on Warm Cream Canvas */}
          <div className="showcase-section-wrap" id="featured-showcase">
            <div className="showcase-section-header">
              <div>
                <span className="showcase-section-kicker">✦ AAJ KA SPOTLIGHT</span>
                <h2 className="showcase-section-title">Featured This Weekend</h2>
              </div>

              {/* Carousel Slide Switcher Controls */}
              {featuredPool.length > 1 && (
                <div className="showcase-switcher-bar">
                  {featuredPool.map((item, idx) => (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => setFeaturedIndex(idx)}
                      className={`slide-switch-pill ${featuredIndex === idx ? 'active' : ''}`}
                      aria-label={`Show experience ${idx + 1}`}
                    >
                      {`0${idx + 1}`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {loading ? (
              <div className="skeleton-card" style={{ height: '360px', width: '100%', margin: '0 auto' }}>
                <div className="skeleton-shimmer" />
              </div>
            ) : currentHero ? (
              <div className="hero-showcase-box">
                {/* Media Side — Rich Photographic Event Artwork */}
                <div className="showcase-media-side">
                  {heroBackdrop && !showcaseImgFailed ? (
                    <img
                      src={heroBackdrop}
                      alt={currentHero.title}
                      className="showcase-media-img"
                      onError={() => setShowcaseImgFailed(true)}
                    />
                  ) : (
                    <CategoryPosterArtwork category={currentHero.category} size="hero" />
                  )}
                  <span className="showcase-top-tag">{currentHero.category}</span>
                  <span className="showcase-city-tag">📍 {currentHero.city}</span>
                </div>

                {/* Info Side — Clear Editorial Typography */}
                <div className="showcase-info-side">
                  <div>
                    <span className="showcase-genre-label">✦ {currentHero.category} · {currentHero.venue}</span>
                    <h3 className="showcase-title">{currentHero.title}</h3>
                    
                    <div className="showcase-meta-list">
                      <div className="showcase-meta-item">
                        <span>📅</span>
                        <span>{heroDate?.weekday}, {heroDate?.day} {heroDate?.month} · 🕒 {currentHero.time}</span>
                      </div>
                      <div className="showcase-meta-item">
                        <span>🏛️</span>
                        <span>{currentHero.venue}, {currentHero.city}</span>
                      </div>
                      <div className="showcase-meta-item">
                        <span>⏳</span>
                        <span>{currentHero.duration || '2 Hours'} · {currentHero.language || 'Hindi / English'}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="showcase-price-tag">
                      <small>Passes starting from</small>
                      <strong>₹{currentHero.regularPrice?.toLocaleString('en-IN')}</strong>
                    </div>

                    <div className="showcase-cta-row">
                      <Link to={`/events/${currentHero._id}`} className="btn btn-primary" style={{ flex: 1 }}>
                        Book Seats Now →
                      </Link>
                      <Link to={`/events/${currentHero._id}`} className="btn btn-ghost">
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* 2. Bollywood Marquee Ticker Strip (with zero page overflow) */}
      <div className="retro-marquee-container" aria-hidden="true">
        <div className="retro-marquee-strip">
          <div className="marquee-track">
            <span>★ KUCH TOH SCENE HAI • LIVE MUSIC • STAND-UP COMEDY • GRAND THEATRE • SPORTS DHAMAKA • WEEKEND PLANS SORTED ★</span>
            <span>★ KUCH TOH SCENE HAI • LIVE MUSIC • STAND-UP COMEDY • GRAND THEATRE • SPORTS DHAMAKA • WEEKEND PLANS SORTED ★</span>
          </div>
        </div>
      </div>

      {/* 3. This Week's Blockbusters (Featured Rail) */}
      <section className="cinematic-section-wrap">
        <div className="container">
          <div className="section-title-header">
            <div>
              <span className="section-eyebrow">★ Doston Ko Bulao · Tickets Book Karao</span>
              <h2 className="section-heading">Iss Weekend Kya Scene Hai?</h2>
            </div>
            <div className="rail-controls-wrap">
              <button
                type="button"
                onClick={() => scrollRail(blockbustersRailRef, -320)}
                className="rail-nav-btn"
                aria-label="Previous events"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => scrollRail(blockbustersRailRef, 320)}
                className="rail-nav-btn"
                aria-label="Next events"
              >
                →
              </button>
              <Link to="/events" className="view-all-link">
                View All Shows →
              </Link>
            </div>
          </div>

          <div className="horizontal-card-rail" ref={blockbustersRailRef}>
            {loading ? (
              [1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton-card" style={{ flex: '0 0 320px', height: '300px' }}>
                  <div className="skeleton-shimmer" />
                </div>
              ))
            ) : events.length > 0 ? (
              events.map((event) => (
                <EventCard key={event._id} event={event} format="backdrop" />
              ))
            ) : (
              <p style={{ color: 'var(--text-muted)', padding: '20px 0' }}>No live shows currently listed.</p>
            )}
          </div>
        </div>
      </section>

      {/* 4. "Choose Your Vibe" Category Grid */}
      <section className="vibes-section" id="vibes-section">
        <div className="container">
          <div className="section-title-header">
            <div>
              <span className="section-eyebrow">✦ Full-On Entertainment, Zero Boring Plans</span>
              <h2 className="section-heading">Apna Vibe Chuno</h2>
            </div>
            <Link to="/events" className="view-all-link">
              Explore All Scenes →
            </Link>
          </div>

          <div className="vibes-grid">
            {VIBES_DATA.map((vibe) => (
              <Link
                key={vibe.name}
                to={`/events?category=${encodeURIComponent(vibe.category)}`}
                className="vibe-card"
              >
                <div className="vibe-icon-wrap" style={{ background: vibe.bg }}>
                  <span>{vibe.icon}</span>
                </div>
                <h3 className="vibe-name">{vibe.name}</h3>
                <p className="vibe-desc">{vibe.desc}</p>
                <span className="badge badge-outline" style={{ marginTop: 'auto' }}>
                  Browse Shows →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. "Apna Adda" City Destination Tiles */}
      <section className="cinematic-section-wrap">
        <div className="container">
          <div className="section-title-header">
            <div>
              <span className="section-eyebrow">📍 The City Is Yours</span>
              <h2 className="section-heading">Apna Adda: Explore Your City</h2>
            </div>
            <Link to="/events" className="view-all-link">
              All 4 Cities →
            </Link>
          </div>

          <div className="city-tiles-grid">
            {CITIES_DATA.map((city) => (
              <Link
                key={city.name}
                to={`/events?city=${encodeURIComponent(city.name)}`}
                className="city-tile-card"
              >
                <div
                  className="city-tile-image"
                  style={{ backgroundImage: `url(${city.image})` }}
                />
                <div className="city-tile-overlay" />
                <div className="city-tile-content">
                  <span className="city-name">{city.name}</span>
                  <span className="city-tagline">{city.tag}</span>
                  <span className="city-explore-cta">
                    Explore Events →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Retro Ticket Guarantee Banner */}
      <section className="container">
        <div className="retro-guarantee-banner">
          <div className="guarantee-col">
            <div className="guarantee-icon-box" style={{ background: 'var(--marigold)' }}>
              🎟️
            </div>
            <div className="guarantee-text">
              <h4>100% Asli Tickets</h4>
              <p>Official verified partner. No fake passes, no drama.</p>
            </div>
          </div>

          <div className="guarantee-col">
            <div className="guarantee-icon-box" style={{ background: 'var(--rani-pink)', color: '#fff' }}>
              ⚡
            </div>
            <div className="guarantee-text">
              <h4>Instant QR Pass</h4>
              <p>Gate pe dikhao, direct entry pao in seconds.</p>
            </div>
          </div>

          <div className="guarantee-col">
            <div className="guarantee-icon-box" style={{ background: 'var(--parrot-green)' }}>
              🛡️
            </div>
            <div className="guarantee-text">
              <h4>Zero Double-Booking</h4>
              <p>Atomic live locking keeps your reserved seats 100% safe.</p>
            </div>
          </div>

          <div className="guarantee-col">
            <div className="guarantee-icon-box" style={{ background: 'var(--chilli-orange)', color: '#fff' }}>
              🤝
            </div>
            <div className="guarantee-text">
              <h4>Aaj Ka Plan Sorted!</h4>
              <p>Transparent pricing with zero hidden convenience surprises.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;
