import { useState } from 'react';
import { Save } from 'lucide-react';
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS } from '../../utils/constants';
import {
  FormInput,
  FormSelect,
  FormTextarea,
} from '../common/FormComponents';
import ErrorMessage from '../common/ErrorMessage';

export default function JobForm({
  initialValues = {},
  onSubmit,
  submitting = false,
  submitLabel = 'Publish Job',
  showActiveToggle = false,
}) {
  const [formData, setFormData] = useState({
    title: initialValues.title || '',
    company: initialValues.company || '',
    location: initialValues.location || '',
    salary: initialValues.salary || '',
    employmentType: initialValues.employmentType || 'Full-time',
    experienceLevel: initialValues.experienceLevel || 'Entry-level',
    skills: Array.isArray(initialValues.skills)
      ? initialValues.skills.join(', ')
      : initialValues.skills || '',
    description: initialValues.description || '',
    requirements: Array.isArray(initialValues.requirements)
      ? initialValues.requirements.join('\n')
      : initialValues.requirements || '',
    responsibilities: Array.isArray(initialValues.responsibilities)
      ? initialValues.responsibilities.join('\n')
      : initialValues.responsibilities || '',
    isActive: initialValues.isActive !== undefined ? initialValues.isActive : true,
  });
  const [validationError, setValidationError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (
      !formData.title.trim() ||
      !formData.company.trim() ||
      !formData.location.trim() ||
      !formData.description.trim()
    ) {
      setValidationError(
        'Job title, company name, location, and description are required.'
      );
      return;
    }

    onSubmit({
      title: formData.title.trim(),
      company: formData.company.trim(),
      location: formData.location.trim(),
      salary: formData.salary.trim() || 'Competitive',
      employmentType: formData.employmentType,
      experienceLevel: formData.experienceLevel,
      skills: formData.skills,
      description: formData.description.trim(),
      requirements: formData.requirements,
      responsibilities: formData.responsibilities,
      isActive: formData.isActive,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-5">
      <ErrorMessage
        message={validationError}
        onDismiss={() => setValidationError('')}
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <FormInput
          label="Job Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="e.g. Full Stack Developer"
          required
        />
        <FormInput
          label="Company Name"
          name="company"
          value={formData.company}
          onChange={handleChange}
          placeholder="e.g. Acme Technologies"
          required
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <FormInput
          label="Location"
          name="location"
          value={formData.location}
          onChange={handleChange}
          placeholder="e.g. Bengaluru / Remote"
          required
        />
        <FormInput
          label="Salary Range"
          name="salary"
          value={formData.salary}
          onChange={handleChange}
          placeholder="e.g. $60,000 - $80,000 / year"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <FormSelect
          label="Employment Type"
          name="employmentType"
          value={formData.employmentType}
          onChange={handleChange}
          options={EMPLOYMENT_TYPES}
          required
        />
        <FormSelect
          label="Experience Level"
          name="experienceLevel"
          value={formData.experienceLevel}
          onChange={handleChange}
          options={EXPERIENCE_LEVELS}
          required
        />
      </div>

      <FormInput
        label="Required Skills"
        name="skills"
        value={formData.skills}
        onChange={handleChange}
        placeholder="React, Node.js, MongoDB, Express, Tailwind CSS"
        hint="Comma-separated list of skills"
      />

      <FormTextarea
        label="Job Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Describe the team, role overview, and impact..."
        rows={5}
        required
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <FormTextarea
          label="Requirements"
          name="requirements"
          value={formData.requirements}
          onChange={handleChange}
          placeholder="B.Tech / B.E. in CS or equivalent&#10;Experience with REST APIs&#10;Strong problem-solving skills"
          rows={5}
          hint="Enter one requirement per line"
        />
        <FormTextarea
          label="Responsibilities"
          name="responsibilities"
          value={formData.responsibilities}
          onChange={handleChange}
          placeholder="Build scalable React UIs&#10;Design MongoDB schemas&#10;Collaborate in code reviews"
          rows={5}
          hint="Enter one responsibility per line"
        />
      </div>

      {showActiveToggle && (
        <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span>Vacancy is active and accepting applications</span>
        </label>
      )}

      <div className="pt-2 flex justify-end">
        <button type="submit" disabled={submitting} className="btn-primary">
          <Save className="h-4 w-4" />
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
