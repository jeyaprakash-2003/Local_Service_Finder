import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Services from './components/Services';
import MyBookings from './components/MyBookings';
import MyServices from './components/MyServices';
import AddService from './components/AddService';
import Home from './pages/Home';
import Profile from './pages/Profile';
import './index.css';

// Axios configuration
axios.defaults.baseURL = 'http://localhost:5000/api';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
    // Redirect to home page after logout
    window.location.href = '/';
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  if (loading) {
    return (
      <div className="container">
        <div className="text-center p-4">Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Navbar user={user} onLogout={logout} />
        <Routes>
          {/* Public Routes */}
          <Route 
            path="/" 
            element={!user ? <Home /> : <Navigate to="/dashboard" />} 
          />
          <Route 
            path="/login" 
            element={!user ? <Login onLogin={login} /> : <Navigate to="/dashboard" />} 
          />
          <Route 
            path="/register" 
            element={!user ? <Register onLogin={login} /> : <Navigate to="/dashboard" />} 
          />

          <Route 
  path="/profile" 
  element={user ? <Profile user={user} onUserUpdate={updateUser} /> : <Navigate to="/" />} 
/>

          {/* Protected Routes */}
          <Route 
            path="/dashboard" 
            element={user ? <Dashboard user={user} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/services" 
            element={user ? <Services user={user} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/my-bookings" 
            element={user ? <MyBookings user={user} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/my-services" 
            element={user ? <MyServices user={user} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/add-service" 
            element={user ? <AddService user={user} /> : <Navigate to="/" />} 
          />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to={user ? "/dashboard" : "/"} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;