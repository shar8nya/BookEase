import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../api/client';
import EventCard from '../components/EventCard';

const CATEGORIES = [
  'All Categories',
  'Music Concert',
  'Comedy',
  'Theatre',
  'Conference',
  'Sports',
  'College Events'
];

const CITIES = ['All Cities', 'Mumbai', 'Delhi', 'Pune', 'Bengaluru'];

const Events = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read initial filter values from URL search params
  const initialCategory = searchParams.get('category') || 'All Categories';
  const initialCity = searchParams.get('city') || 'All Cities';
  const initialSearch = searchParams.get('search') || '';

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [city, setCity] = useState(initialCity);

  const [events, setEvents] = useState([]);
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbUnavailable, setDbUnavailable] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const featuredRailRef = useRef(null);

  // Sync internal state when URL searchParams change externally (e.g., from Navbar links)
  useEffect(() => {
    const urlCategory = searchParams.get('category') || 'All Categories';
    const urlCity = searchParams.get('city') || 'All Cities';
    const urlSearch = searchParams.get('search') || '';

    setCategory(urlCategory);
    setCity(urlCity);
    setSearch(urlSearch);
  }, [searchParams]);

  // Fetch top featured events once for the top rail
  useEffect(() => {
    const fetchTopFeatured = async () => {
      try {
        const data = await api.get('/events');
        setFeaturedEvents((data.events || []).slice(0, 6));
      } catch (err) {
        console.warn('Could not load top featured events:', err);
      }
    };
    fetchTopFeatured();
  }, []);

  // Fetch filtered events whenever filters change
  const fetchFilteredEvents = async () => {
    setLoading(true);
    setDbUnavailable(false);
    setErrorMsg(null);

    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (category && category !== 'All Categories') params.append('category', category);
      if (city && city !== 'All Cities') params.append('city', city);

      const data = await api.get(`/events?${params.toString()}`);
      setEvents(data.events || []);
    } catch (err) {
      if (err.isDatabaseUnavailable || err.status === 503) {
        setDbUnavailable(true);
      } else {
        setErrorMsg(err.message || 'Unable to retrieve events.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const debounce = setTimeout(fetchFilteredEvents, 200);
    return () => clearTimeout(debounce);
  }, [search, category, city]);

  const updateURLParams = (newCategory, newCity, newSearch) => {
    const nextParams = new URLSearchParams();
    if (newSearch?.trim()) nextParams.set('search', newSearch.trim());
    if (newCategory && newCategory !== 'All Categories') nextParams.set('category', newCategory);
    if (newCity && newCity !== 'All Cities') nextParams.set('city', newCity);
    setSearchParams(nextParams);
  };

  const handleCategorySelect = (selectedCat) => {
    setCategory(selectedCat);
    updateURLParams(selectedCat, city, search);
  };

  const handleCitySelect = (selectedCity) => {
    setCity(selectedCity);
    updateURLParams(category, selectedCity, search);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    updateURLParams(category, city, val);
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('All Categories');
    setCity('All Cities');
    setSearchParams(new URLSearchParams());
  };

  const scrollRail = (ref, offset) => {
    if (ref.current) {
      ref.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  return (
    <main className="explore-page-wrap">
      <div className="container">
        {/* Section A — Discovery Intro with Search & City Context */}
        <div className="explore-intro-box">
          <div className="hero-stickers-row" style={{ marginBottom: '12px' }}>
            <span className="retro-sticker sticker-pink">✦ Kuch Toh Scene Hai!</span>
            <span className="retro-sticker sticker-green">
              {city !== 'All Cities' ? `📍 ${city.toUpperCase()}` : '📍 ALL CITIES'}
            </span>
            <span className="retro-sticker sticker-yellow">★ 100% Asli Seats</span>
          </div>

          <h1 className="explore-intro-heading">
            Apna Next Scene Dhoondo — Abhi Plan Banao!
          </h1>
          <p className="explore-intro-sub">
            Filter by genre, search your favorite artists, ya apne city ke addas pe kya chal raha hai check karo.
          </p>

          <div className="explore-search-controls">
            <div className="explore-search-input-wrap">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                className="explore-search-input"
                placeholder="Search artists, venues, comedy specials, or shows..."
                value={search}
                onChange={handleSearchChange}
                aria-label="Search events"
              />
            </div>

            <div className="explore-city-select-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <select
                value={city}
                onChange={(e) => handleCitySelect(e.target.value)}
                className="explore-city-select"
                aria-label="Filter by City"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Shortcuts to Signature Features */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '14px', flexWrap: 'wrap' }}>
            <Link
              to="/scene"
              className="btn btn-small"
              style={{
                background: 'var(--accent)',
                color: 'var(--border-ink)',
                border: '2px solid var(--border-ink)',
                fontWeight: 800,
                fontSize: '12px',
                borderRadius: '999px',
                boxShadow: '2px 2px 0px var(--border-ink)'
              }}
            >
              ✨ Not sure what to watch? Try Aaj Kya Scene Hai →
            </Link>
            <Link
              to="/plans"
              className="btn btn-small"
              style={{
                background: 'var(--parrot-green)',
                color: 'var(--border-ink)',
                border: '2px solid var(--border-ink)',
                fontWeight: 800,
                fontSize: '12px',
                borderRadius: '999px',
                boxShadow: '2px 2px 0px var(--border-ink)'
              }}
            >
              👥 Planning with friends? Start a Gang Shortlist →
            </Link>
          </div>
        </div>

        {/* Database Warning */}
        {dbUnavailable && (
          <div className="notice-banner error" style={{ marginBottom: '24px' }}>
            <span>⚠️ Local MongoDB is unavailable. Please verify MongoDB Community Edition is running on port 27017.</span>
            <button type="button" onClick={fetchFilteredEvents} className="btn btn-small btn-ghost">
              Retry Connection
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="notice-banner error" style={{ marginBottom: '24px' }}>
            <span>⚠️ {errorMsg}</span>
            <button type="button" onClick={fetchFilteredEvents} className="btn btn-small btn-ghost">
              Retry
            </button>
          </div>
        )}

        {/* Section B — Top Featured Events Horizontal Scroll Rail */}
        {featuredEvents.length > 0 && (
          <section style={{ marginBottom: '36px' }}>
            <div className="section-title-header">
              <div>
                <span className="section-eyebrow">★ Aaj Ka Plan Sorted · Spotlight Shows</span>
                <h2 className="section-heading" style={{ fontSize: '24px' }}>Top Shows Right Now</h2>
              </div>
              <div className="rail-controls-wrap">
                <button
                  type="button"
                  onClick={() => scrollRail(featuredRailRef, -260)}
                  className="rail-nav-btn"
                  aria-label="Previous featured shows"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => scrollRail(featuredRailRef, 260)}
                  className="rail-nav-btn"
                  aria-label="Next featured shows"
                >
                  →
                </button>
              </div>
            </div>

            <div className="horizontal-card-rail" ref={featuredRailRef}>
              {featuredEvents.map((evt) => (
                <EventCard key={`featured-${evt._id}`} event={evt} format="poster" />
              ))}
            </div>
          </section>
        )}

        {/* Section C — Working Category Filter Chips */}
        <div className="explore-categories-bar" role="tablist" aria-label="Event Categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategorySelect(cat)}
              className={`category-chip-btn ${category === cat ? 'active' : ''}`}
            >
              {cat === 'All Categories' ? '★ All Shows' : cat}
            </button>
          ))}
        </div>

        {/* Section D — Results Header & All Events Listing */}
        <div className="results-meta-header">
          <div className="results-count-stamp">
            <span>🎟️</span>
            <span>
              {loading ? 'Checking live box office...' : `Showing ${events.length} Live Dhamakedar Shows`}
            </span>
          </div>

          {(search || category !== 'All Categories' || city !== 'All Cities') && (
            <button type="button" onClick={handleClearFilters} className="clear-filters-btn">
              ✕ Clear All Filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="cinematic-posters-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton-card">
                <div className="skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : events.length > 0 ? (
          <div className="cinematic-posters-grid">
            {events.map((event) => (
              <EventCard key={event._id} event={event} format="poster" />
            ))}
          </div>
        ) : (
          <div className="empty-state-editorial" style={{ background: 'var(--surface)', border: '2.5px solid var(--border-ink)', borderRadius: 'var(--radius-lg)', padding: '50px 20px', boxShadow: '4px 4px 0px var(--border-ink)' }}>
            <div className="empty-icon-circle" style={{ background: 'var(--marigold)', color: 'var(--border-ink)', border: '2px solid var(--border-ink)', fontSize: '26px' }}>
              🎭
            </div>
            <h3 style={{ fontFamily: 'var(--font-headline)', fontSize: '22px', fontWeight: 900, marginBottom: '8px' }}>
              Housefull / Koi Matching Show Nahi Mila
            </h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '440px', margin: '0 auto 20px', fontSize: '14px' }}>
              We couldn't find any events matching your selected filters. Try searching for a different artist or clearing the category and city filters.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="btn btn-primary"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </main>
  );
};

export default Events;
