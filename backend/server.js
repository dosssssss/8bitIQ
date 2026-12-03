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

app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && /^http:\/\/(localhost|127\.0\.0\.1|\d{1,3}(?:\.\d{1,3}){3})(:\d+)?$/.test(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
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
