import React, { createContext, useContext, useState } from 'react';

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const [bookingData, setBookingData] = useState({
    schedule: null,
    selectedSeats: [],
    passengers: [],
    contactInfo: {},
    boardingPoint: '',
    droppingPoint: '',
    paymentMethod: ''
  });

  const updateBooking = (data) => setBookingData(prev => ({ ...prev, ...data }));
  const clearBooking = () => setBookingData({ schedule: null, selectedSeats: [], passengers: [], contactInfo: {}, boardingPoint: '', droppingPoint: '', paymentMethod: '' });

  return (
    <BookingContext.Provider value={{ bookingData, updateBooking, clearBooking }}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => useContext(BookingContext);
