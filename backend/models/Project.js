const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
    userId: String,
    title: String,
    name: String,
    location: {
        lat: Number,
        lng: Number,
        city: String,
        state: String
    },
    locationDetails: {
        country: String,
        state: String,
        city: String,
        coordinates: String
    },
    markers: [
        {
            lat: Number,
            lng: Number
        }
    ],
    kimiReport: { type: String, default: '' },
    infraType: String,
    year: Number,
    hazard: String,
    hazardType: String,
    budget: Number,
    lifespanYears: { type: Number, default: 20 },
    riskScore: Number, // 0-1 float
    riskLevel: String,
    annualLoss: Number,
    mitigationCost: Number,
    totalExposure: Number,
    roiMultiple: Number,
    paybackYears: Number,
    expectedSavings: Number,
    hazard_score: Number,
    exposure_score: Number,
    vulnerability_score: Number,
    hazard_details: {
        flood_depth_meters: Number,
        rainfall_mm: Number,
        river_discharge_index: Number
    },
    asset_details: {
        traffic_level: String,
        material: String,
        drainage_quality: String,
        age_years: Number,
        elevation_meters: Number
    },
    projectCost: Number,
    expectedAnnualLoss: Number, // Legacy field, keeping for compatibility if needed
    aiRecommendations: [
        {
            recommendation: String,
            costEstimate: String,
            expectedSavings: String
        }
    ],
    status: { type: String, default: 'Active' },
    reportStatus: { type: String, default: 'idle', enum: ['idle', 'generating', 'completed', 'failed'] },
    reportPath: { type: String, default: '' },
    userEmail: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);
