const { addMetricJob } = require('../queue');
const logger = require('../utils/logger');

exports.simulateData = async (req, res) => {
    try {
        const { anomaly } = req.body; // true to force a spike
        
        const baseLatency = Math.floor(Math.random() * 20) + 10; // 10-30ms
        const basePacketLoss = Math.random() * 0.5; // 0-0.5%
        const baseBandwidth = 500 + Math.floor(Math.random() * 100); // 500-600 Mbps

        const metricData = {
            latency: anomaly ? baseLatency + 150 : baseLatency, // SPIKE
            packetLoss: anomaly ? basePacketLoss + 10 : basePacketLoss, // SPIKE
            bandwidth: anomaly ? baseBandwidth - 400 : baseBandwidth, // DROP
            timestamp: new Date(),
            source: 'simulation'
        };

        // Push to BullMQ
        await addMetricJob(metricData);

        res.status(200).json({
            success: true,
            message: 'Metric simulated and pushed to queue',
            data: metricData
        });
    } catch (error) {
        logger.error(`Simulation Error: ${error.message}`);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
