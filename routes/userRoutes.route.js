const express = require('express');
const {verifyOtp,signup,login,forgotPassword,resetPassword} = require('../controllers/auth.Controller'); // Import authController
const { submitFeedback} = require('../controllers/user.Controller'); // Import userController
const router = express.Router();

// Auth Routes
router.post('/signup',signup);
router.post('/verify-otp',verifyOtp);
router.post('/login', login);
router.post('/forgot-password',forgotPassword);
// The :token part is a URL parameter
router.patch('/reset-password/:token', resetPassword)
// User Action Routes
router.post('/feedback', submitFeedback); // Add this line

module.exports = router;