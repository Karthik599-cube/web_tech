import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaArrowRight, FaCreditCard, FaMobile, FaUniversity, FaWallet, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { useBooking } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import './PassengerDetails.css';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI', icon: <FaMobile />, desc: 'Google Pay, PhonePe, Paytm' },
  { id: 'Credit Card', label: 'Credit Card', icon: <FaCreditCard />, desc: 'Visa, Mastercard, RuPay' },
  { id: 'Debit Card', label: 'Debit Card', icon: <FaCreditCard />, desc: 'All major debit cards' },
  { id: 'Net Banking', label: 'Net Banking', icon: <FaUniversity />, desc: 'All major banks' },
  { id: 'Wallet', label: 'Wallet', icon: <FaWallet />, desc: 'Paytm, Amazon Pay, etc.' }
];

export default function PassengerDetails() {
  const navigate = useNavigate();
  const { bookingData, clearBooking } = useBooking();
  const { user } = useAuth();

  const [passengers, setPassengers] = useState([]);
  const [contact, setContact] = useState({ name: '', mobile: '', email: '' });
  const [boarding, setBoarding] = useState('');
  const [dropping, setDropping] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [loading, setLoading] = useState(false);
  const [expandedPayment, setExpandedPayment] = useState(true);

  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    if (!bookingData.schedule || !bookingData.selectedSeats?.length) {
      toast.error('Please select seats first'); navigate('/search'); return;
    }
    const pax = bookingData.selectedSeats.map(s => ({
      seatNumber: s.seatNumber, name: '', age: '', gender: 'Male', idType: 'Aadhaar', idNumber: ''
    }));
    setPassengers(pax);
    if (user) setContact({ name: user.name, mobile: user.mobile, email: user.email });
  }, [bookingData.schedule, bookingData.selectedSeats, navigate, user]);

  const updatePassenger = (idx, field, val) => {
    setPassengers(prev => prev.map((p, i) => i === idx ? { ...p, [field]: val } : p));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Validate
    for (const p of passengers) {
      if (!p.name.trim() || !p.age || !p.gender) { toast.error(`Fill details for seat ${p.seatNumber}`); return; }
      if (isNaN(p.age) || p.age < 1 || p.age > 120) { toast.error(`Invalid age for seat ${p.seatNumber}`); return; }
    }
    if (!contact.name || !contact.mobile || !contact.email) { toast.error('Fill contact details'); return; }
    if (!/^[6-9]\d{9}$/.test(contact.mobile)) { toast.error('Enter valid 10-digit mobile number'); return; }

    const route = bookingData.schedule?.route;
    const boardingPoint = boarding || (route?.stops?.[0]?.boardingPoints?.[0]?.name || 'Main Stop');
    const droppingPoint = dropping || (route?.stops?.[route.stops.length - 1]?.droppingPoints?.[0]?.name || 'Main Stop');

    setLoading(true);
    try {
      const res = await api.post('/bookings', {
        scheduleId: bookingData.schedule._id,
        passengers: passengers.map(p => ({ ...p, age: Number(p.age) })),
        contactInfo: contact,
        boardingPoint,
        droppingPoint,
        paymentMethod
      });
      clearBooking();
      toast.success('Booking confirmed!');
      navigate(`/booking-confirmation/${res.data.booking.bookingId}`);
    } catch (err) {
      toast.error(err.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  if (!bookingData.schedule) return null;

  const { schedule, selectedSeats } = bookingData;
  const { route, bus } = schedule;
  const baseFare = schedule.fare * selectedSeats.length;
  const tax = Math.round(baseFare * 0.05);

  const boardingPoints = route?.stops?.[0]?.boardingPoints || [];
  const droppingPoints = route?.stops?.[route.stops.length - 1]?.droppingPoints || [];

  return (
    <div className="passenger-page">
      <div className="page-header">
        <div className="container">
          <h1>Passenger & Payment Details</h1>
          <p>{route?.source} <FaArrowRight /> {route?.destination} &nbsp;|&nbsp; {new Date(schedule.departureDate).toDateString()}</p>
        </div>
      </div>

      <div className="container pax-body">
        <form onSubmit={handleSubmit}>
          <div className="pax-layout">
            <div className="pax-main">
              {/* Passenger Forms */}
              {passengers.map((pax, idx) => (
                <div key={idx} className="pax-card card">
                  <div className="pax-card-header">
                    <FaUser />
                    <span>Passenger {idx + 1} — Seat {pax.seatNumber}</span>
                  </div>
                  <div className="card-body">
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Full Name *</label>
                        <input className="form-control" placeholder="e.g. Arjun Kumar" value={pax.name} onChange={e => updatePassenger(idx, 'name', e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Age *</label>
                        <input className="form-control" type="number" placeholder="Age" min="1" max="120" value={pax.age} onChange={e => updatePassenger(idx, 'age', e.target.value)} required />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Gender *</label>
                        <select className="form-control" value={pax.gender} onChange={e => updatePassenger(idx, 'gender', e.target.value)}>
                          <option>Male</option><option>Female</option><option>Other</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">ID Type</label>
                        <select className="form-control" value={pax.idType} onChange={e => updatePassenger(idx, 'idType', e.target.value)}>
                          <option>Aadhaar</option><option>PAN</option><option>Passport</option><option>Voter ID</option><option>Driving License</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">ID Number (Optional)</label>
                      <input className="form-control" placeholder="Enter ID number" value={pax.idNumber} onChange={e => updatePassenger(idx, 'idNumber', e.target.value)} />
                    </div>
                  </div>
                </div>
              ))}

              {/* Contact Info */}
              <div className="card">
                <div className="pax-card-header"><FaMobile /><span>Contact Information</span></div>
                <div className="card-body">
                  <div className="form-group">
                    <label className="form-label">Contact Name *</label>
                    <input className="form-control" placeholder="Contact person name" value={contact.name} onChange={e => setContact(p => ({ ...p, name: e.target.value }))} required />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Mobile Number *</label>
                      <input className="form-control" type="tel" placeholder="10-digit mobile" value={contact.mobile} onChange={e => setContact(p => ({ ...p, mobile: e.target.value }))} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email Address *</label>
                      <input className="form-control" type="email" placeholder="your@email.com" value={contact.email} onChange={e => setContact(p => ({ ...p, email: e.target.value }))} required />
                    </div>
                  </div>
                  {boardingPoints.length > 0 && (
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Boarding Point</label>
                        <select className="form-control" value={boarding} onChange={e => setBoarding(e.target.value)}>
                          <option value="">Select boarding point</option>
                          {boardingPoints.map(bp => <option key={bp.name} value={bp.name}>{bp.name} — {bp.landmark}</option>)}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Dropping Point</label>
                        <select className="form-control" value={dropping} onChange={e => setDropping(e.target.value)}>
                          <option value="">Select dropping point</option>
                          {droppingPoints.map(dp => <option key={dp.name} value={dp.name}>{dp.name} — {dp.landmark}</option>)}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment */}
              <div className="card">
                <div className="pax-card-header" onClick={() => setExpandedPayment(!expandedPayment)} style={{ cursor: 'pointer' }}>
                  <FaCreditCard /><span>Payment Method</span>
                  {expandedPayment ? <FaChevronUp style={{ marginLeft: 'auto' }} /> : <FaChevronDown style={{ marginLeft: 'auto' }} />}
                </div>
                {expandedPayment && (
                  <div className="card-body">
                    <div className="payment-options">
                      {PAYMENT_METHODS.map(pm => (
                        <label key={pm.id} className={`payment-option ${paymentMethod === pm.id ? 'selected' : ''}`}>
                          <input type="radio" name="payment" value={pm.id} checked={paymentMethod === pm.id} onChange={() => setPaymentMethod(pm.id)} />
                          <div className="payment-icon">{pm.icon}</div>
                          <div className="payment-info">
                            <strong>{pm.label}</strong>
                            <span>{pm.desc}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                    {paymentMethod === 'UPI' && (
                      <div className="form-group mt-2">
                        <label className="form-label">UPI ID</label>
                        <input className="form-control" placeholder="yourname@upi" />
                      </div>
                    )}
                    {(paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') && (
                      <div className="mt-2">
                        <div className="form-group"><label className="form-label">Card Number</label><input className="form-control" placeholder="1234 5678 9012 3456" /></div>
                        <div className="form-row">
                          <div className="form-group"><label className="form-label">Expiry</label><input className="form-control" placeholder="MM/YY" /></div>
                          <div className="form-group"><label className="form-label">CVV</label><input className="form-control" placeholder="CVV" type="password" maxLength={3} /></div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Summary */}
            <div className="pax-sidebar">
              <div className="card">
                <div className="pax-card-header"><span>Booking Summary</span></div>
                <div className="card-body">
                  <div className="summary-trip">
                    <div className="trip-point">
                      <div className="trip-dot dep" />
                      <div><strong>{route?.source}</strong><span>{schedule.departureTime}</span></div>
                    </div>
                    <div className="trip-line" />
                    <div className="trip-point">
                      <div className="trip-dot arr" />
                      <div><strong>{route?.destination}</strong><span>{schedule.arrivalTime}</span></div>
                    </div>
                  </div>
                  <div className="divider" />
                  <div className="summary-details">
                    <div className="sd-row"><span>Bus</span><strong>{bus?.busName}</strong></div>
                    <div className="sd-row"><span>Type</span><strong>{bus?.busType}</strong></div>
                    <div className="sd-row"><span>Date</span><strong>{new Date(schedule.departureDate).toDateString()}</strong></div>
                    <div className="sd-row"><span>Seats</span><strong>{selectedSeats.map(s => s.seatNumber).join(', ')}</strong></div>
                  </div>
                  <div className="divider" />
                  <div className="fare-summary">
                    <div className="fs-row"><span>Base Fare ({selectedSeats.length} seats)</span><span>₹{baseFare}</span></div>
                    <div className="fs-row"><span>Service Tax (5%)</span><span>₹{tax}</span></div>
                    <div className="fs-total"><span>Total Amount</span><span>₹{baseFare + tax}</span></div>
                  </div>
                  <button type="submit" className="confirm-btn" disabled={loading}>
                    {loading ? <><div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> Processing...</> : `Pay ₹${baseFare + tax} & Confirm`}
                  </button>
                  <p className="secure-note">🔒 100% Secure & Encrypted Payment</p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
