const express = require('express');
const {
  getCandidateDashboard,
  getRecruiterDashboard,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);

router.get('/candidate', authorizeRoles('candidate'), getCandidateDashboard);
router.get('/recruiter', authorizeRoles('recruiter'), getRecruiterDashboard);

module.exports = router;
