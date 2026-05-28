const Attendance = require('../models/Attendance');
const User = require('../models/User');
const Leave = require('../models/Leave');
const mongoose = require('mongoose');
const { calculateStatus } = require('../utils/timeHelpers');

// --- STAFF ACTIONS ---

// 1. SIGN ENTRY (With Weekend Block & Proven Database Fields)
exports.signEntry = async (req, res) => {
  try {
    const userId = req.user.id; 
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 = Sunday, 6 = Saturday

    // 1. Strict Business Rule: Block Saturdays (6) and Sundays (0)
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return res.status(400).json({ 
        message: "Access denied: Clock-in is only permitted from Monday to Friday." 
      });
    }

    // 2. Prevent double sign-in for the same day
    const today = new Date().setHours(0, 0, 0, 0);
    const existing = await Attendance.findOne({ 
      userid: userId, 
      date: { $gte: today } 
    });

    if (existing) return res.status(400).json({ message: "Already signed in today" });

    const status = calculateStatus(now);

    // 3. Create the record using your validated schema keys
    const record = await Attendance.create({
      userid: userId, // Match schema validation
      entry: now,     // Match schema validation
      status,         // 'Late' or 'On-time'
      date: now
    });

    res.status(201).json({ message: "Entry signed", record });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2. SIGN EXIT (Updated to clean up the deprecation warning)
exports.signExit = async (req, res) => {
  try {
    const { exitReason } = req.body;
    const userId = req.user.id;

    const record = await Attendance.findOneAndUpdate(
      { userid: userId, exit: null }, 
      { exit: new Date(), exitReason },
      { returnDocument: 'after' } // <-- Replaced { new: true }
    );

    if (!record) return res.status(404).json({ message: "No active entry found" });

    res.json({ message: "Exit signed", record });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 3. REQUEST LEAVE
exports.requestLeave = async (req, res) => {
  try {
    const { startDate, endDate, purposeOfLeave } = req.body;
    if (new Date(startDate) >= new Date(endDate)) {
      return res.status(400).json({ message: "End date must be after start date" });
    }

    const leaveRequest = await Leave.create({
      userId: req.user.id,
      startDate,
      endDate,
      purposeOfLeave,
      status: 'PENDING',
      onLeave: 'NO'
    });

    res.status(201).json({ message: "Leave request submitted successfully", leaveRequest });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// --- ADMIN QUERIES ---

// 4. GET ALL ATTENDANCE (Fixed schema reference)
exports.getAllAttendance = async (req, res) => {
  try {
    const { status, date } = req.query;
    let query = {};

    if (status) query.status = status;

    if (date) {
      const start = new Date(date).setHours(0,0,0,0);
      const end = new Date(date).setHours(23,59,59,999);
      query.date = { $gte: start, $lte: end };
    }

    const report = await Attendance.find(query)
      .populate('userid', 'surname othername email') // Changed to lowercase userid
      .sort({ date: -1 });

    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 5. GET INDIVIDUAL REPORT (Fixed Aggregation Schema Keys)
exports.getIndividualReport = async (req, res) => {
  try {
    const { userId, start, end } = req.query; 
    const report = await Attendance.aggregate([
      { $match: { 
          userid: new mongoose.Types.ObjectId(userId), // Changed to lowercase userid
          date: { $gte: new Date(start), $lte: new Date(end) }
      }},
      { $lookup: { from: 'users', localField: 'userid', foreignField: '_id', as: 'worker' }}, // Changed localField
      { $unwind: '$worker' },
      { $project: { "worker.password": 0, "worker.role": 0 }}
    ]);
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 6. APPROVE LEAVE
exports.approveLeave = async (req, res) => {
  try {
    const { leaveId, status } = req.body; 
    
    const updatedLeave = await Leave.findByIdAndUpdate(
      leaveId, 
      { status, onLeave: status === 'APPROVED' ? 'YES' : 'NO' }, 
      { new: true }
    );

    // ADD THIS CHECK:
    if (!updatedLeave) {
      return res.status(404).json({ message: "Leave request not found. Check your leaveId!" });
    }

    res.json({ message: "Leave status updated", updatedLeave });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 7. GET WORKERS ON LEAVE
exports.getWorkersOnLeave = async (req, res) => {
  try {
    const leaves = await Leave.find({ onLeave: 'YES' }).populate('userId', 'surname othername');
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 8. DASHBOARD STATS (Fixed to track 'Late' or 'On-time' properly)
exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date().setHours(0,0,0,0);
    
    const [totalPresent, lateToday, pendingLeaves] = await Promise.all([
      Attendance.countDocuments({ date: { $gte: today } }),
      Attendance.countDocuments({ date: { $gte: today }, status: 'Late' }), // Matches your helper file casing
      Leave.countDocuments({ status: 'PENDING' })
    ]);

    res.json({
      present: totalPresent,
      late: lateToday,
      pendingLeaves: pendingLeaves
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 9. GET WORKER PROFILE BY ID
exports.getWorkerById = async (req, res) => {
  try {
    const { id } = req.params; // Grabs the ID directly from the URL path

    // Find the user but exclude their hashed password for safety
    const worker = await User.findById(id).select('-password');

    if (!worker) {
      return res.status(404).json({ message: "Worker registry record not found" });
    }

    res.json(worker);
  } catch (error) {
    // Catch-all for malformed MongoDB ObjectIds
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: "Invalid ID format provided" });
    }
    res.status(500).json({ error: error.message });
  }
};