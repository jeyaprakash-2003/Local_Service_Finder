const express = require('express');
const { createBooking, getMyBookings, updateBookingStatus } = require('../controllers/bookingController');
const authenticate = require('../middleware/auth');
const router = express.Router();

router.post('/create', authenticate, createBooking);
router.get('/my-bookings', authenticate, getMyBookings);
router.put('/:bookingId/status', authenticate, updateBookingStatus);

module.exports = router;