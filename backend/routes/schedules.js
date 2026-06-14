const express = require('express');
const router = express.Router();
const Schedule = require('../models/Schedule');
const Route = require('../models/Route');
const { protect, adminOnly } = require('../middleware/auth');

// @GET /api/schedules/search - Search buses
router.get('/search', async (req, res) => {
  try {
    const { source, destination, date, busType, minFare, maxFare, departureTime } = req.query;

    if (!source || !destination || !date) {
      return res.status(400).json({ success: false, message: 'Source, destination and date are required' });
    }

    // Find matching routes
    const routes = await Route.find({
      source: new RegExp(source, 'i'),
      destination: new RegExp(destination, 'i'),
      isActive: true
    });

    if (!routes.length) {
      return res.json({ success: true, schedules: [], message: 'No routes found' });
    }

    const routeIds = routes.map(r => r._id);
    const searchDate = new Date(date);
    searchDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(searchDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const filter = {
      route: { $in: routeIds },
      departureDate: { $gte: searchDate, $lt: nextDay },
      status: { $in: ['scheduled', 'in-progress'] },
      isActive: true,
      availableSeats: { $gt: 0 }
    };

    if (minFare || maxFare) {
      filter.fare = {};
      if (minFare) filter.fare.$gte = Number(minFare);
      if (maxFare) filter.fare.$lte = Number(maxFare);
    }

    let schedules = await Schedule.find(filter)
      .populate('bus')
      .populate('route')
      .sort({ departureTime: 1 });

    // Filter by bus type if provided
    if (busType) {
      const types = busType.split(',');
      schedules = schedules.filter(s => types.includes(s.bus?.busType));
    }

    // Filter by departure time slot
    if (departureTime) {
      const slots = departureTime.split(',');
      schedules = schedules.filter(s => {
        const hour = parseInt(s.departureTime.split(':')[0]);
        return slots.some(slot => {
          if (slot === 'morning') return hour >= 6 && hour < 12;
          if (slot === 'afternoon') return hour >= 12 && hour < 17;
          if (slot === 'evening') return hour >= 17 && hour < 21;
          if (slot === 'night') return hour >= 21 || hour < 6;
          return true;
        });
      });
    }

    res.json({ success: true, schedules, total: schedules.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/schedules/:id - Get single schedule with seat layout
router.get('/:id', async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.id)
      .populate('bus')
      .populate('route');

    if (!schedule) return res.status(404).json({ success: false, message: 'Schedule not found' });
    res.json({ success: true, schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/schedules - Admin: Get all schedules
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, date } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      filter.departureDate = { $gte: d, $lt: next };
    }

    const schedules = await Schedule.find(filter)
      .populate('bus', 'busName busNumber busType')
      .populate('route', 'source destination')
      .sort({ departureDate: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Schedule.countDocuments(filter);
    res.json({ success: true, schedules, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/schedules - Admin only
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const schedule = await Schedule.create(req.body);
    await schedule.populate(['bus', 'route']);
    res.status(201).json({ success: true, message: 'Schedule created', schedule });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @PUT /api/schedules/:id - Admin only
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const schedule = await Schedule.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('bus').populate('route');
    if (!schedule) return res.status(404).json({ success: false, message: 'Schedule not found' });
    res.json({ success: true, message: 'Schedule updated', schedule });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @DELETE /api/schedules/:id - Admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const schedule = await Schedule.findByIdAndUpdate(req.params.id, { isActive: false, status: 'cancelled' }, { new: true });
    if (!schedule) return res.status(404).json({ success: false, message: 'Schedule not found' });
    res.json({ success: true, message: 'Schedule cancelled' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
