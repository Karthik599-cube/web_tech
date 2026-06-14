import React, { useState, useEffect } from 'react';
import { FaArrowRight, FaDownload } from 'react-icons/fa';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './AdminPages.css';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const LIMIT = 20;

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchBookings(); }, [page, statusFilter, dateFrom, dateTo]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: LIMIT });
      if (statusFilter) params.append('status', statusFilter);
      if (dateFrom) params.append('from', dateFrom);
      if (dateTo) params.append('to', dateTo);
      const res = await api.get(`/bookings?${params}`);
      setBookings(res.data.bookings || []);
      setTotal(res.data.total || 0);
    } catch { toast.error('Failed to load bookings'); }
    finally { setLoading(false); }
  };

  const handleDownload = async (booking) => {
    try {
      const res = await api.get(`/bookings/${booking.bookingId}/ticket`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a'); a.href = url;
      a.download = `ROUTEX_${booking.bookingId}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch { toast.error('Download failed'); }
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="admin-page">
      <div className="admin-toolbar">
        <div className="admin-search">
          <select className="admin-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="pending">Pending</option>
          </select>
          <input type="date" className="admin-search-input" style={{ minWidth: 0, width: 160 }} value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }} placeholder="From" />
          <input type="date" className="admin-search-input" style={{ minWidth: 0, width: 160 }} value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }} placeholder="To" />
        </div>
        <span style={{ fontSize: 14, color: '#666' }}>{total} bookings</span>
      </div>

      <div className="card">
        {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
          <>
            <table className="admin-table">
              <thead><tr><th>Booking ID</th><th>Passenger</th><th>Route</th><th>Date</th><th>Seats</th><th>Amount</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b._id}>
                    <td><span className="booking-id-cell">{b.bookingId}</span></td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{b.user?.name || b.contactInfo?.name}</div>
                      <div style={{ fontSize: 11, color: '#888' }}>{b.user?.mobile}</div>
                    </td>
                    <td style={{ fontSize: 13 }}>{b.schedule?.route?.source} <FaArrowRight style={{ fontSize: 9, color: '#ff6f00' }} /> {b.schedule?.route?.destination}</td>
                    <td style={{ fontSize: 12 }}>{new Date(b.schedule?.departureDate).toLocaleDateString()}</td>
                    <td>{b.passengers?.map(p => p.seatNumber).join(', ')}</td>
                    <td><strong>₹{b.totalFare}</strong></td>
                    <td style={{ fontSize: 12 }}>{b.paymentMethod}</td>
                    <td><span className={`status-pill ${b.bookingStatus}`}>{b.bookingStatus}</span></td>
                    <td>
                      {b.bookingStatus === 'confirmed' && (
                        <button onClick={() => handleDownload(b)} title="Download Ticket" style={{ background: '#e8eeff', color: '#1a237e', width: 30, height: 30, borderRadius: 6, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}><FaDownload /></button>
                      )}
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: '#888' }}>No bookings found</td></tr>}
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
