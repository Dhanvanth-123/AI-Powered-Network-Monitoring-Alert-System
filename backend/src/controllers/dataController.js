const Metric = require('../models/Metric');
const Alert = require('../models/Alert');

exports.getLatestMetrics = async (req, res) => {
    try {
        const metrics = await Metric.find().sort({ timestamp: -1 }).limit(50);
        // Exclude sensitive user info, maybe metrics don't have it, but good practice
        res.status(200).json({ success: true, data: metrics.reverse() });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

exports.getRecentAlerts = async (req, res) => {
    try {
        const alerts = await Alert.find().sort({ timestamp: -1 }).limit(20);
        res.status(200).json({ success: true, data: alerts });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
