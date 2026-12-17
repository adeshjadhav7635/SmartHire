import { Link } from 'react-router-dom';
import { Building2, MapPin, Calendar, FileText, Trash2 } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { FINAL_APPLICATION_STATUSES, formatDate } from '../../utils/constants';
import { applicationAPI } from '../../services/api';

export default function ApplicationCard({ application, onWithdraw }) {
  const job = application.job || {};
  const canWithdraw = !FINAL_APPLICATION_STATUSES.includes(application.status);

  return (
    <div className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={job._id ? `/jobs/${job._id}` : '#'}
            className="text-base font-semibold text-slate-900 hover:text-blue-600"
          >
            {job.title || 'Job Unavailable'}
          </Link>
          <StatusBadge status={application.status} />
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-4 w-4 text-slate-400" />
            {job.company || '—'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-slate-400" />
            {job.location || '—'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-slate-400" />
            Applied {formatDate(application.appliedAt)}
          </span>
        </div>

        {application.coverLetter && (
          <p className="text-sm text-slate-500 line-clamp-2 max-w-2xl">
            {application.coverLetter}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {application.resume?.filename && (
          <a
            href={applicationAPI.getApplicationResumeUrl(application._id)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-xs px-3 py-2"
          >
            <FileText className="h-3.5 w-3.5" />
            Resume
          </a>
        )}
        {canWithdraw && onWithdraw && (
          <button
            type="button"
            onClick={() => onWithdraw(application)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-medium transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Withdraw
          </button>
        )}
      </div>
    </div>
  );
}
