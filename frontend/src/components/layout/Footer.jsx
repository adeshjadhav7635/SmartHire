import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Briefcase className="h-4 w-4 text-blue-600" />
          <span className="font-semibold text-slate-900">SmartHire</span>
          <span>— Centralized Recruitment & Resume Platform</span>
        </div>
        <div className="flex items-center gap-5 text-sm text-slate-500">
          <Link to="/jobs" className="hover:text-blue-600">
            Jobs
          </Link>
          <Link to="/register" className="hover:text-blue-600">
            Register
          </Link>
          <Link to="/login" className="hover:text-blue-600">
            Sign In
          </Link>
        </div>
      </div>
    </footer>
  );
}
