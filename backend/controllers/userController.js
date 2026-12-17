const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const { UPLOADS_DIR } = require('../middleware/uploadMiddleware');

const normalizeSkills = (skills) => {
  if (Array.isArray(skills)) {
    return skills.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof skills === 'string') {
    return skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

const isValidPdfFile = (filePath) => {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buffer = Buffer.alloc(4);
    const bytesRead = fs.readSync(fd, buffer, 0, 4, 0);
    return bytesRead === 4 && buffer.toString('utf8') === '%PDF';
  } finally {
    fs.closeSync(fd);
  }
};

const removeFileIfExists = (filename) => {
  if (!filename) return;
  const safeName = path.basename(filename);
  const fullPath = path.join(UPLOADS_DIR, safeName);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

/**
 * @desc    Get current user profile
 * @route   GET /api/users/profile
 * @access  Private
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update current user profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const { name, phone, location, skills, bio, companyName } = req.body;

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (trimmedName.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Name must be at least 2 characters.',
        });
      }
      user.name = trimmedName;
    }

    if (phone !== undefined) user.phone = String(phone).trim();
    if (location !== undefined) user.location = String(location).trim();
    if (bio !== undefined) user.bio = String(bio).trim();

    if (skills !== undefined && user.role === 'candidate') {
      user.skills = normalizeSkills(skills);
    }

    if (companyName !== undefined && user.role === 'recruiter') {
      user.companyName = String(companyName).trim();
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: { user: user.toSafeObject() },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload or replace candidate PDF resume
 * @route   POST /api/users/resume
 * @access  Private (Candidate only)
 */
const uploadUserResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a PDF resume file to upload.',
      });
    }

    const uploadedPath = path.join(UPLOADS_DIR, req.file.filename);
    if (!isValidPdfFile(uploadedPath)) {
      removeFileIfExists(req.file.filename);
      return res.status(400).json({
        success: false,
        message: 'Uploaded file is not a valid PDF document.',
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      removeFileIfExists(req.file.filename);
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const previousFilename = user.resume?.filename;

    user.resume = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      uploadedAt: new Date(),
    };

    await user.save();

    if (previousFilename && previousFilename !== req.file.filename) {
      // Only remove previous file if no applications still reference it
      const Application = require('../models/Application');
      const referencedCount = await Application.countDocuments({
        'resume.filename': previousFilename,
      });
      if (referencedCount === 0) {
        removeFileIfExists(previousFilename);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully.',
      data: {
        resume: user.resume,
        user: user.toSafeObject(),
      },
    });
  } catch (error) {
    if (req.file) {
      removeFileIfExists(req.file.filename);
    }
    next(error);
  }
};

/**
 * @desc    Download the authenticated candidate's own resume
 * @route   GET /api/users/resume
 * @access  Private (Candidate only)
 */
const downloadOwnResume = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || !user.resume || !user.resume.filename) {
      return res.status(404).json({
        success: false,
        message: 'No resume found on your profile.',
      });
    }

    const safeName = path.basename(user.resume.filename);
    const filePath = path.join(UPLOADS_DIR, safeName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Resume file could not be located on the server.',
      });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(user.resume.originalName || 'resume.pdf')}"`
    );
    return res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadUserResume,
  downloadOwnResume,
};
