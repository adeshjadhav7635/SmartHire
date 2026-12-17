const Job = require('../models/Job');
const Application = require('../models/Application');

const parseStringList = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const parseLineList = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @desc    List jobs with search, filtering, and pagination
 * @route   GET /api/jobs
 * @access  Public (recruiter-owned filtering via mine=true requires auth handled optionally or via query)
 */
const getJobs = async (req, res, next) => {
  try {
    const {
      search = '',
      title = '',
      company = '',
      location = '',
      employmentType = '',
      experienceLevel = '',
      mine = '',
      includeInactive = '',
      page = 1,
      limit = 9,
    } = req.query;

    const filter = {};

    if (mine === 'true') {
      if (!req.user || req.user.role !== 'recruiter') {
        return res.status(403).json({
          success: false,
          message: 'Only recruiters can filter by their own job postings.',
        });
      }
      filter.recruiter = req.user._id;
      if (includeInactive !== 'true') {
        // Recruiters managing their jobs usually see all unless filtered
      }
    } else {
      filter.isActive = true;
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [
        { title: regex },
        { company: regex },
        { location: regex },
        { skills: regex },
      ];
    }

    if (title && String(title).trim()) {
      filter.title = new RegExp(escapeRegex(String(title).trim()), 'i');
    }
    if (company && String(company).trim()) {
      filter.company = new RegExp(escapeRegex(String(company).trim()), 'i');
    }
    if (location && String(location).trim()) {
      filter.location = new RegExp(escapeRegex(String(location).trim()), 'i');
    }
    if (employmentType && String(employmentType).trim()) {
      filter.employmentType = String(employmentType).trim();
    }
    if (experienceLevel && String(experienceLevel).trim()) {
      filter.experienceLevel = String(experienceLevel).trim();
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate('recruiter', 'name companyName location email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Job.countDocuments(filter),
    ]);

    // If recruiter is querying their own jobs, attach applicant count per job
    let jobsWithMeta = jobs;
    if (mine === 'true' && jobs.length > 0) {
      const jobIds = jobs.map((j) => j._id);
      const counts = await Application.aggregate([
        { $match: { job: { $in: jobIds } } },
        { $group: { _id: '$job', count: { $sum: 1 } } },
      ]);
      const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
      jobsWithMeta = jobs.map((j) => ({
        ...j,
        applicantCount: countMap.get(j._id.toString()) || 0,
      }));
    }

    return res.status(200).json({
      success: true,
      data: {
        jobs: jobsWithMeta,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum) || 1,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single job by ID
 * @route   GET /api/jobs/:id
 * @access  Public
 */
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      'recruiter',
      'name companyName location bio'
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    let hasApplied = false;
    let existingApplicationId = null;
    if (req.user && req.user.role === 'candidate') {
      const existing = await Application.findOne({
        candidate: req.user._id,
        job: job._id,
      }).select('_id status');
      if (existing) {
        hasApplied = true;
        existingApplicationId = existing._id;
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        job,
        hasApplied,
        existingApplicationId,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new job posting
 * @route   POST /api/jobs
 * @access  Private (Recruiter only)
 */
const createJob = async (req, res, next) => {
  try {
    const {
      title,
      company,
      location,
      description,
      requirements,
      responsibilities,
      salary,
      employmentType,
      experienceLevel,
      skills,
      isActive,
    } = req.body;

    if (!title || !location || !description || !employmentType || !experienceLevel) {
      return res.status(400).json({
        success: false,
        message:
          'Title, location, description, employment type, and experience level are required.',
      });
    }

    const companyName = company ? String(company).trim() : req.user.companyName;
    if (!companyName) {
      return res.status(400).json({
        success: false,
        message: 'Company name is required.',
      });
    }

    const job = await Job.create({
      title: String(title).trim(),
      company: companyName,
      location: String(location).trim(),
      description: String(description).trim(),
      requirements: parseLineList(requirements),
      responsibilities: parseLineList(responsibilities),
      salary: salary ? String(salary).trim() : 'Competitive',
      employmentType,
      experienceLevel,
      skills: parseStringList(skills),
      recruiter: req.user._id,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    return res.status(201).json({
      success: true,
      message: 'Job vacancy published successfully.',
      data: { job },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a job posting
 * @route   PUT /api/jobs/:id
 * @access  Private (Job owner recruiter only)
 */
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this job posting.',
      });
    }

    const {
      title,
      company,
      location,
      description,
      requirements,
      responsibilities,
      salary,
      employmentType,
      experienceLevel,
      skills,
      isActive,
    } = req.body;

    if (title !== undefined) job.title = String(title).trim();
    if (company !== undefined) job.company = String(company).trim();
    if (location !== undefined) job.location = String(location).trim();
    if (description !== undefined) job.description = String(description).trim();
    if (requirements !== undefined) job.requirements = parseLineList(requirements);
    if (responsibilities !== undefined) job.responsibilities = parseLineList(responsibilities);
    if (salary !== undefined) job.salary = String(salary).trim() || 'Competitive';
    if (employmentType !== undefined) job.employmentType = employmentType;
    if (experienceLevel !== undefined) job.experienceLevel = experienceLevel;
    if (skills !== undefined) job.skills = parseStringList(skills);
    if (isActive !== undefined) job.isActive = Boolean(isActive);

    await job.save();

    return res.status(200).json({
      success: true,
      message: 'Job posting updated successfully.',
      data: { job },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a job posting and its applications
 * @route   DELETE /api/jobs/:id
 * @access  Private (Job owner recruiter only)
 */
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this job posting.',
      });
    }

    await Application.deleteMany({ job: job._id });
    await job.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Job posting deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
};
