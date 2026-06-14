import React, { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaTimes, FaStar } from 'react-icons/fa';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './AdminPages.css';

const AMENITIES = ['WiFi', 'USB Charging', 'Water Bottle', 'Blanket', 'Pillow', 'Reading Light', 'Snacks', 'AC', 'TV', 'Toilet'];
const BUS_TYPES = ['AC Sleeper', 'Non-AC Sleeper', 'AC Seater', 'Non-AC Seater', 'AC Semi-Sleeper', 'Volvo AC', 'Volvo Non-AC', 'Multi-Axle'];

const emptyForm = { busName: '', busNumber: '', busType: 'AC Seater', totalSeats: 40, operatorName: '', amenities: [], rating: 4.0 };

export default function AdminBuses() {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editBus, setEditBus] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchBuses(); }, []);

  const fetchBuses = async () => {
    try {
      const res = await api.get('/buses?isActive=true&limit=100');
      setBuses(res.data.buses || []);
    } catch { toast.error('Failed to load buses'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditBus(null); setForm(emptyForm); setModal(true); };
  const openEdit = (bus) => { setEditBus(bus); setForm({ busName: bus.busName, busNumber: bus.busNumber, busType: bus.busType, totalSeats: bus.totalSeats, operatorName: bus.operatorName, amenities: bus.amenities || [], rating: bus.rating }); setModal(true); };

  const toggleAmenity = (a) => setForm(p => ({ ...p, amenities: p.amenities.includes(a) ? p.amenities.filter(x => x !== a) : [...p.amenities, a] }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editBus) {
        await api.put(`/buses/${editBus._id}`, form);
        toast.success('Bus updated');
      } else {
        await api.post('/buses', form);
        toast.success('Bus created');
      }
      setModal(false);
      fetchBuses();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (bus) => {
    if (!window.confirm(`Deactivate "${bus.busName}"?`)) return;
    try {
      await api.delete(`/buses/${bus._id}`);
      toast.success('Bus deactivated');
      fetchBuses();
    } catch (err) { toast.error(err.message); }
  };

  const filtered = buses.filter(b =>
    b.busName?.toLowerCase().includes(search.toLowerCase()) ||
    b.busNumber?.toLowerCase().includes(search.toLowerCase()) ||
    b.busType?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-page">
      <div className="admin-toolbar">
        <div className="admin-search">
          <input className="admin-search-input" placeholder="Search buses..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={openAdd}><FaPlus /> Add Bus</button>
      </div>

      <div className="card">
        {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
          <table className="admin-table">
            <thead><tr><th>Bus Name</th><th>Bus Number</th><th>Type</th><th>Seats</th><th>Rating</th><th>Operator</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(bus => (
                <tr key={bus._id}>
                  <td><strong>{bus.busName}</strong></td>
                  <td><span style={{ fontFamily: 'monospace', background: '#f0f4ff', padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>{bus.busNumber}</span></td>
                  <td><span className="status-pill confirmed">{bus.busType}</span></td>
                  <td>{bus.totalSeats}</td>
                  <td><span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#f57f17' }}><FaStar />{bus.rating?.toFixed(1)}</span></td>
                  <td>{bus.operatorName}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => openEdit(bus)} className="action-icon-btn view-btn" style={{ background: '#e8eeff', color: '#1a237e', width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', fontSize: 14 }}><FaEdit /></button>
                      <button onClick={() => handleDelete(bus)} className="action-icon-btn" style={{ background: '#ffebee', color: '#c62828', width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', fontSize: 14 }}><FaTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: '#888' }}>No buses found</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="admin-modal-overlay" onClick={() => setModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editBus ? 'Edit Bus' : 'Add New Bus'}</h3>
              <button className="modal-close-btn" onClick={() => setModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="admin-modal-body">
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Bus Name *</label><input className="form-control" value={form.busName} onChange={e => setForm(p => ({ ...p, busName: e.target.value }))} required /></div>
                  <div className="form-group"><label className="form-label">Bus Number *</label><input className="form-control" value={form.busNumber} onChange={e => setForm(p => ({ ...p, busNumber: e.target.value.toUpperCase() }))} required /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Bus Type *</label><select className="form-control" value={form.busType} onChange={e => setForm(p => ({ ...p, busType: e.target.value }))}>{BUS_TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
                  <div className="form-group"><label className="form-label">Total Seats *</label><input className="form-control" type="number" min={10} max={60} value={form.totalSeats} onChange={e => setForm(p => ({ ...p, totalSeats: Number(e.target.value) }))} required /></div>
                </div>
                <div className="form-group"><label className="form-label">Operator Name *</label><input className="form-control" value={form.operatorName} onChange={e => setForm(p => ({ ...p, operatorName: e.target.value }))} required /></div>
                <div className="form-group"><label className="form-label">Rating (1–5)</label><input className="form-control" type="number" min={1} max={5} step={0.1} value={form.rating} onChange={e => setForm(p => ({ ...p, rating: Number(e.target.value) }))} /></div>
                <div className="form-group">
                  <label className="form-label">Amenities</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {AMENITIES.map(a => (
                      <label key={a} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: form.amenities.includes(a) ? '#1a237e' : '#f0f4ff', color: form.amenities.includes(a) ? 'white' : '#555', borderRadius: 20, cursor: 'pointer', fontSize: 13, fontWeight: 500, transition: 'all 0.2s', border: `1px solid ${form.amenities.includes(a) ? '#1a237e' : '#e0e7ff'}` }}>
                        <input type="checkbox" style={{ display: 'none' }} checked={form.amenities.includes(a)} onChange={() => toggleAmenity(a)} />
                        {a}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editBus ? 'Update Bus' : 'Add Bus'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
