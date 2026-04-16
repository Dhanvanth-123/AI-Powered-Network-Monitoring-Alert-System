const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecret123', {
        expiresIn: '1h',
    });
};

const generateRefreshToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecret123', {
        expiresIn: '7d',
    });
};

exports.register = async (req, res) => {
    try {
        const { email, password } = req.body;

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            email,
            password: hashedPassword
        });

        logger.info(`New user registered: ${email}`);

        res.status(201).json({ success: true, message: 'User registered. Please login.' });
    } catch (error) {
        logger.error(`Registration error: ${error.message}`);
        res.status(400).json({ success: false, error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, error: 'Please provide email and password' });
        }

        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        // Trigger MFA (Mock)
        logger.info(`MFA Triggered for user: ${email}. Code: ${user.mfaSecret}`);

        res.status(200).json({
            success: true,
            mfaRequired: true,
            message: 'MFA OTP sent to email',
            mockOtp: user.mfaSecret // For demonstration
        });

    } catch (error) {
        logger.error(`Login error: ${error.message}`);
        res.status(400).json({ success: false, error: error.message });
    }
};

exports.verifyMfa = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const user = await User.findOne({ email });

        if (!user || user.mfaSecret !== otp) {
            return res.status(401).json({ success: false, error: 'Invalid OTP' });
        }

        const accessToken = generateToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        res.status(200).json({
            success: true,
            accessToken,
            refreshToken,
            user: {
                id: user._id,
                email: user.email
            }
        });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};
