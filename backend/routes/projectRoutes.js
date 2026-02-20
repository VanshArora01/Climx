const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { checkLimit } = require('../middleware/limitMiddleware');

router.get('/stats', projectController.getStats);
router.post('/backfill', projectController.backfillProjects);
router.post('/', checkLimit('projects'), projectController.createProject);
router.get('/', projectController.getProjects);
router.get('/:id', projectController.getProjectById);
router.put('/:id', projectController.updateProject);
// router.delete('/', projectController.deleteAllProjects); // Dangerous: restricted to admin


module.exports = router;
