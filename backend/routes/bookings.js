const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Schedule = require('../models/Schedule');
const { protect, adminOnly } = require('../middleware/auth');
const { sendBookingConfirmation, sendCancellationEmail } = require('../utils/emailService');
const { generateTicketPDF } = require('../utils/pdfService');
const path = require('path');
const fs = require('fs');

// @POST /api/bookings - Create booking
router.post('/', protect, async (req, res) => {
  try {
    const { scheduleId, passengers, contactInfo, boardingPoint, droppingPoint, paymentMethod } = req.body;

    const schedule = await Schedule.findById(scheduleId).populate('bus').populate('route');
    if (!schedule) return res.status(404).json({ success: false, message: 'Schedule not found' });
    if (schedule.status === 'cancelled') return res.status(400).json({ success: false, message: 'Schedule is cancelled' });

    // Validate seats
    const requestedSeats = passengers.map(p => p.seatNumber);
    const unavailableSeats = [];

    for (const seatNum of requestedSeats) {
      const seat = schedule.seats.find(s => s.seatNumber === seatNum);
      if (!seat || seat.status !== 'available') {
        unavailableSeats.push(seatNum);
      }
    }

    if (unavailableSeats.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Seats ${unavailableSeats.join(', ')} are not available`
      });
    }

    const baseFare = schedule.fare * passengers.length;
    const serviceTax = Math.round(baseFare * 0.05);
    const totalFare = baseFare + serviceTax;

    // Create booking
    const booking = await Booking.create({
      user: req.user._id,
      schedule: scheduleId,
      passengers,
      contactInfo,
      boardingPoint,
      droppingPoint,
      baseFare,
      serviceTax,
      totalFare,
      paymentMethod,
      paymentStatus: 'completed', // Simulate payment success
      bookingStatus: 'confirmed',
      paymentId: 'PAY_' + Date.now()
    });

    // Update seat statuses in schedule
    for (const seatNum of requestedSeats) {
      const seat = schedule.seats.find(s => s.seatNumber === seatNum);
      if (seat) {
        seat.status = 'booked';
        seat.bookingId = booking._id;
        const passenger = passengers.find(p => p.seatNumber === seatNum);
        if (passenger) seat.gender = passenger.gender;
      }
    }

    schedule.availableSeats = schedule.seats.filter(s => s.status === 'available').length;
    await schedule.save();

    // Generate PDF ticket
    try {
      const { fileName } = await generateTicketPDF(booking, schedule);
      booking.pdfPath = fileName;
      await booking.save();
    } catch (pdfErr) {
      console.error('PDF generation failed:', pdfErr.message);
    }

    // Send confirmation email
    try {
      await sendBookingConfirmation(booking, schedule, req.user);
    } catch (emailErr) {
      console.error('Email failed:', emailErr.message);
    }

    await booking.populate({ path: 'schedule', populate: ['bus', 'route'] });

    res.status(201).json({
      success: true,
      message: 'Booking confirmed successfully!',
      booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/bookings/my - Get user's bookings
router.get('/my', protect, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.bookingStatus = status;

    const bookings = await Booking.find(filter)
      .populate({ path: 'schedule', populate: ['bus', 'route'] })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Booking.countDocuments(filter);
    res.json({ success: true, bookings, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/bookings/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      $or: [{ _id: req.params.id }, { bookingId: req.params.id }],
      ...(req.user.role !== 'admin' && { user: req.user._id })
    }).populate({ path: 'schedule', populate: ['bus', 'route'] })
      .populate('user', 'name email mobile');

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/bookings/:id/cancel - Cancel booking
router.post('/:id/cancel', protect, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      $or: [{ _id: req.params.id }, { bookingId: req.params.id }],
      ...(req.user.role !== 'admin' && { user: req.user._id })
    });

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.bookingStatus === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Booking already cancelled' });
    }

    const schedule = await Schedule.findById(booking.schedule).populate('bus').populate('route');

    // Calculate refund (80% within 24h, 50% within 48h, 0% otherwise)
    const hoursUntilDeparture = (schedule.departureDate - Date.now()) / (1000 * 60 * 60);
    let refundPercent = 0;
    if (hoursUntilDeparture > 48) refundPercent = 80;
    else if (hoursUntilDeparture > 24) refundPercent = 50;

    const refundAmount = Math.round(booking.totalFare * refundPercent / 100);

    booking.bookingStatus = 'cancelled';
    booking.paymentStatus = refundAmount > 0 ? 'refunded' : booking.paymentStatus;
    booking.refundAmount = refundAmount;
    booking.cancellationReason = req.body.reason || 'Cancelled by user';
    booking.cancelledAt = new Date();
    await booking.save();

    // Free up seats
    const seatNumbers = booking.passengers.map(p => p.seatNumber);
    for (const seatNum of seatNumbers) {
      const seat = schedule.seats.find(s => s.seatNumber === seatNum);
      if (seat) {
        seat.status = 'available';
        seat.bookingId = null;
        seat.gender = null;
      }
    }
    schedule.availableSeats = schedule.seats.filter(s => s.status === 'available').length;
    await schedule.save();

    try {
      await sendCancellationEmail(booking, schedule);
    } catch (e) { console.error('Cancel email failed:', e.message); }

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      refundAmount,
      booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/bookings/:id/ticket - Download PDF
router.get('/:id/ticket', protect, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      $or: [{ _id: req.params.id }, { bookingId: req.params.id }],
      user: req.user._id,
      bookingStatus: 'confirmed'
    });

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const schedule = await Schedule.findById(booking.schedule).populate('bus').populate('route');

    if (!booking.pdfPath) {
      const { fileName } = await generateTicketPDF(booking, schedule);
      booking.pdfPath = fileName;
      await booking.save();
    }

    const filePath = path.join(__dirname, '../uploads/tickets', booking.pdfPath);
    if (!fs.existsSync(filePath)) {
      const { fileName } = await generateTicketPDF(booking, schedule);
      booking.pdfPath = fileName;
      await booking.save();
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=ticket_${booking.bookingId}.pdf`);
    fs.createReadStream(path.join(__dirname, '../uploads/tickets', booking.pdfPath)).pipe(res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/bookings - Admin: All bookings
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, from, to } = req.query;
    const filter = {};
    if (status) filter.bookingStatus = status;
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }

    const bookings = await Booking.find(filter)
      .populate({ path: 'schedule', populate: ['bus', 'route'] })
      .populate('user', 'name email mobile')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Booking.countDocuments(filter);
    res.json({ success: true, bookings, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
