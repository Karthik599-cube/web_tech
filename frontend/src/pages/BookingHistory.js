import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaTicketAlt, FaBus, FaArrowRight, FaClock, FaChair, FaDownload, FaTimes, FaEye } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';
import './BookingHistory.css';

export default function BookingHistory() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [cancellingId, setCancellingId] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings/my');
      setBookings(res.data.bookings || []);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!showCancelModal) return;
    setCancellingId(showCancelModal._id);
    try {
      const res = await api.post(`/bookings/${showCancelModal._id}/cancel`, { reason: cancelReason });
      toast.success(`Booking cancelled. Refund: ₹${res.data.refundAmount}`);
      setShowCancelModal(null);
      setCancelReason('');
      fetchBookings();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  const handleDownload = async (booking) => {
    try {
      const res = await api.get(`/bookings/${booking.bookingId}/ticket`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `ROUTEX_Ticket_${booking.bookingId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Ticket downloaded!');
    } catch {
      toast.error('Failed to download ticket');
    }
  };

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.bookingStatus === filter);

  return (
    <div className="bookings-page">
      <div className="page-header">
        <div className="container">
          <h1>My Bookings</h1>
          <p>Track and manage all your bus ticket bookings</p>
        </div>
      </div>

      <div className="container bookings-body">
        {/* Filter tabs */}
        <div className="booking-tabs">
          {[
            { key: 'all', label: 'All Bookings' },
            { key: 'confirmed', label: 'Confirmed' },
            { key: 'cancelled', label: 'Cancelled' },
            { key: 'pending', label: 'Pending' }
          ].map(t => (
            <button key={t.key} className={`booking-tab ${filter === t.key ? 'active' : ''}`} onClick={() => setFilter(t.key)}>
              {t.label}
              <span className="tab-count">{t.key === 'all' ? bookings.length : bookings.filter(b => b.bookingStatus === t.key).length}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-wrap"><div className="spinner" /><p>Loading bookings...</p></div>
        ) : filtered.length === 0 ? (
          <div className="empty-bookings">
            <FaTicketAlt className="empty-icon" />
            <h3>No bookings found</h3>
            <p>You haven't made any bus bookings yet.</p>
            <Link to="/search" className="btn btn-primary">Search Buses</Link>
          </div>
        ) : (
          <div className="bookings-list">
            {filtered.map(booking => (
              <BookingCard key={booking._id} booking={booking}
                onCancel={() => setShowCancelModal(booking)}
                onDownload={() => handleDownload(booking)}
                cancelling={cancellingId === booking._id}
              />
            ))}
          </div>
        )}
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="modal-overlay" onClick={() => setShowCancelModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>Cancel Booking</h3>
            <p>Are you sure you want to cancel booking <strong>{showCancelModal.bookingId}</strong>?</p>
            <div className="refund-info">
              <p>💰 Refund Policy:</p>
              <ul>
                <li>More than 48 hrs before departure: 80% refund</li>
                <li>24–48 hrs before departure: 50% refund</li>
                <li>Less than 24 hrs before departure: No refund</li>
              </ul>
            </div>
            <div className="form-group">
              <label className="form-label">Reason for cancellation</label>
              <textarea className="form-control" rows={3} placeholder="Optional reason..." value={cancelReason} onChange={e => setCancelReason(e.target.value)} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setShowCancelModal(null)}>Keep Booking</button>
              <button className="btn btn-danger" onClick={handleCancel} disabled={cancellingId}>
                {cancellingId ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BookingCard({ booking, onCancel, onDownload, cancelling }) {
  const schedule = booking.schedule || {};
  const route = schedule.route || {};
  const bus = schedule.bus || {};
  const isConfirmed = booking.bookingStatus === 'confirmed';
  const isCancelled = booking.bookingStatus === 'cancelled';

  const depDate = schedule.departureDate ? new Date(schedule.departureDate) : null;
  const isPast = depDate && depDate < new Date();
  const canCancel = isConfirmed && !isPast;

  return (
    <div className={`booking-card ${isCancelled ? 'cancelled' : ''}`}>
      <div className="booking-card-header">
        <div className="booking-id-section">
          <FaTicketAlt />
          <span className="booking-id">{booking.bookingId}</span>
          <span className={`booking-status ${booking.bookingStatus}`}>{booking.bookingStatus}</span>
        </div>
        <div className="booking-date">{new Date(booking.createdAt).toLocaleDateString()}</div>
      </div>

      <div className="booking-card-body">
        <div className="booking-route">
          <div className="br-city">
            <strong>{route.source}</strong>
            <span>{schedule.departureTime}</span>
          </div>
          <div className="br-middle">
            <FaArrowRight />
            <span className="br-date">{depDate?.toDateString()}</span>
          </div>
          <div className="br-city right">
            <strong>{route.destination}</strong>
            <span>{schedule.arrivalTime}</span>
          </div>
        </div>

        <div className="booking-meta">
          <div className="bm-item"><FaBus /><span>{bus.busName}</span><span className="bm-badge">{bus.busType}</span></div>
          <div className="bm-item"><FaClock /><span>{schedule.duration}</span></div>
          <div className="bm-item"><FaChair /><span>{booking.passengers?.map(p => p.seatNumber).join(', ')}</span></div>
        </div>

        {isCancelled && booking.refundAmount > 0 && (
          <div className="refund-notice">Refund of ₹{booking.refundAmount} will be processed in 5-7 business days</div>
        )}
      </div>

      <div className="booking-card-footer">
        <div className="booking-fare">
          <span>Total Paid</span>
          <strong>₹{booking.totalFare}</strong>
        </div>
        <div className="booking-actions">
          <Link to={`/bookings/${booking.bookingId}`} className="action-icon-btn view-btn" title="View Details"><FaEye /></Link>
          {isConfirmed && (
            <button onClick={onDownload} className="action-icon-btn download-btn" title="Download Ticket"><FaDownload /></button>
          )}
          {canCancel && (
            <button onClick={onCancel} className="action-icon-btn cancel-btn" disabled={cancelling} title="Cancel Booking">
              {cancelling ? '...' : <FaTimes />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
