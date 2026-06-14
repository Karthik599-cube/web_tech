const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Booking = require('../models/Booking');
const Schedule = require('../models/Schedule');
const Bus = require('../models/Bus');
const Route = require('../models/Route');
const { protect, adminOnly } = require('../middleware/auth');

// All admin routes require auth + admin role
router.use(protect, adminOnly);

// @GET /api/admin/dashboard - Dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    const [
      totalUsers,
      totalBuses,
      totalRoutes,
      totalSchedules,
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      revenueData
    ] = await Promise.all([
      User.countDocuments({ role: 'user', isActive: true }),
      Bus.countDocuments({ isActive: true }),
      Route.countDocuments({ isActive: true }),
      Schedule.countDocuments({ isActive: true }),
      Booking.countDocuments(),
      Booking.countDocuments({ bookingStatus: 'confirmed' }),
      Booking.countDocuments({ bookingStatus: 'cancelled' }),
      Booking.aggregate([
        { $match: { bookingStatus: 'confirmed' } },
        { $group: { _id: null, total: { $sum: '$totalFare' } } }
      ])
    ]);

    const totalRevenue = revenueData[0]?.total || 0;

    // Monthly revenue for chart (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Booking.aggregate([
      { $match: { bookingStatus: 'confirmed', createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$totalFare' },
          bookings: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Recent bookings
    const recentBookings = await Booking.find({ bookingStatus: 'confirmed' })
      .populate({ path: 'schedule', populate: ['bus', 'route'] })
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);

    // Today's schedules
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todaySchedules = await Schedule.find({
      departureDate: { $gte: today, $lt: tomorrow },
      isActive: true
    }).populate('bus', 'busName busType').populate('route', 'source destination');

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalBuses,
        totalRoutes,
        totalSchedules,
        totalBookings,
        confirmedBookings,
        cancelledBookings,
        totalRevenue
      },
      monthlyRevenue,
      recentBookings,
      todaySchedules
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/admin/users - Get all users
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { mobile: new RegExp(search, 'i') }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await User.countDocuments(filter);
    res.json({ success: true, users, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @PUT /api/admin/users/:id/toggle - Toggle user active status
router.put('/users/:id/toggle', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/admin/revenue - Revenue reports
router.get('/revenue', async (req, res) => {
  try {
    const { from, to, groupBy = 'month' } = req.query;
    const match = { bookingStatus: 'confirmed' };
    if (from || to) {
      match.createdAt = {};
      if (from) match.createdAt.$gte = new Date(from);
      if (to) match.createdAt.$lte = new Date(to);
    }

    const groupByFields = groupBy === 'day'
      ? { year: { $year: '$createdAt' }, month: { $month: '$createdAt' }, day: { $dayOfMonth: '$createdAt' } }
      : { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } };

    const revenue = await Booking.aggregate([
      { $match: match },
      { $group: { _id: groupByFields, revenue: { $sum: '$totalFare' }, bookings: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    const totalRevenue = await Booking.aggregate([
      { $match: match },
      { $group: { _id: null, total: { $sum: '$totalFare' }, count: { $sum: 1 } } }
    ]);

    const paymentMethodBreakdown = await Booking.aggregate([
      { $match: match },
      { $group: { _id: '$paymentMethod', count: { $sum: 1 }, revenue: { $sum: '$totalFare' } } }
    ]);

    res.json({
      success: true,
      revenue,
      total: totalRevenue[0] || { total: 0, count: 0 },
      paymentMethodBreakdown
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
