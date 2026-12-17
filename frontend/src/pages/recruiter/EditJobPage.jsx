import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getErrorMessage, jobAPI } from '../../services/api';
import JobForm from '../../components/jobs/JobForm';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';

export default function EditJobPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadJob = async () => {
      setLoading(true);
      try {
        const { data } = await jobAPI.getJobById(id);
        setJob(data.data.job);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load job details.'));
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [id]);

  const handleSubmit = async (payload) => {
    setError('');
    setSubmitting(true);
    try {
      await jobAPI.updateJob(id, payload);
      navigate('/recruiter/jobs', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update job posting.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/recruiter/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-3"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Manage Jobs
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">Edit Job Posting</h1>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingSpinner label="Loading job details..." />
      ) : job ? (
        <JobForm
          initialValues={job}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel="Save Changes"
          showActiveToggle
        />
      ) : null}
    </div>
  );
}
