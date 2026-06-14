import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBus, FaSearch, FaMapMarkerAlt, FaCalendarAlt, FaArrowRight, FaStar, FaShieldAlt, FaHeadset, FaPercent, FaExchangeAlt } from 'react-icons/fa';
import api from '../services/api';
import './HomePage.css';

const POPULAR_ROUTES = [
  { from: 'Chennai', to: 'Bangalore', price: 450, duration: '6h', icon: '🌆' },
  { from: 'Mumbai', to: 'Pune', price: 350, duration: '3h', icon: '🏙️' },
  { from: 'Delhi', to: 'Jaipur', price: 300, duration: '4.5h', icon: '🏰' },
  { from: 'Bangalore', to: 'Mysore', price: 250, duration: '3h', icon: '🕌' },
  { from: 'Chennai', to: 'Hyderabad', price: 600, duration: '12h', icon: '🏛️' },
  { from: 'Mumbai', to: 'Goa', price: 900, duration: '10h', icon: '🏖️' },
  { from: 'Bangalore', to: 'Chennai', price: 450, duration: '6h', icon: '🎭' },
  { from: 'Chennai', to: 'Coimbatore', price: 580, duration: '8h', icon: '🏭' }
];

const OFFERS = [
  { code: 'FIRST20', title: '20% off on First Booking', desc: 'New users get flat 20% discount', color: '#1a237e' },
  { code: 'WEEKEND15', title: '15% Weekend Special', desc: 'Travel on weekends & save more', color: '#e65100' },
  { code: 'NIGHT10', title: '10% off Night Buses', desc: 'Save on overnight journeys', color: '#1b5e20' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [cities, setCities] = useState([]);
  const [fromSugg, setFromSugg] = useState([]);
  const [toSugg, setToSugg] = useState([]);
  const fromRef = useRef(); const toRef = useRef();

  useEffect(() => {
    api.get('/routes/cities').then(r => setCities(r.data.cities || [])).catch(() => {});
    // Default date = today
    const today = new Date();
    setDate(today.toISOString().split('T')[0]);
  }, []);

  const filterCities = (val) => cities.filter(c => c.toLowerCase().startsWith(val.toLowerCase())).slice(0, 6);

  const handleSwap = () => { setFrom(to); setTo(from); };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!from || !to || !date) return;
    navigate(`/search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}`);
  };

  const handleRouteClick = (route) => {
    const today = new Date().toISOString().split('T')[0];
    navigate(`/search?from=${encodeURIComponent(route.from)}&to=${encodeURIComponent(route.to)}&date=${today}`);
  };

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-circle c1" />
          <div className="hero-circle c2" />
          <div className="hero-circle c3" />
        </div>
        <div className="container hero-content">
          <div className="hero-text fade-in">
            <div className="hero-badge"><FaBus /> Smart Travel</div>
            <h1>India's Smartest Bus<br />Booking Platform</h1>
            <p>Book bus tickets instantly. 500+ operators, 10,000+ routes, best prices guaranteed.</p>
            <div className="hero-stats">
              <div className="stat"><strong>10K+</strong><span>Routes</span></div>
              <div className="stat-divider" />
              <div className="stat"><strong>5M+</strong><span>Happy Travelers</span></div>
              <div className="stat-divider" />
              <div className="stat"><strong>500+</strong><span>Operators</span></div>
            </div>
          </div>

          {/* Search Card */}
          <div className="search-card fade-in">
            <div className="search-card-header">
              <FaBus /> <span>Search Buses</span>
            </div>
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-inputs">
                {/* From */}
                <div className="search-field" ref={fromRef}>
                  <label><FaMapMarkerAlt className="field-icon" /> From</label>
                  <input
                    type="text"
                    placeholder="Enter source city"
                    value={from}
                    onChange={e => { setFrom(e.target.value); setFromSugg(filterCities(e.target.value)); }}
                    onFocus={() => setFromSugg(filterCities(from))}
                    onBlur={() => setTimeout(() => setFromSugg([]), 180)}
                    required
                    autoComplete="off"
                  />
                  {fromSugg.length > 0 && (
                    <div className="suggestions">
                      {fromSugg.map(c => <div key={c} className="suggestion-item" onMouseDown={() => { setFrom(c); setFromSugg([]); }}><FaMapMarkerAlt />{c}</div>)}
                    </div>
                  )}
                </div>

                {/* Swap */}
                <button type="button" className="swap-btn" onClick={handleSwap} aria-label="Swap"><FaExchangeAlt /></button>

                {/* To */}
                <div className="search-field" ref={toRef}>
                  <label><FaMapMarkerAlt className="field-icon dest" /> To</label>
                  <input
                    type="text"
                    placeholder="Enter destination city"
                    value={to}
                    onChange={e => { setTo(e.target.value); setToSugg(filterCities(e.target.value)); }}
                    onFocus={() => setToSugg(filterCities(to))}
                    onBlur={() => setTimeout(() => setToSugg([]), 180)}
                    required
                    autoComplete="off"
                  />
                  {toSugg.length > 0 && (
                    <div className="suggestions">
                      {toSugg.map(c => <div key={c} className="suggestion-item" onMouseDown={() => { setTo(c); setToSugg([]); }}><FaMapMarkerAlt />{c}</div>)}
                    </div>
                  )}
                </div>

                {/* Date */}
                <div className="search-field date-field">
                  <label><FaCalendarAlt className="field-icon" /> Journey Date</label>
                  <input
                    type="date"
                    value={date}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={e => setDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="search-btn">
                <FaSearch /> Search Buses
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            {[
              { icon: <FaShieldAlt />, title: 'Safe & Secure', desc: 'SSL encrypted payments and verified operators' },
              { icon: <FaStar />, title: 'Best Prices', desc: 'Guaranteed lowest fares with no hidden charges' },
              { icon: <FaHeadset />, title: '24/7 Support', desc: 'Round-the-clock customer assistance' },
              { icon: <FaPercent />, title: 'Great Offers', desc: 'Exclusive deals and discounts every day' },
            ].map((f, i) => (
              <div key={i} className="feature-item">
                <div className="feature-icon">{f.icon}</div>
                <h4>{f.title}</h4>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Routes */}
      <section className="popular-section">
        <div className="container">
          <div className="section-header">
            <h2>Popular Routes</h2>
            <p>Most booked routes with best prices</p>
          </div>
          <div className="routes-grid">
            {POPULAR_ROUTES.map((route, i) => (
              <div key={i} className="route-card" onClick={() => handleRouteClick(route)}>
                <div className="route-emoji">{route.icon}</div>
                <div className="route-info">
                  <div className="route-path">
                    <span className="route-city">{route.from}</span>
                    <FaArrowRight className="route-arrow" />
                    <span className="route-city">{route.to}</span>
                  </div>
                  <div className="route-meta">
                    <span className="route-duration">{route.duration}</span>
                    <span className="route-price">from ₹{route.price}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Offers */}
      <section className="offers-section">
        <div className="container">
          <div className="section-header">
            <h2>Special Offers</h2>
            <p>Exclusive deals for ROUTEX travelers</p>
          </div>
          <div className="offers-grid">
            {OFFERS.map((offer, i) => (
              <div key={i} className="offer-card" style={{ '--offer-color': offer.color }}>
                <div className="offer-top">
                  <div className="offer-code">{offer.code}</div>
                  <FaPercent className="offer-icon" />
                </div>
                <h3>{offer.title}</h3>
                <p>{offer.desc}</p>
                <button className="offer-btn">Apply Now</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container cta-inner">
          <div className="cta-text">
            <h2>Ready to Travel with ROUTEX?</h2>
            <p>Join millions of happy travelers booking with ROUTEX every day.</p>
          </div>
          <div className="cta-actions">
            <button onClick={() => document.querySelector('.search-btn')?.click()} className="btn btn-accent btn-lg">
              <FaBus /> Book Now
            </button>
            <button onClick={() => navigate('/register')} className="btn btn-outline-white btn-lg">
              Register Free
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
