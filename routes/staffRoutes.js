const express = require('express');
const router = express.Router();
const { signEntry, signExit, requestLeave } = require('../controllers/attendanceController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/entry', protect, signEntry);
router.put('/exit', protect, signExit);
router.post('/leave/request', protect, requestLeave); // NEW: Staff can now apply

module.exports = router;