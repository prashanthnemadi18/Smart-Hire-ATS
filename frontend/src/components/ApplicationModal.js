import React, { useState } from 'react';
import { AlertCircle, FileText, Loader2, Upload } from 'lucide-react';
import Modal from './ui/Modal';
import { applicationsApi } from '../services/api';
import { extractApiError, validateResumeFile } from '../utils/formatters';

function ApplicationModal({ isOpen, onClose, job, hasProfileResume = false, onSuccess }) {
  const [resumeFile, setResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');

  const resetAndClose = () => {
    if (isSubmitting) return;
    setResumeFile(null);
    setCoverLetter('');
    setUploadProgress(0);
    setError('');
    onClose();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setError('');
    if (!file) return;

    const validationError = validateResumeFile(file);
    if (validationError) {
      setError(validationError);
      setResumeFile(null);
      event.target.value = '';
      return;
    }
    setResumeFile(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!job) return;

    if (!resumeFile && !hasProfileResume) {
      setError('Please upload a PDF or DOCX resume to submit your application.');
      return;
    }

    if (resumeFile) {
      const validationError = validateResumeFile(resumeFile);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setIsSubmitting(true);
    setError('');
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('job_id', job.id);
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }
      if (coverLetter.trim()) {
        formData.append('cover_letter', coverLetter.trim());
      }

      const response = await applicationsApi.apply(formData, (progressEvent) => {
        if (progressEvent.total) {
          setUploadProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total));
        }
      });

      if (onSuccess) {
        onSuccess(response.data);
      }
      setResumeFile(null);
      setCoverLetter('');
      setUploadProgress(0);
      onClose();
    } catch (err) {
      setError(extractApiError(err, 'Failed to submit application. Please try again.'));
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetAndClose}
      title="Apply for position"
      subtitle={job?.title}
      busy={isSubmitting}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="modal-resume-upload" className="block text-sm font-medium text-slate-700 mb-1.5">
            Resume {!hasProfileResume && <span className="text-rose-600">*</span>}
          </label>
          <input
            id="modal-resume-upload"
            type="file"
            accept=".pdf,.docx"
            onChange={handleFileChange}
            disabled={isSubmitting}
            className="hidden"
          />
          <label
            htmlFor="modal-resume-upload"
            className={`flex items-center gap-3 w-full px-4 py-5 border border-dashed rounded-lg cursor-pointer transition-colors ${
              resumeFile
                ? 'border-blue-400 bg-blue-50/50'
                : 'border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/30'
            } ${isSubmitting ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            {resumeFile ? (
              <>
                <FileText className="w-6 h-6 text-blue-600 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 truncate">{resumeFile.name}</p>
                  <p className="text-xs text-slate-500">{(resumeFile.size / 1024).toFixed(1)} KB</p>
                </div>
              </>
            ) : (
              <>
                <Upload className="w-5 h-5 text-slate-500 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {hasProfileResume ? 'Upload a different resume (optional)' : 'Click to upload resume'}
                  </p>
                  <p className="text-xs text-slate-500">PDF or DOCX, up to 5 MB</p>
                </div>
              </>
            )}
          </label>
          {hasProfileResume && !resumeFile && (
            <p className="text-xs text-emerald-700 mt-1.5">
              Your saved profile resume will be attached automatically.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="modal-cover-letter" className="block text-sm font-medium text-slate-700 mb-1.5">
            Cover letter <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <textarea
            id="modal-cover-letter"
            value={coverLetter}
            onChange={(event) => setCoverLetter(event.target.value)}
            disabled={isSubmitting}
            rows={5}
            maxLength={5000}
            placeholder="Share a brief note about your relevant experience..."
            className="input-field resize-y"
          />
        </div>

        {isSubmitting && uploadProgress > 0 && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Uploading resume...</span>
              <span className="font-medium tabular-nums">{uploadProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={resetAndClose}
            disabled={isSubmitting}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Submitting...
              </>
            ) : (
              'Submit application'
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ApplicationModal;
