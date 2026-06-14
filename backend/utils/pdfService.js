const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateTicketPDF = (booking, schedule) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const fileName = `ticket_${booking.bookingId}.pdf`;
    const filePath = path.join(__dirname, '../uploads/tickets', fileName);

    // Ensure directory exists
    const dir = path.join(__dirname, '../uploads/tickets');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Header
    doc.rect(0, 0, doc.page.width, 80).fill('#1a237e');
    doc.fillColor('white').fontSize(28).font('Helvetica-Bold')
       .text('ROUTEX', 40, 20, { align: 'left' });
    doc.fontSize(11).font('Helvetica')
       .text('Smart Bus Booking System', 40, 52);
    doc.fontSize(10).text('E-TICKET', 0, 30, { align: 'right', width: doc.page.width - 40 });

    doc.fillColor('#1a237e');

    // Booking ID box
    doc.rect(40, 100, doc.page.width - 80, 40).fill('#e3f2fd');
    doc.fillColor('#1565c0').fontSize(14).font('Helvetica-Bold')
       .text(`Booking ID: ${booking.bookingId}`, 55, 113);
    doc.fillColor('#333').fontSize(10).font('Helvetica')
       .text(`Status: ${booking.bookingStatus.toUpperCase()}`, 0, 113, { align: 'right', width: doc.page.width - 50 });

    // Journey Details
    doc.fillColor('#1a237e').fontSize(13).font('Helvetica-Bold').text('Journey Details', 40, 155);
    doc.moveTo(40, 173).lineTo(doc.page.width - 40, 173).stroke('#1a237e');

    const source = schedule.route?.source || 'N/A';
    const dest = schedule.route?.destination || 'N/A';

    doc.fillColor('#333').fontSize(12).font('Helvetica-Bold').text(source, 40, 183);
    doc.fontSize(10).font('Helvetica').text(schedule.departureTime, 40, 200);

    doc.fontSize(14).fillColor('#1565c0').text('→', 200, 188);

    doc.fillColor('#333').fontSize(12).font('Helvetica-Bold').text(dest, 250, 183);
    doc.fontSize(10).font('Helvetica').text(schedule.arrivalTime, 250, 200);

    doc.fontSize(10).fillColor('#555')
       .text(`Date: ${new Date(schedule.departureDate).toDateString()}`, 420, 183)
       .text(`Duration: ${schedule.duration}`, 420, 200);

    doc.moveTo(40, 225).lineTo(doc.page.width - 40, 225).stroke('#ddd');

    // Bus Details
    doc.fillColor('#1a237e').fontSize(13).font('Helvetica-Bold').text('Bus Details', 40, 240);
    doc.fillColor('#333').fontSize(10).font('Helvetica')
       .text(`Bus Name: ${schedule.bus?.busName || 'N/A'}`, 40, 260)
       .text(`Bus Number: ${schedule.bus?.busNumber || 'N/A'}`, 40, 278)
       .text(`Bus Type: ${schedule.bus?.busType || 'N/A'}`, 40, 296)
       .text(`Boarding: ${booking.boardingPoint}`, 300, 260)
       .text(`Dropping: ${booking.droppingPoint}`, 300, 278);

    doc.moveTo(40, 318).lineTo(doc.page.width - 40, 318).stroke('#ddd');

    // Passengers table
    doc.fillColor('#1a237e').fontSize(13).font('Helvetica-Bold').text('Passenger Details', 40, 330);

    const tableTop = 353;
    const cols = [40, 180, 280, 350, 430];
    const headers = ['Name', 'Age', 'Gender', 'Seat No', 'Status'];

    // Table header
    doc.rect(40, tableTop - 3, doc.page.width - 80, 22).fill('#1565c0');
    doc.fillColor('white').fontSize(10).font('Helvetica-Bold');
    headers.forEach((h, i) => {
      doc.text(h, cols[i] + 5, tableTop + 2);
    });

    // Table rows
    booking.passengers.forEach((p, idx) => {
      const y = tableTop + 22 + idx * 22;
      if (idx % 2 === 0) doc.rect(40, y - 3, doc.page.width - 80, 22).fill('#f5f5f5');
      doc.fillColor('#333').fontSize(10).font('Helvetica');
      doc.text(p.name, cols[0] + 5, y + 2);
      doc.text(String(p.age), cols[1] + 5, y + 2);
      doc.text(p.gender, cols[2] + 5, y + 2);
      doc.text(p.seatNumber, cols[3] + 5, y + 2);
      doc.text('Confirmed', cols[4] + 5, y + 2);
    });

    const afterTable = tableTop + 22 + booking.passengers.length * 22 + 20;

    // Fare details
    doc.moveTo(40, afterTable).lineTo(doc.page.width - 40, afterTable).stroke('#ddd');
    doc.fillColor('#1a237e').fontSize(13).font('Helvetica-Bold').text('Fare Details', 40, afterTable + 10);
    doc.fillColor('#333').fontSize(10).font('Helvetica')
       .text(`Base Fare: ₹${booking.baseFare}`, 40, afterTable + 30)
       .text(`Service Tax: ₹${booking.serviceTax}`, 40, afterTable + 48)
       .text(`Discount: -₹${booking.discount}`, 40, afterTable + 66);

    doc.rect(40, afterTable + 82, doc.page.width - 80, 28).fill('#e3f2fd');
    doc.fillColor('#1565c0').fontSize(13).font('Helvetica-Bold')
       .text(`Total Amount: ₹${booking.totalFare}`, 50, afterTable + 90);

    // Footer
    doc.rect(0, doc.page.height - 50, doc.page.width, 50).fill('#1a237e');
    doc.fillColor('white').fontSize(9).font('Helvetica')
       .text('ROUTEX – Smart Bus Booking System | www.routex.in | support@routex.in', 0, doc.page.height - 32, { align: 'center' });
    doc.text('This is a computer-generated ticket and does not require a signature.', 0, doc.page.height - 18, { align: 'center' });

    doc.end();

    stream.on('finish', () => resolve({ fileName, filePath }));
    stream.on('error', reject);
  });
};

module.exports = { generateTicketPDF };
