const mongoose = require('mongoose');
const dns = require('dns');

// Force using Google's public DNS to bypass local DNS restrictions
try {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
    console.log('Global DNS servers set to Google Public DNS');
} catch (e) {
    console.warn('Warning: Could not set global DNS servers:', e.message);
}

const connectDB = async () => {
    const uri = process.env.MONGODB_URI;
    console.log('--- MongoDB Connection Debug ---');
    console.log('Using MONGODB_URI:', uri ? uri.replace(/:([^@]+)@/, ':****@') : 'UNDEFINED');
    console.log('-------------------------------');

    // Try connecting to MongoDB using MONGODB_URI
    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 20000, // Increased for production stability
            connectTimeoutMS: 20000,
        });
        console.log('Successfully connected to MongoDB Atlas via Mongoose');
    } catch (err) {
        console.error('Mongoose connection failed:', err.message);
        // Throw error so server knows DB connection failed
        throw err;
    }
};

module.exports = connectDB;
