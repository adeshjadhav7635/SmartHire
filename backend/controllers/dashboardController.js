const Job = require('../models/Job');
const Application = require('../models/Application');
const { APPLICATION_STATUSES } = require('../models/Application');

/**
 * @desc    Get real-time candidate dashboard statistics and recent applications
 * @route   GET /api/dashboard/candidate
 * @access  Private (Candidate only)
 */
const getCandidateDashboard = async (req, res, next) => {
  try {
    const candidateId = req.user._id;

    const [statusAggregation, recentApplications] = await Promise.all([
      Application.aggregate([
        { $match: { candidate: candidateId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.find({ candidate: candidateId })
        .populate('job', 'title company location employmentType salary isActive')
        .sort({ appliedAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const statusCounts = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0]));
    let totalApplications = 0;

    for (const row of statusAggregation) {
      if (Object.prototype.hasOwnProperty.call(statusCounts, row._id)) {
        statusCounts[row._id] = row.count;
      }
      totalApplications += row.count;
    }

    const statusOverview = APPLICATION_STATUSES.map((status) => ({
      status,
      count: statusCounts[status],
    }));

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalApplications,
          applied: statusCounts['Applied'],
          underReview: statusCounts['Under Review'],
          shortlisted: statusCounts['Shortlisted'],
          rejected: statusCounts['Rejected'],
          hired: statusCounts['Hired'],
        },
        statusOverview,
        recentApplications,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get real-time recruiter dashboard statistics and recent applications
 * @route   GET /api/dashboard/recruiter
 * @access  Private (Recruiter only)
 */
const getRecruiterDashboard = async (req, res, next) => {
  try {
    const recruiterId = req.user._id;

    const recruiterJobs = await Job.find({ recruiter: recruiterId })
      .select('_id title isActive')
      .lean();

    const totalJobs = recruiterJobs.length;
    const activeJobs = recruiterJobs.filter((j) => j.isActive).length;
    const jobIds = recruiterJobs.map((j) => j._id);

    if (jobIds.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          stats: {
            totalJobs: 0,
            activeJobs: 0,
            totalApplicants: 0,
            underReview: 0,
            shortlisted: 0,
            rejected: 0,
            hired: 0,
          },
          statusBreakdown: APPLICATION_STATUSES.map((status) => ({ status, count: 0 })),
          applicantsPerJob: [],
          recentApplications: [],
        },
      });
    }

    const [statusAgg, perJobAgg, recentApplications] = await Promise.all([
      Application.aggregate([
        { $match: { job: { $in: jobIds } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        { $match: { job: { $in: jobIds } } },
        { $group: { _id: '$job', count: { $sum: 1 } } },
      ]),
      Application.find({ job: { $in: jobIds } })
        .populate('candidate', 'name email location skills')
        .populate('job', 'title company location')
        .sort({ appliedAt: -1 })
        .limit(6)
        .lean(),
    ]);

    const statusCounts = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0]));
    let totalApplicants = 0;

    for (const row of statusAgg) {
      if (Object.prototype.hasOwnProperty.call(statusCounts, row._id)) {
        statusCounts[row._id] = row.count;
      }
      totalApplicants += row.count;
    }

    const jobTitleMap = new Map(recruiterJobs.map((j) => [j._id.toString(), j.title]));
    const countMap = new Map(perJobAgg.map((r) => [r._id.toString(), r.count]));
    const applicantsPerJob = recruiterJobs.slice(0, 6).map((j) => ({
      jobTitle:
        j.title.length > 22 ? `${j.title.slice(0, 20)}...` : j.title,
      fullTitle: jobTitleMap.get(j._id.toString()),
      applicants: countMap.get(j._id.toString()) || 0,
    }));

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalJobs,
          activeJobs,
          totalApplicants,
          applied: statusCounts['Applied'],
          underReview: statusCounts['Under Review'],
          shortlisted: statusCounts['Shortlisted'],
          rejected: statusCounts['Rejected'],
          hired: statusCounts['Hired'],
        },
        statusBreakdown: APPLICATION_STATUSES.map((status) => ({
          status,
          count: statusCounts[status],
        })),
        applicantsPerJob,
        recentApplications,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCandidateDashboard,
  getRecruiterDashboard,
};
