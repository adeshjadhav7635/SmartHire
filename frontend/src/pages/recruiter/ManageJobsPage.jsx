import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, PlusCircle, Trash2, Users } from 'lucide-react';
import { getErrorMessage, jobAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import SuccessBanner from '../../components/common/SuccessBanner';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/constants';

export default function ManageJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMyJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await jobAPI.getJobs({
        mine: 'true',
        includeInactive: 'true',
        limit: 50,
      });
      setJobs(data.data.jobs);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your job postings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyJobs();
  }, [fetchMyJobs]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    setSuccess('');
    try {
      await jobAPI.deleteJob(deleteTarget._id);
      setJobs((prev) => prev.filter((j) => j._id !== deleteTarget._id));
      setSuccess(`Deleted "${deleteTarget.title}" successfully.`);
      setDeleteTarget(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete job posting.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Jobs</h1>
          <p className="text-sm text-slate-600 mt-1">
            Edit openings, track applicant counts, or remove closed postings.
          </p>
        </div>
        <Link to="/recruiter/jobs/new" className="btn-primary">
          <PlusCircle className="h-4 w-4" />
          Post New Job
        </Link>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />
      <SuccessBanner message={success} onDismiss={() => setSuccess('')} />

      {loading ? (
        <LoadingSpinner label="Loading your job postings..." />
      ) : jobs.length === 0 ? (
        <div className="card p-12 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">
            You haven&apos;t posted any jobs yet
          </p>
          <p className="text-sm text-slate-500">
            Publish your first job vacancy to start receiving applications.
          </p>
          <div className="pt-2">
            <Link to="/recruiter/jobs/new" className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              Create First Job
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-base font-semibold text-slate-900">
                    {job.title}
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      job.isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {job.isActive ? 'Active' : 'Closed'}
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  {job.company} · {job.location} · {job.employmentType} ·{' '}
                  {job.experienceLevel}
                </p>
                <p className="text-xs text-slate-400">
                  Posted {formatDate(job.createdAt)} · {job.applicantCount ?? 0}{' '}
                  {(job.applicantCount ?? 0) === 1 ? 'applicant' : 'applicants'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/recruiter/jobs/${job._id}/applicants`}
                  className="btn-secondary px-3 py-2 text-xs"
                >
                  <Users className="h-3.5 w-3.5" />
                  Applicants ({job.applicantCount ?? 0})
                </Link>
                <Link
                  to={`/recruiter/jobs/${job._id}/edit`}
                  className="btn-secondary px-3 py-2 text-xs"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(job)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-medium transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Job Posting"
        message={`Delete "${deleteTarget?.title}"? All applications associated with this job will also be removed.`}
        confirmLabel="Delete Job"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
