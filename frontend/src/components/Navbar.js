import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaBus, FaBars, FaTimes, FaUser, FaTicketAlt, FaSignOutAlt, FaChevronDown, FaTachometerAlt } from 'react-icons/fa';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef();

  useEffect(() => { setMenuOpen(false); setDropOpen(false); }, [location]);

  useEffect(() => {
    const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <div className="logo-icon"><FaBus /></div>
          <div className="logo-text">
            <span className="logo-main">ROUTEX</span>
            <span className="logo-sub">Smart Bus Booking</span>
          </div>
        </Link>

        {/* Desktop links */}
        <div className="navbar-links">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
          <Link to="/search" className={`nav-link ${location.pathname === '/search' ? 'active' : ''}`}>Search Buses</Link>
          {user && <Link to="/bookings" className={`nav-link ${location.pathname === '/bookings' ? 'active' : ''}`}>My Bookings</Link>}
        </div>

        {/* Auth */}
        <div className="navbar-auth">
          {!user ? (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-accent btn-sm">Register</Link>
            </>
          ) : (
            <div className="user-dropdown" ref={dropRef}>
              <button className="user-btn" onClick={() => setDropOpen(!dropOpen)}>
                <div className="user-avatar">{user.name?.charAt(0).toUpperCase()}</div>
                <span className="user-name">{user.name.split(' ')[0]}</span>
                <FaChevronDown size={11} className={`drop-arrow ${dropOpen ? 'open' : ''}`} />
              </button>
              {dropOpen && (
                <div className="dropdown-menu">
                  <div className="dropdown-header">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                    {user.role === 'admin' && <span className="badge badge-accent">Admin</span>}
                  </div>
                  <div className="dropdown-divider" />
                  {user.role === 'admin' && (
                    <Link to="/admin" className="dropdown-item"><FaTachometerAlt /> Admin Dashboard</Link>
                  )}
                  <Link to="/profile" className="dropdown-item"><FaUser /> My Profile</Link>
                  <Link to="/bookings" className="dropdown-item"><FaTicketAlt /> My Bookings</Link>
                  <div className="dropdown-divider" />
                  <button onClick={handleLogout} className="dropdown-item danger"><FaSignOutAlt /> Logout</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="mobile-menu">
          <Link to="/" className="mobile-link">Home</Link>
          <Link to="/search" className="mobile-link">Search Buses</Link>
          {user ? (
            <>
              <Link to="/bookings" className="mobile-link">My Bookings</Link>
              <Link to="/profile" className="mobile-link">My Profile</Link>
              {user.role === 'admin' && <Link to="/admin" className="mobile-link">Admin Dashboard</Link>}
              <button onClick={handleLogout} className="mobile-link danger-link">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="mobile-link">Login</Link>
              <Link to="/register" className="mobile-link">Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
