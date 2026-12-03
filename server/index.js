const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const routes = require('./routes/index');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
// CLIENT_ORIGIN="https://a.app,https://b.app" locks the API to known frontends; unset = open (dev)
const allowedOrigins = (process.env.CLIENT_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({
  origin: allowedOrigins.length ? allowedOrigins : '*',
  credentials: false
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Create uploads folder if it doesn't exist
const fs = require('fs');
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// API Routes
app.use('/api', routes);

// Health check - also says whether history (MongoDB) is available
app.get('/health', (req, res) => res.json({
  status: 'FarmScan backend running ✅',
  db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  uptime: Math.round(process.uptime()),
}));

// Serve React frontend in production
if (process.env.NODE_ENV === 'production') {
  const buildPath = path.join(__dirname, '../client/build');
  if (fs.existsSync(buildPath)) {
    app.use(express.static(buildPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(buildPath, 'index.html'));
    });
  } else {
    console.warn('⚠️  Client build not found at:', buildPath);
    console.warn('   Run "cd client && npm run build" to create it.');
  }
}

// Start server immediately — MongoDB is optional
app.listen(PORT, () => {
  console.log(`✅ FarmScan server running on http://localhost:${PORT}`);
});

// Try connecting to MongoDB (won't crash server if it fails)
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/farmscan';
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.warn('⚠️  MongoDB not connected (scans won\'t be saved, but app still works):', err.message);
  });
