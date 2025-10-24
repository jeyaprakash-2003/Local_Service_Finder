import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const CustomerDashboard = ({ user }) => {
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    acceptedBookings: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [popularServices, setPopularServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [bookingsResponse, servicesResponse] = await Promise.all([
        axios.get('/my-bookings'),
        axios.get('/services')
      ]);

      const bookings = bookingsResponse.data;
      const services = servicesResponse.data;

      // Calculate stats
      const totalBookings = bookings.length;
      const pendingBookings = bookings.filter(b => b.status === 'pending').length;
      const acceptedBookings = bookings.filter(b => b.status === 'accepted').length;

      setStats({
        totalBookings,
        pendingBookings,
        acceptedBookings
      });

      // Get recent bookings (last 3)
      setRecentBookings(bookings.slice(0, 3));

      // Get popular services (first 6)
      setPopularServices(services.slice(0, 6));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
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
            Welcome back, {user.name}!
          </h1>
          <p style={{ color: '#6b7280', fontSize: '1.125rem' }}>
            Here's what's happening with your service bookings.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" style={{ marginBottom: '48px' }}>
          <div className="card text-center">
            <div style={{ fontSize: '2.5rem', color: '#059669', marginBottom: '16px' }}>
              {stats.totalBookings}
            </div>
            <h3 style={{ color: '#1f2937', marginBottom: '8px' }}>Total Bookings</h3>
            <p style={{ color: '#6b7280' }}>All your service requests</p>
          </div>

          <div className="card text-center">
            <div style={{ fontSize: '2.5rem', color: '#f59e0b', marginBottom: '16px' }}>
              {stats.pendingBookings}
            </div>
            <h3 style={{ color: '#1f2937', marginBottom: '8px' }}>Pending</h3>
            <p style={{ color: '#6b7280' }}>Awaiting provider response</p>
          </div>

          <div className="card text-center">
            <div style={{ fontSize: '2.5rem', color: '#10b981', marginBottom: '16px' }}>
              {stats.acceptedBookings}
            </div>
            <h3 style={{ color: '#1f2937', marginBottom: '8px' }}>Accepted</h3>
            <p style={{ color: '#6b7280' }}>Confirmed bookings</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ marginBottom: '48px' }}>
          <h2 style={{ color: '#1f2937', marginBottom: '24px' }}>Quick Actions</h2>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/services" className="btn btn-primary">
              Browse Services
            </Link>
            <Link to="/my-bookings" className="btn btn-secondary">
              View All Bookings
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Bookings */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ color: '#1f2937' }}>Recent Bookings</h2>
              <Link to="/my-bookings" style={{ color: '#059669', textDecoration: 'none', fontWeight: '600' }}>
                View All
              </Link>
            </div>

            {recentBookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                <p>No bookings yet</p>
                <Link to="/services" className="btn btn-primary" style={{ marginTop: '16px' }}>
                  Book Your First Service
                </Link>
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
                      <h4 style={{ color: '#1f2937', margin: 0 }}>{booking.service_title}</h4>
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
                    <p style={{ color: '#6b7280', margin: 0, fontSize: '14px' }}>
                      Provider: {booking.provider_name}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Popular Services */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ color: '#1f2937' }}>Popular Services</h2>
              <Link to="/services" style={{ color: '#059669', textDecoration: 'none', fontWeight: '600' }}>
                Browse All
              </Link>
            </div>

            {popularServices.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                <p>No services available</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {popularServices.map(service => (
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
                        ${service.price}
                      </p>
                    </div>
                    <Link 
                      to="/services" 
                      className="btn btn-primary"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      Book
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

export default CustomerDashboard;