import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, FileText, Loader2, Upload } from 'lucide-react';
import Modal from './ui/Modal';
import { candidateApi } from '../services/api';
import { extractApiError, validateResumeFile } from '../utils/formatters';

function CandidateProfileModal({ isOpen, onClose, profile, onUpdated }) {
  const [form, setForm] = useState({
    skills: '',
    education: '',
    cgpa: '',
    experience_years: '0',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [resumeNote, setResumeNote] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setResumeNote('');
    setForm({
      skills: (profile?.skills || []).join(', '),
      education: profile?.education || '',
      cgpa: profile?.cgpa != null ? String(profile.cgpa) : '',
      experience_years: String(profile?.experience_years ?? 0),
    });
  }, [isOpen, profile]);

  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError('');
    setResumeNote('');
    const validationError = validateResumeFile(file);
    if (validationError) {
      setError(validationError);
      event.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const response = await candidateApi.uploadResume(file);
      setResumeNote(`Uploaded ${response.data.filename}`);
      if (onUpdated) onUpdated();
    } catch (err) {
      setError(extractApiError(err, 'Unable to upload resume.'));
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const cgpaValue = form.cgpa.trim() === '' ? null : Number(form.cgpa);
    if (cgpaValue !== null && (Number.isNaN(cgpaValue) || cgpaValue < 0 || cgpaValue > 10)) {
      setError('CGPA must be between 0 and 10.');
      return;
    }

    const expValue = Number(form.experience_years);
    if (Number.isNaN(expValue) || expValue < 0 || expValue > 60) {
      setError('Experience must be a valid number between 0 and 60.');
      return;
    }

    const skills = form.skills
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      await candidateApi.updateProfile({
        skills,
        education: form.education.trim() || null,
        cgpa: cgpaValue,
        experience_years: expValue,
      });
      if (onUpdated) onUpdated();
      onClose();
    } catch (err) {
      setError(extractApiError(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Candidate profile"
      subtitle="Keep your skills and resume up to date for accurate match scoring."
      busy={saving || uploading}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="profile-resume-upload" className="block text-sm font-medium text-slate-700 mb-1.5">
            Default resume
          </label>
          <input
            id="profile-resume-upload"
            type="file"
            accept=".pdf,.docx"
            onChange={handleResumeUpload}
            disabled={uploading}
            className="hidden"
          />
          <label
            htmlFor="profile-resume-upload"
            className="flex items-center justify-between gap-3 px-4 py-3 border border-slate-300 rounded-lg bg-slate-50 hover:bg-slate-100/80 cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {uploading ? (
                <Loader2 className="w-4 h-4 text-blue-600 animate-spin shrink-0" />
              ) : profile?.has_resume ? (
                <FileText className="w-4 h-4 text-blue-600 shrink-0" />
              ) : (
                <Upload className="w-4 h-4 text-slate-500 shrink-0" />
              )}
              <span className="text-sm text-slate-700 truncate">
                {uploading
                  ? 'Uploading resume...'
                  : profile?.resume_filename || (profile?.has_resume ? 'Resume on file' : 'Upload PDF or DOCX (max 5 MB)')}
              </span>
            </div>
            <span className="text-xs font-medium text-blue-600 shrink-0">
              {profile?.has_resume ? 'Replace' : 'Upload'}
            </span>
          </label>
          {resumeNote && (
            <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {resumeNote}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="profile-skills" className="block text-sm font-medium text-slate-700 mb-1">
            Skills (comma-separated)
          </label>
          <input
            id="profile-skills"
            type="text"
            value={form.skills}
            onChange={(event) => setForm((prev) => ({ ...prev, skills: event.target.value }))}
            placeholder="Python, React, SQL, FastAPI"
            className="input-field"
          />
        </div>

        <div>
          <label htmlFor="profile-education" className="block text-sm font-medium text-slate-700 mb-1">
            Education
          </label>
          <input
            id="profile-education"
            type="text"
            value={form.education}
            onChange={(event) => setForm((prev) => ({ ...prev, education: event.target.value }))}
            placeholder="e.g. B.Tech in Computer Science"
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-cgpa" className="block text-sm font-medium text-slate-700 mb-1">
              CGPA (0–10)
            </label>
            <input
              id="profile-cgpa"
              type="number"
              step="0.01"
              min={0}
              max={10}
              value={form.cgpa}
              onChange={(event) => setForm((prev) => ({ ...prev, cgpa: event.target.value }))}
              placeholder="e.g. 8.4"
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="profile-experience" className="block text-sm font-medium text-slate-700 mb-1">
              Experience (yrs)
            </label>
            <input
              id="profile-experience"
              type="number"
              min={0}
              max={60}
              value={form.experience_years}
              onChange={(event) => setForm((prev) => ({ ...prev, experience_years: event.target.value }))}
              className="input-field"
            />
          </div>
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
          <button type="button" onClick={onClose} disabled={saving || uploading} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={saving || uploading} className="btn-primary">
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save profile'
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default CandidateProfileModal;
