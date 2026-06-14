import React, { useState, useEffect } from 'react';
import { FaSearch, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './AdminPages.css';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 20;

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchUsers(); }, [page, roleFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: LIMIT });
      if (roleFilter) params.append('role', roleFilter);
      if (search) params.append('search', search);
      const res = await api.get(`/admin/users?${params}`);
      setUsers(res.data.users || []);
      setTotal(res.data.total || 0);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchUsers(); };

  const toggleUser = async (user) => {
    try {
      const res = await api.put(`/admin/users/${user._id}/toggle`);
      toast.success(res.data.message);
      fetchUsers();
    } catch (err) { toast.error(err.message); }
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="admin-page">
      <div className="admin-toolbar">
        <form className="admin-search" onSubmit={handleSearch}>
          <input className="admin-search-input" placeholder="Search by name, email, mobile..." value={search} onChange={e => setSearch(e.target.value)} />
          <select className="admin-select" value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1); }}>
            <option value="">All Roles</option>
            <option value="user">Users</option>
            <option value="admin">Admins</option>
          </select>
          <button type="submit" className="btn btn-primary btn-sm"><FaSearch /> Search</button>
        </form>
        <span style={{ fontSize: 14, color: '#666' }}>{total} users</span>
      </div>

      <div className="card">
        {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
          <>
            <table className="admin-table">
              <thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>Role</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(user => (
                  <tr key={user._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 34, height: 34, background: '#1a237e', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
                          {user.name?.charAt(0)}
                        </div>
                        <strong>{user.name}</strong>
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: '#555' }}>{user.email}</td>
                    <td style={{ fontSize: 13 }}>{user.mobile}</td>
                    <td><span className={`status-pill ${user.role === 'admin' ? 'pending' : 'confirmed'}`}>{user.role}</span></td>
                    <td style={{ fontSize: 12, color: '#888' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td><span className={`status-pill ${user.isActive ? 'confirmed' : 'cancelled'}`}>{user.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>
                      <button onClick={() => toggleUser(user)} title={user.isActive ? 'Deactivate' : 'Activate'}
                        style={{ background: user.isActive ? '#ffebee' : '#e8f5e9', color: user.isActive ? '#c62828' : '#2e7d32', width: 32, height: 32, borderRadius: 8, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                        {user.isActive ? <FaToggleOn /> : <FaToggleOff />}
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: '#888' }}>No users found</td></tr>}
              </tbody>
            </table>
            {totalPages > 1 && (
              <div className="pagination">
                <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹</button>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(p => (
                  <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                ))}
                <button className="page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>›</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
