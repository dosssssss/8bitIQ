const path = require('path');
const express = require('express');
const apiRoutes = require('./routes');
const sessionService = require('./services/sessionService');
const { usingSupabase } = require('./supabase');
const { apiNotFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

app.use(express.json());
app.use(express.static(FRONTEND_DIR));
app.use(express.static(PUBLIC_DIR));

// Allow browser clients (e.g. Expo Web on another port) to call /api.
app.use('/api', (req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.use('/api', apiRoutes);

// Unknown API routes get a JSON error instead of an HTML page.
app.use('/api', apiNotFound);

// Every error is returned as { success: false, message }.
app.use(errorHandler);

if (require.main === module) {
  // Read .env only when the server is started, never when tests load this file.
  require('dotenv').config({ quiet: true });
  console.log(`Data store: ${usingSupabase() ? 'Supabase' : 'memory (lost on restart)'}`);
  sessionService.startExpiryCheck();
  app.listen(PORT, () => {
    console.log(`8bitIQ running at http://localhost:${PORT}`);
  });
}

module.exports = app;
