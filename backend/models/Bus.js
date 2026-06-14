const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema({
  seatNumber: { type: String, required: true },
  type: { type: String, enum: ['window', 'aisle', 'middle'], default: 'aisle' },
  deck: { type: String, enum: ['lower', 'upper'], default: 'lower' }
});

const busSchema = new mongoose.Schema({
  busName: {
    type: String,
    required: [true, 'Bus name is required'],
    trim: true
  },
  busNumber: {
    type: String,
    required: [true, 'Bus number is required'],
    unique: true,
    uppercase: true
  },
  busType: {
    type: String,
    required: true,
    enum: ['AC Sleeper', 'Non-AC Sleeper', 'AC Seater', 'Non-AC Seater', 'AC Semi-Sleeper', 'Volvo AC', 'Volvo Non-AC', 'Multi-Axle']
  },
  totalSeats: {
    type: Number,
    required: true,
    min: 10,
    max: 60
  },
  seats: [seatSchema],
  amenities: [{
    type: String,
    enum: ['WiFi', 'USB Charging', 'Water Bottle', 'Blanket', 'Pillow', 'Reading Light', 'Snacks', 'AC', 'TV', 'Toilet']
  }],
  rating: {
    type: Number,
    default: 4.0,
    min: 1,
    max: 5
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  operatorName: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Auto-generate seats before save
busSchema.pre('save', function(next) {
  if (this.isNew && this.seats.length === 0) {
    const seats = [];
    const seatsPerRow = 4;
    const rows = Math.ceil(this.totalSeats / seatsPerRow);
    let seatCount = 0;

    for (let row = 1; row <= rows && seatCount < this.totalSeats; row++) {
      const cols = ['A', 'B', 'C', 'D'];
      cols.forEach((col, idx) => {
        if (seatCount < this.totalSeats) {
          seats.push({
            seatNumber: `${row}${col}`,
            type: (col === 'A' || col === 'D') ? 'window' : 'aisle',
            deck: 'lower'
          });
          seatCount++;
        }
      });
    }
    this.seats = seats;
  }
  next();
});

module.exports = mongoose.model('Bus', busSchema);
