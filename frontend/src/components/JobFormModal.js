import React, { useEffect, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import Modal from './ui/Modal';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];

const EMPTY_FORM = {
  title: '',
  company: '',
  location: '',
  job_type: 'Full-time',
  description: '',
  skills_required: '',
  experience_min: '0',
  experience_max: '3',
  education_required: '',
  salary_range: '',
};

function JobFormModal({ isOpen, onClose, initialJob = null, onSubmit }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialJob) {
      setForm({
        title: initialJob.title || '',
        company: initialJob.company || '',
        location: initialJob.location || '',
        job_type: initialJob.job_type || 'Full-time',
        description: initialJob.description || '',
        skills_required: (initialJob.skills_required || []).join(', '),
        experience_min: String(initialJob.experience_min ?? 0),
        experience_max: String(initialJob.experience_max ?? 5),
        education_required: initialJob.education_required || '',
        salary_range: initialJob.salary_range || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, initialJob]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const skills = form.skills_required
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean);

    if (skills.length === 0) {
      setError('Please enter at least one required skill.');
      return;
    }

    const expMin = Number(form.experience_min);
    const expMax = Number(form.experience_max);
    if (Number.isNaN(expMin) || Number.isNaN(expMax) || expMin < 0 || expMax < expMin) {
      setError('Maximum experience must be greater than or equal to minimum experience.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      company: form.company.trim() || null,
      location: form.location.trim() || null,
      job_type: form.job_type,
      description: form.description.trim(),
      skills_required: skills,
      experience_min: expMin,
      experience_max: expMax,
      education_required: form.education_required.trim() || null,
      salary_range: form.salary_range.trim() || null,
    };

    setSubmitting(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to save job posting.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialJob ? 'Edit job posting' : 'Create job posting'}
      subtitle="Provide clear role requirements to improve candidate match scoring."
      size="max-w-2xl"
      busy={submitting}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="job-title" className="block text-sm font-medium text-slate-700 mb-1">
              Job title <span className="text-rose-600">*</span>
            </label>
            <input
              id="job-title"
              name="title"
              type="text"
              required
              minLength={2}
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Frontend Developer"
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="job-company" className="block text-sm font-medium text-slate-700 mb-1">
              Company
            </label>
            <input
              id="job-company"
              name="company"
              type="text"
              value={form.company}
              onChange={handleChange}
              placeholder="e.g. Acme Technologies"
              className="input-field"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="job-location" className="block text-sm font-medium text-slate-700 mb-1">
              Location <span className="text-rose-600">*</span>
            </label>
            <input
              id="job-location"
              name="location"
              type="text"
              required
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. Bengaluru / Remote"
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="job-type" className="block text-sm font-medium text-slate-700 mb-1">
              Employment type
            </label>
            <select
              id="job-type"
              name="job_type"
              value={form.job_type}
              onChange={handleChange}
              className="input-field"
            >
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="job-description" className="block text-sm font-medium text-slate-700 mb-1">
            Description <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="job-description"
            name="description"
            required
            minLength={10}
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Outline responsibilities, team context, and expectations..."
            className="input-field resize-y"
          />
        </div>

        <div>
          <label htmlFor="job-skills" className="block text-sm font-medium text-slate-700 mb-1">
            Required skills (comma-separated) <span className="text-rose-600">*</span>
          </label>
          <input
            id="job-skills"
            name="skills_required"
            type="text"
            required
            value={form.skills_required}
            onChange={handleChange}
            placeholder="React, JavaScript, FastAPI, MongoDB"
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="job-exp-min" className="block text-sm font-medium text-slate-700 mb-1">
              Min exp (yrs)
            </label>
            <input
              id="job-exp-min"
              name="experience_min"
              type="number"
              min={0}
              max={50}
              required
              value={form.experience_min}
              onChange={handleChange}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="job-exp-max" className="block text-sm font-medium text-slate-700 mb-1">
              Max exp (yrs)
            </label>
            <input
              id="job-exp-max"
              name="experience_max"
              type="number"
              min={0}
              max={50}
              required
              value={form.experience_max}
              onChange={handleChange}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="job-salary" className="block text-sm font-medium text-slate-700 mb-1">
              Salary range
            </label>
            <input
              id="job-salary"
              name="salary_range"
              type="text"
              value={form.salary_range}
              onChange={handleChange}
              placeholder="e.g. $80k - $100k"
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label htmlFor="job-education" className="block text-sm font-medium text-slate-700 mb-1">
            Education requirement
          </label>
          <input
            id="job-education"
            name="education_required"
            type="text"
            value={form.education_required}
            onChange={handleChange}
            placeholder="e.g. Bachelor's in Computer Science"
            className="input-field"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} disabled={submitting} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : initialJob ? (
              'Save changes'
            ) : (
              'Publish job'
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default JobFormModal;
