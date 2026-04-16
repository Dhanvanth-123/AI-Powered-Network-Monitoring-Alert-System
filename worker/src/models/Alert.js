const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
  type: { type: String, enum: ['success', 'warning', 'critical'], required: true },
  message: { type: String, required: true },
  explanation: { type: String },
  metricSnapshot: { type: Object },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Alert', AlertSchema);
