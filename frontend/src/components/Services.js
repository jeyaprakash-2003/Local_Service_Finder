import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Services = ({ user }) => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [bookingData, setBookingData] = useState({
    booking_date: '',
    booking_time: '',
    special_requests: ''
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get('/services');
      setServices(response.data);
    } catch (error) {
      setError('Failed to fetch services');
    } finally {
      setLoading(false);
    }
  };

  const openBookingModal = (service) => {
    setSelectedService(service);
    setShowBookingModal(true);
  };

  const closeBookingModal = () => {
    setShowBookingModal(false);
    setSelectedService(null);
    setBookingData({
      booking_date: '',
      booking_time: '',
      special_requests: ''
    });
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/bookings', {
        service_id: selectedService.id,
        ...bookingData
      });
      alert('Booking request sent successfully!');
      closeBookingModal();
    } catch (error) {
      alert(error.response?.data?.error || 'Booking failed');
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="text-center p-4">Loading services...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ padding: '40px 0' }}>
        <h1 style={{ color: '#059669', marginBottom: '16px' }}>
          Available Services
        </h1>
        <p style={{ color: '#6b7280', marginBottom: '32px' }}>
          Discover and book services from local providers
        </p>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map(service => (
            <div key={service.id} className="card">
              <h3 style={{ color: '#059669', marginBottom: '12px' }}>
                {service.title}
              </h3>
              <p style={{ color: '#6b7280', marginBottom: '12px' }}>
                {service.description}
              </p>
              <div style={{ marginBottom: '16px' }}>
                <strong>Category:</strong> {service.category}<br />
                <strong>Provider:</strong> {service.provider_name}<br />
                <strong>Price:</strong> ₹{service.price}<br />
                <strong>Duration:</strong> {service.duration}
              </div>
              {user.role === 'customer' && (
                <button 
                  onClick={() => openBookingModal(service)}
                  className="btn btn-primary"
                >
                  Book Now
                </button>
              )}
            </div>
          ))}
        </div>

        {services.length === 0 && !loading && (
          <div className="text-center p-4">
            <p>No services available at the moment.</p>
          </div>
        )}

        {/* Booking Modal */}
        {showBookingModal && selectedService && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div className="card" style={{ maxWidth: '500px', width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
              <h2 style={{ color: '#059669', marginBottom: '20px' }}>
                Book Service: {selectedService.title}
              </h2>
              
              <div style={{ marginBottom: '20px', padding: '16px', backgroundColor: '#f0fdf4', borderRadius: '8px' }}>
                <strong>Service Details:</strong><br />
                Price: ₹{selectedService.price}<br />
                Provider: {selectedService.provider_name}<br />
                Category: {selectedService.category}
              </div>
              
              <form onSubmit={handleBookingSubmit}>
                <div className="form-group">
                  <label className="form-label">Booking Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={bookingData.booking_date}
                    onChange={(e) => setBookingData({...bookingData, booking_date: e.target.value})}
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Booking Time</label>
                  <input
                    type="time"
                    className="form-input"
                    value={bookingData.booking_time}
                    onChange={(e) => setBookingData({...bookingData, booking_time: e.target.value})}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Special Requests</label>
                  <textarea
                    className="form-textarea"
                    value={bookingData.special_requests}
                    onChange={(e) => setBookingData({...bookingData, special_requests: e.target.value})}
                    rows="3"
                    placeholder="Any special requirements or instructions..."
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                  <button type="submit" className="btn btn-primary">
                    Confirm Booking
                  </button>
                  <button 
                    type="button" 
                    onClick={closeBookingModal}
                    className="btn btn-error"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Services;