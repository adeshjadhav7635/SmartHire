import { useEffect, useState } from 'react';
import { FileText, Save, Upload } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { getErrorMessage, userAPI } from '../../services/api';
import { FormInput, FormTextarea } from '../../components/common/FormComponents';
import ErrorMessage from '../../components/common/ErrorMessage';
import SuccessBanner from '../../components/common/SuccessBanner';
import { formatDate, formatFileSize } from '../../utils/constants';

const MAX_RESUME_SIZE = 5 * 1024 * 1024;

export default function CandidateProfilePage() {
  const { user, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    location: '',
    skills: '',
    bio: '',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        location: user.location || '',
        skills: Array.isArray(user.skills) ? user.skills.join(', ') : '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        location: formData.location.trim(),
        skills: formData.skills,
        bio: formData.bio.trim(),
      });
      updateUser(data.data.user);
      setSuccess('Profile details updated successfully.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleResumeChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    setSuccess('');

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF (.pdf) files are accepted for resumes.');
      return;
    }

    if (file.size > MAX_RESUME_SIZE) {
      setError('Resume file size must not exceed 5 MB.');
      return;
    }

    const payload = new FormData();
    payload.append('resume', file);

    setUploading(true);
    try {
      const { data } = await userAPI.uploadResume(payload);
      updateUser(data.data.user);
      setSuccess('Resume uploaded successfully.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to upload resume.'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Candidate Profile</h1>
        <p className="text-sm text-slate-600 mt-1">
          Keep your profile and PDF resume up to date for recruiters.
        </p>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />
      <SuccessBanner message={success} onDismiss={() => setSuccess('')} />

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <form onSubmit={handleProfileSave} className="lg:col-span-2 card p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Personal & Professional Information
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <FormInput
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <FormInput
              label="Email Address"
              name="email"
              value={user?.email || ''}
              disabled
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <FormInput
              label="Phone Number"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+1 555 234 5678"
            />
            <FormInput
              label="Location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Bengaluru, India"
            />
          </div>

          <FormInput
            label="Skills"
            name="skills"
            value={formData.skills}
            onChange={handleChange}
            placeholder="React, Node.js, MongoDB, Tailwind CSS"
            hint="Separate skills with commas"
          />

          <FormTextarea
            label="Professional Bio"
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            placeholder="Summarize your background, projects, and career goals..."
            rows={4}
          />

          <div className="pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>

        <div className="card p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Resume (PDF)</h2>
          <p className="text-xs text-slate-500">
            PDF format only, maximum 5 MB. Your uploaded resume is stored securely and
            shared only with recruiters for jobs you apply to.
          </p>

          {user?.resume?.filename ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex items-start gap-2.5">
                <FileText className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {user.resume.originalName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatFileSize(user.resume.size)} · Uploaded{' '}
                    {formatDate(user.resume.uploadedAt)}
                  </p>
                </div>
              </div>
              <a
                href={userAPI.getOwnResumeUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                View Current Resume
              </a>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
              No resume uploaded yet.
            </div>
          )}

          <label className="btn-secondary w-full cursor-pointer">
            <Upload className="h-4 w-4" />
            {uploading
              ? 'Uploading PDF...'
              : user?.resume?.filename
                ? 'Replace Resume (PDF)'
                : 'Upload Resume (PDF)'}
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleResumeChange}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
