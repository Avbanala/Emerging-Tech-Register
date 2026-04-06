const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDb } = require('./db');
const technologyRoutes = require('./routes/technologies');
const riskRoutes = require('./routes/risks');
const dashboardRoutes = require('./routes/dashboard');
const domainRoutes = require('./routes/domains');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../../frontend')));

// API routes
app.use('/api/technologies', technologyRoutes);
app.use('/api/risk-assessments', riskRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/domains', domainRoutes);

// Error handler
app.use(require('./middleware/errorHandler'));

// SPA fallback — serve index.html for non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/index.html'));
});

// Initialize database and start server
async function start() {
  await initDb();
  app.listen(PORT, () => {
    console.log(`Emerging Tech Register running at http://localhost:${PORT}`);
  });
}

start().catch(err => {
  console.error('Failed to start:', err);
  process.exit(1);
});
