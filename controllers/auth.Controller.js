const User = require('../models/userModels');
const sendEmail = require('../utils/email');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

// A list of pre-approved employee IDs for simulation
const validEmployeeIDs = ['SF2025-001', 'SF2025-002', 'SF2025-003', 'SF2025-004', 'SF2025-005'];

const signup = async (req, res) => {
    try {
        const { fullName, email, employeeId, password } = req.body;

        if (!validEmployeeIDs.includes(employeeId)) {
            return res.status(400).json({ status: 'fail', message: 'Invalid Employee ID.' });
        }

        const existingUser = await User.findOne({ $or: [{ email }, { employeeId }] });
        if (existingUser) {
            return res.status(400).json({ status: 'fail', message: 'Email or Employee ID already registered.' });
        }

        const newUser = await User.create({ fullName, email, employeeId, password });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        newUser.otp = crypto.createHash('sha256').update(otp).digest('hex');
        newUser.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
        await newUser.save({ validateBeforeSave: false });
        
        const message = `Welcome to FusionMate! Your One-Time Password (OTP) for account verification is: ${otp}. It is valid for 10 minutes.`;
        await sendEmail(newUser.email, 'Your FusionMate Verification Code', message);

        res.status(200).json({ status: 'success', message: 'OTP sent to your email address.' });

    } catch (error) {
        res.status(500).json({ status: 'error', message: `An error occurred: ${error.message}` });
    }
};

const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

        const user = await User.findOne({
            email,
            otp: hashedOtp,
            otpExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ status: 'fail', message: 'Invalid or expired OTP.' });
        }

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();
        
        res.status(200).json({ status: 'success', message: 'Account verified successfully.' });

    } catch (error) {
        res.status(500).json({ status: 'error', message: `An error occurred: ${error.message}` });
    }
};

const login = async (req, res) => {
     try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ status: 'fail', message: 'Please provide email and password.' });
        }

        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.password))) {
             return res.status(401).json({ status: 'fail', message: 'Incorrect email or password.' });
        }

        if (!user.isVerified) {
            return res.status(401).json({ status: 'fail', message: 'Account not verified. Please check your email for the OTP.' });
        }
        
        res.status(200).json({ status: 'success', message: 'Login successful' });
        
    } catch (error) {
        res.status(500).json({ status: 'error', message: `An error occurred: ${error.message}` });
    }
};

const forgotPassword = async (req, res) => {
    try {
        // 1) Get user based on posted email
        const user = await User.findOne({ email: req.body.email });
        if (!user) {
            // Send success response even if user not found for security
            return res.status(200).json({ status: 'success', message: 'If a user with that email exists, a token has been sent.' });
        }

        // 2) Generate the random reset token
        const resetToken = crypto.randomBytes(32).toString('hex');

        // 3) Hash the token and set it on the user model with an expiry time
        user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
        await user.save({ validateBeforeSave: false });

        // 4) Send the token back to the user's email
        const resetURL = `${req.protocol}://${req.get('host')}/reset-password.html?token=${resetToken}`;
        const message = `Forgot your password? Submit a PATCH request with your new password to: ${resetURL}.\nIf you didn't forget your password, please ignore this email!`;

        await sendEmail(user.email, 'Your password reset token (valid for 10 min)', message);

        res.status(200).json({ status: 'success', message: 'If a user with that email exists, a token has been sent.' });
    } catch (err) {
        // In case of error, clear tokens and save, then send generic message
        if (user) {
            user.passwordResetToken = undefined;
            user.passwordResetExpires = undefined;
            await user.save({ validateBeforeSave: false });
        }
        res.status(500).json({ status: 'error', message: 'There was an error sending the email. Please try again later.' });
    }
};

const resetPassword = async (req, res) => {
    try {
        // 1) Get user based on the token from the URL
        const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: Date.now() }
        });

        // 2) If token has not expired, and there is a user, set the new password
        if (!user) {
            return res.status(400).json({ status: 'fail', message: 'Token is invalid or has expired.' });
        }

        if (req.body.password !== req.body.passwordConfirm) {
            return res.status(400).json({ status: 'fail', message: 'Passwords do not match.' });
        }

        user.password = req.body.password;
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save(); // .save() will automatically hash the new password via our model's pre-save middleware

        // 3) Log the user in (optional, for now just send success)
        res.status(200).json({ status: 'success', message: 'Password reset successful.' });
    } catch (err) {
        res.status(500).json({ status: 'error', message: `An error occurred: ${err.message}` });
    }
};
module.exports = {
    signup,
    verifyOtp,
    login,
    forgotPassword,
    resetPassword
};