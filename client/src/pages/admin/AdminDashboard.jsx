import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbUnavailable, setDbUnavailable] = useState(false);
  const [error, setError] = useState(null);
  const [actionMsg, setActionMsg] = useState('');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setDbUnavailable(false);
      setError(null);
      const data = await api.get('/events/admin/all');
      setEvents(data.events || []);
    } catch (err) {
      if (err.isDatabaseUnavailable || err.status === 503) {
        setDbUnavailable(true);
      } else {
        setError(err.message || 'Failed to fetch admin events.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleTogglePublish = async (id) => {
    try {
      const res = await api.patch(`/events/${id}/publish`);
      setActionMsg(res.message);
      setEvents(events.map((e) => (e._id === id ? { ...e, isPublished: res.event.isPublished } : e)));
      setTimeout(() => setActionMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to toggle publication status.');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      await api.delete(`/events/${id}`);
      setEvents(events.filter((e) => e._id !== id));
      setActionMsg(`Event "${title}" was successfully deleted.`);
      setTimeout(() => setActionMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to delete event.');
    }
  };

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="admin-workspace">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div style={{ fontSize: '11px', fontWeight: 850, color: 'var(--text-muted)', letterSpacing: '1px', textTransform: 'uppercase' }}>
          Organizer Studio
        </div>
        <nav className="admin-sidebar-nav">
          <Link to="/admin" className="admin-nav-item active">
            ◈ Dashboard & Events
          </Link>
          <Link to="/admin/create-event" className="admin-nav-item">
            ＋ Publish Experience
          </Link>
          <Link to="/events" className="admin-nav-item">
            ↗ Customer Site
          </Link>
        </nav>
      </aside>

      {/* Main Workspace Pane */}
      <main className="admin-content-pane">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <span className="badge badge-primary">ORGANIZER STUDIO</span>
            <h1 style={{ fontSize: '32px', fontWeight: 900, marginTop: '4px', letterSpacing: '-1px' }}>
              Experience Management
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              Signed in as <strong>{user?.name}</strong> ({user?.email})
            </p>
          </div>

          <Link to="/admin/create-event" className="btn btn-primary">
            ＋ Publish New Event
          </Link>
        </div>

        {actionMsg && <div className="notice-banner success">{actionMsg}</div>}

        {dbUnavailable && (
          <div className="notice-banner error" role="alert">
            <div>
              <strong>MongoDB Offline: </strong>
              The database is currently disconnected. Please start your local MongoDB service or set <code>MONGODB_URI</code> in <code>server/.env</code>.
            </div>
            <button onClick={fetchAdminData} className="btn btn-ghost btn-small">
              ↺ Retry Connection
            </button>
          </div>
        )}

        {error && !dbUnavailable && <div className="notice-banner error">{error}</div>}

        {/* Studio Metrics */}
        <div className="admin-stat-cards">
          <div className="admin-stat-card">
            <small>Total Experiences</small>
            <strong>{events.length}</strong>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {events.filter((e) => e.isPublished).length} currently visible to customers
            </span>
          </div>

          <div className="admin-stat-card">
            <small>Active Cities</small>
            <strong>{[...new Set(events.map((e) => e.city))].length}</strong>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Across Mumbai, Delhi, Pune, Bengaluru
            </span>
          </div>

          <div className="admin-stat-card">
            <small>Admin Session</small>
            <strong style={{ fontSize: '20px', marginTop: '10px' }}>Active</strong>
            <span style={{ fontSize: '12px', color: 'var(--success)' }}>
              ● Verified JWT authorization
            </span>
          </div>
        </div>

        {/* Managed Events List */}
        <section style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 850, marginBottom: '16px' }}>
            Managed Events ({events.length})
          </h2>

          {loading ? (
            <div style={{ display: 'grid', gap: '12px' }}>
              <div className="skeleton-card" style={{ height: '80px' }}><div className="skeleton-shimmer" /></div>
              <div className="skeleton-card" style={{ height: '80px' }}><div className="skeleton-shimmer" /></div>
            </div>
          ) : events.length === 0 ? (
            <div className="empty-state-editorial">
              <p>No events found. Click "Publish New Event" to create your first experience.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {events.map((e) => (
                <div
                  key={e._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '14px 18px',
                    background: 'var(--surface-raised)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                    flexWrap: 'wrap'
                  }}
                >
                  <div
                    className={e.posterClass || 'poster-1'}
                    style={{
                      width: '60px',
                      height: '75px',
                      borderRadius: '8px',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      flexShrink: 0,
                      backgroundImage: e.posterUrl ? `url('${e.posterUrl}')` : undefined
                    }}
                  />

                  <div style={{ flex: 1, minWidth: '220px' }}>
                    <strong style={{ fontSize: '16px', display: 'block' }}>{e.title}</strong>
                    <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                      📍 {e.city} · {e.venue} ({e.layout.toUpperCase()})
                    </span>
                    <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '2px' }}>
                      📅 {formatDate(e.date)} · 🕒 {e.time} | Regular: ₹{e.regularPrice} / VIP: ₹{e.vipPrice}
                    </div>
                  </div>

                  <button
                    onClick={() => handleTogglePublish(e._id)}
                    className={`pill ${e.isPublished ? 'published' : 'draft'}`}
                    style={{ cursor: 'pointer', border: 0 }}
                    title="Click to toggle publication"
                  >
                    {e.isPublished ? '● Published' : '○ Draft'}
                  </button>

                  <button
                    onClick={() => handleDelete(e._id, e.title)}
                    className="btn btn-danger btn-small"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
