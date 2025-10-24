import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Notifications from './Notifications';

const Navbar = ({ user, onLogout }) => {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="container">
        <div className="nav-content">
          <Link to="/dashboard" className="nav-brand">
            Local Service Finder
          </Link>
          
          <div className="nav-links">
            {user ? (
              <>

                <Link 
  to="/profile" 
  className={`nav-link ${location.pathname === '/profile' ? 'active' : ''}`}
>
  Profile
</Link>
                <Link 
                  to="/dashboard" 
                  className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
                >
                  Dashboard
                </Link>
                
                {/* Show Browse Services only for customers */}
                {user.role === 'customer' && (
                  <Link 
                    to="/services" 
                    className={`nav-link ${location.pathname === '/services' ? 'active' : ''}`}
                  >
                    Browse Services
                  </Link>
                )}

                {user.role === 'customer' && (
                  <Link 
                    to="/my-bookings" 
                    className={`nav-link ${location.pathname === '/my-bookings' ? 'active' : ''}`}
                  >
                    My Bookings
                  </Link>
                )}

                {user.role === 'service_provider' && (
                  <>
                    <Link 
                      to="/my-services" 
                      className={`nav-link ${location.pathname === '/my-services' ? 'active' : ''}`}
                    >
                      My Services
                    </Link>
                    <Link 
                      to="/add-service" 
                      className={`nav-link ${location.pathname === '/add-service' ? 'active' : ''}`}
                    >
                      Add Service
                    </Link>
                    <Link 
                      to="/my-bookings" 
                      className={`nav-link ${location.pathname === '/my-bookings' ? 'active' : ''}`}
                    >
                      Booking Requests
                    </Link>
                  </>
                )}

                {/* Notifications Component */}
                <Notifications />

                <div className="nav-link">
                  Welcome, {user.name} ({user.role})
                </div>
                
                <button 
                  onClick={onLogout}
                  className="btn btn-error"
                  style={{ padding: '8px 16px', fontSize: '14px' }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">Login</Link>
                <Link to="/register" className="nav-link">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;