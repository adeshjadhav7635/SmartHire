import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { applicationAPI, getErrorMessage } from '../../services/api';
import { APPLICATION_STATUSES } from '../../utils/constants';
import ApplicationCard from '../../components/jobs/ApplicationCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import SuccessBanner from '../../components/common/SuccessBanner';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await applicationAPI.getMyApplications(
        statusFilter ? { status: statusFilter } : undefined
      );
      setApplications(data.data.applications);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your applications.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleConfirmWithdraw = async () => {
    if (!withdrawTarget) return;
    setWithdrawing(true);
    setError('');
    setSuccess('');
    try {
      await applicationAPI.withdraw(withdrawTarget._id);
      setApplications((prev) =>
        prev.filter((app) => app._id !== withdrawTarget._id)
      );
      setSuccess('Application withdrawn successfully.');
      setWithdrawTarget(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to withdraw application.'));
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Applications</h1>
          <p className="text-sm text-slate-600 mt-1">
            Track the status of every job you have applied to.
          </p>
        </div>

        <div className="flex items-center gap-3">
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
        <LoadingSpinner label="Loading your applications..." />
      ) : applications.length === 0 ? (
        <div className="card p-12 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">
            No applications found
          </p>
          <p className="text-sm text-slate-500">
            {statusFilter
              ? `You have no applications with status "${statusFilter}".`
              : 'Start exploring open positions and submit your first application.'}
          </p>
          <div className="pt-2">
            <Link to="/jobs" className="btn-primary">
              <Search className="h-4 w-4" />
              Browse Open Jobs
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <ApplicationCard
              key={app._id}
              application={app}
              onWithdraw={(target) => setWithdrawTarget(target)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        title="Withdraw Application"
        message={`Are you sure you want to withdraw your application for "${
          withdrawTarget?.job?.title || 'this role'
        }"?`}
        confirmLabel="Withdraw Application"
        loading={withdrawing}
        onConfirm={handleConfirmWithdraw}
        onCancel={() => setWithdrawTarget(null)}
      />
    </div>
  );
}
