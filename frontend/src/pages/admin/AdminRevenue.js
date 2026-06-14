import React, { useState, useEffect } from 'react';
import { FaChartBar, FaRupeeSign, FaTicketAlt, FaCreditCard } from 'react-icons/fa';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './AdminPages.css';

export default function AdminRevenue() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [groupBy, setGroupBy] = useState('month');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchRevenue(); }, []);

  const fetchRevenue = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ groupBy });
      if (from) params.append('from', from);
      if (to) params.append('to', to);
      const res = await api.get(`/admin/revenue?${params}`);
      setData(res.data);
    } catch { toast.error('Failed to load revenue'); }
    finally { setLoading(false); }
  };

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div className="admin-page">
      {/* Filters */}
      <div className="admin-toolbar">
        <div className="admin-search">
          <input type="date" className="admin-search-input" style={{ width: 160 }} value={from} onChange={e => setFrom(e.target.value)} />
          <span style={{ color: '#888' }}>to</span>
          <input type="date" className="admin-search-input" style={{ width: 160 }} value={to} onChange={e => setTo(e.target.value)} />
          <select className="admin-select" value={groupBy} onChange={e => setGroupBy(e.target.value)}>
            <option value="month">Monthly</option>
            <option value="day">Daily</option>
          </select>
          <button className="btn btn-primary btn-sm" onClick={fetchRevenue}>Apply</button>
        </div>
      </div>

      {loading ? <div className="loading-wrap"><div className="spinner" /></div> : data && (
        <>
          {/* KPI cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
            <div className="stat-card" style={{ '--card-color': '#1b5e20', '--card-bg': '#e8f5e9' }}>
              <div className="stat-icon"><FaRupeeSign /></div>
              <div className="stat-info"><div className="stat-value">₹{data.total?.total?.toLocaleString('en-IN') || 0}</div><div className="stat-label">Total Revenue</div></div>
            </div>
            <div className="stat-card" style={{ '--card-color': '#1a237e', '--card-bg': '#e8eeff' }}>
              <div className="stat-icon"><FaTicketAlt /></div>
              <div className="stat-info"><div className="stat-value">{data.total?.count || 0}</div><div className="stat-label">Total Transactions</div></div>
            </div>
            <div className="stat-card" style={{ '--card-color': '#e65100', '--card-bg': '#fff3e0' }}>
              <div className="stat-icon"><FaChartBar /></div>
              <div className="stat-info"><div className="stat-value">₹{data.total?.count ? Math.round(data.total?.total / data.total?.count)?.toLocaleString('en-IN') : 0}</div><div className="stat-label">Avg per Booking</div></div>
            </div>
          </div>

          {/* Revenue Chart */}
          {data.revenue?.length > 0 && (
            <div className="card admin-section-card" style={{ marginBottom: 24 }}>
              <div className="admin-card-header"><FaChartBar /> Revenue Chart</div>
              <div className="card-body">
                <div className="revenue-chart" style={{ height: 220 }}>
                  {data.revenue.map((r, i) => {
                    const max = Math.max(...data.revenue.map(x => x.revenue));
                    const height = max > 0 ? (r.revenue / max) * 180 : 10;
                    const label = groupBy === 'day' ? `${r._id.day}/${r._id.month}` : months[r._id.month - 1];
                    return (
                      <div key={i} className="chart-bar-wrap" title={`₹${r.revenue?.toLocaleString('en-IN')}`}>
                        <div className="chart-value">₹{(r.revenue / 1000).toFixed(0)}K</div>
                        <div className="chart-bar" style={{ height: `${height}px` }} />
                        <div className="chart-label">{label}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Payment method breakdown */}
          {data.paymentMethodBreakdown?.length > 0 && (
            <div className="card admin-section-card">
              <div className="admin-card-header"><FaCreditCard /> Payment Method Breakdown</div>
              <div className="card-body">
                <table className="admin-table">
                  <thead><tr><th>Payment Method</th><th>Transactions</th><th>Revenue</th><th>Avg per Transaction</th></tr></thead>
                  <tbody>
                    {data.paymentMethodBreakdown.map((pm, i) => (
                      <tr key={i}>
                        <td><span style={{ fontWeight: 600, color: '#1a237e' }}>{pm._id}</span></td>
                        <td>{pm.count}</td>
                        <td><strong>₹{pm.revenue?.toLocaleString('en-IN')}</strong></td>
                        <td>₹{Math.round(pm.revenue / pm.count)?.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
