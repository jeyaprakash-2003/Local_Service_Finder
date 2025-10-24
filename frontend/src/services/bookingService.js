import API from './api';

export const createBooking = (bookingData) => API.post('/bookings/create', bookingData);
export const getMyBookings = () => API.get('/bookings/my-bookings');
export const updateBookingStatus = (bookingId, status) => API.put(`/bookings/${bookingId}/status`, { status });