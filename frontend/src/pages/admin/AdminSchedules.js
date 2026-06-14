import React, { useState, useEffect, useCallback } from 'react';
import { FaPlus, FaEdit, FaTrash, FaTimes } from 'react-icons/fa';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './AdminPages.css';

const emptyForm = { bus: '', route: '', departureDate: '', departureTime: '', arrivalTime: '', duration: '', fare: '' };

export default function AdminSchedules() {
  const [schedules, setSchedules] = useState([]);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editSch, setEditSch] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 15;

  const fetchSchedules = useCallback(async () => {
    try {
      const res = await api.get(`/schedules?page=${page}&limit=${LIMIT}`);
      setSchedules(res.data.schedules || []);
      setTotal(res.data.total || 0);
    } catch { toast.error('Failed to load schedules'); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => {
    Promise.all([
      api.get('/buses?limit=100'),
      api.get('/routes')
    ]).then(([br, rr]) => {
      setBuses(br.data.buses || []);
      setRoutes(rr.data.routes || []);
    });
    fetchSchedules();
  }, [page, fetchSchedules]);

  const openAdd = () => { setEditSch(null); setForm({ ...emptyForm, departureDate: new Date().toISOString().split('T')[0] }); setModal(true); };
  const openEdit = (s) => {
    setEditSch(s);
    setForm({ bus: s.bus?._id || '', route: s.route?._id || '', departureDate: new Date(s.departureDate).toISOString().split('T')[0], departureTime: s.departureTime, arrivalTime: s.arrivalTime, duration: s.duration, fare: s.fare });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, fare: Number(form.fare) };
    try {
      if (editSch) { await api.put(`/schedules/${editSch._id}`, payload); toast.success('Schedule updated'); }
      else { await api.post('/schedules', payload); toast.success('Schedule created'); }
      setModal(false); fetchSchedules();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (s) => {
    if (!window.confirm('Cancel this schedule?')) return;
    try { await api.delete(`/schedules/${s._id}`); toast.success('Schedule cancelled'); fetchSchedules(); }
    catch (err) { toast.error(err.message); }
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="admin-page">
      <div className="admin-toolbar">
        <span style={{ fontSize: 14, color: '#666' }}>{total} total schedules</span>
        <button className="btn btn-primary" onClick={openAdd}><FaPlus /> Add Schedule</button>
      </div>

      <div className="card">
        {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
          <>
            <table className="admin-table">
              <thead><tr><th>Bus</th><th>Route</th><th>Date</th><th>Departure</th><th>Arrival</th><th>Duration</th><th>Fare</th><th>Seats</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {schedules.map(s => (
                  <tr key={s._id}>
                    <td><div style={{ fontWeight: 600 }}>{s.bus?.busName || '—'}</div><div style={{ fontSize: 11, color: '#888' }}>{s.bus?.busType}</div></td>
                    <td>{s.route?.source} → {s.route?.destination}</td>
                    <td>{new Date(s.departureDate).toLocaleDateString()}</td>
                    <td><strong>{s.departureTime}</strong></td>
                    <td>{s.arrivalTime}</td>
                    <td>{s.duration}</td>
                    <td><strong>₹{s.fare}</strong></td>
                    <td><span style={{ color: s.availableSeats <= 5 ? '#c62828' : '#2e7d32', fontWeight: 700 }}>{s.availableSeats}</span></td>
                    <td><span className={`status-pill ${s.status === 'scheduled' ? 'confirmed' : s.status === 'cancelled' ? 'cancelled' : 'pending'}`}>{s.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => openEdit(s)} style={{ background: '#e8eeff', color: '#1a237e', width: 30, height: 30, borderRadius: 6, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}><FaEdit /></button>
                        <button onClick={() => handleDelete(s)} style={{ background: '#ffebee', color: '#c62828', width: 30, height: 30, borderRadius: 6, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}><FaTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {schedules.length === 0 && <tr><td colSpan={10} style={{ textAlign: 'center', padding: 40, color: '#888' }}>No schedules found</td></tr>}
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

      {modal && (
        <div className="admin-modal-overlay" onClick={() => setModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editSch ? 'Edit Schedule' : 'Add Schedule'}</h3>
              <button className="modal-close-btn" onClick={() => setModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="admin-modal-body">
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Bus *</label>
                    <select className="form-control" value={form.bus} onChange={e => setForm(p => ({ ...p, bus: e.target.value }))} required>
                      <option value="">Select Bus</option>
                      {buses.map(b => <option key={b._id} value={b._id}>{b.busName} ({b.busNumber})</option>)}
                    </select>
                  </div>
                  <div className="form-group"><label className="form-label">Route *</label>
                    <select className="form-control" value={form.route} onChange={e => setForm(p => ({ ...p, route: e.target.value }))} required>
                      <option value="">Select Route</option>
                      {routes.map(r => <option key={r._id} value={r._id}>{r.source} → {r.destination}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group"><label className="form-label">Departure Date *</label><input className="form-control" type="date" value={form.departureDate} onChange={e => setForm(p => ({ ...p, departureDate: e.target.value }))} required /></div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Departure Time *</label><input className="form-control" type="time" value={form.departureTime} onChange={e => setForm(p => ({ ...p, departureTime: e.target.value }))} required /></div>
                  <div className="form-group"><label className="form-label">Arrival Time *</label><input className="form-control" type="time" value={form.arrivalTime} onChange={e => setForm(p => ({ ...p, arrivalTime: e.target.value }))} required /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Duration</label><input className="form-control" placeholder="e.g. 6h 30m" value={form.duration} onChange={e => setForm(p => ({ ...p, duration: e.target.value }))} /></div>
                  <div className="form-group"><label className="form-label">Fare (₹) *</label><input className="form-control" type="number" min={1} value={form.fare} onChange={e => setForm(p => ({ ...p, fare: e.target.value }))} required /></div>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editSch ? 'Update' : 'Create Schedule'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
