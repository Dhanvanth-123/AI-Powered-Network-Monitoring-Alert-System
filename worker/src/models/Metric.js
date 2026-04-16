const mongoose = require('mongoose');

const MetricSchema = new mongoose.Schema({
  latency: { type: Number, required: true },
  packetLoss: { type: Number, required: true },
  bandwidth: { type: Number, required: true }, // in Mbps
  timestamp: { type: Date, default: Date.now },
  source: { type: String, default: 'simulation' }
}, { timestamps: true });

module.exports = mongoose.model('Metric', MetricSchema);
