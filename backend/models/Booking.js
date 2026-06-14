const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const passengerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true, min: 1, max: 120 },
  gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
  seatNumber: { type: String, required: true },
  idType: { type: String, enum: ['Aadhaar', 'PAN', 'Passport', 'Voter ID', 'Driving License'] },
  idNumber: { type: String }
});

const bookingSchema = new mongoose.Schema({
  bookingId: {
    type: String,
    unique: true,
    default: () => 'RX' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase()
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  schedule: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Schedule',
    required: true
  },
  passengers: [passengerSchema],
  contactInfo: {
    name: { type: String, required: true },
    mobile: { type: String, required: true },
    email: { type: String, required: true }
  },
  boardingPoint: { type: String, default: '' },
  droppingPoint: { type: String, default: '' },
  totalFare: {
    type: Number,
    required: true
  },
  baseFare: { type: Number, required: true },
  serviceTax: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Wallet']
  },
  paymentId: { type: String },
  bookingStatus: {
    type: String,
    enum: ['confirmed', 'cancelled', 'pending'],
    default: 'pending'
  },
  cancellationReason: { type: String },
  cancelledAt: { type: Date },
  refundAmount: { type: Number, default: 0 },
  pdfPath: { type: String }
}, { timestamps: true });

bookingSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
