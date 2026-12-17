import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getErrorMessage, jobAPI } from '../../services/api';
import JobForm from '../../components/jobs/JobForm';
import ErrorMessage from '../../components/common/ErrorMessage';
import useAuth from '../../hooks/useAuth';

export default function CreateJobPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (payload) => {
    setError('');
    setSubmitting(true);
    try {
      await jobAPI.createJob(payload);
      navigate('/recruiter/jobs', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to publish job vacancy.'));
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
        <h1 className="text-2xl font-bold text-slate-900">Post a New Job</h1>
        <p className="text-sm text-slate-600 mt-1">
          Create a clear, structured vacancy for candidates to discover.
        </p>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />

      <JobForm
        initialValues={{ company: user?.companyName || '' }}
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel="Publish Job"
      />
    </div>
  );
}
