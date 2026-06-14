const mongoose = require('mongoose');

const stopSchema = new mongoose.Schema({
  city: { type: String, required: true },
  boardingPoints: [{ name: String, address: String, landmark: String }],
  droppingPoints: [{ name: String, address: String, landmark: String }],
  arrivalOffset: { type: Number, default: 0 } // minutes from departure
});

const routeSchema = new mongoose.Schema({
  routeName: {
    type: String,
    required: true,
    trim: true
  },
  source: {
    type: String,
    required: [true, 'Source city is required'],
    trim: true
  },
  destination: {
    type: String,
    required: [true, 'Destination city is required'],
    trim: true
  },
  distance: {
    type: Number,
    required: true,
    min: 1
  },
  estimatedDuration: {
    type: Number, // in minutes
    required: true
  },
  stops: [stopSchema],
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Index for fast search
routeSchema.index({ source: 1, destination: 1 });

module.exports = mongoose.model('Route', routeSchema);
