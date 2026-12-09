import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';

const CITIES = [
  { id: 'all', label: 'All India', icon: '🇮🇳' },
  { id: 'Mumbai', label: 'Mumbai', icon: '🌊' },
  { id: 'Delhi', label: 'Delhi NCR', icon: '🏛️' },
  { id: 'Bengaluru', label: 'Bengaluru', icon: '💻' },
  { id: 'Pune', label: 'Pune', icon: '🎓' }
];

const VIBES = [
  { id: 'any', label: 'Any Scene', desc: 'Surprise me with anything exciting', icon: '✨' },
  { id: 'Music Concert', label: 'Live Concerts & Gigs', desc: 'Indie bands, synthwave, electrifying crowds', icon: '🎸' },
  { id: 'Comedy', label: 'Standup Comedy', desc: 'Laughter nights & relatable crowdwork', icon: '🎙️' },
  { id: 'Theatre', label: 'Theatre & Broadway', desc: 'Dramatic storytelling & stage musicals', icon: '🎭' },
  { id: 'Conference', label: 'Tech & Summits', desc: 'Deep-dive keynotes, networking & founders', icon: '⚡' },
  { id: 'Sports', label: 'Live Sports', desc: 'Stadium roars, cricket derbies & finals', icon: '🏏' },
  { id: 'College Events', label: 'Campus Fests', desc: 'Battle of bands, dance wars & college youth', icon: '🎉' }
];

const BUDGETS = [
  { id: 'any', label: 'Any Budget', maxPrice: Infinity, desc: 'Sky is the limit' },
  { id: '500', label: 'Under ₹500', maxPrice: 500, desc: 'Pocket-friendly student scene' },
  { id: '1000', label: 'Under ₹1,000', maxPrice: 1000, desc: 'Everyday chill weekend plan' },
  { id: '2500', label: 'Under ₹2,500', maxPrice: 2500, desc: 'Premium weekend experience' },
  { id: 'above2500', label: '₹2,500+', minPrice: 2500, maxPrice: Infinity, desc: 'VIP access & festival passes' }
];

const DATE_PREFS = [
  { id: 'any', label: 'Anytime' },
  { id: 'weekend', label: 'This Weekend' },
  { id: 'week', label: 'Next 7 Days' },
  { id: 'month', label: 'This Month' }
];

const GuidedFinder = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedVibe, setSelectedVibe] = useState('any');
  const [selectedBudget, setSelectedBudget] = useState('any');
  const [selectedDatePref, setSelectedDatePref] = useState('any');

  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const data = await api.get('/events');
        setAllEvents(data.events || []);
      } catch (err) {
        setError(err.message || 'Failed to load scenes.');
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // Filter and Score Events deterministically
  const scoredResults = useMemo(() => {
    if (!allEvents.length) return [];

    const activeBudgetObj = BUDGETS.find((b) => b.id === selectedBudget) || BUDGETS[0];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return allEvents
      .map((ev) => {
        let score = 0;
        const reasons = [];

        // 1. City Match (30 pts)
        if (selectedCity === 'all' || ev.city.toLowerCase() === selectedCity.toLowerCase()) {
          score += 30;
          if (selectedCity !== 'all') {
            reasons.push(`Happening in ${ev.city}`);
          } else {
            reasons.push(`In ${ev.city}`);
          }
        } else {
          score -= 40; // Mismatched city penalty
        }

        // 2. Vibe / Category Match (35 pts)
        if (selectedVibe === 'any' || ev.category === selectedVibe) {
          score += 35;
          if (selectedVibe !== 'any') {
            reasons.push(`Matches your ${ev.category} mood`);
          }
        } else {
          score -= 30;
        }

        // 3. Budget Match (25 pts)
        const minPrice = ev.regularPrice;
        if (activeBudgetObj.id === 'any') {
          score += 25;
          reasons.push(`Starts at ₹${minPrice}`);
        } else if (activeBudgetObj.minPrice && minPrice >= activeBudgetObj.minPrice) {
          score += 25;
          reasons.push(`VIP experience starting at ₹${minPrice}`);
        } else if (minPrice <= activeBudgetObj.maxPrice) {
          score += 25;
          reasons.push(`Comfortably under your ₹${activeBudgetObj.maxPrice} budget (₹${minPrice})`);
        } else {
          score -= 20;
        }

        // 4. Date Filter & Score (10 pts)
        const evDate = new Date(ev.date);
        const diffDays = Math.ceil((evDate - today) / (1000 * 60 * 60 * 24));

        if (selectedDatePref === 'weekend') {
          const dayOfWeek = evDate.getDay();
          const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
          if (isWeekend && diffDays <= 7 && diffDays >= 0) {
            score += 10;
            reasons.push('Happening this weekend');
          }
        } else if (selectedDatePref === 'week') {
          if (diffDays <= 7 && diffDays >= 0) {
            score += 10;
            reasons.push('Coming up in the next 7 days');
          }
        } else if (selectedDatePref === 'month') {
          if (diffDays <= 30 && diffDays >= 0) {
            score += 10;
            reasons.push('Slated for this month');
          }
        } else {
          score += 10;
        }

        // Normalize score 0 - 100
        const finalScore = Math.max(10, Math.min(100, score));

        let explanation = '';
        if (reasons.length > 0) {
          explanation = `${finalScore}% Match: ${reasons.join(' • ')}.`;
        } else {
          explanation = 'Curated recommendation from the BookEase scene radar.';
        }

        return {
          event: ev,
          score: finalScore,
          explanation
        };
      })
      .filter((item) => item.score >= 40) // Filter out severe mismatches
      .sort((a, b) => b.score - a.score);
  }, [allEvents, selectedCity, selectedVibe, selectedBudget, selectedDatePref]);

  const resetFilters = () => {
    setSelectedCity('all');
    setSelectedVibe('any');
    setSelectedBudget('any');
    setSelectedDatePref('any');
    setStep(1);
  };

  return (
    <main className="container" style={{ padding: '36px 0 80px 0' }}>
      {/* Header Banner */}
      <div
        style={{
          background: 'var(--surface-raised)',
          border: '3px solid var(--text)',
          borderRadius: '16px',
          padding: '32px 28px',
          boxShadow: '6px 6px 0px var(--text)',
          marginBottom: '32px',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'var(--accent)', border: '2px solid var(--text)', borderRadius: '999px', padding: '4px 14px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', marginBottom: '14px', boxShadow: '2px 2px 0px var(--text)' }}>
          ✦ Mood-Based Event Matcher ✦
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-headline)',
            fontWeight: 800,
            fontSize: 'clamp(28px, 4.5vw, 44px)',
            color: 'var(--text)',
            lineHeight: 1.15,
            margin: '0 0 10px 0',
            letterSpacing: '-0.02em'
          }}
        >
          Aaj Kya Scene Hai?
        </h1>

        <p style={{ fontSize: '16px', color: 'var(--text-muted)', margin: 0, maxWidth: '640px', lineHeight: 1.5 }}>
          Apna mood batao. Budget set karo. Hum best scene dhoondte hain. A transparent, syllabus-aligned recommendation guide.
        </p>

        {/* Multi-Step Flow Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '24px', flexWrap: 'wrap' }}>
          {[
            { stepNum: 1, label: '1. City (Shahar)' },
            { stepNum: 2, label: '2. Vibe (Mood)' },
            { stepNum: 3, label: '3. Budget & Date' },
            { stepNum: 4, label: '4. Shortlist' }
          ].map((s) => (
            <button
              key={s.stepNum}
              type="button"
              onClick={() => setStep(s.stepNum)}
              style={{
                background: step === s.stepNum ? 'var(--primary)' : step > s.stepNum ? 'var(--mint)' : 'var(--bg-card)',
                color: step === s.stepNum ? '#FFFFFF' : 'var(--text)',
                border: '2px solid var(--text)',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '13px',
                fontWeight: 750,
                cursor: 'pointer',
                boxShadow: step === s.stepNum ? '3px 3px 0px var(--text)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Step 1: City Selection */}
      {step === 1 && (
        <section
          style={{
            background: 'var(--surface-raised)',
            border: '2px solid var(--text)',
            borderRadius: '14px',
            padding: '28px',
            boxShadow: '4px 4px 0px var(--text)',
            marginBottom: '24px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--primary)' }}>Step 1 of 3</span>
              <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '24px', fontWeight: 800, margin: '4px 0 0 0' }}>
                Kahan jaana hai? (Choose Your City)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="btn btn-primary btn-small"
              style={{ fontWeight: 800 }}
            >
              Next: Choose Vibe →
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '14px' }}>
            {CITIES.map((c) => {
              const isSelected = selectedCity === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedCity(c.id);
                    setStep(2);
                  }}
                  style={{
                    background: isSelected ? 'var(--accent)' : 'var(--bg-card)',
                    border: isSelected ? '3px solid var(--text)' : '2px solid var(--border)',
                    borderRadius: '12px',
                    padding: '20px 16px',
                    cursor: 'pointer',
                    textAlign: 'center',
                    boxShadow: isSelected ? '4px 4px 0px var(--text)' : 'none',
                    transform: isSelected ? 'translate(-2px, -2px)' : 'none',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>{c.icon}</div>
                  <strong style={{ fontSize: '16px', color: 'var(--text)', display: 'block' }}>{c.label}</strong>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Step 2: Vibe Selection */}
      {step === 2 && (
        <section
          style={{
            background: 'var(--surface-raised)',
            border: '2px solid var(--text)',
            borderRadius: '14px',
            padding: '28px',
            boxShadow: '4px 4px 0px var(--text)',
            marginBottom: '24px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--primary)' }}>Step 2 of 3</span>
              <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '24px', fontWeight: 800, margin: '4px 0 0 0' }}>
                Mood kaisa hai? (Pick Your Vibe)
              </h2>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="btn btn-ghost btn-small"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="btn btn-primary btn-small"
                style={{ fontWeight: 800 }}
              >
                Next: Budget & Date →
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
            {VIBES.map((v) => {
              const isSelected = selectedVibe === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setSelectedVibe(v.id);
                    setStep(3);
                  }}
                  style={{
                    background: isSelected ? 'var(--mint)' : 'var(--bg-card)',
                    border: isSelected ? '3px solid var(--text)' : '2px solid var(--border)',
                    borderRadius: '12px',
                    padding: '16px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    boxShadow: isSelected ? '4px 4px 0px var(--text)' : 'none',
                    transform: isSelected ? 'translate(-2px, -2px)' : 'none',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '24px' }}>{v.icon}</span>
                    <strong style={{ fontSize: '15px', color: 'var(--text)' }}>{v.label}</strong>
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.4 }}>
                    {v.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Step 3: Budget & Date Preference */}
      {step === 3 && (
        <section
          style={{
            background: 'var(--surface-raised)',
            border: '2px solid var(--text)',
            borderRadius: '14px',
            padding: '28px',
            boxShadow: '4px 4px 0px var(--text)',
            marginBottom: '24px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--primary)' }}>Step 3 of 3</span>
              <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '24px', fontWeight: 800, margin: '4px 0 0 0' }}>
                Pocket & Timing (Budget & Date)
              </h2>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="btn btn-ghost btn-small"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="btn btn-primary btn-small"
                style={{ fontWeight: 800 }}
              >
                Show Matching Scenes ({scoredResults.length}) →
              </button>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '10px' }}>
              Select Maximum Budget Per Ticket
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
              {BUDGETS.map((b) => {
                const isSelected = selectedBudget === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBudget(b.id)}
                    style={{
                      background: isSelected ? 'var(--accent)' : 'var(--bg-card)',
                      border: isSelected ? '3px solid var(--text)' : '2px solid var(--border)',
                      borderRadius: '10px',
                      padding: '14px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      boxShadow: isSelected ? '3px 3px 0px var(--text)' : 'none'
                    }}
                  >
                    <strong style={{ fontSize: '15px', color: 'var(--text)', display: 'block' }}>{b.label}</strong>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{b.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '10px' }}>
              When are you free? (Date Preference)
            </label>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {DATE_PREFS.map((d) => {
                const isSelected = selectedDatePref === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDatePref(d.id)}
                    style={{
                      background: isSelected ? 'var(--primary)' : 'var(--bg-card)',
                      color: isSelected ? '#FFFFFF' : 'var(--text)',
                      border: '2px solid var(--text)',
                      borderRadius: '8px',
                      padding: '10px 18px',
                      fontSize: '13px',
                      fontWeight: 750,
                      cursor: 'pointer',
                      boxShadow: isSelected ? '3px 3px 0px var(--text)' : 'none'
                    }}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Step 4 & Results Section */}
      <section>
        {/* Active Filters Toolbar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '20px',
            background: 'var(--surface-raised)',
            padding: '12px 18px',
            borderRadius: '10px',
            border: '2px solid var(--text)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Filters Applied:
            </span>
            <span className="badge badge-accent" style={{ fontSize: '12px' }}>
              City: {CITIES.find((c) => c.id === selectedCity)?.label}
            </span>
            <span className="badge badge-mint" style={{ fontSize: '12px' }}>
              Vibe: {VIBES.find((v) => v.id === selectedVibe)?.label}
            </span>
            <span className="badge badge-primary" style={{ fontSize: '12px' }}>
              Budget: {BUDGETS.find((b) => b.id === selectedBudget)?.label}
            </span>
            <span className="badge badge-plum" style={{ fontSize: '12px' }}>
              When: {DATE_PREFS.find((d) => d.id === selectedDatePref)?.label}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setStep(step === 4 ? 3 : step + 1)}
              className="btn btn-subtle btn-small"
              style={{ fontSize: '12px' }}
            >
              Modify Answers ✏️
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="btn btn-ghost btn-small"
              style={{ fontSize: '12px' }}
            >
              Reset All
            </button>
          </div>
        </div>

        {loading ? (
          <div className="skeleton-card" style={{ height: '300px' }}>
            <div className="skeleton-shimmer" />
          </div>
        ) : error ? (
          <div className="notice-banner" style={{ background: 'var(--primary)', color: '#FFF' }}>
            {error}
          </div>
        ) : scoredResults.length === 0 ? (
          <div
            className="empty-state-editorial"
            style={{
              background: 'var(--surface-raised)',
              border: '3px solid var(--text)',
              borderRadius: '16px',
              padding: '48px 24px',
              textAlign: 'center',
              boxShadow: '4px 4px 0px var(--text)'
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '14px' }}>🧐</div>
            <h3 style={{ fontFamily: 'var(--font-headline)', fontSize: '24px', fontWeight: 800, margin: '0 0 8px 0' }}>
              Koi Exact Scene Nahi Mila
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '480px', margin: '0 auto 20px auto', lineHeight: 1.5 }}>
              We could not find an event strictly matching this city, vibe, and budget combo. Try widening your budget or exploring all Indian cities!
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn btn-primary"
              style={{ fontWeight: 800 }}
            >
              Show All Upcoming Scenes
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
            {scoredResults.map(({ event: ev, score, explanation }, idx) => (
              <article
                key={ev._id}
                style={{
                  background: 'var(--surface-raised)',
                  border: '3px solid var(--text)',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  boxShadow: '4px 4px 0px var(--text)',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.15s ease',
                  position: 'relative'
                }}
              >
                {/* Match Score Badge */}
                <div
                  style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    zIndex: 2,
                    background: score >= 80 ? 'var(--mint)' : 'var(--accent)',
                    color: 'var(--text)',
                    border: '2px solid var(--text)',
                    borderRadius: '999px',
                    padding: '4px 10px',
                    fontSize: '11px',
                    fontWeight: 800,
                    boxShadow: '2px 2px 0px var(--text)'
                  }}
                >
                  {score}% Match
                </div>

                {/* Event Poster / Image */}
                <div style={{ height: '180px', background: 'var(--plum)', overflow: 'hidden', position: 'relative' }}>
                  <img
                    src={ev.posterUrl || '/uploads/poster-synthwave.svg'}
                    alt={ev.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      e.target.src = '/uploads/poster-synthwave.svg';
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '8px',
                      left: '8px',
                      background: 'rgba(22, 11, 41, 0.85)',
                      color: '#FFFDF5',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: 700
                    }}
                  >
                    📍 {ev.city} • {ev.venue}
                  </div>
                </div>

                {/* Card Content */}
                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span className="badge badge-accent" style={{ fontSize: '11px' }}>
                      {ev.category}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      📅 {ev.date} at {ev.time}
                    </span>
                  </div>

                  <h3
                    style={{
                      fontFamily: 'var(--font-headline)',
                      fontSize: '18px',
                      fontWeight: 800,
                      color: 'var(--text)',
                      margin: '0 0 8px 0',
                      lineHeight: 1.25
                    }}
                  >
                    {ev.title}
                  </h3>

                  {/* Match Explanation */}
                  <div
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      padding: '8px 10px',
                      fontSize: '12px',
                      color: 'var(--text)',
                      lineHeight: 1.4,
                      marginBottom: '14px'
                    }}
                  >
                    <strong>Why this scene:</strong> {explanation}
                  </div>

                  {/* Pricing and Action CTAs */}
                  <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid var(--border)' }}>
                    <div>
                      <span style={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: 800, color: 'var(--text-muted)', display: 'block' }}>
                        Starting from
                      </span>
                      <strong style={{ fontSize: '18px', color: 'var(--primary)', fontWeight: 800 }}>
                        ₹{ev.regularPrice}
                      </strong>
                    </div>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <Link
                        to={`/events/${ev._id}`}
                        className="btn btn-primary btn-small"
                        style={{ fontWeight: 800, fontSize: '12px', padding: '6px 12px' }}
                      >
                        Book Scene →
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default GuidedFinder;
