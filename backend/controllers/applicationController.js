const fs = require('fs');
const path = require('path');
const Application = require('../models/Application');
const Job = require('../models/Job');
const { APPLICATION_STATUSES, FINAL_STATUSES } = require('../models/Application');
const { UPLOADS_DIR } = require('../middleware/uploadMiddleware');

/**
 * @desc    Submit a job application
 * @route   POST /api/applications
 * @access  Private (Candidate only)
 */
const applyForJob = async (req, res, next) => {
  try {
    const { jobId, coverLetter = '' } = req.body;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: 'Job ID is required.',
      });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    if (!job.isActive) {
      return res.status(400).json({
        success: false,
        message: 'This job posting is no longer accepting applications.',
      });
    }

    const existing = await Application.findOne({
      candidate: req.user._id,
      job: job._id,
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this job.',
      });
    }

    if (!req.user.resume || !req.user.resume.filename) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF resume in your profile before applying.',
      });
    }

    const application = await Application.create({
      candidate: req.user._id,
      job: job._id,
      resume: {
        filename: req.user.resume.filename,
        originalName: req.user.resume.originalName,
        mimetype: req.user.resume.mimetype,
        size: req.user.resume.size,
        uploadedAt: req.user.resume.uploadedAt || new Date(),
      },
      coverLetter: String(coverLetter).trim(),
      status: 'Applied',
    });

    const populated = await Application.findById(application._id)
      .populate('job', 'title company location employmentType experienceLevel salary isActive')
      .populate('candidate', 'name email phone location skills bio');

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      data: { application: populated },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications submitted by the logged-in candidate
 * @route   GET /api/applications/my-applications
 * @access  Private (Candidate only)
 */
const getMyApplications = async (req, res, next) => {
  try {
    const { status = '' } = req.query;
    const filter = { candidate: req.user._id };

    if (status && APPLICATION_STATUSES.includes(status)) {
      filter.status = status;
    }

    const applications = await Application.find(filter)
      .populate('job', 'title company location employmentType experienceLevel salary isActive createdAt')
      .sort({ appliedAt: -1 });

    return res.status(200).json({
      success: true,
      data: { applications },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications for a specific job owned by the recruiter
 * @route   GET /api/applications/job/:jobId
 * @access  Private (Job owner recruiter only)
 */
const getJobApplications = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { status = '' } = req.query;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view applicants for this job.',
      });
    }

    const filter = { job: job._id };
    if (status && APPLICATION_STATUSES.includes(status)) {
      filter.status = status;
    }

    const applications = await Application.find(filter)
      .populate('candidate', 'name email phone location skills bio resume')
      .populate('job', 'title company location employmentType')
      .sort({ appliedAt: -1 });

    return res.status(200).json({
      success: true,
      data: { job, applications },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications across all jobs owned by the logged-in recruiter
 * @route   GET /api/applications/recruiter
 * @access  Private (Recruiter only)
 */
const getRecruiterApplications = async (req, res, next) => {
  try {
    const { status = '', jobId = '' } = req.query;

    const recruiterJobs = await Job.find({ recruiter: req.user._id })
      .select('_id title company')
      .lean();

    const jobIds = recruiterJobs.map((j) => j._id);
    if (jobIds.length === 0) {
      return res.status(200).json({
        success: true,
        data: { jobs: [], applications: [] },
      });
    }

    const filter = { job: { $in: jobIds } };
    if (jobId) {
      const ownsJob = jobIds.some((id) => id.toString() === jobId);
      if (!ownsJob) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to view applicants for this job.',
        });
      }
      filter.job = jobId;
    }

    if (status && APPLICATION_STATUSES.includes(status)) {
      filter.status = status;
    }

    const applications = await Application.find(filter)
      .populate('candidate', 'name email phone location skills bio resume')
      .populate('job', 'title company location employmentType experienceLevel')
      .sort({ appliedAt: -1 });

    return res.status(200).json({
      success: true,
      data: { jobs: recruiterJobs, applications },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update application status
 * @route   PUT /api/applications/:id/status
 * @access  Private (Job owner recruiter only)
 */
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`,
      });
    }

    const application = await Application.findById(req.params.id).populate('job');
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    if (!application.job || application.job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this application.',
      });
    }

    application.status = status;
    await application.save();

    const updated = await Application.findById(application._id)
      .populate('candidate', 'name email phone location skills bio resume')
      .populate('job', 'title company location employmentType');

    return res.status(200).json({
      success: true,
      message: `Application status updated to ${status}.`,
      data: { application: updated },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Withdraw an application if it has not reached a final decision
 * @route   PUT /api/applications/:id/withdraw
 * @access  Private (Candidate owner only)
 */
const withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    if (application.candidate.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to withdraw this application.',
      });
    }

    if (FINAL_STATUSES.includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot withdraw an application that is already ${application.status}.`,
      });
    }

    await application.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Application withdrawn successfully.',
      data: { id: req.params.id },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Securely download or view an applicant's resume PDF
 * @route   GET /api/applications/:id/resume
 * @access  Private (Candidate owner or Job owner recruiter)
 */
const downloadApplicationResume = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id).populate('job', 'recruiter');
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    const userId = req.user._id.toString();
    const isCandidateOwner = application.candidate.toString() === userId;
    const isJobOwner =
      application.job && application.job.recruiter.toString() === userId;

    if (!isCandidateOwner && !isJobOwner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access this resume.',
      });
    }

    if (!application.resume || !application.resume.filename) {
      return res.status(404).json({
        success: false,
        message: 'Resume not attached to this application.',
      });
    }

    const safeName = path.basename(application.resume.filename);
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
      `inline; filename="${encodeURIComponent(application.resume.originalName || 'resume.pdf')}"`
    );
    return res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getJobApplications,
  getRecruiterApplications,
  updateApplicationStatus,
  withdrawApplication,
  downloadApplicationResume,
};
