require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const routes = require('./routes');
const Quote = require('./models/Quote');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api', routes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Currency Converter API',
    version: '1.0.0',
    currency: process.env.CURRENCY || 'ARS',
    endpoints: {
      quotes: '/api/quotes',
      average: '/api/average',
      slippage: '/api/slippage',
      health: '/api/health'
    },
    documentation: 'See README.md for full API documentation'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
});

// Initialize database and start server
async function startServer() {
  try {
    console.log('Initializing database...');
    await Quote.createTable();
    
    // Schedule cleanup of old quotes every hour
    cron.schedule('0 * * * *', async () => {
      console.log('Running scheduled cleanup of old quotes...');
      const deleted = await Quote.deleteOld(3600);
      console.log(`Deleted ${deleted} old quotes`);
    });

    app.listen(PORT, () => {
      console.log(`
========================================
🚀 Server is running on port ${PORT}
📍 Environment: ${process.env.NODE_ENV || 'development'}
💱 Currency: ${process.env.CURRENCY || 'ARS'}
⏰ Cache TTL: ${process.env.CACHE_TTL_SECONDS || 60} seconds
========================================
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down gracefully...');
  process.exit(0);
});
