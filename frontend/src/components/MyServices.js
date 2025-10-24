import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const MyServices = ({ user }) => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingService, setEditingService] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    duration: ''
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get('/my-services');
      setServices(response.data);
    } catch (error) {
      setError('Failed to fetch services');
    } finally {
      setLoading(false);
    }
  };

  const toggleServiceAvailability = async (serviceId, currentAvailability) => {
    try {
      const newAvailability = currentAvailability === 'available' ? 'unavailable' : 'available';
      await axios.put(`/services/${serviceId}/availability`, { availability: newAvailability });
      fetchServices();
    } catch (error) {
      alert('Failed to update service availability');
    }
  };

  const openEditModal = (service) => {
    setEditingService(service);
    setEditFormData({
      title: service.title,
      description: service.description,
      category: service.category,
      price: service.price,
      duration: service.duration
    });
  };

  const closeEditModal = () => {
    setEditingService(null);
    setEditFormData({
      title: '',
      description: '',
      category: '',
      price: '',
      duration: ''
    });
  };

  const handleEditChange = (e) => {
    setEditFormData({
      ...editFormData,
      [e.target.name]: e.target.value
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/services/${editingService.id}`, editFormData);
      alert('Service updated successfully!');
      fetchServices();
      closeEditModal();
    } catch (error) {
      alert('Failed to update service');
    }
  };

  const deleteService = async (serviceId) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await axios.delete(`/services/${serviceId}`);
        alert('Service deleted successfully!');
        fetchServices();
      } catch (error) {
        alert('Failed to delete service');
      }
    }
  };

  const categories = [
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h1 style={{ color: '#059669', marginBottom: '8px' }}>
              My Services
            </h1>
            <p style={{ color: '#6b7280' }}>
              Manage your service listings and availability
            </p>
          </div>
          <Link to="/add-service" className="btn btn-primary">
            Add New Service
          </Link>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {services.length === 0 ? (
          <div className="card text-center">
            <h3 style={{ color: '#6b7280', marginBottom: '16px' }}>
              No services found
            </h3>
            <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
              You haven't added any services yet. Start by creating your first service listing.
            </p>
            <Link to="/add-service" className="btn btn-primary">
              Add Your First Service
            </Link>
          </div>
        ) : (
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
                  <strong>Price:</strong> ₹{service.price}<br />
                  <strong>Duration:</strong> {service.duration}<br />
                  <strong>Status:</strong> 
                  <span 
                    style={{
                      color: service.availability === 'available' ? '#10b981' : '#dc2626',
                      fontWeight: '600',
                      marginLeft: '8px'
                    }}
                  >
                    {service.availability === 'available' ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button 
                    onClick={() => toggleServiceAvailability(service.id, service.availability)}
                    className={`btn ${service.availability === 'available' ? 'btn-warning' : 'btn-success'}`}
                    style={{ fontSize: '14px', padding: '8px 16px' }}
                  >
                    {service.availability === 'available' ? 'Mark Unavailable' : 'Mark Available'}
                  </button>
                  
                  <button 
                    onClick={() => openEditModal(service)}
                    className="btn btn-secondary"
                    style={{ fontSize: '14px', padding: '8px 16px' }}
                  >
                    Edit
                  </button>

                  <button 
                    onClick={() => deleteService(service.id)}
                    className="btn btn-error"
                    style={{ fontSize: '14px', padding: '8px 16px' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Edit Service Modal */}
        {editingService && (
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
            <div className="card" style={{ maxWidth: '600px', width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
              <h2 style={{ color: '#059669', marginBottom: '20px' }}>
                Edit Service
              </h2>
              
              <form onSubmit={handleEditSubmit}>
                <div className="form-group">
                  <label className="form-label">Service Title</label>
                  <input
                    type="text"
                    name="title"
                    className="form-input"
                    value={editFormData.title}
                    onChange={handleEditChange}
                    placeholder="e.g., Professional Home Cleaning"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    className="form-textarea"
                    value={editFormData.description}
                    onChange={handleEditChange}
                    placeholder="Describe your service in detail..."
                    rows="4"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    name="category"
                    className="form-select"
                    value={editFormData.category}
                    onChange={handleEditChange}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Price (₹)</label>
                  <input
                    type="number"
                    name="price"
                    className="form-input"
                    value={editFormData.price}
                    onChange={handleEditChange}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Duration</label>
                  <input
                    type="text"
                    name="duration"
                    className="form-input"
                    value={editFormData.duration}
                    onChange={handleEditChange}
                    placeholder="e.g., 2 hours, 1 day, 30 minutes"
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                  <button type="submit" className="btn btn-primary">
                    Update Service
                  </button>
                  <button 
                    type="button" 
                    onClick={closeEditModal}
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

export default MyServices;