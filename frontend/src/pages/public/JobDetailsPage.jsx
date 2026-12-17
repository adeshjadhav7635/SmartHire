import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  DollarSign,
  FileText,
  MapPin,
  Send,
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import SuccessBanner from '../../components/common/SuccessBanner';
import { FormTextarea } from '../../components/common/FormComponents';
import { applicationAPI, getErrorMessage, jobAPI } from '../../services/api';
import { formatDate } from '../../utils/constants';
import useAuth from '../../hooks/useAuth';

export default function JobDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [job, setJob] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchJob = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await jobAPI.getJobById(id);
      setJob(data.data.job);
      setHasApplied(data.data.hasApplied);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load job details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  const handleApply = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!user?.resume?.filename) {
      setError(
        'You need to upload a PDF resume in your profile before submitting an application.'
      );
      return;
    }

    setApplying(true);
    try {
      await applicationAPI.apply({
        jobId: job._id,
        coverLetter: coverLetter.trim(),
      });
      setHasApplied(true);
      setSuccess('Your application has been submitted successfully.');
      setCoverLetter('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not submit application.'));
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Browse Jobs
        </Link>

        {loading ? (
          <LoadingSpinner label="Loading job details..." />
        ) : !job ? (
          <ErrorMessage message={error || 'Job not found.'} />
        ) : (
          <div className="grid lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 space-y-6">
              <div className="card p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                      {job.title}
                    </h1>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                        <Building2 className="h-4 w-4 text-slate-400" />
                        {job.company}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        {job.location}
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    {job.employmentType}
                  </span>
                </div>

                <div className="flex flex-wrap gap-4 pt-3 border-t border-slate-100 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="h-4 w-4 text-slate-400" />
                    {job.experienceLevel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <DollarSign className="h-4 w-4 text-slate-400" />
                    {job.salary || 'Competitive'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    Posted {formatDate(job.createdAt)}
                  </span>
                </div>
              </div>

              <div className="card p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Role Description
                  </h2>
                  <p className="mt-2 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {job.description}
                  </p>
                </div>

                {job.responsibilities?.length > 0 && (
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      Key Responsibilities
                    </h2>
                    <ul className="mt-2 space-y-2 list-disc list-inside text-sm text-slate-700">
                      {job.responsibilities.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {job.requirements?.length > 0 && (
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      Requirements
                    </h2>
                    <ul className="mt-2 space-y-2 list-disc list-inside text-sm text-slate-700">
                      {job.requirements.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {job.skills?.length > 0 && (
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      Preferred Skills
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {job.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="card p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">
                Apply for this Role
              </h2>

              <ErrorMessage message={error} onDismiss={() => setError('')} />
              <SuccessBanner message={success} onDismiss={() => setSuccess('')} />

              {!isAuthenticated ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">
                    Sign in with a candidate account to submit your application and
                    attached resume.
                  </p>
                  <Link to="/login" className="btn-primary w-full">
                    Sign In to Apply
                  </Link>
                  <Link to="/register" className="btn-secondary w-full">
                    Create Candidate Account
                  </Link>
                </div>
              ) : user?.role === 'recruiter' ? (
                <p className="text-sm text-slate-600">
                  You are signed in as a recruiter. Switch to a candidate account to
                  apply for job postings.
                </p>
              ) : hasApplied ? (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    Application Submitted
                  </div>
                  <p className="text-xs text-emerald-700">
                    You have already applied for this role. Track progress from your
                    applications dashboard.
                  </p>
                  <Link
                    to="/candidate/applications"
                    className="inline-block text-xs font-semibold text-emerald-800 underline pt-1"
                  >
                    View My Applications
                  </Link>
                </div>
              ) : !job.isActive ? (
                <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  This vacancy is currently closed and not accepting new applications.
                </p>
              ) : (
                <form onSubmit={handleApply} className="space-y-4">
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-medium text-slate-800">
                      <FileText className="h-3.5 w-3.5 text-blue-600" />
                      Profile Resume
                    </div>
                    {user?.resume?.filename ? (
                      <p className="text-slate-600 truncate">
                        Attached: {user.resume.originalName}
                      </p>
                    ) : (
                      <p className="text-rose-600">
                        No resume uploaded yet.{' '}
                        <Link
                          to="/candidate/profile"
                          className="underline font-semibold"
                        >
                          Upload PDF resume
                        </Link>
                      </p>
                    )}
                  </div>

                  <FormTextarea
                    label="Cover Letter (Optional)"
                    name="coverLetter"
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Briefly highlight why you are a great fit for this position..."
                    rows={5}
                  />

                  <button
                    type="submit"
                    disabled={applying || !user?.resume?.filename}
                    className="btn-primary w-full"
                  >
                    <Send className="h-4 w-4" />
                    {applying ? 'Submitting...' : 'Submit Application'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
