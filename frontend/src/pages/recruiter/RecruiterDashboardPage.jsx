import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BriefcaseBusiness,
  CheckCircle2,
  Clock,
  PlusCircle,
  Users,
  UserCheck,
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

const STATUS_COLORS = {
  Applied: '#2563EB',
  'Under Review': '#D97706',
  Shortlisted: '#059669',
  Rejected: '#E11D48',
  Hired: '#4F46E5',
};

export default function RecruiterDashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const { data } = await dashboardAPI.getRecruiterDashboard();
        setDashboard(data.data);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load recruiter dashboard.'));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading recruiter analytics..." />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  const stats = dashboard?.stats || {};
  const statusBreakdown = dashboard?.statusBreakdown || [];
  const applicantsPerJob = dashboard?.applicantsPerJob || [];
  const recentApplications = dashboard?.recentApplications || [];

  const statCards = [
    {
      label: 'Total Jobs Posted',
      value: stats.totalJobs ?? 0,
      icon: BriefcaseBusiness,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Active Postings',
      value: stats.activeJobs ?? 0,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Applicants',
      value: stats.totalApplicants ?? 0,
      icon: Users,
      color: 'bg-indigo-50 text-indigo-600',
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
      icon: UserCheck,
      color: 'bg-teal-50 text-teal-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Recruiter Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {user?.companyName
              ? `${user.companyName} hiring overview and applicant pipeline.`
              : 'Manage vacancies and review candidate progress.'}
          </p>
        </div>
        <Link to="/recruiter/jobs/new" className="btn-primary">
          <PlusCircle className="h-4 w-4" />
          Post New Job
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card p-4 flex items-center gap-3.5">
              <div className={`p-2.5 rounded-xl shrink-0 ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="text-xl font-bold text-slate-900 mt-0.5">
                  {card.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Pipeline by Application Status
          </h2>
          {stats.totalApplicants === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500">
              No applicant data yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={statusBreakdown}
                  margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="status" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {statusBreakdown.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] || '#2563EB'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Applicants per Job Posting
          </h2>
          {applicantsPerJob.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500">
              Post a job to see applicant distribution.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={applicantsPerJob}
                  margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="jobTitle" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip />
                  <Bar dataKey="applicants" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Recent Applications
          </h2>
          <Link
            to="/recruiter/applicants"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            View All Applicants
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No candidates have applied to your postings yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                  <th className="py-3 pr-4">Candidate</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Applied On</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentApplications.map((app) => (
                  <tr key={app._id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-slate-900">
                        {app.candidate?.name || '—'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {app.candidate?.email}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-slate-700">
                      {app.job?.title || '—'}
                    </td>
                    <td className="py-3 pr-4 text-slate-500">
                      {formatDate(app.appliedAt)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/recruiter/jobs/${app.job?._id}/applicants`}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
