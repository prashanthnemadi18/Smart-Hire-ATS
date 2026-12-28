import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';

const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const JobList = lazy(() => import('./pages/JobList'));
const JobDetails = lazy(() => import('./pages/JobDetails'));
const CandidateDashboard = lazy(() => import('./pages/CandidateDashboard'));
const HRDashboard = lazy(() => import('./pages/HRDashboard'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageLoader() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="flex items-center gap-2.5 text-sm text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
        <span>Loading page...</span>
      </div>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <Router>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/jobs" element={<JobList />} />
                <Route path="/jobs/:jobId" element={<JobDetails />} />

                <Route
                  path="/candidate/dashboard"
                  element={
                    <ProtectedRoute role="candidate">
                      <CandidateDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/hr/dashboard"
                  element={
                    <ProtectedRoute role="hr">
                      <HRDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </Router>
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
