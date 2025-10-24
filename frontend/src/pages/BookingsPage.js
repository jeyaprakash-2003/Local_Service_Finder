import React from 'react';
import MyBookings from '../components/MyBookings';

// This page simply wraps the MyBookings component
// You can add additional page-level features here if needed
const BookingsPage = ({ user }) => {
  return <MyBookings user={user} />;
};

export default BookingsPage;