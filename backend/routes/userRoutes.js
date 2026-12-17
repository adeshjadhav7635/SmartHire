const express = require('express');
const {
  getProfile,
  updateProfile,
  uploadUserResume,
  downloadOwnResume,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { handleResumeUpload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/resume', authorizeRoles('candidate'), handleResumeUpload, uploadUserResume);
router.get('/resume', authorizeRoles('candidate'), downloadOwnResume);

module.exports = router;
