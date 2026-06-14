import React, { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaTimes } from 'react-icons/fa';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './AdminPages.css';

const emptyForm = { routeName: '', source: '', destination: '', distance: '', estimatedDuration: '' };

export default function AdminRoutes() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editRoute, setEditRoute] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchRoutes(); }, []);

  const fetchRoutes = async () => {
    try {
      const res = await api.get('/routes?isActive=all');
      setRoutes(res.data.routes || []);
    } catch { toast.error('Failed to load routes'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditRoute(null); setForm(emptyForm); setModal(true); };
  const openEdit = (r) => { setEditRoute(r); setForm({ routeName: r.routeName, source: r.source, destination: r.destination, distance: r.distance, estimatedDuration: r.estimatedDuration }); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, distance: Number(form.distance), estimatedDuration: Number(form.estimatedDuration) };
    try {
      if (editRoute) { await api.put(`/routes/${editRoute._id}`, payload); toast.success('Route updated'); }
      else { await api.post('/routes', payload); toast.success('Route created'); }
      setModal(false); fetchRoutes();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (route) => {
    if (!window.confirm(`Deactivate route "${route.routeName}"?`)) return;
    try { await api.delete(`/routes/${route._id}`); toast.success('Route deactivated'); fetchRoutes(); }
    catch (err) { toast.error(err.message); }
  };

  const filtered = routes.filter(r =>
    r.source?.toLowerCase().includes(search.toLowerCase()) ||
    r.destination?.toLowerCase().includes(search.toLowerCase()) ||
    r.routeName?.toLowerCase().includes(search.toLowerCase())
  );

  const formatDuration = (mins) => {
    const h = Math.floor(mins / 60), m = mins % 60;
    return `${h}h${m ? ` ${m}m` : ''}`;
  };

  return (
    <div className="admin-page">
      <div className="admin-toolbar">
        <input className="admin-search-input" placeholder="Search routes..." value={search} onChange={e => setSearch(e.target.value)} />
        <button className="btn btn-primary" onClick={openAdd}><FaPlus /> Add Route</button>
      </div>

      <div className="card">
        {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
          <table className="admin-table">
            <thead><tr><th>Route Name</th><th>Source</th><th>Destination</th><th>Distance</th><th>Duration</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(route => (
                <tr key={route._id}>
                  <td><strong>{route.routeName}</strong></td>
                  <td>{route.source}</td>
                  <td>{route.destination}</td>
                  <td>{route.distance} km</td>
                  <td>{formatDuration(route.estimatedDuration)}</td>
                  <td><span className={`status-pill ${route.isActive ? 'confirmed' : 'cancelled'}`}>{route.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => openEdit(route)} style={{ background: '#e8eeff', color: '#1a237e', width: 32, height: 32, borderRadius: 8, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}><FaEdit /></button>
                      <button onClick={() => handleDelete(route)} style={{ background: '#ffebee', color: '#c62828', width: 32, height: 32, borderRadius: 8, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}><FaTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: '#888' }}>No routes found</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="admin-modal-overlay" onClick={() => setModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editRoute ? 'Edit Route' : 'Add New Route'}</h3>
              <button className="modal-close-btn" onClick={() => setModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="admin-modal-body">
                <div className="form-group"><label className="form-label">Route Name *</label><input className="form-control" placeholder="e.g. Chennai to Bangalore" value={form.routeName} onChange={e => setForm(p => ({ ...p, routeName: e.target.value }))} required /></div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Source City *</label><input className="form-control" placeholder="From city" value={form.source} onChange={e => setForm(p => ({ ...p, source: e.target.value }))} required /></div>
                  <div className="form-group"><label className="form-label">Destination City *</label><input className="form-control" placeholder="To city" value={form.destination} onChange={e => setForm(p => ({ ...p, destination: e.target.value }))} required /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Distance (km) *</label><input className="form-control" type="number" min={1} placeholder="e.g. 350" value={form.distance} onChange={e => setForm(p => ({ ...p, distance: e.target.value }))} required /></div>
                  <div className="form-group"><label className="form-label">Duration (minutes) *</label><input className="form-control" type="number" min={1} placeholder="e.g. 360 for 6h" value={form.estimatedDuration} onChange={e => setForm(p => ({ ...p, estimatedDuration: e.target.value }))} required /></div>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editRoute ? 'Update Route' : 'Add Route'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
