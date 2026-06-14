import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FaBus, FaTachometerAlt, FaRoute, FaCalendarAlt, FaTicketAlt,
  FaChartBar, FaUsers, FaBars, FaTimes, FaSignOutAlt, FaHome
} from 'react-icons/fa';
import './AdminLayout.css';

const navItems = [
  { to: '/admin', icon: <FaTachometerAlt />, label: 'Dashboard' },
  { to: '/admin/buses', icon: <FaBus />, label: 'Buses' },
  { to: '/admin/routes', icon: <FaRoute />, label: 'Routes' },
  { to: '/admin/schedules', icon: <FaCalendarAlt />, label: 'Schedules' },
  { to: '/admin/bookings', icon: <FaTicketAlt />, label: 'Bookings' },
  { to: '/admin/users', icon: <FaUsers />, label: 'Users' },
  { to: '/admin/revenue', icon: <FaChartBar />, label: 'Revenue' },
];

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className={`admin-wrap ${collapsed ? 'collapsed' : ''}`}>
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <FaBus className="sidebar-logo-icon" />
            {!collapsed && (
              <div>
                <div className="sidebar-logo-name">ROUTEX</div>
                <div className="sidebar-logo-tag">Admin Panel</div>
              </div>
            )}
          </div>
          <button className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <FaBars /> : <FaTimes />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`sidebar-link ${location.pathname === item.to ? 'active' : ''}`}
              title={collapsed ? item.label : ''}
            >
              <span className="sidebar-icon">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Link to="/" className="sidebar-link" title={collapsed ? 'Main Site' : ''}>
            <span className="sidebar-icon"><FaHome /></span>
            {!collapsed && <span>Main Site</span>}
          </Link>
          <button onClick={handleLogout} className="sidebar-link sidebar-logout" title={collapsed ? 'Logout' : ''}>
            <span className="sidebar-icon"><FaSignOutAlt /></span>
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="topbar-left">
            <h2 className="admin-page-title">
              {navItems.find(n => n.to === location.pathname)?.label || 'Dashboard'}
            </h2>
          </div>
          <div className="topbar-right">
            <div className="topbar-user">
              <div className="topbar-avatar">{user?.name?.charAt(0)}</div>
              <div>
                <div className="topbar-name">{user?.name}</div>
                <div className="topbar-role">Administrator</div>
              </div>
            </div>
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
