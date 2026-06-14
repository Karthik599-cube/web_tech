const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const User = require('../models/User');
const Bus = require('../models/Bus');
const Route = require('../models/Route');
const Schedule = require('../models/Schedule');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/routex';

const seed = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clean existing data
    await Promise.all([
      User.deleteMany({}),
      Bus.deleteMany({}),
      Route.deleteMany({}),
      Schedule.deleteMany({})
    ]);
    console.log('🧹 Cleared existing data');

    // Seed Users
    const users = await User.create([
      { name: 'Admin User', email: 'admin@routex.in', password: 'admin123', mobile: '9876543210', role: 'admin', age: 30, gender: 'Male' },
      { name: 'Arjun Kumar', email: 'arjun@example.com', password: 'user123', mobile: '9876543211', role: 'user', age: 25, gender: 'Male' },
      { name: 'Priya Sharma', email: 'priya@example.com', password: 'user123', mobile: '9876543212', role: 'user', age: 28, gender: 'Female' },
      { name: 'Ravi Verma', email: 'ravi@example.com', password: 'user123', mobile: '9876543213', role: 'user', age: 32, gender: 'Male' }
    ]);
    console.log(`✅ ${users.length} users created`);

    // Seed Buses
    const buses = await Bus.create([
      { busName: 'KPN Travels', busNumber: 'TN01AB1234', busType: 'AC Sleeper', totalSeats: 40, operatorName: 'KPN Travels Pvt Ltd', amenities: ['WiFi', 'USB Charging', 'Blanket', 'Pillow', 'Water Bottle'], rating: 4.5, totalRatings: 320 },
      { busName: 'Orange Tours', busNumber: 'TN02CD5678', busType: 'Volvo AC', totalSeats: 45, operatorName: 'Orange Tours & Travels', amenities: ['WiFi', 'AC', 'USB Charging', 'Snacks'], rating: 4.3, totalRatings: 210 },
      { busName: 'SRS Travels', busNumber: 'KA03EF9012', busType: 'Non-AC Seater', totalSeats: 54, operatorName: 'SRS Travels', amenities: ['Water Bottle'], rating: 3.8, totalRatings: 150 },
      { busName: 'Parveen Travels', busNumber: 'TN04GH3456', busType: 'AC Semi-Sleeper', totalSeats: 42, operatorName: 'Parveen Travels', amenities: ['AC', 'USB Charging', 'Water Bottle'], rating: 4.1, totalRatings: 280 },
      { busName: 'VRL Travels', busNumber: 'KA05IJ7890', busType: 'Multi-Axle', totalSeats: 52, operatorName: 'VRL Travels Pvt Ltd', amenities: ['WiFi', 'AC', 'USB Charging', 'TV', 'Blanket'], rating: 4.6, totalRatings: 450 },
      { busName: 'Kallada Travels', busNumber: 'KL06KL1234', busType: 'AC Sleeper', totalSeats: 36, operatorName: 'Kallada Travels', amenities: ['AC', 'Blanket', 'Pillow', 'Water Bottle'], rating: 4.2, totalRatings: 190 },
      { busName: 'KSRTC Express', busNumber: 'KA07MN5678', busType: 'Non-AC Seater', totalSeats: 56, operatorName: 'KSRTC', amenities: [], rating: 3.5, totalRatings: 600 },
      { busName: 'Greenline Travels', busNumber: 'AP08OP9012', busType: 'Volvo AC', totalSeats: 44, operatorName: 'Greenline Travels', amenities: ['WiFi', 'AC', 'USB Charging', 'Water Bottle', 'Snacks'], rating: 4.4, totalRatings: 175 }
    ]);
    console.log(`✅ ${buses.length} buses created`);

    // Seed Routes
    const routes = await Route.create([
      {
        routeName: 'Chennai to Bangalore',
        source: 'Chennai',
        destination: 'Bangalore',
        distance: 350,
        estimatedDuration: 360,
        stops: [
          { city: 'Chennai', boardingPoints: [{ name: 'Koyambedu Bus Stand', address: 'Koyambedu, Chennai', landmark: 'Near Metro Station' }, { name: 'Tambaram', address: 'Tambaram, Chennai', landmark: 'Railway Station' }], droppingPoints: [], arrivalOffset: 0 },
          { city: 'Bangalore', boardingPoints: [], droppingPoints: [{ name: 'Majestic Bus Stand', address: 'Gubbi Thotadappa Rd, Bangalore', landmark: 'City Center' }, { name: 'Silk Board', address: 'Silk Board Junction, Bangalore', landmark: 'Near Forum Mall' }], arrivalOffset: 360 }
        ]
      },
      {
        routeName: 'Bangalore to Chennai',
        source: 'Bangalore',
        destination: 'Chennai',
        distance: 350,
        estimatedDuration: 360,
        stops: [
          { city: 'Bangalore', boardingPoints: [{ name: 'Majestic Bus Stand', address: 'Gubbi Thotadappa Rd', landmark: 'City Center' }, { name: 'Shivajinagar', address: 'Shivajinagar, Bangalore', landmark: 'Near Palace' }], droppingPoints: [], arrivalOffset: 0 },
          { city: 'Chennai', boardingPoints: [], droppingPoints: [{ name: 'Koyambedu Bus Stand', address: 'Koyambedu, Chennai', landmark: 'Metro Station' }, { name: 'Tambaram', address: 'Tambaram, Chennai', landmark: 'Railway Station' }], arrivalOffset: 360 }
        ]
      },
      {
        routeName: 'Chennai to Hyderabad',
        source: 'Chennai',
        destination: 'Hyderabad',
        distance: 630,
        estimatedDuration: 720,
        stops: [
          { city: 'Chennai', boardingPoints: [{ name: 'Koyambedu', address: 'Koyambedu', landmark: 'Bus Stand' }], droppingPoints: [], arrivalOffset: 0 },
          { city: 'Hyderabad', boardingPoints: [], droppingPoints: [{ name: 'Jubilee Bus Stand', address: 'Jubilee Hills, Hyderabad', landmark: 'Near HITEC City' }], arrivalOffset: 720 }
        ]
      },
      {
        routeName: 'Mumbai to Pune',
        source: 'Mumbai',
        destination: 'Pune',
        distance: 150,
        estimatedDuration: 180,
        stops: [
          { city: 'Mumbai', boardingPoints: [{ name: 'Dadar Bus Stand', address: 'Dadar, Mumbai', landmark: 'Shivaji Park' }, { name: 'Vashi', address: 'Vashi, Navi Mumbai', landmark: 'Railway Station' }], droppingPoints: [], arrivalOffset: 0 },
          { city: 'Pune', boardingPoints: [], droppingPoints: [{ name: 'Swargate Bus Stand', address: 'Swargate, Pune', landmark: 'Main Stand' }, { name: 'Shivajinagar', address: 'Shivajinagar, Pune', landmark: 'Near Station' }], arrivalOffset: 180 }
        ]
      },
      {
        routeName: 'Delhi to Jaipur',
        source: 'Delhi',
        destination: 'Jaipur',
        distance: 280,
        estimatedDuration: 270,
        stops: [
          { city: 'Delhi', boardingPoints: [{ name: 'ISBT Kashmere Gate', address: 'Kashmere Gate, Delhi', landmark: 'Metro Station' }, { name: 'Dhaula Kuan', address: 'Dhaula Kuan, Delhi', landmark: 'NH8' }], droppingPoints: [], arrivalOffset: 0 },
          { city: 'Jaipur', boardingPoints: [], droppingPoints: [{ name: 'Sindhi Camp', address: 'Sindhi Camp, Jaipur', landmark: 'Main Bus Stand' }, { name: 'Mansarovar', address: 'Mansarovar, Jaipur', landmark: 'Metro Station' }], arrivalOffset: 270 }
        ]
      },
      {
        routeName: 'Chennai to Coimbatore',
        source: 'Chennai',
        destination: 'Coimbatore',
        distance: 500,
        estimatedDuration: 480,
        stops: [
          { city: 'Chennai', boardingPoints: [{ name: 'Koyambedu', address: 'Koyambedu, Chennai', landmark: 'Bus Stand' }], droppingPoints: [], arrivalOffset: 0 },
          { city: 'Coimbatore', boardingPoints: [], droppingPoints: [{ name: 'Gandhipuram Bus Stand', address: 'Gandhipuram, Coimbatore', landmark: 'Main Stand' }], arrivalOffset: 480 }
        ]
      },
      {
        routeName: 'Bangalore to Mysore',
        source: 'Bangalore',
        destination: 'Mysore',
        distance: 145,
        estimatedDuration: 180,
        stops: [
          { city: 'Bangalore', boardingPoints: [{ name: 'Majestic', address: 'Majestic, Bangalore', landmark: 'Bus Stand' }], droppingPoints: [], arrivalOffset: 0 },
          { city: 'Mysore', boardingPoints: [], droppingPoints: [{ name: 'Mysore Bus Stand', address: 'Central, Mysore', landmark: 'Main Stand' }], arrivalOffset: 180 }
        ]
      },
      {
        routeName: 'Mumbai to Goa',
        source: 'Mumbai',
        destination: 'Goa',
        distance: 590,
        estimatedDuration: 600,
        stops: [
          { city: 'Mumbai', boardingPoints: [{ name: 'Borivali', address: 'Borivali, Mumbai', landmark: 'Railway Station' }, { name: 'Dadar', address: 'Dadar, Mumbai', landmark: 'Bus Stop' }], droppingPoints: [], arrivalOffset: 0 },
          { city: 'Goa', boardingPoints: [], droppingPoints: [{ name: 'Panaji Bus Stand', address: 'Panaji, Goa', landmark: 'Main Stand' }, { name: 'Mapusa', address: 'Mapusa, Goa', landmark: 'Market' }], arrivalOffset: 600 }
        ]
      }
    ]);
    console.log(`✅ ${routes.length} routes created`);

    // Generate schedules for next 7 days
    const scheduleData = [];
    const today = new Date();

    const routeBusMap = [
      { routeIdx: 0, busIdx: 0, depTime: '06:00', arrTime: '12:00', fare: 750 },
      { routeIdx: 0, busIdx: 1, depTime: '09:00', arrTime: '15:30', fare: 950 },
      { routeIdx: 0, busIdx: 3, depTime: '14:00', arrTime: '20:30', fare: 650 },
      { routeIdx: 0, busIdx: 2, depTime: '21:00', arrTime: '05:00', fare: 450 },
      { routeIdx: 1, busIdx: 4, depTime: '07:00', arrTime: '13:30', fare: 1100 },
      { routeIdx: 1, busIdx: 5, depTime: '22:00', arrTime: '04:30', fare: 800 },
      { routeIdx: 2, busIdx: 0, depTime: '20:00', arrTime: '08:00', fare: 1200 },
      { routeIdx: 2, busIdx: 6, depTime: '18:00', arrTime: '06:00', fare: 600 },
      { routeIdx: 3, busIdx: 1, depTime: '07:30', arrTime: '10:30', fare: 350 },
      { routeIdx: 3, busIdx: 7, depTime: '16:00', arrTime: '19:00', fare: 500 },
      { routeIdx: 4, busIdx: 4, depTime: '06:30', arrTime: '11:00', fare: 450 },
      { routeIdx: 4, busIdx: 2, depTime: '22:30', arrTime: '03:00', fare: 300 },
      { routeIdx: 5, busIdx: 3, depTime: '19:00', arrTime: '03:00', fare: 700 },
      { routeIdx: 5, busIdx: 5, depTime: '07:00', arrTime: '15:00', fare: 580 },
      { routeIdx: 6, busIdx: 6, depTime: '06:00', arrTime: '09:00', fare: 250 },
      { routeIdx: 6, busIdx: 7, depTime: '10:30', arrTime: '13:30', fare: 380 },
      { routeIdx: 7, busIdx: 0, depTime: '18:00', arrTime: '04:00', fare: 1500 },
      { routeIdx: 7, busIdx: 4, depTime: '21:00', arrTime: '07:00', fare: 1800 }
    ];

    for (let day = 0; day < 7; day++) {
      const date = new Date(today);
      date.setDate(date.getDate() + day);
      date.setHours(0, 0, 0, 0);

      for (const item of routeBusMap) {
        scheduleData.push({
          bus: buses[item.busIdx]._id,
          route: routes[item.routeIdx]._id,
          departureDate: date,
          departureTime: item.depTime,
          arrivalTime: item.arrTime,
          duration: calculateDuration(item.depTime, item.arrTime),
          fare: item.fare,
          status: 'scheduled'
        });
      }
    }

    const schedules = await Schedule.create(scheduleData);
    console.log(`✅ ${schedules.length} schedules created (${scheduleData.length / routeBusMap.length} days × ${routeBusMap.length} routes)`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('   Admin: admin@routex.in / admin123');
    console.log('   User:  arjun@example.com / user123');
    console.log('\n🚀 Start the server: npm run dev');
  } catch (error) {
    console.error('❌ Seed failed:', error);
  } finally {
    await mongoose.disconnect();
  }
};

function calculateDuration(dep, arr) {
  const [dh, dm] = dep.split(':').map(Number);
  let [ah, am] = arr.split(':').map(Number);
  if (ah < dh) ah += 24;
  const totalMins = (ah * 60 + am) - (dh * 60 + dm);
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${h}h ${m > 0 ? m + 'm' : ''}`.trim();
}

seed();
