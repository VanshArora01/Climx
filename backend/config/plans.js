/**
 * Subscription Plans Configuration
 * This defines the limits and properties for each plan level.
 */
const plans = {
    starter: {
        name: 'Starter',
        price: 0,
        limits: {
            projects: 2,
            evaluations: 5,
            exportPdf: false
        }
    },
    pro: {
        name: 'Pro',
        price: 29,
        limits: {
            projects: 10,
            evaluations: 30,
            exportPdf: true
        }
    },
    enterprise: {
        name: 'Enterprise',
        price: 99,
        limits: {
            projects: Infinity,
            evaluations: Infinity,
            exportPdf: true
        }
    }
};

module.exports = plans;
