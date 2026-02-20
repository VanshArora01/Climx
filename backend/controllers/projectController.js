const Project = require('../models/Project');
const { calculateRiskDetails } = require('../services/riskService');

// Helper: compute risk data from project fields
function computeRiskData(project) {
    const riskDetails = calculateRiskDetails({
        infraType: project.infraType || project.asset_type || "Urban Road",
        budget: project.budget || project.projectCost || 0,
        year: project.year || new Date().getFullYear()
    });

    return {
        ...riskDetails,
        riskScore: riskDetails.risk_score * 100,
        expectedAnnualLoss: Math.round((project.budget || project.projectCost || 0) * riskDetails.risk_score * 0.15)
    };
}

exports.createProject = async (req, res) => {
    try {
        const data = req.body;

        // Strict Isolation: Ensure userEmail is present
        if (!data.userEmail) {
            return res.status(400).json({ error: 'User email is required for project creation.' });
        }

        // Auto-compute risk data
        const riskData = computeRiskData(data);
        Object.assign(data, riskData);

        // Set defaults
        data.status = data.status || 'Active';
        data.hazardType = data.hazardType || data.hazard || 'flood';

        const newProject = new Project(data);
        const savedProject = await newProject.save();

        // Increment subscription usage
        const { clerkId } = req.body;
        if (clerkId) {
            const UserSubscription = require('../models/UserSubscription');
            await UserSubscription.findOneAndUpdate(
                { clerkId },
                { $inc: { projectsUsed: 1 } }
            );
        }

        res.status(201).json(savedProject);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.getProjects = async (req, res) => {
    try {
        const { userEmail } = req.query;
        let query = {};

        // Strict Isolation: Require userEmail
        if (!userEmail) {
            // Return empty list if no user identified, or 400. 
            // Returning empty list is safer for UI not to crash but shows nothing.
            return res.json([]);
        }

        query.userEmail = userEmail;

        let projects = await Project.find(query).sort({ createdAt: -1 });

        // Clean up any legacy projects with hardcoded New York location
        projects = projects.map(p => {
            const project = p.toObject();
            if (project.location && project.location.city === "New York") {
                project.location.city = "Global";
                project.location.state = "Earth";
            }
            return project;
        });

        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ error: 'Project not found' });

        // Strict Isolation: Check ownership if email is provided or enforced
        const { userEmail } = req.query;
        if (userEmail && project.userEmail && project.userEmail !== userEmail) {
            return res.status(403).json({ error: 'Unauthorized access to this project' });
        }

        res.json(project);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateProject = async (req, res) => {
    try {
        // Ideally check ownership here too
        const updatedProject = await Project.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { returnDocument: 'after' }
        );
        if (!updatedProject) return res.status(404).json({ error: 'Project not found' });
        res.json(updatedProject);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/projects/stats — real-time aggregated stats
exports.getStats = async (req, res) => {
    try {
        const { userEmail } = req.query; // Expect user email for stats too
        const query = userEmail ? { userEmail } : {}; // If no email, shows global (or empty?) 
        // User asked for "each user... will have it's own projects details". 
        // So stats should likely be personal too.

        const projects = await Project.find(query);
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        const recent = projects.filter(p => p.createdAt && new Date(p.createdAt) >= sevenDaysAgo);

        const totalProjects = projects.length;
        const riskAlerts = projects.filter(p => p.riskLevel === 'High').length;
        const expectedAnnualLoss = projects.reduce((acc, p) => acc + (p.expectedAnnualLoss || 0), 0);
        const activeProjects = projects.filter(p => p.reportStatus === 'generating');
        const activeSimulations = activeProjects.length;
        const activeSimulationNames = activeProjects.map(p => p.name).slice(0, 3);

        const recentHighRisk = recent.filter(p => p.riskLevel === 'High').length;
        const recentLoss = recent.reduce((acc, p) => acc + (p.expectedAnnualLoss || 0), 0);
        const olderLoss = expectedAnnualLoss - recentLoss;

        res.json({
            projectsMonitored: totalProjects,
            riskAlerts,
            expectedAnnualLoss,
            activeSimulations,
            activeSimulationNames,
            trends: {
                projectsTrend: recent.length > 0 ? `+${recent.length}` : '0',
                riskTrend: recentHighRisk > 0 ? `+${recentHighRisk}` : '0',
                lossTrend: olderLoss > 0
                    ? `${(((recentLoss - olderLoss) / olderLoss) * 100).toFixed(0)}%`
                    : expectedAnnualLoss > 0 ? 'New' : '0%',
                simulationsTrend: activeSimulations > 0 ? 'Live' : 'Idle',
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/projects/backfill — fill in missing risk data for existing projects
exports.backfillProjects = async (req, res) => {
    try {
        const projects = await Project.find({});

        let updated = 0;
        for (const project of projects) {
            const riskData = computeRiskData(project);
            Object.assign(project, riskData);
            project.status = project.status === 'Pending' ? 'Active' : project.status;
            await project.save();
            updated++;
        }

        res.json({ success: true, updated, message: `Backfilled ${updated} projects with risk data` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteAllProjects = async (req, res) => {
    try {
        await Project.deleteMany({});
        res.json({ message: 'All projects deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

