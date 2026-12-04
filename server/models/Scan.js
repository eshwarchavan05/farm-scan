const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema({
  cropType: { type: String, default: 'unknown' },
  disease: { type: String },
  confidence: { type: Number },
  severity: { type: String },
  treatment: { type: String },
  healthy: { type: Boolean, default: false },
  className: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// history endpoint sorts by date, optionally per crop
scanSchema.index({ createdAt: -1 });
scanSchema.index({ cropType: 1, createdAt: -1 });

module.exports = mongoose.model('Scan', scanSchema);
