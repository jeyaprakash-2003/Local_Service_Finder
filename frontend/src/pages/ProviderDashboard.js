import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const ProviderDashboard = ({ user }) => {
  const [stats, setStats] = useState({
    totalServices: 0,
    totalBookings: 0,
    pendingRequests: 0,
    earnings: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [bookingsResponse, servicesResponse] = await Promise.all([
        axios.get('/my-bookings'),
        axios.get('/my-services')
      ]);

      const bookings = bookingsResponse.data;
      const providerServices = servicesResponse.data;

      // Calculate stats
      const totalServices = providerServices.length;
      const totalBookings = bookings.length;
      const pendingRequests = bookings.filter(b => b.status === 'pending').length;
      
      // Calculate earnings (only from completed bookings)
      const earnings = bookings
        .filter(b => b.status === 'completed')
        .reduce((total, booking) => {
          const service = providerServices.find(s => s.id === booking.service_id);
          return total + (service ? parseFloat(service.price) : 0);
        }, 0);

      setStats({
        totalServices,
        totalBookings,
        pendingRequests,
        earnings
      });

      // Get recent bookings (last 5)
      setRecentBookings(bookings.slice(0, 5));
      setServices(providerServices.slice(0, 3));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      await axios.put(`/bookings/${bookingId}/status`, { status });
      fetchDashboardData(); // Refresh data
    } catch (error) {
      alert('Failed to update booking status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': return '#10b981';
      case 'pending': return '#f59e0b';
      case 'rejected': return '#dc2626';
      case 'completed': return '#059669';
      default: return '#6b7280';
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="text-center p-4">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ padding: '40px 0' }}>
        {/* Welcome Section */}
        <div style={{ marginBottom: '48px' }}>
          <h1 style={{ color: '#059669', marginBottom: '8px' }}>
            Business Dashboard
          </h1>
          <p style={{ color: '#6b7280', fontSize: '1.125rem' }}>
            Welcome back, {user.name}! Manage your services and bookings.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" style={{ marginBottom: '48px' }}>
          <div className="card text-center">
            <div style={{ fontSize: '2.5rem', color: '#059669', marginBottom: '16px' }}>
              {stats.totalServices}
            </div>
            <h3 style={{ color: '#1f2937', marginBottom: '8px' }}>Active Services</h3>
            <p style={{ color: '#6b7280' }}>Listed services</p>
          </div>

          <div className="card text-center">
            <div style={{ fontSize: '2.5rem', color: '#0d9488', marginBottom: '16px' }}>
              {stats.totalBookings}
            </div>
            <h3 style={{ color: '#1f2937', marginBottom: '8px' }}>Total Bookings</h3>
            <p style={{ color: '#6b7280' }}>All bookings received</p>
          </div>

          <div className="card text-center">
            <div style={{ fontSize: '2.5rem', color: '#f59e0b', marginBottom: '16px' }}>
              {stats.pendingRequests}
            </div>
            <h3 style={{ color: '#1f2937', marginBottom: '8px' }}>Pending</h3>
            <p style={{ color: '#6b7280' }}>Awaiting response</p>
          </div>

          <div className="card text-center">
            <div style={{ fontSize: '2.5rem', color: '#10b981', marginBottom: '16px' }}>
              ${stats.earnings}
            </div>
            <h3 style={{ color: '#1f2937', marginBottom: '8px' }}>Earnings</h3>
            <p style={{ color: '#6b7280' }}>Total revenue</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ marginBottom: '48px' }}>
          <h2 style={{ color: '#1f2937', marginBottom: '24px' }}>Quick Actions</h2>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/add-service" className="btn btn-primary">
              Add New Service
            </Link>
            <Link to="/my-services" className="btn btn-secondary">
              Manage Services
            </Link>
            <Link to="/my-bookings" className="btn btn-accent">
              View All Bookings
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Booking Requests */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ color: '#1f2937' }}>Recent Booking Requests</h2>
              <Link to="/my-bookings" style={{ color: '#059669', textDecoration: 'none', fontWeight: '600' }}>
                View All
              </Link>
            </div>

            {recentBookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                <p>No booking requests yet</p>
                <p style={{ fontSize: '14px', marginTop: '8px' }}>
                  Your services will appear here when customers book them.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {recentBookings.map(booking => (
                  <div key={booking.id} style={{
                    padding: '16px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    backgroundColor: '#f9fafb'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <h4 style={{ color: '#1f2937', margin: '0 0 4px 0' }}>{booking.service_title}</h4>
                        <p style={{ color: '#6b7280', margin: 0, fontSize: '14px' }}>
                          Customer: {booking.customer_name}
                        </p>
                      </div>
                      <span style={{
                        backgroundColor: getStatusColor(booking.status),
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '600',
                        textTransform: 'capitalize'
                      }}>
                        {booking.status}
                      </span>
                    </div>
                    
                    <p style={{ color: '#6b7280', margin: '4px 0', fontSize: '14px' }}>
                      {new Date(booking.booking_date).toLocaleDateString()} at {booking.booking_time}
                    </p>
                    
                    {booking.special_requests && (
                      <p style={{ color: '#6b7280', margin: '4px 0', fontSize: '14px' }}>
                        <strong>Requests:</strong> {booking.special_requests}
                      </p>
                    )}

                    {booking.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                        <button 
                          onClick={() => updateBookingStatus(booking.id, 'accepted')}
                          className="btn btn-success"
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                        >
                          Accept
                        </button>
                        <button 
                          onClick={() => updateBookingStatus(booking.id, 'rejected')}
                          className="btn btn-error"
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Your Services */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ color: '#1f2937' }}>Your Services</h2>
              <Link to="/my-services" style={{ color: '#059669', textDecoration: 'none', fontWeight: '600' }}>
                Manage All
              </Link>
            </div>

            {services.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                <p>No services listed yet</p>
                <Link to="/add-service" className="btn btn-primary" style={{ marginTop: '16px' }}>
                  Add Your First Service
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {services.map(service => (
                  <div key={service.id} style={{
                    padding: '12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <h4 style={{ color: '#1f2937', margin: '0 0 4px 0', fontSize: '14px' }}>
                        {service.title}
                      </h4>
                      <p style={{ color: '#059669', margin: 0, fontSize: '14px', fontWeight: '600' }}>
                        ${service.price} • {service.category}
                      </p>
                      <p style={{ 
                        color: service.availability === 'available' ? '#10b981' : '#dc2626', 
                        margin: 0, 
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {service.availability === 'available' ? 'Available' : 'Unavailable'}
                      </p>
                    </div>
                    <Link 
                      to="/my-services" 
                      className="btn btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      Manage
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderDashboard;