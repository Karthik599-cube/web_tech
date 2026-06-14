import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaArrowLeft, FaDownload, FaUser, FaCreditCard } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function BookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    api.get(`/bookings/${id}`)
      .then(r => setBooking(r.data.booking))
      .catch(() => { toast.error('Booking not found'); navigate('/bookings'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await api.get(`/bookings/${booking.bookingId}/ticket`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `ROUTEX_Ticket_${booking.bookingId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Ticket downloaded!');
    } catch { toast.error('Download failed'); }
    finally { setDownloading(false); }
  };

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;
  if (!booking) return null;

  const schedule = booking.schedule || {};
  const route = schedule.route || {};
  const bus = schedule.bus || {};

  return (
    <div style={{ padding: '28px 0 48px' }}>
      <div className="container">
        <div style={{ marginBottom: 20 }}>
          <Link to="/bookings" style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1a237e', fontWeight: 600, fontSize: 14 }}>
            <FaArrowLeft /> Back to Bookings
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Header */}
            <div className="card">
              <div style={{ background: 'linear-gradient(135deg,#1a237e,#3949ab)', color: 'white', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 800, fontSize: 16 }}>Booking ID: {booking.bookingId}</span>
                <span className={`booking-status ${booking.bookingStatus}`} style={{ padding: '4px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', background: booking.bookingStatus === 'confirmed' ? '#e8f5e9' : '#ffebee', color: booking.bookingStatus === 'confirmed' ? '#2e7d32' : '#c62828' }}>
                  {booking.bookingStatus}
                </span>
              </div>
              <div className="card-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 20, alignItems: 'center', padding: '10px 0 20px', borderBottom: '1px solid #e0e7ff' }}>
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#1a237e' }}>{route.source}</div>
                    <div style={{ fontSize: 14, color: '#888' }}>{schedule.departureTime}</div>
                  </div>
                  <div style={{ textAlign: 'center', color: '#ff6f00' }}>
                    <div style={{ fontSize: 13, color: '#888', marginBottom: 4 }}>{schedule.duration}</div>
                    <div>→</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#1a237e' }}>{route.destination}</div>
                    <div style={{ fontSize: 14, color: '#888' }}>{schedule.arrivalTime}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, paddingTop: 16 }}>
                  {[['Journey Date', new Date(schedule.departureDate).toDateString()], ['Bus', bus.busName], ['Bus Type', bus.busType], ['Bus Number', bus.busNumber], ['Boarding', booking.boardingPoint], ['Dropping', booking.droppingPoint]].map(([l, v]) => (
                    <div key={l}><div style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>{l}</div><div style={{ fontSize: 14, fontWeight: 600, color: '#333' }}>{v}</div></div>
                  ))}
                </div>
              </div>
            </div>

            {/* Passengers */}
            <div className="card">
              <div style={{ background: 'linear-gradient(135deg,#1a237e,#3949ab)', color: 'white', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 15 }}>
                <FaUser /> Passenger Details
              </div>
              <div className="card-body">
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                  <thead><tr style={{ background: '#f0f4ff' }}>{['#', 'Name', 'Age', 'Gender', 'Seat No'].map(h => <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>)}</tr></thead>
                  <tbody>
                    {booking.passengers?.map((p, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f0f4ff' }}>
                        {[i + 1, p.name, p.age, p.gender, p.seatNumber].map((v, j) => (
                          <td key={j} style={{ padding: '12px 12px', color: '#333' }}>{v}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div style={{ background: 'linear-gradient(135deg,#1a237e,#3949ab)', color: 'white', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 15 }}>
                <FaCreditCard /> Payment Details
              </div>
              <div className="card-body">
                {[['Base Fare', `₹${booking.baseFare}`], ['Service Tax', `₹${booking.serviceTax}`]].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#555', padding: '6px 0', borderBottom: '1px solid #f0f4ff' }}>
                    <span>{l}</span><span>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 800, color: '#1a237e', padding: '12px 0 8px', borderTop: '2px solid #e0e7ff', marginTop: 4 }}>
                  <span>Total</span><span>₹{booking.totalFare}</span>
                </div>
                <div style={{ fontSize: 13, color: '#888', marginTop: 8 }}>Payment via: <strong style={{ color: '#333' }}>{booking.paymentMethod}</strong></div>
                <div style={{ fontSize: 13, marginTop: 4 }}>Status: <span style={{ color: '#2e7d32', fontWeight: 700 }}>{booking.paymentStatus}</span></div>
              </div>
            </div>

            {booking.bookingStatus === 'confirmed' && (
              <button onClick={handleDownload} disabled={downloading} className="btn btn-primary w-full">
                {downloading ? 'Downloading...' : <><FaDownload /> Download E-Ticket</>}
              </button>
            )}

            {booking.bookingStatus === 'cancelled' && booking.refundAmount > 0 && (
              <div style={{ background: '#e8f5e9', border: '1px solid #a5d6a7', borderRadius: 12, padding: 16, fontSize: 14 }}>
                <div style={{ fontWeight: 700, color: '#2e7d32', marginBottom: 6 }}>Refund Initiated</div>
                <div style={{ color: '#555' }}>Amount: <strong>₹{booking.refundAmount}</strong></div>
                <div style={{ color: '#888', fontSize: 12, marginTop: 4 }}>Expected in 5-7 business days</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
