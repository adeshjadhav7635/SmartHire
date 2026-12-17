import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  FileCheck2,
  Search,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dashboardAPI, getErrorMessage } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/constants';
import useAuth from '../../hooks/useAuth';

const BAR_COLORS = {
  Applied: '#2563EB',
  'Under Review': '#D97706',
  Shortlisted: '#059669',
  Rejected: '#E11D48',
  Hired: '#4F46E5',
};

export default function CandidateDashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const { data } = await dashboardAPI.getCandidateDashboard();
        setDashboard(data.data);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load candidate dashboard.'));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading your dashboard..." />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  const stats = dashboard?.stats || {};
  const statusOverview = dashboard?.statusOverview || [];
  const recentApplications = dashboard?.recentApplications || [];

  const statCards = [
    {
      label: 'Total Applications',
      value: stats.totalApplications ?? 0,
      icon: FileCheck2,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Under Review',
      value: stats.underReview ?? 0,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Shortlisted',
      value: stats.shortlisted ?? 0,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Rejected',
      value: stats.rejected ?? 0,
      icon: XCircle,
      color: 'bg-rose-50 text-rose-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.name}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Monitor your job applications and track hiring updates.
          </p>
        </div>
        <Link to="/jobs" className="btn-primary">
          <Search className="h-4 w-4" />
          Browse Jobs
        </Link>
      </div>

      {!user?.resume?.filename && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm text-amber-900">
            <span className="font-semibold">Complete your profile:</span> Upload your
            PDF resume to unlock one-click job applications.
          </div>
          <Link to="/candidate/profile" className="btn-secondary text-xs shrink-0">
            Upload Resume
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card p-5 flex items-center gap-4">
              <div className={`p-3 rounded-xl ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-0.5">
                  {card.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 card p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Application Status Overview
          </h2>
          {stats.totalApplications === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center text-slate-500">
              <Briefcase className="h-8 w-8 text-slate-300 mb-2" />
              <p className="text-sm">No applications submitted yet.</p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={statusOverview}
                  margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="status" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {statusOverview.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={BAR_COLORS[entry.status] || '#2563EB'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Recently Applied Jobs
            </h2>
            <Link
              to="/candidate/applications"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View All
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              You haven&apos;t applied to any roles yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentApplications.map((app) => (
                <div key={app._id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={app.job?._id ? `/jobs/${app.job._id}` : '#'}
                      className="text-sm font-semibold text-slate-900 hover:text-blue-600 line-clamp-1"
                    >
                      {app.job?.title || 'Job Unavailable'}
                    </Link>
                    <StatusBadge status={app.status} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {app.job?.company || '—'} · Applied {formatDate(app.appliedAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
