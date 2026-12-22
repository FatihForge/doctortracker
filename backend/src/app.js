const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const env = require('./config/env');

const app = express();

app.use(
  cors({
    origin: env.corsOrigin,
    credentials: true,
  })
);
app.use(express.json());

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'doctor-tracker-backend',
    environment: env.nodeEnv,
    database: DB_STATES[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

module.exports = app;
