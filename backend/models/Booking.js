const db = require('../config/database');

class Booking {
    static async create(bookingData) {
        const { customer_id, service_id, service_provider_id, booking_date, address, city, notes } = bookingData;
        
        return new Promise((resolve, reject) => {
            const query = 'INSERT INTO bookings (customer_id, service_id, service_provider_id, booking_date, address, city, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
            db.query(query, [customer_id, service_id, service_provider_id, booking_date, address, city, notes, 'pending'], (err, result) => {
                if (err) reject(err);
                resolve(result);
            });
        });
    }

    static async getByCustomer(customerId) {
        return new Promise((resolve, reject) => {
            const query = `
                SELECT b.*, s.title as service_title, s.service_type, u.name as provider_name, s.amount
                FROM bookings b
                JOIN services s ON b.service_id = s.id
                JOIN users u ON b.service_provider_id = u.id
                WHERE b.customer_id = ?
                ORDER BY b.created_at DESC
            `;
            db.query(query, [customerId], (err, results) => {
                if (err) reject(err);
                resolve(results);
            });
        });
    }

    static async getByProvider(providerId) {
        return new Promise((resolve, reject) => {
            const query = `
                SELECT b.*, s.title as service_title, u.name as customer_name, s.amount
                FROM bookings b
                JOIN services s ON b.service_id = s.id
                JOIN users u ON b.customer_id = u.id
                WHERE b.service_provider_id = ?
                ORDER BY b.created_at DESC
            `;
            db.query(query, [providerId], (err, results) => {
                if (err) reject(err);
                resolve(results);
            });
        });
    }

    static async updateStatus(bookingId, status) {
        return new Promise((resolve, reject) => {
            const query = 'UPDATE bookings SET status = ? WHERE id = ?';
            db.query(query, [status, bookingId], (err, result) => {
                if (err) reject(err);
                resolve(result);
            });
        });
    }
}

module.exports = Booking;