const mysql = require('mysql2/promise');
require('dotenv').config();

async function resetDatabase() {
  let connection;
  try {
    console.log('🔧 Connecting to MySQL...');
    
    // Create connection without specifying database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
    });

    console.log('✅ Connected to MySQL');
    console.log('🔄 Resetting database...');
    
    // Drop database if exists
    await connection.execute('DROP DATABASE IF EXISTS local_service_finder');
    console.log('✅ Database dropped');
    
    // Create new database
    await connection.execute('CREATE DATABASE local_service_finder');
    console.log('✅ Database created');
    
    // Use the database
    await connection.execute('USE local_service_finder');
    console.log('✅ Using database local_service_finder');
    
    // Create users table
    await connection.execute(`
      CREATE TABLE users (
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
    console.log('✅ Users table created');
    
    // Create services table
    await connection.execute(`
      CREATE TABLE services (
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
    console.log('✅ Services table created');
    
    // Create bookings table
    await connection.execute(`
      CREATE TABLE bookings (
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
    console.log('✅ Bookings table created');
    
    console.log('🎉 Database reset completed successfully!');
    console.log('📊 All tables created with correct structure including role column');
    
  } catch (error) {
    console.error('❌ Error resetting database:', error.message);
    console.log('💡 Please check:');
    console.log('   - Is MySQL running?');
    console.log('   - Are your database credentials correct?');
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

resetDatabase();