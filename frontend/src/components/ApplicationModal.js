import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, FileText, AlertCircle, Loader } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

const ACCEPTED_FILE_TYPES = ['.pdf', '.docx'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes

function ApplicationModal({ isOpen, onClose, jobId, jobTitle, token, onSuccess }) {
  const [resumeFile, setResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const validateFile = (file) => {
    if (!file) {
      return 'Please select a file';
    }

    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    if (!ACCEPTED_FILE_TYPES.includes(fileExtension)) {
      return 'Please upload a PDF or DOCX file';
    }

    if (file.size > MAX_FILE_SIZE) {
      return 'File size must be less than 5MB';
    }

    if (file.size === 0) {
      return 'The uploaded file appears to be empty';
    }

    return null;
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setError(null);
    
    if (file) {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        setResumeFile(null);
        e.target.value = '';
      } else {
        setResumeFile(file);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationError = validateFile(resumeFile);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('job_id', jobId);
      formData.append('resume', resumeFile);
      if (coverLetter.trim()) {
        formData.append('cover_letter', coverLetter.trim());
      }

      const response = await axios.post(
        `${API_URL}/api/applications`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(progress);
          }
        }
      );

      // Success
      if (onSuccess) {
        onSuccess(response.data);
      }
      handleClose();
    } catch (err) {
      console.error('Application submission error:', err);
      
      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else if (err.response?.status === 400) {
        setError('Unable to process your application. Please check your resume file.');
      } else if (err.response?.status === 404) {
        setError('This job is no longer accepting applications');
      } else if (err.message === 'Network Error') {
        setError('Upload failed. Please check your connection and try again');
      } else {
        setError('An error occurred. Please try again');
      }
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setResumeFile(null);
      setCoverLetter('');
      setError(null);
      setUploadProgress(0);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg glass-card z-10"
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">Apply for Position</h2>
              <p className="text-gray-400 text-sm">{jobTitle}</p>
            </div>
            <button
              onClick={handleClose}
              disabled={isSubmitting}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Resume Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Resume <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="file"
                  id="resume-upload"
                  accept=".pdf,.docx"
                  onChange={handleFileChange}
                  disabled={isSubmitting}
                  className="hidden"
                />
                <label
                  htmlFor="resume-upload"
                  className={`flex items-center justify-center gap-3 w-full px-4 py-6 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                    resumeFile
                      ? 'border-primary-500/50 bg-primary-500/5'
                      : 'border-white/20 bg-white/5 hover:border-primary-500/30 hover:bg-white/10'
                  } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {resumeFile ? (
                    <>
                      <FileText className="w-6 h-6 text-primary-400" />
                      <div className="text-left flex-1">
                        <p className="text-white font-medium">{resumeFile.name}</p>
                        <p className="text-gray-400 text-xs">
                          {(resumeFile.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-gray-400" />
                      <div className="text-center">
                        <p className="text-white font-medium">Upload Resume</p>
                        <p className="text-gray-400 text-xs">PDF or DOCX, max 5MB</p>
                      </div>
                    </>
                  )}
                </label>
              </div>
            </div>

            {/* Cover Letter */}
            <div>
              <label htmlFor="cover-letter" className="block text-sm font-medium text-gray-300 mb-2">
                Cover Letter <span className="text-gray-500 text-xs">(Optional)</span>
              </label>
              <textarea
                id="cover-letter"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                disabled={isSubmitting}
                rows={6}
                placeholder="Tell us why you're a great fit for this position..."
                className="input-field resize-none"
              />
            </div>

            {/* Upload Progress */}
            {isSubmitting && uploadProgress > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Uploading...</span>
                  <span className="text-primary-400 font-medium">{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                    className="h-full bg-gradient-to-r from-primary-500 to-secondary-500"
                  />
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20"
              >
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-sm">{error}</p>
              </motion.div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !resumeFile}
                className="flex-1 btn-primary"
              >
                {isSubmitting ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit Application'
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export default ApplicationModal;
