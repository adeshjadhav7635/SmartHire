import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { getErrorMessage, userAPI } from '../../services/api';
import { FormInput, FormTextarea } from '../../components/common/FormComponents';
import ErrorMessage from '../../components/common/ErrorMessage';
import SuccessBanner from '../../components/common/SuccessBanner';

export default function RecruiterProfilePage() {
  const { user, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    phone: '',
    location: '',
    bio: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        companyName: user.companyName || '',
        phone: user.phone || '',
        location: user.location || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    if (!formData.companyName.trim()) {
      setError('Company name is required.');
      return;
    }

    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile({
        name: formData.name.trim(),
        companyName: formData.companyName.trim(),
        phone: formData.phone.trim(),
        location: formData.location.trim(),
        bio: formData.bio.trim(),
      });
      updateUser(data.data.user);
      setSuccess('Recruiter profile updated successfully.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update recruiter profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Recruiter Profile</h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage your recruiter contact details and company overview.
        </p>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />
      <SuccessBanner message={success} onDismiss={() => setSuccess('')} />

      <form onSubmit={handleSubmit} className="card p-6 sm:p-8 max-w-3xl space-y-4">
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

        <FormInput
          label="Company Name"
          name="companyName"
          value={formData.companyName}
          onChange={handleChange}
          required
        />

        <div className="grid sm:grid-cols-2 gap-4">
          <FormInput
            label="Phone Number"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+1 555 987 6543"
          />
          <FormInput
            label="Office Location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="San Francisco, CA"
          />
        </div>

        <FormTextarea
          label="Company Bio"
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          placeholder="Tell candidates about your engineering culture and mission..."
          rows={4}
        />

        <div className="pt-2">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Company Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
