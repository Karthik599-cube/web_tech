const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

const sendBookingConfirmation = async (booking, schedule, user) => {
  if (!process.env.EMAIL_USER) return; // Skip if email not configured

  const transporter = createTransporter();
  const passengers = booking.passengers.map(p =>
    `<tr><td>${p.name}</td><td>${p.age}</td><td>${p.gender}</td><td>${p.seatNumber}</td></tr>`
  ).join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head><style>
      body { font-family: Arial, sans-serif; color: #333; }
      .header { background: linear-gradient(135deg, #1a237e, #0d47a1); color: white; padding: 20px; text-align: center; }
      .logo { font-size: 28px; font-weight: bold; letter-spacing: 3px; }
      .tagline { font-size: 12px; opacity: 0.8; }
      .content { padding: 20px; }
      .booking-id { background: #e3f2fd; border-left: 4px solid #1565c0; padding: 15px; margin: 15px 0; border-radius: 4px; }
      .detail-box { background: #f5f5f5; border-radius: 8px; padding: 15px; margin: 10px 0; }
      table { width: 100%; border-collapse: collapse; }
      th { background: #1565c0; color: white; padding: 10px; }
      td { padding: 8px; border-bottom: 1px solid #eee; }
      .total { font-size: 20px; font-weight: bold; color: #1565c0; }
      .footer { background: #1a237e; color: white; padding: 15px; text-align: center; font-size: 12px; }
    </style></head>
    <body>
      <div class="header">
        <div class="logo">ROUTEX</div>
        <div class="tagline">Smart Bus Booking System</div>
      </div>
      <div class="content">
        <h2>Booking Confirmed! 🎉</h2>
        <div class="booking-id">
          <strong>Booking ID: ${booking.bookingId}</strong>
        </div>
        <div class="detail-box">
          <h3>Journey Details</h3>
          <p><strong>Route:</strong> ${schedule.route?.source} → ${schedule.route?.destination}</p>
          <p><strong>Date:</strong> ${new Date(schedule.departureDate).toDateString()}</p>
          <p><strong>Departure:</strong> ${schedule.departureTime} | <strong>Arrival:</strong> ${schedule.arrivalTime}</p>
          <p><strong>Bus:</strong> ${schedule.bus?.busName} (${schedule.bus?.busType})</p>
          <p><strong>Bus Number:</strong> ${schedule.bus?.busNumber}</p>
        </div>
        <div class="detail-box">
          <h3>Passenger Details</h3>
          <table>
            <thead><tr><th>Name</th><th>Age</th><th>Gender</th><th>Seat</th></tr></thead>
            <tbody>${passengers}</tbody>
          </table>
        </div>
        <div class="detail-box">
          <p><strong>Boarding Point:</strong> ${booking.boardingPoint}</p>
          <p><strong>Dropping Point:</strong> ${booking.droppingPoint}</p>
          <p class="total">Total Fare: ₹${booking.totalFare}</p>
          <p><strong>Payment Method:</strong> ${booking.paymentMethod}</p>
        </div>
        <p>Thank you for choosing ROUTEX! Have a safe journey. 🚌</p>
      </div>
      <div class="footer">
        <p>ROUTEX – Smart Bus Booking System | support@routex.in</p>
        <p>This is an auto-generated email. Please do not reply.</p>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"ROUTEX" <${process.env.EMAIL_USER}>`,
    to: booking.contactInfo.email,
    subject: `Booking Confirmed - ${booking.bookingId} | ROUTEX`,
    html
  });
};

const sendCancellationEmail = async (booking, schedule) => {
  if (!process.env.EMAIL_USER) return;

  const transporter = createTransporter();
  const html = `
    <div style="font-family:Arial,sans-serif">
      <div style="background:linear-gradient(135deg,#1a237e,#0d47a1);color:white;padding:20px;text-align:center">
        <h1 style="letter-spacing:3px">ROUTEX</h1>
      </div>
      <div style="padding:20px">
        <h2>Booking Cancelled</h2>
        <p>Your booking <strong>${booking.bookingId}</strong> has been cancelled.</p>
        <p><strong>Route:</strong> ${schedule.route?.source} → ${schedule.route?.destination}</p>
        <p><strong>Date:</strong> ${new Date(schedule.departureDate).toDateString()}</p>
        <p><strong>Refund Amount:</strong> ₹${booking.refundAmount}</p>
        <p>Refund will be processed within 5-7 business days.</p>
        <p>We hope to serve you again!</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"ROUTEX" <${process.env.EMAIL_USER}>`,
    to: booking.contactInfo.email,
    subject: `Booking Cancelled - ${booking.bookingId} | ROUTEX`,
    html
  });
};

module.exports = { sendBookingConfirmation, sendCancellationEmail };
