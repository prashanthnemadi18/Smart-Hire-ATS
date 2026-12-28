import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';

function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="text-center max-w-md">
          <p className="text-sm font-semibold text-blue-600 mb-2">404</p>
          <h1 className="text-2xl font-semibold text-slate-900 mb-2">Page not found</h1>
          <p className="text-sm text-slate-600 mb-6">
            The page you are looking for does not exist or may have been moved.
          </p>
          <Link to="/" className="btn-primary">
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>
        </div>
      </main>
    </div>
  );
}

export default NotFound;
