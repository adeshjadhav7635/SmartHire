import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, Mail, MapPin, Phone } from 'lucide-react';
import { applicationAPI, getErrorMessage } from '../../services/api';
import { APPLICATION_STATUSES, formatDate } from '../../utils/constants';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import SuccessBanner from '../../components/common/SuccessBanner';
import StatusBadge from '../../components/common/StatusBadge';

export default function ViewApplicantsPage() {
  const { jobId } = useParams();

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(jobId || '');
  const [statusFilter, setStatusFilter] = useState('');
  const [jobInfo, setJobInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setSelectedJob(jobId || '');
  }, [jobId]);

  const fetchApplicants = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (jobId) {
        const { data } = await applicationAPI.getJobApplications(
          jobId,
          statusFilter ? { status: statusFilter } : undefined
        );
        setApplications(data.data.applications);
        setJobInfo(data.data.job);
      } else {
        const params = {};
        if (statusFilter) params.status = statusFilter;
        if (selectedJob) params.jobId = selectedJob;
        const { data } = await applicationAPI.getRecruiterApplications(params);
        setApplications(data.data.applications);
        setJobs(data.data.jobs || []);
        setJobInfo(null);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load applicants.'));
    } finally {
      setLoading(false);
    }
  }, [jobId, selectedJob, statusFilter]);

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  const handleStatusChange = async (applicationId, newStatus) => {
    setUpdatingId(applicationId);
    setError('');
    setSuccess('');
    try {
      const { data } = await applicationAPI.updateStatus(applicationId, newStatus);
      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId ? data.data.application : app
        )
      );
      setSuccess(`Applicant status updated to "${newStatus}".`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update application status.'));
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          {jobId && (
            <Link
              to="/recruiter/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Manage Jobs
            </Link>
          )}
          <h1 className="text-2xl font-bold text-slate-900">
            {jobInfo ? `Applicants for ${jobInfo.title}` : 'All Applicants'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Review candidate profiles, open PDF resumes, and update hiring stages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!jobId && jobs.length > 0 && (
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="input-field w-auto"
            >
              <option value="">All Job Postings</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title}
                </option>
              ))}
            </select>
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto"
          >
            <option value="">All Statuses</option>
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />
      <SuccessBanner message={success} onDismiss={() => setSuccess('')} />

      {loading ? (
        <LoadingSpinner label="Loading applicants..." />
      ) : applications.length === 0 ? (
        <div className="card p-12 text-center space-y-2">
          <p className="text-base font-semibold text-slate-900">
            No applicants match your filters
          </p>
          <p className="text-sm text-slate-500">
            Adjust the status or job filter, or wait for new applications to arrive.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const candidate = app.candidate || {};
            return (
              <div key={app._id} className="card p-5 sm:p-6 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-base font-semibold text-slate-900">
                        {candidate.name || 'Candidate'}
                      </h2>
                      <StatusBadge status={app.status} />
                      {!jobId && app.job?.title && (
                        <span className="text-xs font-medium px-2.5 py-0.5 rounded bg-slate-100 text-slate-700">
                          {app.job.title}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
                      {candidate.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          {candidate.email}
                        </span>
                      )}
                      {candidate.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {candidate.phone}
                        </span>
                      )}
                      {candidate.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {candidate.location}
                        </span>
                      )}
                      <span className="text-slate-400">
                        Applied {formatDate(app.appliedAt)}
                      </span>
                    </div>

                    {candidate.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {candidate.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {app.resume?.filename && (
                      <a
                        href={applicationAPI.getApplicationResumeUrl(app._id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View Resume (PDF)
                      </a>
                    )}

                    <select
                      aria-label={`Update status for ${candidate.name}`}
                      value={app.status}
                      disabled={updatingId === app._id}
                      onChange={(e) => handleStatusChange(app._id, e.target.value)}
                      className="input-field w-auto py-2 text-xs font-medium"
                    >
                      {APPLICATION_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {(candidate.bio || app.coverLetter) && (
                  <div className="pt-3 border-t border-slate-100 grid md:grid-cols-2 gap-4 text-xs text-slate-600">
                    {candidate.bio && (
                      <div>
                        <p className="font-semibold text-slate-700 mb-1">
                          Candidate Bio
                        </p>
                        <p className="leading-relaxed">{candidate.bio}</p>
                      </div>
                    )}
                    {app.coverLetter && (
                      <div>
                        <p className="font-semibold text-slate-700 mb-1">
                          Cover Letter
                        </p>
                        <p className="leading-relaxed whitespace-pre-line">
                          {app.coverLetter}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
