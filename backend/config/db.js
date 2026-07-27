const mysql = require('mysql2/promise');
require('dotenv').config();

// Create a connection pool for better performance
const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '3306'),
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'fleettrack_db',
  waitForConnections: true,
  connectionLimit:    20,
  queueLimit:         0,
  timezone: '+05:30', // IST
  decimalNumbers: true,
  // Return dates as strings for easier handling
  dateStrings: false,
});

// Test connection on startup
pool.getConnection()
  .then(conn => {
    console.log('✅ MySQL connected — fleettrack_db');
    conn.release();
  })
  .catch(err => {
    console.error('❌ MySQL connection failed:', err.message);
    console.error('   Please ensure MySQL is running and .env is configured correctly.');
  });

module.exports = pool;
