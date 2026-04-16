const express = require('express');
const { getLatestMetrics, getRecentAlerts } = require('../controllers/dataController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/metrics', protect, getLatestMetrics);
router.get('/alerts', protect, getRecentAlerts);

module.exports = router;
