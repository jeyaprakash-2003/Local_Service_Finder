import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="container">
      <div style={{ padding: '80px 0', textAlign: 'center' }}>
        {/* Hero Section */}
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h1 style={{ 
            fontSize: '3.5rem', 
            color: '#059669', 
            marginBottom: '24px',
            fontWeight: '700'
          }}>
            Find Local Services Near You
          </h1>
          
          <p style={{ 
            fontSize: '1.25rem', 
            color: '#6b7280', 
            marginBottom: '48px',
            lineHeight: '1.6'
          }}>
            Connect with trusted service providers in your area. From home repairs to professional services, 
            find exactly what you need with just a few clicks.
          </p>

          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register?role=customer" className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '18px' }}>
              Find Services
            </Link>
            <Link to="/register?role=service_provider" className="btn btn-secondary" style={{ padding: '16px 32px', fontSize: '18px' }}>
              Offer Services
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <div style={{ marginTop: '120px' }}>
          <h2 style={{ 
            color: '#1f2937', 
            marginBottom: '60px',
            fontSize: '2.5rem'
          }}>
            How It Works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card text-center">
              <div style={{
                width: '80px',
                height: '80px',
                backgroundColor: '#f0fdf4',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
                border: '2px solid #059669'
              }}>
                <span style={{ fontSize: '2rem', color: '#059669' }}>1</span>
              </div>
              <h3 style={{ color: '#059669', marginBottom: '16px' }}>Sign Up</h3>
              <p style={{ color: '#6b7280' }}>
                Create an account as a customer or service provider. It's quick and easy!
              </p>
            </div>

            <div className="card text-center">
              <div style={{
                width: '80px',
                height: '80px',
                backgroundColor: '#f0fdf4',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
                border: '2px solid #0d9488'
              }}>
                <span style={{ fontSize: '2rem', color: '#0d9488' }}>2</span>
              </div>
              <h3 style={{ color: '#0d9488', marginBottom: '16px' }}>Browse or List</h3>
              <p style={{ color: '#6b7280' }}>
                Customers can browse services, providers can list their offerings.
              </p>
            </div>

            <div className="card text-center">
              <div style={{
                width: '80px',
                height: '80px',
                backgroundColor: '#f0fdf4',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
                border: '2px solid #fbbf24'
              }}>
                <span style={{ fontSize: '2rem', color: '#fbbf24' }}>3</span>
              </div>
              <h3 style={{ color: '#fbbf24', marginBottom: '16px' }}>Connect & Book</h3>
              <p style={{ color: '#6b7280' }}>
                Book services instantly and manage everything in one place.
              </p>
            </div>
          </div>
        </div>

        {/* Categories Section */}
        <div style={{ marginTop: '120px' }}>
          <h2 style={{ 
            color: '#1f2937', 
            marginBottom: '60px',
            fontSize: '2.5rem'
          }}>
            Popular Service Categories
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: 'Home Cleaning', icon: '🏠' },
              { name: 'Plumbing', icon: '🔧' },
              { name: 'Electrical', icon: '⚡' },
              { name: 'Carpentry', icon: '🪵' },
              { name: 'Painting', icon: '🎨' },
              { name: 'Gardening', icon: '🌿' },
              { name: 'Moving', icon: '🚚' },
              { name: 'Tutoring', icon: '📚' }
            ].map((category, index) => (
              <div key={index} className="card text-center" style={{ cursor: 'pointer', transition: 'transform 0.3s' }}>
                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>
                  {category.icon}
                </div>
                <h4 style={{ color: '#059669' }}>{category.name}</h4>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div style={{ 
          marginTop: '120px', 
          backgroundColor: '#059669',
          borderRadius: '20px',
          padding: '60px 40px',
          color: 'white'
        }}>
          <h2 style={{ marginBottom: '24px', fontSize: '2.5rem' }}>
            Ready to Get Started?
          </h2>
          <p style={{ marginBottom: '32px', fontSize: '1.25rem', opacity: '0.9' }}>
            Join thousands of satisfied customers and service providers today.
          </p>
          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn" style={{ 
              backgroundColor: 'white', 
              color: '#059669',
              padding: '16px 32px',
              fontSize: '18px'
            }}>
              Sign Up Free
            </Link>
            <Link to="/login" className="btn" style={{ 
              border: '2px solid white',
              color: 'white',
              padding: '16px 32px',
              fontSize: '18px',
              backgroundColor: 'transparent'
            }}>
              Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;