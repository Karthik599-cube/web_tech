# 🚌 ROUTEX – Smart Bus Booking System

A full-stack bus ticket booking web application built with React.js, Node.js, Express.js, and MongoDB.

---

## 🚀 Quick Start

### Prerequisites
Make sure you have installed:
- **Node.js** v18+ → https://nodejs.org/en/download
- **MongoDB** (Local) → https://www.mongodb.com/try/download/community  
  OR use **MongoDB Atlas** (free cloud): https://cloud.mongodb.com
- **npm** (comes with Node.js)

---

## 📦 Installation & Setup

### Step 1 – Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 2 – Install Frontend Dependencies
```bash
cd frontend
npm install
```

### Step 3 – Configure Environment
The `.env` file is already created in `backend/`. If you want email confirmations, add your Gmail credentials:
```
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=your_app_password
```
> For Gmail, use an App Password (Google Account → Security → 2-Step Verification → App Passwords)

### Step 4 – Seed the Database (with sample data)
```bash
cd backend
npm run seed
```
This creates:
- 4 users (1 admin + 3 regular users)
- 8 buses with different types
- 8 popular routes across India
- 7 days of schedules for all routes

### Step 5 – Start the Backend Server
```bash
cd backend
npm run dev
```
Backend runs at: http://localhost:5000

### Step 6 – Start the Frontend (new terminal)
```bash
cd frontend
npm start
```
Frontend runs at: http://localhost:3000

---

## 🔑 Login Credentials (after seeding)

| Role  | Email                  | Password  |
|-------|------------------------|-----------|
| Admin | admin@routex.in        | admin123  |
| User  | arjun@example.com      | user123   |
| User  | priya@example.com      | user123   |

---

## 🌟 Features

### User Features
- 🔍 Search buses by source, destination & date
- 💺 Interactive seat selection layout
- 👥 Passenger details with ID proof
- 💳 Multiple payment options (UPI, Cards, Net Banking)
- 📧 Email booking confirmation
- 📄 Download E-Ticket as PDF
- 📋 Booking history with status tracking
- ❌ Cancel bookings with refund calculation
- 👤 Profile management
- 🔐 JWT Authentication

### Admin Features
- 📊 Dashboard with live stats and revenue charts
- 🚌 Manage Buses (CRUD)
- 🗺️ Manage Routes (CRUD)
- 📅 Manage Schedules (CRUD)
- 🎫 View & manage all bookings
- 👥 Manage users (activate/deactivate)
- 💹 Revenue reports with charts

### Search & Filter Features
- Filter by bus type, departure time, price range, rating
- Sort by price, departure time, rating, available seats
- City autocomplete suggestions
- Live seat availability

---

## 🏗️ Project Structure

```
bus_booking/
├── backend/
│   ├── middleware/        # JWT auth middleware
│   ├── models/            # MongoDB schemas
│   │   ├── User.js
│   │   ├── Bus.js
│   │   ├── Route.js
│   │   ├── Schedule.js
│   │   └── Booking.js
│   ├── routes/            # Express API routes
│   │   ├── auth.js
│   │   ├── buses.js
│   │   ├── routes.js
│   │   ├── schedules.js
│   │   ├── bookings.js
│   │   ├── users.js
│   │   ├── admin.js
│   │   └── payments.js
│   ├── utils/
│   │   ├── emailService.js
│   │   ├── pdfService.js
│   │   └── seedData.js
│   ├── server.js
│   ├── .env
│   └── package.json
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/     # Navbar, Footer, AdminLayout
    │   ├── context/        # Auth & Booking context
    │   ├── pages/          # All page components
    │   │   ├── HomePage
    │   │   ├── SearchResults
    │   │   ├── SeatSelection
    │   │   ├── PassengerDetails
    │   │   ├── BookingConfirmation
    │   │   ├── LoginPage / RegisterPage
    │   │   ├── ProfilePage
    │   │   ├── BookingHistory / BookingDetail
    │   │   └── admin/      # All admin pages
    │   ├── services/       # Axios API service
    │   ├── App.js
    │   └── index.js
    ├── .env
    └── package.json
```

---

## 🔌 API Endpoints

| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| POST   | /api/auth/register              | Register user            |
| POST   | /api/auth/login                 | Login                    |
| GET    | /api/auth/me                    | Get current user         |
| GET    | /api/schedules/search           | Search buses             |
| GET    | /api/schedules/:id              | Get schedule + seats     |
| POST   | /api/bookings                   | Create booking           |
| GET    | /api/bookings/my                | User's bookings          |
| POST   | /api/bookings/:id/cancel        | Cancel booking           |
| GET    | /api/bookings/:id/ticket        | Download PDF ticket      |
| GET    | /api/admin/dashboard            | Admin dashboard stats    |
| GET    | /api/admin/revenue              | Revenue reports          |

---

## 🛠️ Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React.js 18, React Router v6      |
| Styling   | Custom CSS (no framework)         |
| Icons     | React Icons (Font Awesome)        |
| Backend   | Node.js, Express.js               |
| Database  | MongoDB, Mongoose ODM             |
| Auth      | JWT (JSON Web Tokens)             |
| PDF       | PDFKit                            |
| Email     | Nodemailer                        |
| HTTP      | Axios                             |

---

## 📞 Support
- Email: support@routex.in
- App: ROUTEX – Smart Bus Booking System
