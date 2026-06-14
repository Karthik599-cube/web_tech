import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FaBus, FaStar, FaFilter, FaWifi, FaPlug, FaSnowflake, FaArrowRight, FaClock, FaChair, FaSlidersH, FaTimes } from 'react-icons/fa';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './SearchResults.css';

const BUS_TYPES = ['AC Sleeper', 'Non-AC Sleeper', 'AC Seater', 'Non-AC Seater', 'AC Semi-Sleeper', 'Volvo AC', 'Multi-Axle'];
const TIME_SLOTS = [
  { label: 'Morning', sub: '6AM – 12PM', val: 'morning' },
  { label: 'Afternoon', sub: '12PM – 5PM', val: 'afternoon' },
  { label: 'Evening', sub: '5PM – 9PM', val: 'evening' },
  { label: 'Night', sub: '9PM – 6AM', val: 'night' }
];

export default function SearchResults() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const from = params.get('from') || '';
  const to = params.get('to') || '';
  const date = params.get('date') || '';

  const [schedules, setSchedules] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilter, setShowFilter] = useState(false);
  const [sortBy, setSortBy] = useState('departure');

  const [filters, setFilters] = useState({
    busTypes: [],
    depTimes: [],
    minPrice: '',
    maxPrice: '',
    minRating: ''
  });

  const fetchBuses = useCallback(async () => {
    if (!from || !to || !date) return;
    setLoading(true);
    try {
      const res = await api.get(`/schedules/search?source=${encodeURIComponent(from)}&destination=${encodeURIComponent(to)}&date=${date}`);
      setSchedules(res.data.schedules || []);
    } catch {
      toast.error('Failed to load buses');
    } finally {
      setLoading(false);
    }
  }, [from, to, date]);

  useEffect(() => { fetchBuses(); }, [fetchBuses]);

  useEffect(() => {
    let result = [...schedules];

    if (filters.busTypes.length > 0) result = result.filter(s => filters.busTypes.includes(s.bus?.busType));
    if (filters.depTimes.length > 0) {
      result = result.filter(s => {
        const h = parseInt(s.departureTime?.split(':')[0] || 0);
        return filters.depTimes.some(slot => {
          if (slot === 'morning') return h >= 6 && h < 12;
          if (slot === 'afternoon') return h >= 12 && h < 17;
          if (slot === 'evening') return h >= 17 && h < 21;
          if (slot === 'night') return h >= 21 || h < 6;
          return true;
        });
      });
    }
    if (filters.minPrice) result = result.filter(s => s.fare >= Number(filters.minPrice));
    if (filters.maxPrice) result = result.filter(s => s.fare <= Number(filters.maxPrice));
    if (filters.minRating) result = result.filter(s => s.bus?.rating >= Number(filters.minRating));

    // Sort
    if (sortBy === 'departure') result.sort((a, b) => a.departureTime?.localeCompare(b.departureTime));
    else if (sortBy === 'price_asc') result.sort((a, b) => a.fare - b.fare);
    else if (sortBy === 'price_desc') result.sort((a, b) => b.fare - a.fare);
    else if (sortBy === 'rating') result.sort((a, b) => (b.bus?.rating || 0) - (a.bus?.rating || 0));
    else if (sortBy === 'seats') result.sort((a, b) => b.availableSeats - a.availableSeats);

    setFiltered(result);
  }, [schedules, filters, sortBy]);

  const toggleFilter = (key, val) => {
    setFilters(prev => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter(v => v !== val) : [...prev[key], val]
    }));
  };

  const clearFilters = () => setFilters({ busTypes: [], depTimes: [], minPrice: '', maxPrice: '', minRating: '' });

  const handleSelectBus = (schedule) => {
    if (!user) { toast('Please login to book', { icon: '🔐' }); navigate('/login'); return; }
    navigate(`/seat-selection/${schedule._id}`);
  };

  const activeFilters = filters.busTypes.length + filters.depTimes.length + (filters.minPrice ? 1 : 0) + (filters.maxPrice ? 1 : 0) + (filters.minRating ? 1 : 0);

  return (
    <div className="search-results-page">
      {/* Header */}
      <div className="sr-header">
        <div className="container sr-header-inner">
          <div className="sr-route">
            <span>{from}</span>
            <FaArrowRight />
            <span>{to}</span>
          </div>
          <div className="sr-meta">
            <span>{new Date(date).toDateString()}</span>
            {!loading && <span className="sr-count">{filtered.length} buses found</span>}
          </div>
        </div>
      </div>

      <div className="container sr-body">
        {/* Sort + Filter toggle */}
        <div className="sr-toolbar">
          <div className="sort-wrap">
            <span>Sort by:</span>
            {[
              { val: 'departure', label: 'Departure' },
              { val: 'price_asc', label: 'Price ↑' },
              { val: 'price_desc', label: 'Price ↓' },
              { val: 'rating', label: 'Rating' },
              { val: 'seats', label: 'Seats' }
            ].map(s => (
              <button key={s.val} className={`sort-btn ${sortBy === s.val ? 'active' : ''}`} onClick={() => setSortBy(s.val)}>{s.label}</button>
            ))}
          </div>
          <button className="filter-toggle-btn" onClick={() => setShowFilter(!showFilter)}>
            <FaSlidersH /> Filters {activeFilters > 0 && <span className="filter-badge">{activeFilters}</span>}
          </button>
        </div>

        <div className="sr-layout">
          {/* Sidebar Filters */}
          <aside className={`filter-sidebar ${showFilter ? 'open' : ''}`}>
            <div className="filter-header">
              <h3><FaFilter /> Filters</h3>
              {activeFilters > 0 && <button onClick={clearFilters} className="clear-filters">Clear All</button>}
              <button className="filter-close" onClick={() => setShowFilter(false)}><FaTimes /></button>
            </div>

            {/* Bus Type */}
            <div className="filter-section">
              <h4>Bus Type</h4>
              {BUS_TYPES.map(t => (
                <label key={t} className="filter-check">
                  <input type="checkbox" checked={filters.busTypes.includes(t)} onChange={() => toggleFilter('busTypes', t)} />
                  <span>{t}</span>
                </label>
              ))}
            </div>

            {/* Departure Time */}
            <div className="filter-section">
              <h4>Departure Time</h4>
              {TIME_SLOTS.map(slot => (
                <label key={slot.val} className="filter-check">
                  <input type="checkbox" checked={filters.depTimes.includes(slot.val)} onChange={() => toggleFilter('depTimes', slot.val)} />
                  <span>{slot.label} <small>({slot.sub})</small></span>
                </label>
              ))}
            </div>

            {/* Price */}
            <div className="filter-section">
              <h4>Price Range (₹)</h4>
              <div className="price-inputs">
                <input type="number" placeholder="Min" value={filters.minPrice} onChange={e => setFilters(p => ({ ...p, minPrice: e.target.value }))} />
                <span>–</span>
                <input type="number" placeholder="Max" value={filters.maxPrice} onChange={e => setFilters(p => ({ ...p, maxPrice: e.target.value }))} />
              </div>
            </div>

            {/* Rating */}
            <div className="filter-section">
              <h4>Min Rating</h4>
              {[4.5, 4.0, 3.5, 3.0].map(r => (
                <label key={r} className="filter-check">
                  <input type="radio" name="rating" checked={filters.minRating === String(r)} onChange={() => setFilters(p => ({ ...p, minRating: p.minRating === String(r) ? '' : String(r) }))} />
                  <span>{'★'.repeat(Math.floor(r))} {r}+</span>
                </label>
              ))}
            </div>
          </aside>

          {/* Results */}
          <div className="sr-results">
            {loading ? (
              <div className="loading-wrap">
                <div className="spinner" />
                <p>Searching for buses...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="no-results">
                <FaBus className="no-results-icon" />
                <h3>No buses found</h3>
                <p>Try changing filters or search for a different date</p>
                <button onClick={clearFilters} className="btn btn-primary">Clear Filters</button>
              </div>
            ) : (
              filtered.map(schedule => (
                <BusCard key={schedule._id} schedule={schedule} onSelect={() => handleSelectBus(schedule)} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function BusCard({ schedule, onSelect }) {
  const bus = schedule.bus || {};
  const route = schedule.route || {};
  const amenityIcons = { 'WiFi': <FaWifi />, 'USB Charging': <FaPlug />, 'AC': <FaSnowflake /> };

  return (
    <div className="bus-card fade-in">
      <div className="bus-card-left">
        <div className="bus-header">
          <div>
            <h3 className="bus-name">{bus.busName}</h3>
            <div className="bus-type-badge">{bus.busType}</div>
          </div>
          <div className="bus-rating">
            <FaStar className="star" />
            <span>{bus.rating?.toFixed(1)}</span>
            <small>({bus.totalRatings})</small>
          </div>
        </div>

        <div className="bus-journey">
          <div className="journey-time">
            <strong>{schedule.departureTime}</strong>
            <span>{route.source}</span>
          </div>
          <div className="journey-middle">
            <div className="journey-line" />
            <div className="journey-duration"><FaClock size={10} /> {schedule.duration}</div>
            <div className="journey-line" />
          </div>
          <div className="journey-time right">
            <strong>{schedule.arrivalTime}</strong>
            <span>{route.destination}</span>
          </div>
        </div>

        <div className="bus-amenities">
          {bus.amenities?.slice(0, 5).map(a => (
            <div key={a} className="amenity-tag">
              {amenityIcons[a] || <FaChair />}
              <span>{a}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bus-card-right">
        <div className="bus-fare">
          <div className="fare-amount">₹{schedule.fare}</div>
          <div className="fare-per">per seat</div>
        </div>
        <div className={`seats-info ${schedule.availableSeats <= 5 ? 'low' : ''}`}>
          <FaChair /> {schedule.availableSeats} seats available
        </div>
        <button className="select-bus-btn" onClick={onSelect}>
          Select Seats <FaArrowRight />
        </button>
      </div>
    </div>
  );
}
