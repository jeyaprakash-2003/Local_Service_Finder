import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Dashboard = ({ user }) => {
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    acceptedBookings: 0,
    totalServices: 0,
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
      if (user.role === 'customer') {
        const [bookingsResponse, servicesResponse] = await Promise.all([
          axios.get('/my-bookings'),
          axios.get('/services')
        ]);

        const bookings = bookingsResponse.data;
        const allServices = servicesResponse.data;

        setStats({
          totalBookings: bookings.length,
          pendingBookings: bookings.filter(b => b.status === 'pending').length,
          acceptedBookings: bookings.filter(b => b.status === 'accepted').length,
          totalServices: 0,
          earnings: 0
        });

        setRecentBookings(bookings.slice(0, 3));
        setServices(allServices.slice(0, 3));
      } else {
        const [bookingsResponse, servicesResponse] = await Promise.all([
          axios.get('/my-bookings'),
          axios.get('/my-services')
        ]);

        const bookings = bookingsResponse.data;
        const myServices = servicesResponse.data;

        const earnings = bookings
          .filter(b => b.status === 'completed')
          .reduce((total, booking) => {
            const service = myServices.find(s => s.id === booking.service_id);
            return total + (service ? parseFloat(service.price) : 0);
          }, 0);

        setStats({
          totalBookings: bookings.length,
          pendingBookings: bookings.filter(b => b.status === 'pending').length,
          acceptedBookings: bookings.filter(b => b.status === 'accepted').length,
          totalServices: myServices.length,
          earnings: earnings
        });

        setRecentBookings(bookings.slice(0, 3));
        setServices(myServices.slice(0, 3));
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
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
        <h1 style={{ color: '#059669', marginBottom: '8px' }}>
          Welcome back, {user.name}!
        </h1>
        <p style={{ color: '#6b7280', marginBottom: '32px' }}>
          {user.role === 'customer' 
            ? 'Here\'s what\'s happening with your service bookings.' 
            : 'Manage your services and connect with customers.'}
        </p>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" style={{ marginBottom: '48px' }}>
          {user.role === 'customer' ? (
            <>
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

              <div className="card text-center">
                <div style={{ fontSize: '2.5rem', color: '#0d9488', marginBottom: '16px' }}>
                  🔔
                </div>
                <h3 style={{ color: '#1f2937', marginBottom: '8px' }}>Notifications</h3>
                <p style={{ color: '#6b7280' }}>Real-time updates</p>
              </div>
            </>
          ) : (
            <>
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
                  {stats.pendingBookings}
                </div>
                <h3 style={{ color: '#1f2937', marginBottom: '8px' }}>Pending</h3>
                <p style={{ color: '#6b7280' }}>Awaiting response</p>
              </div>

              <div className="card text-center">
                <div style={{ fontSize: '2.5rem', color: '#10b981', marginBottom: '16px' }}>
                  ₹{stats.earnings}
                </div>
                <h3 style={{ color: '#1f2937', marginBottom: '8px' }}>Earnings</h3>
                <p style={{ color: '#6b7280' }}>Total revenue</p>
              </div>
            </>
          )}
        </div>

        {/* Quick Actions */}
        <div style={{ marginBottom: '48px' }}>
          <h2 style={{ color: '#1f2937', marginBottom: '24px' }}>Quick Actions</h2>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {user.role === 'customer' ? (
              <>
                <Link to="/services" className="btn btn-primary">
                  Browse Services
                </Link>
                <Link to="/my-bookings" className="btn btn-secondary">
                  View All Bookings
                </Link>
              </>
            ) : (
              <>
                <Link to="/add-service" className="btn btn-primary">
                  Add New Service
                </Link>
                <Link to="/my-services" className="btn btn-secondary">
                  Manage Services
                </Link>
                <Link to="/my-bookings" className="btn btn-accent">
                  View Bookings
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ color: '#1f2937' }}>
                {user.role === 'customer' ? 'Recent Bookings' : 'Recent Requests'}
              </h2>
              <Link to="/my-bookings" style={{ color: '#059669', textDecoration: 'none', fontWeight: '600' }}>
                View All
              </Link>
            </div>

            {recentBookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                <p>No {user.role === 'customer' ? 'bookings' : 'requests'} yet</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {recentBookings.map(booking => (
                  <div key={booking.id} style={{
                    padding: '12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    backgroundColor: '#f9fafb'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <h4 style={{ color: '#1f2937', margin: 0, fontSize: '14px' }}>
                        {booking.service_title}
                      </h4>
                      <span style={{
                        backgroundColor: booking.status === 'accepted' ? '#10b981' : 
                                       booking.status === 'pending' ? '#f59e0b' : '#dc2626',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {booking.status}
                      </span>
                    </div>
                    <p style={{ color: '#6b7280', margin: '4px 0', fontSize: '12px' }}>
                      {new Date(booking.booking_date).toLocaleDateString()} at {booking.booking_time}
                    </p>
                    {user.role === 'service_provider' && (
                      <p style={{ color: '#6b7280', margin: 0, fontSize: '12px' }}>
                        Customer: {booking.customer_name}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Services Section */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ color: '#1f2937' }}>
                {user.role === 'customer' ? 'Popular Services' : 'Your Services'}
              </h2>
              <Link 
                to={user.role === 'customer' ? "/services" : "/my-services"} 
                style={{ color: '#059669', textDecoration: 'none', fontWeight: '600' }}
              >
                {user.role === 'customer' ? 'Browse All' : 'Manage All'}
              </Link>
            </div>

            {services.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                <p>No services available</p>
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
                        ₹{service.price}
                      </p>
                    </div>
                    {user.role === 'customer' ? (
                      <Link 
                        to="/services" 
                        className="btn btn-primary"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        Book
                      </Link>
                    ) : (
                      <span style={{
                        color: service.availability === 'available' ? '#10b981' : '#dc2626',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {service.availability}
                      </span>
                    )}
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

export default Dashboard;