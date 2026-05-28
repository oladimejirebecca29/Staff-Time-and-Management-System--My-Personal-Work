const express = require('express');
const router = express.Router();

// 1. Import functions from the controller
// CRITICAL: These names must match your exports.name in attendanceController.js
const { 
  getAllAttendance, 
  approveLeave, 
  getIndividualReport,
  getWorkersOnLeave,
  getDashboardStats,
  getWorkerById
} = require('../controllers/attendanceController');

// 2. Import middleware for security
const { protect, adminOnly } = require('../middlewares/authMiddleware');

// --- ADMIN ROUTES ---

// Get all attendance records (with filtering support)
router.get('/report/all', protect, adminOnly, getAllAttendance);

// Get specific report for one worker (Task 5: Aggregation)
router.get('/report/individual', protect, adminOnly, getIndividualReport);

// View all workers currently on leave
router.get('/leave/on-leave', protect, adminOnly, getWorkersOnLeave);

// Approve or Reject a leave application
router.put('/leave/approve', protect, adminOnly, approveLeave);

// Get dashboard summary statistics
router.get('/dashboard/stats', protect, adminOnly, getDashboardStats);

// Fetch complete info profile for a worker by their ID string
router.get('/worker/:id', protect, adminOnly, getWorkerById);

// 3. Export the router
module.exports = router;