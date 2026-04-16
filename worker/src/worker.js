const { Worker } = require('bullmq');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const logger = require('./utils/logger');
const Metric = require('./models/Metric');
const Alert = require('./models/Alert');

dotenv.config();

const redisConnection = {
    host: process.env.REDIS_HOST || 'redis',
    port: process.env.REDIS_PORT || 6379,
};

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/netfix');
        logger.info('Worker Connected to MongoDB');
    } catch (error) {
        logger.error(`MongoDB connection error: ${error.message}`);
        process.exit(1);
    }
}
connectDB();

const worker = new Worker('metric-analysis-queue', async job => {
    logger.info(`Processing job ${job.id}`);
    
    // 1. Idempotency check logic could go here based on job IDs.
    // BullMQ already prevents duplicate processing of the same job ID.

    const { latency, packetLoss, bandwidth, source } = job.data;

    // 2. Save Metric to DB
    const newMetric = await Metric.create({
        latency,
        packetLoss,
        bandwidth,
        source
    });

    // 3. AI / Anomaly Logic
    let type = 'success';
    let message = 'Network operating normally.';
    let explanation = 'Latency, packet loss, and bandwidth are within expected parameters.';
    const issues = [];

    if (latency > 150) {
        issues.push('High Latency');
    } else if (latency > 80) {
        issues.push('Medium Latency');
    }

    if (packetLoss > 5) {
        issues.push('High Packet Loss');
    } else if (packetLoss > 1) {
        issues.push('Mild Packet Loss');
    }

    if (bandwidth < 200) {
        issues.push('Low Bandwidth');
    }

    if (issues.length > 0) {
        type = issues.some(i => i.includes('High') || i === 'Low Bandwidth') ? 'critical' : 'warning';
        message = `Anomalies detected: ${issues.join(', ')}`;
        
        explanation = `The system has detected abnormal network behaviour. `;
        if (issues.includes('High Latency')) explanation += `Traffic congestion or routing issues may be occurring. `;
        if (issues.includes('High Packet Loss')) explanation += `Physical link deterioration or extreme congestion likely. `;
        if (issues.includes('Low Bandwidth')) explanation += `Bandwidth saturated, potential DDoS or heavy data transfer. `;
        
        explanation += `*Prediction*: If current upward trends continue, a network failure or severe degradation is likely within the next 15-30 minutes. Recommended action: Route traffic through backup links or throttle non-critical services.`;

        // Create Alert
        await Alert.create({
            type,
            message,
            explanation,
            metricSnapshot: { latency, packetLoss, bandwidth }
        });
        
        logger.warn(`Alert Created: ${message}`);
    } else {
        logger.info(`Metric normal - Latency: ${latency}ms, Loss: ${packetLoss}%`);
    }

    return { processed: true, type };
}, { connection: redisConnection });

worker.on('completed', job => {
    logger.info(`Job ${job.id} has completed!`);
});

worker.on('failed', (job, err) => {
    logger.error(`Job ${job.id} has failed with ${err.message}`);
});
