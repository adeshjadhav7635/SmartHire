const express = require('express');
const {
  applyForJob,
  getMyApplications,
  getJobApplications,
  getRecruiterApplications,
  updateApplicationStatus,
  withdrawApplication,
  downloadApplicationResume,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', authorizeRoles('candidate'), applyForJob);
router.get('/my-applications', authorizeRoles('candidate'), getMyApplications);
router.get('/recruiter', authorizeRoles('recruiter'), getRecruiterApplications);
router.get('/job/:jobId', authorizeRoles('recruiter'), getJobApplications);
router.put('/:id/status', authorizeRoles('recruiter'), updateApplicationStatus);
router.put('/:id/withdraw', authorizeRoles('candidate'), withdrawApplication);
router.get('/:id/resume', downloadApplicationResume);

module.exports = router;
