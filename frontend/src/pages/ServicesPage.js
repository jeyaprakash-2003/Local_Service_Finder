import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ServicesPage = ({ user }) => {
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [bookingData, setBookingData] = useState({
    booking_date: '',
    booking_time: '',
    special_requests: ''
  });

  const categories = [
    'all',
    'Home Cleaning',
    'Plumbing',
    'Electrical',
    'Carpentry',
    'Painting',
    'Gardening',
    'Moving & Storage',
    'Tutoring',
    'Beauty & Wellness',
    'Automotive',
    'IT & Computer',
    'Other'
  ];

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    filterServices();
  }, [services, searchTerm, selectedCategory]);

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

  const filterServices = () => {
    let filtered = services;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(service =>
        service.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(service => service.category === selectedCategory);
    }

    setFilteredServices(filtered);
  };

  const openBookingModal = (service) => {
    if (user.role !== 'customer') {
      alert('Only customers can book services');
      return;
    }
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
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ color: '#059669', marginBottom: '8px' }}>
            Browse Services
          </h1>
          <p style={{ color: '#6b7280' }}>
            Discover and book services from local providers
          </p>
        </div>

        {/* Search and Filter */}
        <div className="card" style={{ marginBottom: '32px' }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Search Services</label>
              <input
                type="text"
                className="form-input"
                placeholder="Search by service name, description, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">Filter by Category</label>
              <select
                className="form-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map(service => (
            <div key={service.id} className="card">
              <div style={{ 
                height: '200px', 
                backgroundColor: '#f0fdf4',
                borderRadius: '8px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#059669',
                fontSize: '3rem'
              }}>
                {service.category === 'Home Cleaning' && '🏠'}
                {service.category === 'Plumbing' && '🔧'}
                {service.category === 'Electrical' && '⚡'}
                {service.category === 'Carpentry' && '🪵'}
                {service.category === 'Painting' && '🎨'}
                {service.category === 'Gardening' && '🌿'}
                {service.category === 'Moving & Storage' && '🚚'}
                {service.category === 'Tutoring' && '📚'}
                {service.category === 'Beauty & Wellness' && '💅'}
                {service.category === 'Automotive' && '🚗'}
                {service.category === 'IT & Computer' && '💻'}
                {!['Home Cleaning', 'Plumbing', 'Electrical', 'Carpentry', 'Painting', 'Gardening', 'Moving & Storage', 'Tutoring', 'Beauty & Wellness', 'Automotive', 'IT & Computer'].includes(service.category) && '🔧'}
              </div>

              <h3 style={{ color: '#059669', marginBottom: '12px' }}>
                {service.title}
              </h3>
              
              <p style={{ color: '#6b7280', marginBottom: '12px', fontSize: '14px' }}>
                {service.description}
              </p>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong>Category:</strong>
                  <span style={{ 
                    backgroundColor: '#f0fdf4',
                    color: '#059669',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    {service.category}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong>Price:</strong>
                  <span style={{ color: '#059669', fontWeight: '600' }}>
                    ${service.price}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong>Duration:</strong>
                  <span>{service.duration}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong>Provider:</strong>
                  <span>{service.provider_name}</span>
                </div>
              </div>

              {user.role === 'customer' && (
                <button 
                  onClick={() => openBookingModal(service)}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  Book Now
                </button>
              )}

              {user.role === 'service_provider' && (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '12px',
                  backgroundColor: '#f0fdf4',
                  borderRadius: '8px',
                  color: '#059669',
                  fontWeight: '600'
                }}>
                  Your Role: Provider
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredServices.length === 0 && !loading && (
          <div className="card text-center">
            <h3 style={{ color: '#6b7280', marginBottom: '16px' }}>
              No services found
            </h3>
            <p style={{ color: '#9ca3af' }}>
              {searchTerm || selectedCategory !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'No services are currently available'
              }
            </p>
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
                  <label className="form-label">Special Requests (Optional)</label>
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

export default ServicesPage;