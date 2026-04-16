const express = require('express');
const { simulateData } = require('../controllers/simulationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Only authenticated users can simulate data
router.post('/', protect, simulateData);

module.exports = router;
