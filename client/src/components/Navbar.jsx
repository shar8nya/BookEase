import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const CITIES = ['All Cities', 'Mumbai', 'Delhi', 'Pune', 'Bengaluru'];

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All Cities');

  const isHomeActive = location.pathname === '/' && !location.search;
  const isExploreActive = location.pathname === '/events';
  const isMyTicketsActive = location.pathname === '/my-bookings';
  const isAdminActive = location.pathname.startsWith('/admin');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/events?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/events');
    }
  };

  const handleCityChange = (e) => {
    const city = e.target.value;
    setSelectedCity(city);
    if (city === 'All Cities') {
      navigate('/events');
    } else {
      navigate(`/events?city=${encodeURIComponent(city)}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="cinematic-navbar">
      <div className="nav-container">
        {/* Left: Brand Identity & City Picker */}
        <div className="nav-brand-section">
          <Link to="/" className="cinematic-logo" title="BookEase — Event Booking">
            <span className="logo-ticket-badge">🎟️</span>
            <span className="logo-brand">Book<span className="logo-accent">Ease</span></span>
          </Link>

          {/* City Selector Dropdown */}
          <div className="nav-city-picker">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            <select value={selectedCity} onChange={handleCityChange} className="city-select-clean" aria-label="Select City">
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Center: Clean, Single-Row Primary Navigation Links */}
        <nav className="nav-links-menu" aria-label="Main Navigation">
          <Link to="/" className={`nav-item ${isHomeActive ? 'active' : ''}`}>
            Home
          </Link>
          <Link to="/events" className={`nav-item ${isExploreActive ? 'active' : ''}`}>
            Explore
          </Link>
          {isAuthenticated && !isAdmin && (
            <Link to="/my-bookings" className={`nav-item ${isMyTicketsActive ? 'active' : ''}`}>
              My Tickets
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin" className={`nav-item admin ${isAdminActive ? 'active' : ''}`}>
              Studio
            </Link>
          )}
        </nav>

        {/* Right: Quick Search, Theme Switcher & Account Controls */}
        <div className="nav-actions-section">
          <form onSubmit={handleSearchSubmit} className="nav-search-form" role="search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              placeholder="Search shows, comedy, concerts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="nav-search-input"
              aria-label="Search events"
            />
          </form>

          {/* Theme Switcher Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="theme-toggle-btn"
            title={`Switch to ${theme === 'dark' ? 'Warm Cream' : 'Deep Plum'} mode`}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          {/* User Account / Auth Actions */}
          {isAuthenticated ? (
            <div className="user-profile-controls">
              <span className={`user-badge-tag ${isAdmin ? 'admin-badge' : ''}`}>
                {isAdmin ? '👑 Admin' : `👤 ${user.name.split(' ')[0]}`}
              </span>
              <button type="button" onClick={handleLogout} className="btn btn-ghost btn-small">
                Logout
              </button>
            </div>
          ) : (
            <div className="guest-actions-group">
              <Link to="/login" className="btn btn-primary btn-small">
                Sign In
              </Link>
              <Link to="/admin/login" className="nav-admin-subtle" title="Event Organizer Portal">
                Studio
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
