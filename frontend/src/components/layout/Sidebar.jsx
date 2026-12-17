import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  FileCheck2,
  UserCircle,
  BriefcaseBusiness,
  PlusCircle,
  Users,
  X,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';

const candidateLinks = [
  { to: '/candidate/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/jobs', label: 'Browse Jobs', icon: Search },
  { to: '/candidate/applications', label: 'My Applications', icon: FileCheck2 },
  { to: '/candidate/profile', label: 'My Profile & Resume', icon: UserCircle },
];

const recruiterLinks = [
  { to: '/recruiter/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/recruiter/jobs', label: 'Manage Jobs', icon: BriefcaseBusiness },
  { to: '/recruiter/jobs/new', label: 'Post a Job', icon: PlusCircle },
  { to: '/recruiter/applicants', label: 'View Applicants', icon: Users },
  { to: '/recruiter/profile', label: 'Company Profile', icon: UserCircle },
];

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const links = user?.role === 'recruiter' ? recruiterLinks : candidateLinks;

  const navContent = (
    <div className="flex flex-col h-full py-5 px-3">
      <div className="flex items-center justify-between px-3 mb-4 lg:hidden">
        <span className="text-sm font-semibold text-slate-900">Navigation</span>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-3 mb-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {user?.role === 'recruiter' ? 'Recruiter Workspace' : 'Candidate Portal'}
        </p>
      </div>

      <nav className="space-y-1 flex-1">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)]">
        {navContent}
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-xs bg-white h-full shadow-xl z-50">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
