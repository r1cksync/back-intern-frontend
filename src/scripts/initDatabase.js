require('dotenv').config();
const Quote = require('../models/Quote');
const db = require('../config/database');

async function initDatabase() {
  try {
    console.log('Starting database initialization...');
    
    // Test connection
    await db.query('SELECT NOW()');
    console.log('✓ Database connection successful');
    
    // Create tables
    await Quote.createTable();
    console.log('✓ Database tables created successfully');
    
    console.log('\n✅ Database initialization complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

initDatabase();
