import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/client';

const CreateEvent = () => {
  const navigate = useNavigate();

  const [citiesData, setCitiesData] = useState({});
  const [layoutsData, setLayoutsData] = useState({});
  const [loadingVenues, setLoadingVenues] = useState(true);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Music Concert');
  const [city, setCity] = useState('');
  const [venue, setVenue] = useState('');
  const [layout, setLayout] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('2 Hours');
  const [language, setLanguage] = useState('English');
  const [regularPrice, setRegularPrice] = useState(1200);
  const [vipPrice, setVipPrice] = useState(2500);
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState(null);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        const data = await api.get('/venues');
        setCitiesData(data.venues || {});
        setLayoutsData(data.layouts || {});
      } catch (err) {
        setError('Failed to load venue catalog.');
      } finally {
        setLoadingVenues(false);
      }
    };
    fetchVenues();
  }, []);

  const handleCityChange = (e) => {
    const selectedCity = e.target.value;
    setCity(selectedCity);
    setVenue('');
    setLayout('');
  };

  const handleVenueChange = (e) => {
    const selectedVenueName = e.target.value;
    setVenue(selectedVenueName);

    if (city && citiesData[city]) {
      const v = citiesData[city].find((x) => x.name === selectedVenueName);
      if (v) {
        setLayout(v.layout);
      }
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setError('Event poster must be smaller than 2 MB.');
      return;
    }

    setPosterFile(file);
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      setPosterPreview(uploadEvent.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const now = new Date();
    const scheduledDateTime = new Date(`${date}T${time}:00`);

    if (isNaN(scheduledDateTime.getTime()) || scheduledDateTime <= now) {
      setError('Event date and time must be set in the future. Past events cannot be published.');
      return;
    }

    if (Number(vipPrice) < Number(regularPrice)) {
      setError('VIP ticket price must be greater than or equal to Regular ticket price.');
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('city', city);
      formData.append('venue', venue);
      formData.append('date', date);
      formData.append('time', time);
      formData.append('duration', duration);
      formData.append('language', language);
      formData.append('regularPrice', regularPrice);
      formData.append('vipPrice', vipPrice);

      if (posterFile) {
        formData.append('poster', posterFile);
      }

      await api.post('/events', formData);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Failed to publish event.');
    } finally {
      setSubmitting(false);
    }
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="admin-workspace">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div style={{ fontSize: '11px', fontWeight: 850, color: 'var(--text-muted)', letterSpacing: '1px', textTransform: 'uppercase' }}>
          Organizer Studio
        </div>
        <nav className="admin-sidebar-nav">
          <Link to="/admin" className="admin-nav-item">
            ◈ Dashboard & Events
          </Link>
          <Link to="/admin/create-event" className="admin-nav-item active">
            ＋ Publish Experience
          </Link>
          <Link to="/events" className="admin-nav-item">
            ↗ Customer Site
          </Link>
        </nav>
      </aside>

      {/* Main Workspace Pane */}
      <main className="admin-content-pane">
        <div style={{ marginBottom: '24px' }}>
          <span className="badge badge-primary">EXPERIENCE BUILDER</span>
          <h1 style={{ fontSize: '32px', fontWeight: 900, marginTop: '4px', letterSpacing: '-1px' }}>
            Publish New Experience
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Configure venue layout, ticket pricing, and upload promotional poster artwork.
          </p>
        </div>

        {error && <div className="notice-banner error">{error}</div>}

        <section style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '32px', maxWidth: '850px', boxShadow: 'var(--shadow-sm)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '18px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                Event Title
              </label>
              <input
                type="text"
                className="input"
                placeholder="e.g. Neon Horizon Synthwave Live"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  Category
                </label>
                <select
                  className="select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  <option value="Music Concert">Music Concert</option>
                  <option value="Comedy">Comedy</option>
                  <option value="Conference">Conference</option>
                  <option value="Sports">Sports</option>
                  <option value="Theatre">Theatre</option>
                  <option value="College Events">College Events</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  City
                </label>
                <select
                  className="select"
                  value={city}
                  onChange={handleCityChange}
                  required
                  disabled={loadingVenues}
                >
                  <option value="">Select City...</option>
                  {Object.keys(citiesData).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  Venue (Synchronized)
                </label>
                <select
                  className="select"
                  value={venue}
                  onChange={handleVenueChange}
                  required
                  disabled={!city}
                >
                  <option value="">{city ? 'Choose venue...' : 'Select city first'}</option>
                  {city && citiesData[city]?.map((v) => (
                    <option key={v.name} value={v.name}>{v.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  Derived Seating Layout
                </label>
                <input
                  type="text"
                  className="input"
                  style={{ background: 'var(--surface-raised)' }}
                  value={layout ? `${layout.toUpperCase()} Layout (${layoutsData[layout]?.description || ''})` : 'Select a venue first'}
                  disabled
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  Scheduled Date
                </label>
                <input
                  type="date"
                  className="input"
                  min={todayStr}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  Start Time
                </label>
                <input
                  type="time"
                  className="input"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  Regular Seat Price (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  className="input"
                  value={regularPrice}
                  onChange={(e) => setRegularPrice(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  VIP Seat Price (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  className="input"
                  value={vipPrice}
                  onChange={(e) => setVipPrice(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                Event Poster Artwork (Multer Upload - Max 2 MB)
              </label>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '18px',
                  border: '1.5px dashed var(--border)',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--surface-raised)',
                  cursor: 'pointer'
                }}
              >
                <span style={{ fontSize: '24px', color: 'var(--primary)' }}>＋</span>
                <div>
                  <strong style={{ fontSize: '14px', display: 'block' }}>
                    {posterFile ? posterFile.name : 'Upload Poster Image'}
                  </strong>
                  <small style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                    JPEG, PNG or WebP · under 2 MB
                  </small>
                </div>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
              </label>

              {posterPreview && (
                <div style={{ marginTop: '12px' }}>
                  <img
                    src={posterPreview}
                    alt="Poster Preview"
                    style={{ width: '100%', maxHeight: '240px', objectFit: 'cover', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
                  />
                </div>
              )}
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                Description
              </label>
              <textarea
                className="textarea"
                rows="4"
                placeholder="Describe the experience, artists, and show schedule..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-large btn-full"
              disabled={submitting}
              style={{ marginTop: '12px' }}
            >
              {submitting ? 'Publishing Event...' : 'Publish Experience to Customer Site →'}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
};

export default CreateEvent;
