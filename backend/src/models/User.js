const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  mfaSecret: { type: String, default: 'mock-mfa-1234' }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
