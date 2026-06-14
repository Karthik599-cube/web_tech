const mongoose = require('mongoose');

const scheduledSeatSchema = new mongoose.Schema({
  seatNumber: { type: String, required: true },
  status: {
    type: String,
    enum: ['available', 'booked', 'blocked'],
    default: 'available'
  },
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
  gender: { type: String, enum: ['Male', 'Female', 'Other', null], default: null }
});

const scheduleSchema = new mongoose.Schema({
  bus: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bus',
    required: true
  },
  route: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    required: true
  },
  departureDate: {
    type: Date,
    required: true
  },
  departureTime: {
    type: String,
    required: true,
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)']
  },
  arrivalTime: {
    type: String,
    required: true,
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)']
  },
  duration: {
    type: String,
    required: true
  },
  fare: {
    type: Number,
    required: true,
    min: 1
  },
  availableSeats: {
    type: Number
  },
  seats: [scheduledSeatSchema],
  status: {
    type: String,
    enum: ['scheduled', 'in-progress', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Index for search queries
scheduleSchema.index({ route: 1, departureDate: 1 });
scheduleSchema.index({ departureDate: 1, status: 1 });

// Auto-populate seats from bus and calculate available seats
scheduleSchema.pre('save', async function(next) {
  if (this.isNew) {
    const Bus = mongoose.model('Bus');
    const bus = await Bus.findById(this.bus);
    if (bus) {
      this.seats = bus.seats.map(s => ({
        seatNumber: s.seatNumber,
        status: 'available',
        bookingId: null,
        gender: null
      }));
      this.availableSeats = bus.totalSeats;
    }
  } else {
    this.availableSeats = this.seats.filter(s => s.status === 'available').length;
  }
  next();
});

module.exports = mongoose.model('Schedule', scheduleSchema);
