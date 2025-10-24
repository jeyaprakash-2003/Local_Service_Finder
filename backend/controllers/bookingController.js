const Booking = require('../models/Booking');

const createBooking = async (req, res) => {
    try {
        const { service_id, booking_date, address, city, notes } = req.body;
        const customer_id = req.user.userId;

        // Get service provider ID from service
        const Service = require('../models/Service');
        const service = await Service.getById(service_id);
        
        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }

        const booking = await Booking.create({
            customer_id,
            service_id,
            service_provider_id: service.service_provider_id,
            booking_date,
            address,
            city,
            notes
        });

        res.status(201).json({ message: 'Booking created successfully', booking });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getMyBookings = async (req, res) => {
    try {
        const userId = req.user.userId;
        const userRole = req.user.role;

        let bookings;
        if (userRole === 'customer') {
            bookings = await Booking.getByCustomer(userId);
        } else {
            bookings = await Booking.getByProvider(userId);
        }

        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const updateBookingStatus = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { status } = req.body;

        await Booking.updateStatus(bookingId, status);
        res.json({ message: 'Booking status updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = { createBooking, getMyBookings, updateBookingStatus };