const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  userid: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: Date, required: true },
  entry: { type: Date, required: true },
  exit: {
    time: { type: Date },
    reason: { type: String } // You mentioned required, usually for the 'Sign Out' action
  }
}, { timestamps: true });

module.exports = mongoose.model('Attendance', attendanceSchema);