const express = require('express');
const cors = require('cors');
const dns = require('dns');

// CRITICAL: Set DNS servers FIRST to solve MongoDB SRV and host resolution issues in restricted networks
try {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
    console.log('Global DNS servers set to Google Public DNS');
} catch (e) {
    console.warn('Warning: Could not set global DNS servers:', e.message);
}

require('dotenv').config();

const projectRoutes = require('./routes/projectRoutes');
const evaluateRoutes = require('./routes/evaluateRoutes');
const simulateRoutes = require('./routes/simulateRoutes');
const reportRoutes = require('./routes/reportRoutes');
const riskRoutes = require('./routes/riskRoutes');
const roiRoutes = require('./routes/roiRoutes');
const communityRoutes = require('./routes/communityRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const dbConnector = require('./config/db');
const { loadDataset } = require('./services/datasetService');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
dbConnector();

// Middleware
const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
console.log('[Server] CORS Allowed Origin:', allowedOrigin);
app.use(cors({
    origin: allowedOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Routes
app.use('/api/projects', projectRoutes);
app.use('/api/evaluate', evaluateRoutes);
app.use('/api/simulate', simulateRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/risk', riskRoutes);
app.use('/api/roi', roiRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/subscription', subscriptionRoutes);

// Hello world route
app.get('/', (req, res) => {
    res.send('ClimX-X Modular Backend is running');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    // Preload the EM-DAT disaster dataset into memory
    loadDataset().then(() => console.log('[Server] Historical disaster dataset ready')).catch(err => console.warn('[Server] Dataset preload warning:', err.message));
});
