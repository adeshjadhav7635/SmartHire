import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import JobCard from '../../components/jobs/JobCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { jobAPI, getErrorMessage } from '../../services/api';
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS } from '../../utils/constants';

export default function BrowseJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    employmentType: '',
    experienceLevel: '',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    search: '',
    location: '',
    employmentType: '',
    experienceLevel: '',
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await jobAPI.getJobs({
        ...appliedFilters,
        page,
        limit: 9,
      });
      setJobs(data.data.jobs);
      setPagination(data.data.pagination);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load job listings.'));
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, page]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedFilters({ ...filters });
  };

  const handleReset = () => {
    const empty = {
      search: '',
      location: '',
      employmentType: '',
      experienceLevel: '',
    };
    setFilters(empty);
    setAppliedFilters(empty);
    setPage(1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Browse Open Positions
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Discover roles matching your skills, preferred location, and experience level.
            </p>
          </div>
          <p className="text-sm font-medium text-slate-500">
            {pagination.total} {pagination.total === 1 ? 'role' : 'roles'} available
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="card p-4 sm:p-5 space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, search: e.target.value }))
                }
                placeholder="Job title, company, or skill..."
                className="input-field pl-10"
              />
            </div>

            <input
              type="text"
              value={filters.location}
              onChange={(e) =>
                setFilters((p) => ({ ...p, location: e.target.value }))
              }
              placeholder="Location (e.g. Remote, Bengaluru)"
              className="input-field"
            />

            <select
              value={filters.employmentType}
              onChange={(e) =>
                setFilters((p) => ({ ...p, employmentType: e.target.value }))
              }
              className="input-field"
            >
              <option value="">All Employment Types</option>
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>

            <select
              value={filters.experienceLevel}
              onChange={(e) =>
                setFilters((p) => ({ ...p, experienceLevel: e.target.value }))
              }
              className="input-field"
            >
              <option value="">All Experience Levels</option>
              {EXPERIENCE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button type="button" onClick={handleReset} className="btn-secondary">
              <X className="h-4 w-4" />
              Clear Filters
            </button>
            <button type="submit" className="btn-primary">
              <SlidersHorizontal className="h-4 w-4" />
              Apply Filters
            </button>
          </div>
        </form>

        <ErrorMessage message={error} onDismiss={() => setError('')} />

        {loading ? (
          <LoadingSpinner label="Loading job openings..." />
        ) : jobs.length === 0 ? (
          <div className="card p-12 text-center space-y-2">
            <p className="text-base font-semibold text-slate-900">
              No matching jobs found
            </p>
            <p className="text-sm text-slate-500">
              Try adjusting your search keywords or clearing some filters.
            </p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between pt-4">
                <p className="text-sm text-slate-600">
                  Page {pagination.page} of {pagination.totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="btn-secondary px-3 py-2"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="btn-secondary px-3 py-2"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
