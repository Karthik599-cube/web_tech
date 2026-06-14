import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaCheckCircle, FaBus, FaArrowRight, FaDownload, FaTicketAlt, FaMapMarkerAlt, FaClock, FaUser, FaChair, FaHome } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';
import './BookingConfirmation.css';

export default function BookingConfirmation() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    api.get(`/bookings/${bookingId}`)
      .then(r => setBooking(r.data.booking))
      .catch(() => { toast.error('Booking not found'); navigate('/bookings'); })
      .finally(() => setLoading(false));
  }, [bookingId, navigate]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await api.get(`/bookings/${bookingId}/ticket`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `ROUTEX_Ticket_${bookingId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Ticket downloaded!');
    } catch {
      toast.error('Failed to download ticket');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <div className="loading-wrap"><div className="spinner" /><p>Loading confirmation...</p></div>;
  if (!booking) return null;

  const schedule = booking.schedule || {};
  const route = schedule.route || {};
  const bus = schedule.bus || {};

  return (
    <div className="confirmation-page">
      <div className="confirmation-hero">
        <div className="container confirm-hero-inner">
          <div className="success-icon-wrap">
            <FaCheckCircle className="success-icon" />
          </div>
          <h1>Booking Confirmed!</h1>
          <p>Your tickets have been booked successfully. Check your email for the confirmation.</p>
          <div className="booking-id-display">
            <FaTicketAlt />
            <span>Booking ID: <strong>{booking.bookingId}</strong></span>
          </div>
        </div>
      </div>

      <div className="container confirm-body">
        <div className="confirm-layout">
          <div className="confirm-main">
            {/* Journey Card */}
            <div className="card fade-in">
              <div className="confirm-section-header"><FaBus /> Journey Details</div>
              <div className="card-body">
                <div className="confirm-journey">
                  <div className="confirm-city">
                    <FaMapMarkerAlt className="dep-icon" />
                    <div>
                      <strong>{route.source}</strong>
                      <span>{schedule.departureTime}</span>
                    </div>
                  </div>
                  <div className="confirm-line">
                    <div className="confirm-duration"><FaClock size={10} />{schedule.duration}</div>
                    <FaArrowRight />
                  </div>
                  <div className="confirm-city">
                    <FaMapMarkerAlt className="arr-icon" />
                    <div>
                      <strong>{route.destination}</strong>
                      <span>{schedule.arrivalTime}</span>
                    </div>
                  </div>
                </div>
                <div className="confirm-details-grid">
                  <div className="cd-item"><span>Journey Date</span><strong>{new Date(schedule.departureDate).toDateString()}</strong></div>
                  <div className="cd-item"><span>Bus Name</span><strong>{bus.busName}</strong></div>
                  <div className="cd-item"><span>Bus Number</span><strong>{bus.busNumber}</strong></div>
                  <div className="cd-item"><span>Bus Type</span><strong>{bus.busType}</strong></div>
                  <div className="cd-item"><span>Boarding Point</span><strong>{booking.boardingPoint}</strong></div>
                  <div className="cd-item"><span>Dropping Point</span><strong>{booking.droppingPoint}</strong></div>
                </div>
              </div>
            </div>

            {/* Passengers */}
            <div className="card fade-in">
              <div className="confirm-section-header"><FaUser /> Passenger Details</div>
              <div className="card-body">
                <div className="passengers-table">
                  <div className="pt-header">
                    <span>#</span><span>Name</span><span>Age</span><span>Gender</span><span>Seat</span><span>Status</span>
                  </div>
                  {booking.passengers?.map((p, i) => (
                    <div key={i} className="pt-row">
                      <span>{i + 1}</span>
                      <span><FaUser size={10} /> {p.name}</span>
                      <span>{p.age} yrs</span>
                      <span>{p.gender}</span>
                      <span><FaChair size={10} /> {p.seatNumber}</span>
                      <span className="status-confirmed">✓ Confirmed</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="confirm-sidebar">
            <div className="card">
              <div className="confirm-section-header"><FaTicketAlt /> Payment Summary</div>
              <div className="card-body">
                <div className="payment-summary">
                  <div className="ps-row"><span>Base Fare</span><span>₹{booking.baseFare}</span></div>
                  <div className="ps-row"><span>Service Tax</span><span>₹{booking.serviceTax}</span></div>
                  {booking.discount > 0 && <div className="ps-row discount"><span>Discount</span><span>-₹{booking.discount}</span></div>}
                  <div className="ps-total"><span>Total Paid</span><span>₹{booking.totalFare}</span></div>
                  <div className="ps-method">
                    <span>Payment via {booking.paymentMethod}</span>
                    <span className="status-badge success">Paid</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="confirm-actions">
              <button onClick={handleDownload} disabled={downloading} className="action-btn download-btn">
                {downloading ? <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : <FaDownload />}
                {downloading ? 'Downloading...' : 'Download E-Ticket'}
              </button>
              <Link to="/bookings" className="action-btn history-btn">
                <FaTicketAlt /> View All Bookings
              </Link>
              <Link to="/" className="action-btn home-btn">
                <FaHome /> Back to Home
              </Link>
            </div>

            <div className="important-notes">
              <h4>Important Notes</h4>
              <ul>
                <li>Carry a valid ID proof during travel</li>
                <li>Report at the boarding point 15 mins early</li>
                <li>Show this ticket or booking ID to board</li>
                <li>Cancellation allowed up to 2 hours before departure</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
