import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaUsers, FaBus, FaRoute, FaTicketAlt, FaRupeeSign, FaCalendarAlt, FaArrowRight, FaChartLine, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import api from '../../services/api';
import './AdminPages.css';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;
  if (!data) return <div>Failed to load dashboard</div>;

  const { stats, recentBookings, todaySchedules, monthlyRevenue } = data;

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: <FaUsers />, color: '#1a237e', bg: '#e8eeff', link: '/admin/users' },
    { label: 'Total Buses', value: stats.totalBuses, icon: <FaBus />, color: '#1b5e20', bg: '#e8f5e9', link: '/admin/buses' },
    { label: 'Total Routes', value: stats.totalRoutes, icon: <FaRoute />, color: '#e65100', bg: '#fff3e0', link: '/admin/routes' },
    { label: 'Total Schedules', value: stats.totalSchedules, icon: <FaCalendarAlt />, color: '#4a148c', bg: '#f3e5f5', link: '/admin/schedules' },
    { label: 'Total Bookings', value: stats.totalBookings, icon: <FaTicketAlt />, color: '#0277bd', bg: '#e1f5fe', link: '/admin/bookings' },
    { label: 'Confirmed', value: stats.confirmedBookings, icon: <FaCheckCircle />, color: '#2e7d32', bg: '#e8f5e9', link: '/admin/bookings' },
    { label: 'Cancelled', value: stats.cancelledBookings, icon: <FaTimesCircle />, color: '#c62828', bg: '#ffebee', link: '/admin/bookings' },
    { label: 'Total Revenue', value: `₹${stats.totalRevenue?.toLocaleString('en-IN')}`, icon: <FaRupeeSign />, color: '#ff6f00', bg: '#fff8e1', link: '/admin/revenue' }
  ];

  return (
    <div className="admin-page">
      <div className="stats-grid">
        {statCards.map((card, i) => (
          <Link to={card.link} key={i} className="stat-card" style={{ '--card-color': card.color, '--card-bg': card.bg }}>
            <div className="stat-icon">{card.icon}</div>
            <div className="stat-info">
              <div className="stat-value">{card.value}</div>
              <div className="stat-label">{card.label}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Revenue Chart (simple bar) */}
      {monthlyRevenue?.length > 0 && (
        <div className="card admin-section-card">
          <div className="admin-card-header"><FaChartLine /> Monthly Revenue (Last 6 Months)</div>
          <div className="card-body">
            <div className="revenue-chart">
              {monthlyRevenue.slice(-6).map((m, i) => {
                const maxRev = Math.max(...monthlyRevenue.map(x => x.revenue));
                const height = maxRev > 0 ? (m.revenue / maxRev) * 160 : 10;
                const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
                return (
                  <div key={i} className="chart-bar-wrap">
                    <div className="chart-value">₹{(m.revenue / 1000).toFixed(1)}K</div>
                    <div className="chart-bar" style={{ height: `${height}px` }} />
                    <div className="chart-label">{months[m._id.month - 1]}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="admin-two-col">
        {/* Recent Bookings */}
        <div className="card admin-section-card">
          <div className="admin-card-header"><FaTicketAlt /> Recent Bookings <Link to="/admin/bookings" className="see-all">See All <FaArrowRight /></Link></div>
          <div className="card-body p-0">
            <table className="admin-table">
              <thead><tr><th>Booking ID</th><th>Passenger</th><th>Route</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {recentBookings?.slice(0, 8).map(b => (
                  <tr key={b._id}>
                    <td><span className="booking-id-cell">{b.bookingId}</span></td>
                    <td>{b.user?.name || 'N/A'}</td>
                    <td>{b.schedule?.route?.source} <FaArrowRight style={{ fontSize: 10, color: '#ff6f00' }} /> {b.schedule?.route?.destination}</td>
                    <td><strong>₹{b.totalFare}</strong></td>
                    <td><span className={`status-pill ${b.bookingStatus}`}>{b.bookingStatus}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Today's Schedules */}
        <div className="card admin-section-card">
          <div className="admin-card-header"><FaCalendarAlt /> Today's Schedules <Link to="/admin/schedules" className="see-all">See All <FaArrowRight /></Link></div>
          <div className="card-body p-0">
            {todaySchedules?.length === 0 ? (
              <div style={{ padding: 24, color: '#888', textAlign: 'center', fontSize: 14 }}>No schedules today</div>
            ) : (
              <table className="admin-table">
                <thead><tr><th>Bus</th><th>Route</th><th>Departure</th><th>Seats</th></tr></thead>
                <tbody>
                  {todaySchedules?.slice(0, 8).map(s => (
                    <tr key={s._id}>
                      <td><div style={{ fontWeight: 600, fontSize: 13 }}>{s.bus?.busName}</div><div style={{ fontSize: 11, color: '#888' }}>{s.bus?.busType}</div></td>
                      <td>{s.route?.source} → {s.route?.destination}</td>
                      <td><strong>{s.departureTime}</strong></td>
                      <td><span style={{ color: s.availableSeats <= 5 ? '#c62828' : '#2e7d32', fontWeight: 600 }}>{s.availableSeats}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
