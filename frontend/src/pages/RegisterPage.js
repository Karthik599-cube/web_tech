import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBus, FaUser, FaEnvelope, FaLock, FaMobile, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './AuthPages.css';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', mobile: '', age: '', gender: 'Male' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (!/^[6-9]\d{9}$/.test(form.mobile)) { toast.error('Enter valid 10-digit mobile number'); return; }
    setLoading(true);
    try {
      const user = await register(form);
      toast.success(`Welcome to ROUTEX, ${user.name.split(' ')[0]}!`);
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card register-card">
        <div className="auth-brand">
          <FaBus />
          <div>
            <div className="auth-brand-name">ROUTEX</div>
            <div className="auth-brand-tag">Smart Bus Booking System</div>
          </div>
        </div>
        <h2>Create Account</h2>
        <p className="auth-sub">Join ROUTEX and start your journey today</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <div className="input-icon-wrap">
              <FaUser className="input-icon" />
              <input className="form-control icon-input" placeholder="Your full name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required minLength={2} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <div className="input-icon-wrap">
              <FaEnvelope className="input-icon" />
              <input className="form-control icon-input" type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Mobile Number *</label>
            <div className="input-icon-wrap">
              <FaMobile className="input-icon" />
              <input className="form-control icon-input" type="tel" placeholder="10-digit mobile number" value={form.mobile} onChange={e => setForm(p => ({ ...p, mobile: e.target.value }))} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Age</label>
              <input className="form-control" type="number" placeholder="Age" min="1" max="120" value={form.age} onChange={e => setForm(p => ({ ...p, age: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select className="form-control" value={form.gender} onChange={e => setForm(p => ({ ...p, gender: e.target.value }))}>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Password *</label>
            <div className="input-icon-wrap">
              <FaLock className="input-icon" />
              <input className="form-control icon-input" type={showPass ? 'text' : 'password'} placeholder="Min 6 characters" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required minLength={6} />
              <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>
                {showPass ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? <><div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> Creating Account...</> : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">Already have an account? <Link to="/login">Login here</Link></p>
      </div>
    </div>
  );
}
