const express = require('express');
const router = express.Router();
const { login, adminRegisterUser } = require('../controllers/authController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

router.post('/register-admin-setup', adminRegisterUser); // <-- ADD THIS TEMPORARILY
router.post('/login', login); 
router.post('/register-worker', protect, adminOnly, adminRegisterUser); 

module.exports = router;