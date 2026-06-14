import React from 'react';
import { Link } from 'react-router-dom';
import { FaBus, FaHome, FaSearch } from 'react-icons/fa';

export default function NotFound() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', padding: '40px 20px', textAlign: 'center' }}>
      <div style={{ fontSize: 100, lineHeight: 1, marginBottom: 24, color: '#e0e7ff' }}>
        <FaBus />
      </div>
      <h1 style={{ fontSize: 80, fontWeight: 900, color: '#e0e7ff', lineHeight: 1, marginBottom: 8 }}>404</h1>
      <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1a237e', marginBottom: 12 }}>Page Not Found</h2>
      <p style={{ fontSize: 15, color: '#888', marginBottom: 32, maxWidth: 400, lineHeight: 1.7 }}>
        Oops! The page you're looking for seems to have missed its bus. Let's get you back on track.
      </p>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/" className="btn btn-primary btn-lg"><FaHome /> Back to Home</Link>
        <Link to="/search" className="btn btn-outline btn-lg"><FaSearch /> Search Buses</Link>
      </div>
    </div>
  );
}
