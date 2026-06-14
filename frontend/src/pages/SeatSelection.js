import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaBus, FaArrowRight, FaClock, FaChair, FaInfoCircle } from 'react-icons/fa';
import api from '../services/api';
import { useBooking } from '../context/BookingContext';
import toast from 'react-hot-toast';
import './SeatSelection.css';

export default function SeatSelection() {
  const { scheduleId } = useParams();
  const navigate = useNavigate();
  const { updateBooking } = useBooking();

  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    api.get(`/schedules/${scheduleId}`)
      .then(r => setSchedule(r.data.schedule))
      .catch(() => { toast.error('Schedule not found'); navigate('/search'); })
      .finally(() => setLoading(false));
  }, [scheduleId, navigate]);

  const toggleSeat = (seat) => {
    if (seat.status === 'booked' || seat.status === 'blocked') return;
    setSelected(prev =>
      prev.find(s => s.seatNumber === seat.seatNumber)
        ? prev.filter(s => s.seatNumber !== seat.seatNumber)
        : prev.length >= 6 ? (toast.error('Max 6 seats per booking'), prev) : [...prev, seat]
    );
  };

  const handleProceed = () => {
    if (selected.length === 0) { toast.error('Please select at least one seat'); return; }
    updateBooking({ schedule, selectedSeats: selected });
    navigate('/passenger-details');
  };

  if (loading) return <div className="loading-wrap"><div className="spinner" /><p>Loading seat layout...</p></div>;
  if (!schedule) return null;

  const { bus, route } = schedule;
  const totalFare = selected.length * schedule.fare;

  // Build seat grid rows
  const seats = schedule.seats || [];
  const rows = {};
  seats.forEach(s => {
    const row = s.seatNumber.replace(/[A-D]/g, '');
    if (!rows[row]) rows[row] = {};
    const col = s.seatNumber.replace(/[0-9]/g, '');
    rows[row][col] = s;
  });

  const getSeatClass = (seat) => {
    if (!seat) return 'seat empty';
    if (seat.status === 'booked') return 'seat booked';
    if (seat.status === 'blocked') return 'seat blocked';
    if (selected.find(s => s.seatNumber === seat.seatNumber)) return 'seat selected';
    return 'seat available';
  };

  return (
    <div className="seat-page">
      <div className="page-header">
        <div className="container">
          <h1>Select Your Seats</h1>
          <p>{route?.source} <FaArrowRight /> {route?.destination} &nbsp;|&nbsp; {new Date(schedule.departureDate).toDateString()} &nbsp;|&nbsp; {schedule.departureTime}</p>
        </div>
      </div>

      <div className="container seat-body">
        <div className="seat-layout-wrap">
          {/* Bus Info */}
          <div className="bus-info-bar">
            <div className="bus-info-item"><FaBus /><span>{bus?.busName}</span></div>
            <div className="bus-info-item"><span className="badge badge-primary">{bus?.busType}</span></div>
            <div className="bus-info-item"><FaClock /><span>{schedule.departureTime} → {schedule.arrivalTime} ({schedule.duration})</span></div>
            <div className="bus-info-item"><FaChair /><span>{schedule.availableSeats} available</span></div>
          </div>

          {/* Legend */}
          <div className="seat-legend">
            {[
              { cls: 'seat available', label: 'Available' },
              { cls: 'seat selected', label: 'Selected' },
              { cls: 'seat booked', label: 'Booked' },
              { cls: 'seat booked female', label: 'Booked (F)' }
            ].map(l => (
              <div key={l.label} className="legend-item">
                <div className={l.cls}><FaChair /></div>
                <span>{l.label}</span>
              </div>
            ))}
          </div>

          {/* Seat Grid */}
          <div className="seat-grid-container">
            <div className="bus-front"><FaBus /> Front</div>
            <div className="seat-grid">
              <div className="seat-cols-header">
                <span>A</span><span>B</span><span className="aisle-label">Aisle</span><span>C</span><span>D</span>
              </div>
              {Object.keys(rows).sort((a, b) => Number(a) - Number(b)).map(row => (
                <div key={row} className="seat-row">
                  <span className="row-label">{row}</span>
                  <div className="seats-left">
                    <div className={getSeatClass(rows[row]['A'])} onClick={() => rows[row]['A'] && toggleSeat(rows[row]['A'])} title={`Seat ${row}A`}>
                      {rows[row]['A'] && <FaChair />}
                    </div>
                    <div className={getSeatClass(rows[row]['B'])} onClick={() => rows[row]['B'] && toggleSeat(rows[row]['B'])} title={`Seat ${row}B`}>
                      {rows[row]['B'] && <FaChair />}
                    </div>
                  </div>
                  <div className="aisle" />
                  <div className="seats-right">
                    <div className={getSeatClass(rows[row]['C'])} onClick={() => rows[row]['C'] && toggleSeat(rows[row]['C'])} title={`Seat ${row}C`}>
                      {rows[row]['C'] && <FaChair />}
                    </div>
                    <div className={getSeatClass(rows[row]['D'])} onClick={() => rows[row]['D'] && toggleSeat(rows[row]['D'])} title={`Seat ${row}D`}>
                      {rows[row]['D'] && <FaChair />}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Panel */}
        <div className="seat-summary">
          <div className="summary-card">
            <h3>Booking Summary</h3>
            <div className="summary-route">
              <span>{route?.source}</span>
              <FaArrowRight />
              <span>{route?.destination}</span>
            </div>
            <div className="summary-info">
              <div className="summary-row"><span>Date</span><strong>{new Date(schedule.departureDate).toDateString()}</strong></div>
              <div className="summary-row"><span>Departure</span><strong>{schedule.departureTime}</strong></div>
              <div className="summary-row"><span>Bus</span><strong>{bus?.busName}</strong></div>
              <div className="summary-row"><span>Type</span><strong>{bus?.busType}</strong></div>
            </div>

            <div className="selected-seats-section">
              <h4>Selected Seats ({selected.length})</h4>
              {selected.length === 0 ? (
                <p className="no-seat-msg"><FaInfoCircle /> Click on green seats to select</p>
              ) : (
                <div className="selected-seats-list">
                  {selected.map(s => (
                    <span key={s.seatNumber} className="sel-seat-tag" onClick={() => toggleSeat(s)}>
                      {s.seatNumber} ×
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="fare-breakdown">
              <div className="fare-row"><span>Fare per seat</span><span>₹{schedule.fare}</span></div>
              <div className="fare-row"><span>Seats × {selected.length}</span><span>₹{schedule.fare * selected.length}</span></div>
              <div className="fare-row tax"><span>Service Tax (5%)</span><span>₹{Math.round(schedule.fare * selected.length * 0.05)}</span></div>
              <div className="fare-total">
                <span>Total</span>
                <span>₹{totalFare + Math.round(totalFare * 0.05)}</span>
              </div>
            </div>

            <button className="proceed-btn" onClick={handleProceed} disabled={selected.length === 0}>
              Proceed to Passenger Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
