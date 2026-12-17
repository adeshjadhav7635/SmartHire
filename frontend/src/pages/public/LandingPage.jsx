import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileText,
  Search,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import useAuth from '../../hooks/useAuth';

const features = [
  {
    icon: Search,
    title: 'Smart Job Discovery',
    description:
      'Search openings by role, company, or location and filter by employment type and experience level.',
  },
  {
    icon: FileText,
    title: 'Secure PDF Resumes',
    description:
      'Upload and update your PDF resume with strict file validation and authorized recruiter-only access.',
  },
  {
    icon: TrendingUp,
    title: 'Live Application Tracking',
    description:
      'Track every application from submission through review, shortlisting, and final hiring decisions.',
  },
  {
    icon: Users,
    title: 'Recruiter Pipeline Tools',
    description:
      'Publish vacancies, filter applicants by stage, review resumes, and view real-time hiring analytics.',
  },
];

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const dashboardPath =
    user?.role === 'recruiter' ? '/recruiter/dashboard' : '/candidate/dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100">
                <ShieldCheck className="h-3.5 w-3.5" />
                Centralized Recruitment & Resume Management
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                Hire smarter. Apply faster. Track every step in one place.
              </h1>

              <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
                SmartHire connects ambitious candidates with modern hiring teams. Manage
                verified PDF resumes, publish structured job vacancies, and monitor
                real-time recruitment pipelines with clarity.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {isAuthenticated ? (
                  <Link to={dashboardPath} className="btn-primary px-6 py-3 text-base">
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className="btn-primary px-6 py-3 text-base">
                      Create Free Account
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link to="/jobs" className="btn-secondary px-6 py-3 text-base">
                      Browse Open Roles
                    </Link>
                  </>
                )}
              </div>

              <div className="pt-4 flex flex-wrap gap-6 text-sm text-slate-600">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Role-based portals
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Authorized PDF resume access
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Real-time hiring analytics
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="card p-6 bg-slate-900 text-white border-slate-800 shadow-lg space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center">
                      <Briefcase className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Two Purpose-Built Workflows</p>
                      <p className="text-xs text-slate-400">Tailored for both sides of hiring</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-lg bg-slate-800/80 p-4 border border-slate-700/60">
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                      For Candidates
                    </p>
                    <p className="mt-1 text-sm text-slate-200">
                      Build your profile, upload a PDF resume once, apply with a single
                      click, and track status updates in real time.
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-800/80 p-4 border border-slate-700/60">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                      For Recruiters
                    </p>
                    <p className="mt-1 text-sm text-slate-200">
                      Publish detailed job openings, review applicant resumes securely,
                      update hiring stages, and monitor pipeline charts.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Everything required for structured hiring
            </h2>
            <p className="mt-2 text-slate-600">
              Built with clean workflows, strong access controls, and real-time visibility.
            </p>
          </div>

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card p-6 space-y-3">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
