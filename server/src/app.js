const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('./config/db');

const app = express();

const { router: auth, requireUser } = require('./routes/auth.routes');
const origins = process.env.CLIENT_ORIGIN?.split(',').map(value => value.trim())
  || ['http://localhost:5173', 'http://127.0.0.1:5173'];
app.use(cors({ origin: origins, credentials: true }));
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
      req.headers.origin && !origins.includes(req.headers.origin)) {
    return res.status(403).json({ success: false, message: 'Unrecognized request origin.' });
  }
  next();
});
app.use(require('cookie-parser')());
app.use(express.json({ limit: '32kb' }));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    database: mongoose.connection.readyState
  });
});

// Job application routes
app.use('/api/auth', auth);
app.use('/api/jobs', requireUser, require('./routes/jobApplication.routes'));

// 404 for unmatched routes
app.use((req, res, next) => {
  const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
});

// Central error handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? 'Internal Server Error' : err.message
  });
});

module.exports = app;
