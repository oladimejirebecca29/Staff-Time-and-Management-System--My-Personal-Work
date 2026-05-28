const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  onLeave: { type: String, enum: ['YES', 'NO'], default: 'NO' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
  purposeOfLeave: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Leave', leaveSchema);