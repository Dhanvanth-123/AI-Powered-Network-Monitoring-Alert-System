const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const promBundle = require('express-prom-bundle');
const { v4: uuidv4 } = require('uuid');
const winston = require('winston');

// Load environment variables
dotenv.config();

// Initialize DB and Logger
const connectDB = require('./config/db');
const logger = require('./utils/logger');

// Connect to DB
connectDB();

const app = express();

// Request Tracing Middleware
app.use((req, res, next) => {
    req.traceId = uuidv4();
    res.setHeader('X-Trace-Id', req.traceId);
    next();
});

// Middleware
app.use(cors());
app.use(express.json());

// Prometheus Metrics Middleware
const metricsMiddleware = promBundle({
    includeMethod: true,
    includePath: true,
    includeStatusCode: true,
    includeUp: true,
    promClient: {
        collectDefaultMetrics: {}
    }
});
app.use(metricsMiddleware);

// Log requests
app.use((req, res, next) => {
    logger.info(`[${req.traceId}] ${req.method} ${req.url}`);
    next();
});

// Default Root Route
app.get('/', (req, res) => {
    res.status(200).json({ status: 'success', message: 'NETFIX AI Backend is running!' });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/simulation', require('./routes/simulation'));
app.use('/api/data', require('./routes/data'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    logger.info(`Backend server running on port ${PORT}`);
});
