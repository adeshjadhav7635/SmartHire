import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Clock, DollarSign, Building2, ArrowRight } from 'lucide-react';
import { formatDate } from '../../utils/constants';

export default function JobCard({ job, to }) {
  const targetUrl = to || `/jobs/${job._id}`;

  return (
    <div className="card p-5 flex flex-col justify-between hover:border-blue-300 hover:shadow-md transition-all">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link
              to={targetUrl}
              className="text-base font-semibold text-slate-900 hover:text-blue-600 transition-colors"
            >
              {job.title}
            </Link>
            <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
              <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
              <span>{job.company}</span>
            </div>
          </div>
          <span className="shrink-0 inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700">
            {job.employmentType}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Briefcase className="h-3.5 w-3.5 text-slate-400" />
            {job.experienceLevel}
          </span>
          {job.salary && (
            <span className="inline-flex items-center gap-1">
              <DollarSign className="h-3.5 w-3.5 text-slate-400" />
              {job.salary}
            </span>
          )}
        </div>

        {job.skills && job.skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {job.skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-medium"
              >
                {skill}
              </span>
            ))}
            {job.skills.length > 4 && (
              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-500 text-xs">
                +{job.skills.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
          <Clock className="h-3.5 w-3.5" />
          Posted {formatDate(job.createdAt)}
        </span>
        <Link
          to={targetUrl}
          className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          View Details
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
