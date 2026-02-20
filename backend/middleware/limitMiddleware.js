const UserSubscription = require('../models/UserSubscription');
const plans = require('../config/plans');

/**
 * Middleware to check subscription limits
 * @param {('projects'|'evaluations'|'exportPdf')} feature - The feature to check
 */
const checkLimit = (feature) => {
    return async (req, res, next) => {
        try {
            // Get clerkId from header, body, or query
            const clerkId = req.headers['x-clerk-id'] || req.body?.clerkId || req.query?.clerkId;

            if (!clerkId) {
                return res.status(401).json({ error: 'Authentication required (clerkId missing)' });
            }

            let subscription = await UserSubscription.findOne({ clerkId });

            if (!subscription) {
                // Default to starter if no subscription record exists
                subscription = new UserSubscription({ clerkId, planName: 'starter' });
                await subscription.save();
            }

            const plan = plans[subscription.planName];
            const limit = plan.limits[feature];

            if (feature === 'projects') {
                if (subscription.projectsUsed >= limit) {
                    return res.status(403).json({
                        error: 'Project limit reached.',
                        message: `You have reached the limit for the ${plan.name} plan. Please upgrade to create more projects.`,
                        limitReached: true
                    });
                }
            } else if (feature === 'evaluations') {
                if (subscription.evaluationsUsed >= limit) {
                    return res.status(403).json({
                        error: 'AI evaluation limit reached.',
                        message: `You have reached the limit for the ${plan.name} plan. Please upgrade to run more evaluations.`,
                        limitReached: true
                    });
                }
            } else if (feature === 'exportPdf') {
                if (!limit) {
                    return res.status(403).json({
                        error: 'PDF Export restricted.',
                        message: `PDF Export is not available on the ${plan.name} plan. Please upgrade to Pro or Enterprise.`,
                        limitReached: true
                    });
                }
            }

            // Attach subscription to request for later use (updating counts)
            req.subscription = subscription;
            next();
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    };
};

module.exports = { checkLimit };
