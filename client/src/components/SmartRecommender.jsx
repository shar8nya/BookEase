import React, { useState, useEffect } from 'react';
import { recommendSeats, PREFERENCE_MODES, PREFERENCE_LABELS } from '../utils/seatRecommender';

const PREFERENCE_OPTIONS = [
  {
    id: PREFERENCE_MODES.SIT_TOGETHER,
    label: 'Sit Together',
    subtitle: 'Contiguous in same section',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    )
  },
  {
    id: PREFERENCE_MODES.BEST_VIEW,
    label: 'Best View',
    subtitle: 'Center-stage sightlines',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
      </svg>
    )
  },
  {
    id: PREFERENCE_MODES.LOWEST_PRICE,
    label: 'Lowest Price',
    subtitle: 'Maximum pocket value',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    )
  },
  {
    id: PREFERENCE_MODES.CLOSER_TO_STAGE,
    label: 'Closer to Stage',
    subtitle: 'Front rows & VIP immersion',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    )
  }
];

const SmartRecommender = ({
  layoutConfig,
  bookedSeats = [],
  regularPrice,
  vipPrice,
  onApplyRecommendation,
  selectedSeats = []
}) => {
  const [selectedPref, setSelectedPref] = useState(PREFERENCE_MODES.SIT_TOGETHER);
  const [ticketCount, setTicketCount] = useState(2);
  const [maxBudget, setMaxBudget] = useState('');
  const [result, setResult] = useState(null);
  const [applyWarning, setApplyWarning] = useState('');

  // Recompute recommendation whenever any relevant input or venue availability changes
  const runRecommender = (pref = selectedPref, count = ticketCount, budget = maxBudget) => {
    setApplyWarning('');
    if (!layoutConfig) return;

    const rec = recommendSeats({
      layoutConfig,
      bookedSeats,
      regularPrice,
      vipPrice,
      count: Number(count),
      maxBudget: budget ? Number(budget) : Infinity,
      preference: pref
    });

    setResult(rec);
  };

  useEffect(() => {
    runRecommender(selectedPref, ticketCount, maxBudget);
  }, [layoutConfig, bookedSeats, regularPrice, vipPrice, selectedPref, ticketCount, maxBudget]);

  const handlePrefChange = (prefId) => {
    setSelectedPref(prefId);
    runRecommender(prefId, ticketCount, maxBudget);
  };

  const handleCountChange = (count) => {
    setTicketCount(count);
    runRecommender(selectedPref, count, maxBudget);
  };

  const handleBudgetChange = (e) => {
    const val = e.target.value;
    setMaxBudget(val);
    runRecommender(selectedPref, ticketCount, val);
  };

  const handleApply = () => {
    setApplyWarning('');
    if (!result || !result.seats || result.seats.length === 0) {
      return;
    }

    // Verify freshness: confirm that none of the recommended seats were booked in the meantime
    const bookedSet = new Set(bookedSeats.map((s) => s.toUpperCase()));
    const staleSeat = result.seats.find((s) => bookedSet.has(s.seatId.toUpperCase()));

    if (staleSeat) {
      setApplyWarning(`⚠️ Seat ${staleSeat.seatId} was just booked or is unavailable. Recomputing recommendation...`);
      runRecommender(selectedPref, ticketCount, maxBudget);
      return;
    }

    onApplyRecommendation(result.seats);
  };

  return (
    <div className="smart-assistant-card" style={{ marginTop: '20px' }}>
      <div className="assistant-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
        Smart Seat Assistant (Jaadui Kursi)
      </div>

      <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '8px 0 14px 0', lineHeight: 1.45 }}>
        Our layout-aware algorithm guarantees seats in the same section without crossing aisles or separated rows.
      </p>

      {/* 4 Selectable Preferences Chips */}
      <div style={{ marginBottom: '14px' }}>
        <label style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
          Select Seating Preference
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          {PREFERENCE_OPTIONS.map((opt) => {
            const isSelected = selectedPref === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePrefChange(opt.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: isSelected ? '2px solid var(--text)' : '1px solid var(--border)',
                  background: isSelected ? 'var(--primary)' : 'var(--surface-raised)',
                  color: isSelected ? '#FFFFFF' : 'var(--text)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                  boxShadow: isSelected ? '2px 2px 0px var(--text)' : 'none'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                  {opt.icon}
                </span>
                <span style={{ display: 'flex', flexDirection: 'column' }}>
                  <strong style={{ fontSize: '12px', lineHeight: 1.2 }}>{opt.label}</strong>
                  <span style={{ fontSize: '10px', opacity: 0.85, marginTop: '2px' }}>{opt.subtitle}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ticket Count & Budget Cap */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
        <div>
          <label style={{ fontSize: '11px', fontWeight: 750, color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
            Ticket Count
          </label>
          <div style={{ display: 'flex', gap: '4px' }}>
            {[1, 2, 3, 4].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => handleCountChange(cnt)}
                style={{
                  flex: 1,
                  padding: '7px 0',
                  fontSize: '12px',
                  fontWeight: 750,
                  borderRadius: '6px',
                  border: ticketCount === cnt ? '2px solid var(--text)' : '1px solid var(--border)',
                  background: ticketCount === cnt ? 'var(--accent)' : 'var(--surface-raised)',
                  color: 'var(--text)',
                  cursor: 'pointer'
                }}
              >
                {cnt}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label style={{ fontSize: '11px', fontWeight: 750, color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
            Budget Cap (₹)
          </label>
          <input
            type="number"
            className="input"
            style={{ padding: '6px 10px', fontSize: '13px', width: '100%', borderRadius: '6px' }}
            placeholder="No Limit"
            value={maxBudget}
            onChange={handleBudgetChange}
          />
        </div>
      </div>

      {applyWarning && (
        <div style={{ background: '#FF4D15', color: '#FFFDF5', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, marginBottom: '10px' }}>
          {applyWarning}
        </div>
      )}

      {/* Recommendation Card */}
      {result && (
        <div
          className="recommendation-output-box"
          style={{
            background: 'var(--surface-raised)',
            border: '2px solid var(--text)',
            borderRadius: '10px',
            padding: '14px',
            boxShadow: '3px 3px 0px var(--text)'
          }}
        >
          {result.available ? (
            <>
              {/* Header: Preference + Price Breakdown */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '8px', gap: '8px', flexWrap: 'wrap' }}>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--primary)', display: 'block' }}>
                    ✦ {result.preferenceLabel} Pick ({result.count} {result.count === 1 ? 'Seat' : 'Seats'})
                  </span>
                  <strong style={{ fontSize: '14px', color: 'var(--text)' }}>
                    Row {result.rowLetter} • {result.sectionName}
                  </strong>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '14px', fontWeight: 900, color: 'var(--text)' }}>
                    ₹{result.totalWithFee.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
                    ₹{result.subtotal.toLocaleString('en-IN')} + ₹{result.fee.toLocaleString('en-IN')} fee (5%)
                  </div>
                </div>
              </div>

              {/* Exact Seats Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)' }}>Seats:</span>
                {result.seats.map((s) => (
                  <span
                    key={s.seatId}
                    style={{
                      background: s.tier === 'VIP' ? 'var(--accent)' : 'var(--bg)',
                      border: '1.5px solid var(--text)',
                      borderRadius: '4px',
                      padding: '2px 8px',
                      fontSize: '11px',
                      fontWeight: 850,
                      color: 'var(--text)'
                    }}
                  >
                    {s.seatId} ({s.tier})
                  </span>
                ))}
              </div>

              {/* Concise Reason */}
              <p style={{ fontSize: '12px', lineHeight: 1.45, color: 'var(--text)', margin: '0 0 12px 0' }}>
                {result.explanation}
              </p>

              {/* Apply CTA */}
              <button
                type="button"
                onClick={handleApply}
                className="btn btn-primary btn-small btn-full"
                style={{ fontWeight: 850, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <span>Apply to Seating Map ({result.seats.map((s) => s.seatId).join(', ')})</span>
                <span>→</span>
              </button>
            </>
          ) : (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', color: 'var(--primary)', fontWeight: 800, fontSize: '12px' }}>
                <span>✕ No Matching Block Found</span>
              </div>
              <p style={{ fontSize: '12px', lineHeight: 1.45, color: 'var(--text)', margin: '0 0 10px 0' }}>
                {result.explanation}
              </p>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Tip: Lower the seat count, adjust your budget cap, or click available seats directly on the map.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SmartRecommender;
