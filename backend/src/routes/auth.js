const express = require('express');
const { register, login, verifyMfa } = require('../controllers/authController');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/verify-mfa', verifyMfa);

module.exports = router;
