import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import RoleRoute from './components/common/RoleRoute';
import DashboardLayout from './components/layout/DashboardLayout';

import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import BrowseJobsPage from './pages/public/BrowseJobsPage';
import JobDetailsPage from './pages/public/JobDetailsPage';
import NotFoundPage from './pages/public/NotFoundPage';

import CandidateDashboardPage from './pages/candidate/CandidateDashboardPage';
import MyApplicationsPage from './pages/candidate/MyApplicationsPage';
import CandidateProfilePage from './pages/candidate/CandidateProfilePage';

import RecruiterDashboardPage from './pages/recruiter/RecruiterDashboardPage';
import ManageJobsPage from './pages/recruiter/ManageJobsPage';
import CreateJobPage from './pages/recruiter/CreateJobPage';
import EditJobPage from './pages/recruiter/EditJobPage';
import ViewApplicantsPage from './pages/recruiter/ViewApplicantsPage';
import RecruiterProfilePage from './pages/recruiter/RecruiterProfilePage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/jobs" element={<BrowseJobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailsPage />} />

          {/* Candidate Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<RoleRoute allowedRoles={['candidate']} />}>
              <Route element={<DashboardLayout />}>
                <Route
                  path="/candidate/dashboard"
                  element={<CandidateDashboardPage />}
                />
                <Route
                  path="/candidate/applications"
                  element={<MyApplicationsPage />}
                />
                <Route
                  path="/candidate/profile"
                  element={<CandidateProfilePage />}
                />
              </Route>
            </Route>

            {/* Recruiter Protected Routes */}
            <Route element={<RoleRoute allowedRoles={['recruiter']} />}>
              <Route element={<DashboardLayout />}>
                <Route
                  path="/recruiter/dashboard"
                  element={<RecruiterDashboardPage />}
                />
                <Route path="/recruiter/jobs" element={<ManageJobsPage />} />
                <Route path="/recruiter/jobs/new" element={<CreateJobPage />} />
                <Route path="/recruiter/jobs/:id/edit" element={<EditJobPage />} />
                <Route
                  path="/recruiter/jobs/:jobId/applicants"
                  element={<ViewApplicantsPage />}
                />
                <Route
                  path="/recruiter/applicants"
                  element={<ViewApplicantsPage />}
                />
                <Route
                  path="/recruiter/profile"
                  element={<RecruiterProfilePage />}
                />
              </Route>
            </Route>
          </Route>

          {/* 404 Fallback */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
