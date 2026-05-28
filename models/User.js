const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  surname: { type: String, required: true },
  othername: { type: String, required: true },
  phonenumber: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['ADMIN', 'STAFF'], default: 'STAFF' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);