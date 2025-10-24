import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MyBookings = ({ user }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await axios.get('/my-bookings');
      setBookings(response.data);
    } catch (error) {
      setError('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted':
        return '#10b981';
      case 'pending':
        return '#f59e0b';
      case 'rejected':
        return '#dc2626';
      case 'completed':
        return '#059669';
      default:
        return '#6b7280';
    }
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      await axios.put(`/bookings/${bookingId}/status`, { status });
      fetchBookings(); // Refresh data
      alert('Booking status updated successfully!');
    } catch (error) {
      alert('Failed to update booking status');
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="text-center p-4">Loading bookings...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ padding: '40px 0' }}>
        <h1 style={{ color: '#059669', marginBottom: '16px' }}>
          {user.role === 'customer' ? 'My Bookings' : 'Booking Requests'}
        </h1>
        <p style={{ color: '#6b7280', marginBottom: '32px' }}>
          {user.role === 'customer' 
            ? 'View and manage your service bookings' 
            : 'Manage incoming booking requests from customers'}
        </p>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="card text-center">
            <h3 style={{ color: '#6b7280', marginBottom: '16px' }}>
              No bookings found
            </h3>
            <p style={{ color: '#9ca3af' }}>
              {user.role === 'customer' 
                ? 'You haven\'t made any bookings yet.' 
                : 'You don\'t have any booking requests yet.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {bookings.map(booking => (
              <div key={booking.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ color: '#059669', marginBottom: '8px' }}>
                      {booking.service_title}
                    </h3>
                    <p style={{ color: '#6b7280', marginBottom: '12px' }}>
                      {booking.service_description}
                    </p>
                  </div>
                  <span 
                    style={{
                      backgroundColor: getStatusColor(booking.status),
                      color: 'white',
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '14px',
                      fontWeight: '600',
                      textTransform: 'capitalize'
                    }}
                  >
                    {booking.status}
                  </span>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <strong>Booking Date:</strong> {new Date(booking.booking_date).toLocaleDateString()}<br />
                  <strong>Booking Time:</strong> {booking.booking_time}<br />
                  {user.role === 'customer' ? (
                    <>
                      <strong>Provider:</strong> {booking.provider_name}<br />
                      <strong>Provider Phone:</strong> {booking.provider_phone}
                    </>
                  ) : (
                    <>
                      <strong>Customer:</strong> {booking.customer_name}<br />
                      <strong>Customer Phone:</strong> {booking.customer_phone}
                    </>
                  )}
                  {booking.special_requests && (
                    <>
                      <strong>Special Requests:</strong> {booking.special_requests}
                    </>
                  )}
                </div>

                {user.role === 'service_provider' && booking.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button 
                      onClick={() => updateBookingStatus(booking.id, 'accepted')}
                      className="btn btn-success"
                    >
                      Accept
                    </button>
                    <button 
                      onClick={() => updateBookingStatus(booking.id, 'rejected')}
                      className="btn btn-error"
                    >
                      Reject
                    </button>
                  </div>
                )}

                {user.role === 'customer' && booking.status === 'accepted' && (
                  <div style={{ 
                    padding: '12px', 
                    backgroundColor: '#f0fdf4', 
                    borderRadius: '8px',
                    border: '1px solid #10b981'
                  }}>
                    <strong>✅ Booking Accepted!</strong><br />
                    Your service provider has accepted your booking. Please be available at the scheduled time.
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;