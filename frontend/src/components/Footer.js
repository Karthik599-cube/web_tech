import React from 'react';
import { Link } from 'react-router-dom';
import { FaBus, FaPhone, FaEnvelope, FaMapMarkerAlt, FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from 'react-icons/fa';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="container">
          <div className="footer-grid">
            {/* Brand */}
            <div className="footer-brand">
              <div className="footer-logo">
                <FaBus />
                <div>
                  <div className="footer-logo-name">ROUTEX</div>
                  <div className="footer-logo-tag">Smart Bus Booking System</div>
                </div>
              </div>
              <p className="footer-desc">
                Your trusted travel partner for safe, comfortable, and affordable bus journeys across India. Book smarter, travel better.
              </p>
              <div className="footer-social">
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><FaFacebook /></a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter"><FaTwitter /></a>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FaInstagram /></a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FaLinkedin /></a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="footer-col">
              <h4>Quick Links</h4>
              <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/search">Search Buses</Link></li>
                <li><Link to="/bookings">My Bookings</Link></li>
                <li><Link to="/profile">My Profile</Link></li>
                <li><Link to="/register">Register</Link></li>
              </ul>
            </div>

            {/* Popular Routes */}
            <div className="footer-col">
              <h4>Popular Routes</h4>
              <ul>
                <li><Link to="/search?from=Chennai&to=Bangalore">Chennai → Bangalore</Link></li>
                <li><Link to="/search?from=Mumbai&to=Pune">Mumbai → Pune</Link></li>
                <li><Link to="/search?from=Delhi&to=Jaipur">Delhi → Jaipur</Link></li>
                <li><Link to="/search?from=Bangalore&to=Mysore">Bangalore → Mysore</Link></li>
                <li><Link to="/search?from=Mumbai&to=Goa">Mumbai → Goa</Link></li>
              </ul>
            </div>

            {/* Contact */}
            <div className="footer-col">
              <h4>Contact Us</h4>
              <div className="footer-contact">
                <div className="contact-item"><FaMapMarkerAlt /><span>123, Travel Hub, Chennai - 600001, TN</span></div>
                <div className="contact-item"><FaPhone /><span>+91 9876543210</span></div>
                <div className="contact-item"><FaEnvelope /><span>support@routex.in</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© 2024 ROUTEX – Smart Bus Booking System. All rights reserved.</p>
          <div className="footer-bottom-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/refund-policy">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
