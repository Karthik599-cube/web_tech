import React, { useState } from 'react';
import { FaUser, FaLock, FaSave, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ name: user?.name || '', mobile: user?.mobile || '', age: user?.age || '', gender: user?.gender || 'Male' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState({ cur: false, new: false, con: false });
  const [loading, setLoading] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.put('/users/profile', form);
      updateUser(res.data.user);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (pwForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await api.put('/users/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="page-header">
        <div className="container">
          <h1>My Profile</h1>
          <p>Manage your personal information and account settings</p>
        </div>
      </div>

      <div className="container profile-body">
        <div className="profile-layout">
          {/* Sidebar */}
          <div className="profile-sidebar">
            <div className="profile-avatar-card">
              <div className="big-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
              <h3>{user?.name}</h3>
              <p>{user?.email}</p>
              <span className={`badge ${user?.role === 'admin' ? 'badge-accent' : 'badge-primary'}`}>{user?.role === 'admin' ? 'Administrator' : 'Traveler'}</span>
            </div>
            <div className="profile-nav">
              <button className={`pnav-btn ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}><FaUser /> Personal Info</button>
              <button className={`pnav-btn ${tab === 'password' ? 'active' : ''}`} onClick={() => setTab('password')}><FaLock /> Change Password</button>
            </div>
          </div>

          {/* Content */}
          <div className="profile-content card">
            {tab === 'profile' && (
              <form onSubmit={handleProfileSave}>
                <div className="card-body">
                  <h3 className="section-title"><FaUser /> Personal Information</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input className="form-control" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Mobile Number *</label>
                      <input className="form-control" value={form.mobile} onChange={e => setForm(p => ({ ...p, mobile: e.target.value }))} required />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Age</label>
                      <input className="form-control" type="number" min="1" max="120" value={form.age} onChange={e => setForm(p => ({ ...p, age: e.target.value }))} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Gender</label>
                      <select className="form-control" value={form.gender} onChange={e => setForm(p => ({ ...p, gender: e.target.value }))}>
                        <option>Male</option><option>Female</option><option>Other</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input className="form-control" value={user?.email} disabled style={{ background: '#f5f5f5', color: '#888' }} />
                    <span className="form-hint">Email cannot be changed</span>
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Saving...' : <><FaSave /> Save Changes</>}
                  </button>
                </div>
              </form>
            )}

            {tab === 'password' && (
              <form onSubmit={handlePasswordChange}>
                <div className="card-body">
                  <h3 className="section-title"><FaLock /> Change Password</h3>
                  {['currentPassword', 'newPassword', 'confirmPassword'].map((field, i) => {
                    const labels = ['Current Password', 'New Password', 'Confirm New Password'];
                    const keys = ['cur', 'new', 'con'];
                    return (
                      <div key={field} className="form-group">
                        <label className="form-label">{labels[i]} *</label>
                        <div style={{ position: 'relative' }}>
                          <input
                            className="form-control"
                            type={showPw[keys[i]] ? 'text' : 'password'}
                            style={{ paddingRight: 44 }}
                            value={pwForm[field]}
                            onChange={e => setPwForm(p => ({ ...p, [field]: e.target.value }))}
                            required
                          />
                          <button type="button" className="eye-btn" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)' }}
                            onClick={() => setShowPw(p => ({ ...p, [keys[i]]: !p[keys[i]] }))}>
                            {showPw[keys[i]] ? <FaEyeSlash /> : <FaEye />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Updating...' : <><FaLock /> Update Password</>}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
