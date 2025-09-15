const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

// Import routes
const queueRoutes = require('../routes/queue');
const trainRoutes = require('../routes/trains');
const bookingRoutes = require('../routes/booking');

// Import services
const blockchainService = require('./services/blockchainService');

const app = express();
const PORT = process.env.PORT || 3003;

// Disable ETag generation to avoid 304 caching on dynamic endpoints
app.set('etag', false);

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Railway Booking Backend'
  });
});

// API Routes
app.use('/api/queue', queueRoutes);
app.use('/api/trains', trainRoutes);
app.use('/api/booking', bookingRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      message: 'Route not found',
      status: 404
    }
  });
});

// Initialize blockchain service
const initializeServer = async () => {
  try {
    console.log('Initializing blockchain service...');
    await blockchainService.initialize();
    console.log('Blockchain service initialized successfully');
    
    app.listen(PORT, () => {
      console.log(`🚂 Railway Booking Backend running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Failed to initialize server:', error);
    process.exit(1);
  }
};

// Start server
initializeServer();

module.exports = app;
