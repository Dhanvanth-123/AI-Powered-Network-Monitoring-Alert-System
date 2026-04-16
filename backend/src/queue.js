const { Queue } = require('bullmq');

const connection = {
  host: process.env.REDIS_HOST || 'redis',
  port: process.env.REDIS_PORT || 6379,
};

const metricQueue = new Queue('metric-analysis-queue', { connection });

async function addMetricJob(metricData) {
  await metricQueue.add('analyze-metric', metricData, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 }
  });
}

module.exports = { metricQueue, addMetricJob };
