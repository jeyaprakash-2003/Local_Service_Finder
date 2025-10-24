import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Profile = ({ user, onUserUpdate }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalServices: 0,
    memberSince: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || ''
      });
      fetchUserStats();
    }
  }, [user]);

  const fetchUserStats = async () => {
    try {
      if (user.role === 'customer') {
        const response = await axios.get('/my-bookings');
        setStats({
          totalBookings: response.data.length,
          totalServices: 0,
          memberSince: user.created_at || new Date().toISOString()
        });
      } else {
        const [bookingsResponse, servicesResponse] = await Promise.all([
          axios.get('/my-bookings'),
          axios.get('/my-services')
        ]);
        setStats({
          totalBookings: bookingsResponse.data.length,
          totalServices: servicesResponse.data.length,
          memberSince: user.created_at || new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await axios.put('/profile', {
        name: formData.name,
        phone: formData.phone,
        address: formData.address
      });
      setMessage('Profile updated successfully!');
      onUserUpdate(response.data.user);
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="container">
      <div style={{ padding: '40px 0' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ color: '#059669', marginBottom: '8px' }}>
              My Profile
            </h1>
            <p style={{ color: '#6b7280' }}>
              Manage your account information and preferences
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Profile Form */}
            <div className="lg:col-span-2">
              <div className="card">
                {message && (
                  <div className="alert alert-success">
                    {message}
                  </div>
                )}

                {error && (
                  <div className="alert alert-error">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      className="form-input"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      className="form-input"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled
                    />
                    <small style={{ color: '#6b7280' }}>Email cannot be changed</small>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-input"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter your phone number"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Address</label>
                    <textarea
                      name="address"
                      className="form-textarea"
                      value={formData.address}
                      onChange={handleChange}
                      rows="3"
                      placeholder="Enter your complete address"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Account Type</label>
                    <input
                      type="text"
                      className="form-input"
                      value={user.role === 'customer' ? 'Customer' : 'Service Provider'}
                      disabled
                      style={{ textTransform: 'capitalize' }}
                    />
                    <small style={{ color: '#6b7280' }}>
                      {user.role === 'customer' 
                        ? 'As a customer, you can browse and book services' 
                        : 'As a service provider, you can list and manage services'
                      }
                    </small>
                  </div>

                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={loading}
                    style={{ width: '100%' }}
                  >
                    {loading ? 'Updating Profile...' : 'Update Profile'}
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column - Account Info & Stats */}
            <div>
              {/* Account Information */}
              <div className="card" style={{ marginBottom: '24px' }}>
                <h3 style={{ color: '#059669', marginBottom: '16px' }}>Account Information</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#6b7280' }}>User ID:</span>
                    <span style={{ color: '#1f2937', fontWeight: '500', fontFamily: 'monospace' }}>
                      #{user.id}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#6b7280' }}>Member Since:</span>
                    <span style={{ color: '#1f2937', fontWeight: '500' }}>
                      {formatDate(stats.memberSince)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#6b7280' }}>Status:</span>
                    <span style={{ 
                      color: '#10b981', 
                      fontWeight: '600',
                      backgroundColor: '#f0fdf4',
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px'
                    }}>
                      Active
                    </span>
                  </div>
                </div>
              </div>

              {/* Statistics */}
              <div className="card">
                <h3 style={{ color: '#059669', marginBottom: '16px' }}>Your Statistics</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {user.role === 'customer' ? (
                    <>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '12px',
                        padding: '12px',
                        backgroundColor: '#f0fdf4',
                        borderRadius: '8px'
                      }}>
                        <div style={{
                          width: '40px',
                          height: '40px',
                          backgroundColor: '#059669',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '1.2rem'
                        }}>
                          📋
                        </div>
                        <div>
                          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#059669' }}>
                            {stats.totalBookings}
                          </div>
                          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                            Total Bookings
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '12px',
                        padding: '12px',
                        backgroundColor: '#f0fdf4',
                        borderRadius: '8px'
                      }}>
                        <div style={{
                          width: '40px',
                          height: '40px',
                          backgroundColor: '#059669',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '1.2rem'
                        }}>
                          🔧
                        </div>
                        <div>
                          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#059669' }}>
                            {stats.totalServices}
                          </div>
                          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                            Active Services
                          </div>
                        </div>
                      </div>

                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '12px',
                        padding: '12px',
                        backgroundColor: '#f0fdf4',
                        borderRadius: '8px'
                      }}>
                        <div style={{
                          width: '40px',
                          height: '40px',
                          backgroundColor: '#0d9488',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '1.2rem'
                        }}>
                          📊
                        </div>
                        <div>
                          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0d9488' }}>
                            {stats.totalBookings}
                          </div>
                          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                            Total Bookings
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '12px',
                    padding: '12px',
                    backgroundColor: '#fef3c7',
                    borderRadius: '8px'
                  }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      backgroundColor: '#f59e0b',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '1.2rem'
                    }}>
                      ⭐
                    </div>
                    <div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>
                        {user.role === 'customer' ? 'Customer' : 'Provider'}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#92400e' }}>
                        Account Type
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="card">
                <h3 style={{ color: '#059669', marginBottom: '16px' }}>Quick Actions</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {user.role === 'customer' ? (
                    <>
                      <button 
                        onClick={() => window.location.href = '/services'}
                        className="btn btn-primary"
                        style={{ width: '100%', textAlign: 'left', justifyContent: 'flex-start' }}
                      >
                        🔍 Browse Services
                      </button>
                      <button 
                        onClick={() => window.location.href = '/my-bookings'}
                        className="btn btn-secondary"
                        style={{ width: '100%', textAlign: 'left', justifyContent: 'flex-start' }}
                      >
                        📋 View My Bookings
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={() => window.location.href = '/add-service'}
                        className="btn btn-primary"
                        style={{ width: '100%', textAlign: 'left', justifyContent: 'flex-start' }}
                      >
                        ➕ Add New Service
                      </button>
                      <button 
                        onClick={() => window.location.href = '/my-services'}
                        className="btn btn-secondary"
                        style={{ width: '100%', textAlign: 'left', justifyContent: 'flex-start' }}
                      >
                        🔧 Manage Services
                      </button>
                      <button 
                        onClick={() => window.location.href = '/my-bookings'}
                        className="btn btn-accent"
                        style={{ width: '100%', textAlign: 'left', justifyContent: 'flex-start' }}
                      >
                        📊 Booking Requests
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Security Section */}
          <div className="card" style={{ marginTop: '32px' }}>
            <h3 style={{ color: '#059669', marginBottom: '16px' }}>Security</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '16px',
                border: '1px solid #e5e7eb',
                borderRadius: '8px'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#1f2937', marginBottom: '4px' }}>
                    Password
                  </div>
                  <div style={{ color: '#6b7280', fontSize: '14px' }}>
                    Last changed: Recently
                  </div>
                </div>
                <button 
                  className="btn btn-warning"
                  style={{ fontSize: '14px', padding: '8px 16px' }}
                  onClick={() => alert('Password change feature coming soon!')}
                >
                  Change Password
                </button>
              </div>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '16px',
                border: '1px solid #e5e7eb',
                borderRadius: '8px'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#1f2937', marginBottom: '4px' }}>
                    Login Activity
                  </div>
                  <div style={{ color: '#6b7280', fontSize: '14px' }}>
                    Last login: Just now
                  </div>
                </div>
                <button 
                  className="btn btn-secondary"
                  style={{ fontSize: '14px', padding: '8px 16px' }}
                  onClick={() => alert('Login activity feature coming soon!')}
                >
                  View Activity
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;