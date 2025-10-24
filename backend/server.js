const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Enhanced MySQL Database Configuration with better error handling
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'local_service_finder',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  reconnect: true
};

console.log('🔧 Database Configuration:', {
  host: dbConfig.host,
  user: dbConfig.user,
  database: dbConfig.database
});

// Create connection pool
let pool;
try {
  pool = mysql.createPool(dbConfig);
  console.log('✅ Database pool created successfully');
} catch (error) {
  console.error('❌ Failed to create database pool:', error);
  process.exit(1);
}

// Test database connection
async function testDatabaseConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    
    // Test query to verify database access
    const [rows] = await connection.execute('SELECT 1 as test');
    console.log('✅ Database test query successful');
    
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('💡 Please check:');
    console.error('   - Is MySQL running?');
    console.error('   - Are the database credentials correct?');
    console.error('   - Does the database exist?');
    return false;
  }
}

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'local-service-finder-secret-key-2024';

// Middleware to verify token
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const [users] = await pool.execute(
      'SELECT id, email, role FROM users WHERE id = ?',
      [decoded.userId]
    );
    
    if (users.length === 0) {
      return res.status(401).json({ error: 'User not found' });
    }
    
    req.user = users[0];
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

// Initialize Database Tables
async function initializeDatabase() {
  try {
    const connection = await pool.getConnection();
    
    console.log('🔄 Creating database tables...');

    // Create users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('customer', 'service_provider') NOT NULL,
        phone VARCHAR(20),
        address TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Users table ready');

    // Create services table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS services (
        id INT AUTO_INCREMENT PRIMARY KEY,
        provider_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        duration VARCHAR(50),
        availability ENUM('available', 'unavailable') DEFAULT 'available',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (provider_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Services table ready');

    // Create bookings table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        customer_id INT NOT NULL,
        service_id INT NOT NULL,
        provider_id INT NOT NULL,
        booking_date DATE NOT NULL,
        booking_time TIME NOT NULL,
        status ENUM('pending', 'accepted', 'rejected', 'completed') DEFAULT 'pending',
        special_requests TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
        FOREIGN KEY (provider_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Bookings table ready');

    // Create notifications table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        type ENUM('booking_update', 'new_booking', 'system') NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        related_booking_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (related_booking_id) REFERENCES bookings(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Notifications table ready');

    connection.release();
    console.log('🎉 All database tables initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
  }
}

// Auth Routes
app.post('/api/register', async (req, res) => {
  console.log('📝 Registration attempt received:', {
    name: req.body.name,
    email: req.body.email,
    role: req.body.role
  });

  try {
    const { name, email, password, role, phone, address } = req.body;

    // Validate input
    if (!name || !email || !password || !role) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ 
        error: 'All fields are required',
        missing: {
          name: !name,
          email: !email,
          password: !password,
          role: !role
        }
      });
    }

    if (!['customer', 'service_provider'].includes(role)) {
      console.log('❌ Invalid role:', role);
      return res.status(400).json({ error: 'Invalid role. Must be customer or service_provider' });
    }

    // Check if user already exists
    console.log('🔍 Checking if user exists:', email);
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      console.log('❌ User already exists:', email);
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Hash password
    console.log('🔐 Hashing password...');
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    console.log('💾 Inserting new user into database...');
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, role, phone, address) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hashedPassword, role, phone, address]
    );

    console.log('✅ User inserted with ID:', result.insertId);

    // Generate token
    const token = jwt.sign({ userId: result.insertId }, JWT_SECRET, { expiresIn: '24h' });

    console.log('✅ Registration successful for:', email);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: result.insertId,
        name,
        email,
        role,
        phone,
        address
      }
    });

  } catch (error) {
    console.error('❌ Registration error details:');
    console.error('   - Error message:', error.message);
    console.error('   - Error code:', error.code);
    console.error('   - SQL state:', error.sqlState);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      return res.status(500).json({ 
        error: 'Database access denied. Check your MySQL credentials.' 
      });
    }
    
    if (error.code === 'ER_BAD_DB_ERROR') {
      return res.status(500).json({ 
        error: 'Database does not exist. Please create the database first.' 
      });
    }
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(500).json({ 
        error: 'Cannot connect to MySQL. Make sure MySQL is running.' 
      });
    }

    res.status(500).json({ 
      error: 'Internal server error during registration',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = users[0];

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate token
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Service Routes
app.get('/api/services', async (req, res) => {
  try {
    const [services] = await pool.execute(`
      SELECT s.*, u.name as provider_name, u.phone as provider_phone 
      FROM services s 
      JOIN users u ON s.provider_id = u.id 
      WHERE s.availability = 'available'
      ORDER BY s.created_at DESC
    `);
    res.json(services);
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/services', authenticateToken, async (req, res) => {
  try {
    const { title, description, category, price, duration } = req.body;
    const providerId = req.user.id;

    if (req.user.role !== 'service_provider') {
      return res.status(403).json({ error: 'Only service providers can add services' });
    }

    if (!title || !description || !category || !price) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const [result] = await pool.execute(
      'INSERT INTO services (provider_id, title, description, category, price, duration) VALUES (?, ?, ?, ?, ?, ?)',
      [providerId, title, description, category, price, duration]
    );

    res.status(201).json({
      message: 'Service added successfully',
      service: {
        id: result.insertId,
        title,
        description,
        category,
        price,
        duration
      }
    });
  } catch (error) {
    console.error('Add service error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Booking Routes
app.post('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const { service_id, booking_date, booking_time, special_requests } = req.body;
    const customerId = req.user.id;

    if (req.user.role !== 'customer') {
      return res.status(403).json({ error: 'Only customers can book services' });
    }

    // Get service details to get provider_id
    const [services] = await pool.execute(
      'SELECT * FROM services WHERE id = ?',
      [service_id]
    );

    if (services.length === 0) {
      return res.status(404).json({ error: 'Service not found' });
    }

    const service = services[0];

    const [result] = await pool.execute(
      'INSERT INTO bookings (customer_id, service_id, provider_id, booking_date, booking_time, special_requests) VALUES (?, ?, ?, ?, ?, ?)',
      [customerId, service_id, service.provider_id, booking_date, booking_time, special_requests]
    );

    // Create notification for service provider
    const [customer] = await pool.execute(
      'SELECT name FROM users WHERE id = ?',
      [customerId]
    );

    const customerName = customer[0]?.name || 'A customer';

    await pool.execute(
      'INSERT INTO notifications (user_id, title, message, type, related_booking_id) VALUES (?, ?, ?, ?, ?)',
      [
        service.provider_id,
        'New Booking Request! 📋',
        `${customerName} has requested to book your service "${service.title}"`,
        'new_booking',
        result.insertId
      ]
    );

    res.status(201).json({
      message: 'Booking request sent successfully',
      booking: {
        id: result.insertId,
        service_id,
        booking_date,
        booking_time,
        special_requests
      }
    });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Enhanced booking status update with notifications
app.put('/api/bookings/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (req.user.role !== 'service_provider') {
      return res.status(403).json({ error: 'Only service providers can update booking status' });
    }

    // Get booking details
    const [bookings] = await pool.execute(
      `SELECT b.*, s.title as service_title, u.name as customer_name, u.email as customer_email 
       FROM bookings b 
       JOIN services s ON b.service_id = s.id 
       JOIN users u ON b.customer_id = u.id 
       WHERE b.id = ? AND b.provider_id = ?`,
      [id, req.user.id]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const booking = bookings[0];

    // Update booking status
    const [result] = await pool.execute(
      'UPDATE bookings SET status = ? WHERE id = ? AND provider_id = ?',
      [status, id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Create notification for customer
    let notificationTitle = '';
    let notificationMessage = '';

    switch (status) {
      case 'accepted':
        notificationTitle = 'Booking Accepted! 🎉';
        notificationMessage = `Your booking for "${booking.service_title}" has been accepted by the service provider.`;
        break;
      case 'rejected':
        notificationTitle = 'Booking Declined';
        notificationMessage = `Your booking for "${booking.service_title}" has been declined by the service provider.`;
        break;
      case 'completed':
        notificationTitle = 'Service Completed';
        notificationMessage = `Your booking for "${booking.service_title}" has been marked as completed.`;
        break;
      default:
        notificationTitle = 'Booking Status Updated';
        notificationMessage = `Your booking status for "${booking.service_title}" has been updated to ${status}.`;
    }

    await pool.execute(
      'INSERT INTO notifications (user_id, title, message, type, related_booking_id) VALUES (?, ?, ?, ?, ?)',
      [booking.customer_id, notificationTitle, notificationMessage, 'booking_update', id]
    );

    console.log(`✅ Booking ${id} status updated to ${status}, notification sent to customer`);

    res.json({ 
      message: 'Booking status updated successfully',
      notification_sent: true
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's bookings
app.get('/api/my-bookings', authenticateToken, async (req, res) => {
  try {
    let query = '';
    let params = [];

    if (req.user.role === 'customer') {
      query = `
        SELECT b.*, s.title as service_title, s.description as service_description, 
               u.name as provider_name, u.phone as provider_phone
        FROM bookings b
        JOIN services s ON b.service_id = s.id
        JOIN users u ON b.provider_id = u.id
        WHERE b.customer_id = ?
        ORDER BY b.created_at DESC
      `;
      params = [req.user.id];
    } else {
      query = `
        SELECT b.*, s.title as service_title, s.description as service_description, 
               u.name as customer_name, u.phone as customer_phone
        FROM bookings b
        JOIN services s ON b.service_id = s.id
        JOIN users u ON b.customer_id = u.id
        WHERE b.provider_id = ?
        ORDER BY b.created_at DESC
      `;
      params = [req.user.id];
    }

    const [bookings] = await pool.execute(query, params);
    res.json(bookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get provider's services
app.get('/api/my-services', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'service_provider') {
      return res.status(403).json({ error: 'Only service providers can view their services' });
    }

    const [services] = await pool.execute(
      'SELECT * FROM services WHERE provider_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    res.json(services);
  } catch (error) {
    console.error('Get my services error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Notifications Routes
app.get('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const [notifications] = await pool.execute(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.execute(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mark all notifications as read
app.put('/api/notifications/read-all', authenticateToken, async (req, res) => {
  try {
    await pool.execute(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = ?',
      [req.user.id]
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Service availability toggle
app.put('/api/services/:id/availability', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { availability } = req.body;

    if (req.user.role !== 'service_provider') {
      return res.status(403).json({ error: 'Only service providers can update service availability' });
    }

    const [result] = await pool.execute(
      'UPDATE services SET availability = ? WHERE id = ? AND provider_id = ?',
      [availability, id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json({ message: 'Service availability updated successfully' });
  } catch (error) {
    console.error('Update service availability error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Profile update route
app.put('/api/profile', authenticateToken, async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const userId = req.user.id;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const [result] = await pool.execute(
      'UPDATE users SET name = ?, phone = ?, address = ? WHERE id = ?',
      [name, phone, address, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get updated user data
    const [users] = await pool.execute(
      'SELECT id, name, email, role, phone, address FROM users WHERE id = ?',
      [userId]
    );

    res.json({
      message: 'Profile updated successfully',
      user: users[0]
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint with detailed database info
app.get('/api/health', async (req, res) => {
  try {
    const [result] = await pool.execute('SELECT 1 as db_status');
    const [users] = await pool.execute('SELECT COUNT(*) as user_count FROM users');
    const [services] = await pool.execute('SELECT COUNT(*) as service_count FROM services');
    const [bookings] = await pool.execute('SELECT COUNT(*) as booking_count FROM bookings');
    const [notifications] = await pool.execute('SELECT COUNT(*) as notification_count FROM notifications');
    
    res.json({ 
      status: 'OK', 
      database: 'Connected',
      timestamp: new Date().toISOString(),
      stats: {
        users: users[0].user_count,
        services: services[0].service_count,
        bookings: bookings[0].booking_count,
        notifications: notifications[0].notification_count
      },
      currency: 'INR (₹)',
      features: {
        notifications: true,
        real_time_updates: true,
        indian_rupees: true
      }
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'Error', 
      database: 'Disconnected',
      error: error.message,
      details: 'Check database connection and credentials'
    });
  }
});

// Initialize database and start server
async function startServer() {
  console.log('🚀 Starting Local Service Finder Server...');
  console.log('📋 Checking database connection...');
  
  const dbConnected = await testDatabaseConnection();
  
  if (!dbConnected) {
    console.log('\n❌ CRITICAL: Database connection failed!');
    console.log('💡 Troubleshooting steps:');
    console.log('   1. Make sure MySQL server is running');
    console.log('   2. Check your .env file credentials');
    console.log('   3. Create the database: CREATE DATABASE local_service_finder;');
    console.log('   4. Verify MySQL user permissions');
    process.exit(1);
  }

  await initializeDatabase();

  app.listen(PORT, () => {
    console.log('\n🎉 Server started successfully!');
    console.log(`📍 Server running on: http://localhost:${PORT}`);
    console.log(`🔍 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📊 API Base URL: http://localhost:${PORT}/api`);
    console.log('\n💰 Currency: Indian Rupees (₹)');
    console.log('🔔 Notifications: Enabled');
    console.log('📱 Real-time updates: Active');
    console.log('\n✅ Ready to accept requests!');
  });
}

// Handle uncaught errors
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err);
});

process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

// Update service route
app.put('/api/services/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, price, duration } = req.body;

    if (req.user.role !== 'service_provider') {
      return res.status(403).json({ error: 'Only service providers can update services' });
    }

    const [result] = await pool.execute(
      'UPDATE services SET title = ?, description = ?, category = ?, price = ?, duration = ? WHERE id = ? AND provider_id = ?',
      [title, description, category, price, duration, id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json({ message: 'Service updated successfully' });
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete service route
app.delete('/api/services/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.role !== 'service_provider') {
      return res.status(403).json({ error: 'Only service providers can delete services' });
    }

    const [result] = await pool.execute(
      'DELETE FROM services WHERE id = ? AND provider_id = ?',
      [id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

startServer();