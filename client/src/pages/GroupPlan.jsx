import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const GroupPlan = () => {
  const { inviteCode: routeInviteCode } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Voter identification: persistent voterId stored in localStorage for gang participants
  const [voterId] = useState(() => {
    let vid = localStorage.getItem('bookease_voter_id');
    if (!vid) {
      vid = 'voter_' + Math.random().toString(36).substring(2, 10);
      localStorage.setItem('bookease_voter_id', vid);
    }
    return vid;
  });

  const [voterName, setVoterName] = useState(() => {
    return user?.name || localStorage.getItem('bookease_voter_name') || '';
  });

  // State
  const [currentPlan, setCurrentPlan] = useState(null);
  const [summary, setSummary] = useState(null);
  const [myPlans, setMyPlans] = useState([]);
  const [catalogEvents, setCatalogEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMsg, setActionMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // New Plan form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [selectedEventIds, setSelectedEventIds] = useState([]);
  const [createSubmitting, setCreateSubmitting] = useState(false);

  // Add event modal for creator
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [eventToAdd, setEventToAdd] = useState('');

  // Fetch all events for adding to plan
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const res = await api.get('/events');
        setCatalogEvents(res.events || []);
      } catch (err) {
        console.error('Failed to load events catalog:', err);
      }
    };
    fetchCatalog();
  }, []);

  // Fetch plan by inviteCode if present in URL
  const loadPlanByCode = async (code) => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/plans/code/${code}`);
      setCurrentPlan(res.plan);
      setSummary(res.summary);
    } catch (err) {
      setError(err.message || 'Could not load gang plan with this invite code.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch user's created plans if logged in and no inviteCode in URL
  const loadMyPlans = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await api.get('/plans/my-plans');
      setMyPlans(res.plans || []);
    } catch (err) {
      console.error('Failed to load user plans:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (routeInviteCode) {
      loadPlanByCode(routeInviteCode);
    } else {
      loadMyPlans();
    }
  }, [routeInviteCode, user]);

  // Copy shareable link
  const handleCopyLink = () => {
    const url = window.location.origin + '/plans/' + currentPlan.inviteCode;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  // Cast or change vote
  const handleVote = async (eventId) => {
    if (!voterName.trim()) {
      setActionMsg('⚠️ Please enter your name before voting so your gang knows who voted!');
      return;
    }

    localStorage.setItem('bookease_voter_name', voterName.trim());
    setActionMsg('');

    try {
      const res = await api.post(`/plans/code/${currentPlan.inviteCode}/vote`, {
        voterId,
        voterName: voterName.trim(),
        eventId
      });
      setCurrentPlan(res.plan);
      setSummary(res.summary);
      setActionMsg(`✓ Vote recorded for ${voterName.trim()}!`);
    } catch (err) {
      setActionMsg(err.message || 'Failed to submit vote.');
    }
  };

  // Add event to current plan (Creator only)
  const handleAddEvent = async () => {
    if (!eventToAdd) return;
    try {
      const res = await api.post(`/plans/code/${currentPlan.inviteCode}/events`, {
        eventId: eventToAdd
      });
      setCurrentPlan(res.plan);
      setSummary(res.summary);
      setShowAddEventModal(false);
      setEventToAdd('');
      setActionMsg('✓ Event added to gang shortlist!');
    } catch (err) {
      setActionMsg(err.message || 'Failed to add event.');
    }
  };

  // Remove event from plan (Creator only)
  const handleRemoveEvent = async (eventId) => {
    if (!window.confirm('Remove this event from the gang shortlist?')) return;
    try {
      const res = await api.delete(`/plans/code/${currentPlan.inviteCode}/events/${eventId}`);
      setCurrentPlan(res.plan);
      setSummary(res.summary);
      setActionMsg('✓ Event removed from shortlist.');
    } catch (err) {
      setActionMsg(err.message || 'Failed to remove event.');
    }
  };

  // Create new plan
  const handleCreatePlan = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      setCreateSubmitting(true);
      const res = await api.post('/plans', {
        title: newTitle.trim(),
        description: newDescription.trim(),
        eventIds: selectedEventIds
      });
      setShowCreateModal(false);
      setNewTitle('');
      setNewDescription('');
      setSelectedEventIds([]);
      navigate(`/plans/${res.inviteCode}`);
    } catch (err) {
      alert(err.message || 'Failed to create plan.');
    } finally {
      setCreateSubmitting(false);
    }
  };

  const isCreator = user && currentPlan && currentPlan.createdBy === user._id;
  const myCurrentVotedEventId = summary?.voterMap?.[voterId]?.eventId;

  return (
    <main className="container" style={{ padding: '36px 0 80px 0' }}>
      {/* Top Banner */}
      <div
        style={{
          background: 'var(--surface-raised)',
          border: '3px solid var(--text)',
          borderRadius: '16px',
          padding: '28px',
          boxShadow: '6px 6px 0px var(--text)',
          marginBottom: '32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}
      >
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'var(--mint)', border: '2px solid var(--text)', borderRadius: '999px', padding: '4px 14px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', marginBottom: '10px', boxShadow: '2px 2px 0px var(--text)' }}>
            ✦ Plan With Your Gang ✦
          </div>
          <h1 style={{ fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: 'clamp(26px, 4vw, 38px)', color: 'var(--text)', margin: '0 0 8px 0', lineHeight: 1.15 }}>
            {currentPlan ? currentPlan.title : 'Collaborative Event Shortlist'}
          </h1>
          <p style={{ fontSize: '15px', color: 'var(--text-muted)', margin: 0, maxWidth: '600px', lineHeight: 1.45 }}>
            {currentPlan
              ? currentPlan.description || 'Shortlist multiple events, share the invite code with your gang, vote together, and lock in the winning scene!'
              : 'Shortlist top events, share an invite link with your crew, vote together with real-time tallies, and book tickets without the WhatsApp chaos.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {user ? (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="btn btn-primary"
              style={{ fontWeight: 800, boxShadow: '3px 3px 0px var(--text)' }}
            >
              + Create New Gang Plan
            </button>
          ) : (
            <Link to="/login" className="btn btn-ghost" style={{ fontWeight: 750 }}>
              Login to Host a Plan →
            </Link>
          )}
        </div>
      </div>

      {actionMsg && (
        <div className="notice-banner" style={{ background: 'var(--surface-raised)', border: '2px solid var(--text)', color: 'var(--text)', marginBottom: '24px', fontWeight: 700 }}>
          {actionMsg}
        </div>
      )}

      {/* VIEW 1: ACTIVE PLAN SHORTLIST & VOTING ROOM */}
      {routeInviteCode && currentPlan && (
        <section>
          {/* Plan Info Card & Share Toolbar */}
          <div className="gang-summary-card">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                <span className="gang-code-pill">
                  INVITE CODE: {currentPlan.inviteCode}
                </span>
                <span className="gang-creator-text">
                  Created by <strong className="gang-creator-name">{currentPlan.creatorName}</strong>
                </span>
              </div>
              <p className="gang-stats-line">
                Total Gang Votes: <strong className="gang-stats-number">{summary?.totalVotes || 0}</strong> • Events Shortlisted: <strong className="gang-stats-number">{currentPlan.events.length}</strong>
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleCopyLink}
                className="btn btn-subtle"
                style={{
                  background: copied ? 'var(--parrot-green)' : 'var(--surface)',
                  color: 'var(--text)',
                  border: '2px solid var(--border-ink)',
                  borderRadius: '8px',
                  padding: '9px 16px',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: '2px 2px 0px var(--border-ink)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {copied ? '✓ Link Copied!' : '🔗 Copy Gang Invite Link'}
              </button>

              {isCreator && (
                <button
                  type="button"
                  onClick={() => setShowAddEventModal(true)}
                  className="btn btn-primary"
                  style={{
                    padding: '9px 16px',
                    fontSize: '13px',
                    fontWeight: 800,
                    borderRadius: '8px'
                  }}
                >
                  + Add Event to Shortlist
                </button>
              )}
            </div>
          </div>

          {/* Voter Name Input Box */}
          <div
            style={{
              background: 'var(--surface-raised)',
              border: '2px solid var(--text)',
              borderRadius: '10px',
              padding: '16px',
              marginBottom: '28px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              flexWrap: 'wrap'
            }}
          >
            <label style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text)' }}>
              👤 Your Name (Aapka Naam):
            </label>
            <input
              type="text"
              className="input"
              style={{ maxWidth: '280px', padding: '8px 12px', fontSize: '14px' }}
              placeholder="e.g. Rahul, Priya, Kabir"
              value={voterName}
              onChange={(e) => setVoterName(e.target.value)}
            />
            <span style={{ fontSize: '12.5px', color: '#514565', fontWeight: 600 }}>
              {myCurrentVotedEventId
                ? '✓ You have cast a vote. You can change your pick anytime!'
                : 'Enter your name to cast your vote for the gang.'}
            </span>
          </div>

          {/* Events Comparison Grid */}
          {currentPlan.events.length === 0 ? (
            <div className="empty-state-editorial" style={{ background: 'var(--surface-raised)', padding: '40px', borderRadius: '12px', border: '2px solid var(--border-ink)' }}>
              <h3 style={{ color: 'var(--text)' }}>No Events in this Plan Yet</h3>
              <p style={{ color: '#514565', fontSize: '14px', fontWeight: 600 }}>
                {isCreator ? 'Add the first event to your shortlist to get the gang voting!' : 'The host has not added any events to this shortlist yet.'}
              </p>
              {isCreator && (
                <button
                  type="button"
                  onClick={() => setShowAddEventModal(true)}
                  className="btn btn-primary"
                  style={{ marginTop: '14px', fontWeight: 800 }}
                >
                  + Add Event
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
              {currentPlan.events.map((ev) => {
                const evId = ev._id.toString();
                const tallyData = summary?.tally?.[evId] || { count: 0, voters: [] };
                const isLeader = summary?.leaderId === evId && tallyData.count > 0;
                const hasMyVote = myCurrentVotedEventId === evId;
                const totalVotes = summary?.totalVotes || 0;
                const votePercentage = totalVotes > 0 ? Math.round((tallyData.count / totalVotes) * 100) : 0;

                return (
                  <article
                    key={evId}
                    style={{
                      background: 'var(--surface-raised)',
                      border: isLeader ? '3px solid var(--primary)' : '2px solid var(--border-ink)',
                      borderRadius: '14px',
                      overflow: 'hidden',
                      boxShadow: isLeader ? '5px 5px 0px var(--primary)' : '4px 4px 0px var(--border-ink)',
                      display: 'flex',
                      flexDirection: 'column',
                      position: 'relative'
                    }}
                  >
                    {/* Leader Banner */}
                    {isLeader && (
                      <div
                        style={{
                          background: 'var(--primary)',
                          color: '#FFFFFF',
                          padding: '6px 14px',
                          fontSize: '12px',
                          fontWeight: 850,
                          textAlign: 'center',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em'
                        }}
                      >
                        🏆 Gang's #1 Pick ({tallyData.count} {tallyData.count === 1 ? 'Vote' : 'Votes'})
                      </div>
                    )}

                    {/* Poster */}
                    <div style={{ height: '170px', background: 'var(--deep-plum)', overflow: 'hidden', position: 'relative' }}>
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
                          background: 'rgba(22, 11, 41, 0.88)',
                          color: '#FFFDF5',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 700
                        }}
                      >
                        📍 {ev.city} • {ev.venue}
                      </div>

                      {/* Vote Count Overlay */}
                      <div
                        style={{
                          position: 'absolute',
                          top: '10px',
                          right: '10px',
                          background: hasMyVote ? 'var(--parrot-green)' : 'var(--marigold)',
                          color: '#160B29',
                          border: '2px solid #160B29',
                          borderRadius: '8px',
                          padding: '4px 10px',
                          fontSize: '12px',
                          fontWeight: 900,
                          boxShadow: '2px 2px 0px #160B29'
                        }}
                      >
                        {tallyData.count} {tallyData.count === 1 ? 'Vote' : 'Votes'} ({votePercentage}%)
                      </div>
                    </div>

                    {/* Content */}
                    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <span className="badge badge-accent" style={{ fontSize: '11px', color: '#160B29', fontWeight: 800 }}>
                          {ev.category}
                        </span>
                        <span style={{ fontSize: '12px', color: '#514565', fontWeight: 600 }}>
                          📅 {ev.date}
                        </span>
                      </div>

                      <h3 style={{ fontFamily: 'var(--font-headline)', fontSize: '18px', fontWeight: 800, margin: '0 0 6px 0', lineHeight: 1.25, color: 'var(--text)' }}>
                        {ev.title}
                      </h3>

                      <p style={{ fontSize: '13px', color: '#514565', margin: '0 0 12px 0', fontWeight: 600 }}>
                        Starting from <strong style={{ color: 'var(--primary)', fontWeight: 800 }}>₹{ev.regularPrice}</strong> (VIP ₹{ev.vipPrice})
                      </p>

                      {/* Voters List */}
                      <div className="gang-voters-box">
                        <strong className="gang-voters-label">
                          Voters:
                        </strong>
                        {tallyData.voters.length > 0 ? (
                          <span style={{ color: 'var(--text)', fontWeight: 700 }}>
                            {tallyData.voters.map((v) => v.name).join(', ')}
                          </span>
                        ) : (
                          <span style={{ color: '#514565', fontStyle: 'italic', fontWeight: 600 }}>
                            No votes yet. Be the first to vote!
                          </span>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => handleVote(evId)}
                          style={{
                            background: hasMyVote ? 'var(--mint)' : 'var(--surface-raised)',
                            color: 'var(--text)',
                            border: '2px solid var(--text)',
                            borderRadius: '8px',
                            padding: '10px',
                            fontWeight: 800,
                            fontSize: '13px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            boxShadow: '2px 2px 0px var(--text)'
                          }}
                        >
                          {hasMyVote ? '✓ Your Vote Cast Here!' : '🗳️ Vote for This Scene'}
                        </button>

                        <div style={{ display: 'flex', gap: '6px' }}>
                          <Link
                            to={`/events/${evId}`}
                            className="btn btn-primary btn-small"
                            style={{ flex: 1, fontWeight: 800, textAlign: 'center', fontSize: '12px' }}
                          >
                            Book This Event →
                          </Link>

                          {isCreator && (
                            <button
                              type="button"
                              onClick={() => handleRemoveEvent(evId)}
                              className="btn btn-ghost btn-small"
                              style={{ color: 'var(--primary)', borderColor: 'var(--primary)', fontSize: '12px' }}
                              title="Remove from shortlist"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* VIEW 2: LIST OF USER'S PLANS (When visiting /plans without inviteCode) */}
      {!routeInviteCode && (
        <section>
          {loading ? (
            <div className="skeleton-card" style={{ height: '240px' }}>
              <div className="skeleton-shimmer" />
            </div>
          ) : !user ? (
            <div
              className="empty-state-editorial"
              style={{
                background: 'var(--surface-raised)',
                border: '3px solid var(--border-ink)',
                borderRadius: '16px',
                padding: '48px 24px',
                textAlign: 'center',
                boxShadow: '4px 4px 0px var(--border-ink)'
              }}
            >
              <div style={{ fontSize: '48px', marginBottom: '14px' }}>🎟️</div>
              <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '26px', fontWeight: 800, margin: '0 0 10px 0', color: 'var(--text)' }}>
                Join or Create a Gang Plan
              </h2>
              <p style={{ color: '#514565', fontSize: '15px', fontWeight: 600, maxWidth: '480px', margin: '0 auto 24px auto', lineHeight: 1.5 }}>
                Have an invite code from a friend? Enter it directly in the URL (e.g. <code>/plans/YOUR_CODE</code>) or log in to create and host your own group shortlist!
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                <Link to="/login" className="btn btn-primary" style={{ fontWeight: 800 }}>
                  Login to Start Planning →
                </Link>
                <Link to="/register" className="btn btn-ghost" style={{ fontWeight: 750 }}>
                  Create Free Account
                </Link>
              </div>
            </div>
          ) : myPlans.length === 0 ? (
            <div
              className="empty-state-editorial"
              style={{
                background: 'var(--surface-raised)',
                border: '3px solid var(--border-ink)',
                borderRadius: '16px',
                padding: '48px 24px',
                textAlign: 'center',
                boxShadow: '4px 4px 0px var(--border-ink)'
              }}
            >
              <div style={{ fontSize: '48px', marginBottom: '14px' }}>📋</div>
              <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '24px', fontWeight: 800, margin: '0 0 10px 0', color: 'var(--text)' }}>
                No Gang Plans Yet
              </h2>
              <p style={{ color: '#514565', fontSize: '14px', fontWeight: 600, maxWidth: '440px', margin: '0 auto 20px auto' }}>
                You haven't created any group plans yet. Pick a few events, share the link, and let your gang vote!
              </p>
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="btn btn-primary"
                style={{ fontWeight: 800 }}
              >
                + Create Your First Gang Plan
              </button>
            </div>
          ) : (
            <div>
              <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '22px', fontWeight: 800, marginBottom: '18px', color: 'var(--text)' }}>
                Your Hosted Gang Plans ({myPlans.length})
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                {myPlans.map((p) => (
                  <div
                    key={p._id}
                    style={{
                      background: 'var(--surface-raised)',
                      border: '2px solid var(--border-ink)',
                      borderRadius: '12px',
                      padding: '20px',
                      boxShadow: '4px 4px 0px var(--border-ink)',
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span className="badge badge-accent" style={{ fontSize: '11px', color: '#160B29', fontWeight: 900 }}>
                        CODE: {p.inviteCode}
                      </span>
                      <span style={{ fontSize: '12px', color: '#514565', fontWeight: 700 }}>
                        {p.eventCount} {p.eventCount === 1 ? 'Event' : 'Events'}
                      </span>
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-headline)', fontSize: '18px', fontWeight: 800, margin: '0 0 6px 0', color: 'var(--text)' }}>
                      {p.title}
                    </h3>

                    {p.description && (
                      <p style={{ fontSize: '13px', color: '#514565', margin: '0 0 12px 0', lineHeight: 1.4, fontWeight: 600 }}>
                        {p.description}
                      </p>
                    )}

                    <div style={{ marginTop: 'auto', display: 'flex', gap: '10px', paddingTop: '14px', borderTop: '1px solid var(--border)' }}>
                      <Link
                        to={`/plans/${p.inviteCode}`}
                        className="btn btn-primary btn-small btn-full"
                        style={{ fontWeight: 800, textAlign: 'center' }}
                      >
                        Open Voting Room →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* MODAL 1: CREATE NEW PLAN */}
      {showCreateModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(22, 11, 41, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
        >
          <div
            style={{
              background: 'var(--surface)',
              border: '3px solid var(--border-ink)',
              borderRadius: '16px',
              padding: '28px',
              maxWidth: '560px',
              width: '100%',
              boxShadow: '6px 6px 0px var(--border-ink)',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontFamily: 'var(--font-headline)', fontSize: '22px', fontWeight: 800, margin: 0, color: 'var(--text)' }}>
                Start a New Gang Plan
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', fontWeight: 800, color: 'var(--text)' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePlan} style={{ display: 'grid', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12.5px', fontWeight: 800, color: 'var(--text)', display: 'block', marginBottom: '4px' }}>
                  Plan Title (e.g. Saturday Night In Mumbai) *
                </label>
                <input
                  type="text"
                  required
                  className="input"
                  placeholder="e.g. Weekend Gig Scene"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: '12.5px', fontWeight: 800, color: 'var(--text)', display: 'block', marginBottom: '4px' }}>
                  Note / Description (Optional)
                </label>
                <textarea
                  className="input"
                  rows="2"
                  placeholder="Add a quick note for your friends..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: '12.5px', fontWeight: 800, color: 'var(--text)', display: 'block', marginBottom: '6px' }}>
                  Select Initial Events to Shortlist
                </label>
                <div style={{ display: 'grid', gap: '8px', maxHeight: '180px', overflowY: 'auto', border: '1.5px solid var(--border-ink)', borderRadius: '8px', padding: '8px' }}>
                  {catalogEvents.map((ev) => {
                    const isChecked = selectedEventIds.includes(ev._id);
                    return (
                      <label
                        key={ev._id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '6px',
                          borderRadius: '6px',
                          background: isChecked ? 'var(--marigold)' : 'transparent',
                          color: isChecked ? '#160B29' : 'var(--text)',
                          cursor: 'pointer',
                          fontSize: '13px',
                          fontWeight: 700
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedEventIds([...selectedEventIds, ev._id]);
                            } else {
                              setSelectedEventIds(selectedEventIds.filter((id) => id !== ev._id));
                            }
                          }}
                        />
                        <span>{ev.title} ({ev.city} • ₹{ev.regularPrice})</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn btn-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createSubmitting}
                  className="btn btn-primary"
                  style={{ fontWeight: 800 }}
                >
                  {createSubmitting ? 'Creating...' : 'Create & Generate Link →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD EVENT TO SHORTLIST (Creator only) */}
      {showAddEventModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(22, 11, 41, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
        >
          <div
            style={{
              background: 'var(--surface)',
              border: '3px solid var(--border-ink)',
              borderRadius: '16px',
              padding: '28px',
              maxWidth: '480px',
              width: '100%',
              boxShadow: '6px 6px 0px var(--border-ink)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontFamily: 'var(--font-headline)', fontSize: '20px', fontWeight: 800, margin: 0, color: 'var(--text)' }}>
                Add Event to Gang Shortlist
              </h3>
              <button
                type="button"
                onClick={() => setShowAddEventModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', fontWeight: 800, color: 'var(--text)' }}
              >
                ✕
              </button>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12.5px', fontWeight: 800, color: 'var(--text)', display: 'block', marginBottom: '6px' }}>
                Choose an Event from Catalog
              </label>
              <select
                className="select"
                value={eventToAdd}
                onChange={(e) => setEventToAdd(e.target.value)}
                style={{ width: '100%', padding: '10px 12px' }}
              >
                <option value="">-- Select an Event --</option>
                {catalogEvents
                  .filter((ev) => !currentPlan.events.some((existing) => existing._id === ev._id))
                  .map((ev) => (
                    <option key={ev._id} value={ev._id}>
                      {ev.title} ({ev.city} • ₹{ev.regularPrice})
                    </option>
                  ))}
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setShowAddEventModal(false)}
                className="btn btn-ghost"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!eventToAdd}
                onClick={handleAddEvent}
                className="btn btn-primary"
                style={{ fontWeight: 800 }}
              >
                Add to Shortlist →
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default GroupPlan;
