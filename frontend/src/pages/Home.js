import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  FileSearch,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '../components/Navbar';

const FEATURES = [
  {
    icon: FileSearch,
    title: 'Resume & skill matching',
    description:
      'Parses PDF and DOCX resumes and ranks applicants with TF-IDF similarity plus exact required-skill overlap.',
  },
  {
    icon: BarChart3,
    title: 'Structured hiring pipeline',
    description:
      'Move applicants through pending, reviewed, shortlisted, and rejected stages with live counts per opening.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based access control',
    description:
      'Recruiters manage only the postings and resumes they own, while candidates track only their own applications.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '1',
    title: 'Create a role-specific account',
    description: 'Sign up as a recruiter to post openings or as a candidate to build your profile and upload a resume.',
  },
  {
    step: '2',
    title: 'Publish jobs or apply directly',
    description: 'Recruiters define skills and experience bounds; candidates submit applications with optional cover letters.',
  },
  {
    step: '3',
    title: 'Review ranked applicants',
    description: 'Inspect match scores, matched skills, and attached resumes from a single focused dashboard.',
  },
];

function Home() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-slate-200 bg-slate-50/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
            <div className="max-w-3xl">
              <p className="text-sm font-medium text-blue-600 mb-3">Applicant Tracking System</p>
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 leading-[1.12] mb-5">
                Hire faster with transparent resume matching and a clear pipeline.
              </h1>
              <p className="text-lg text-slate-600 leading-relaxed mb-8 max-w-2xl">
                SmartHire helps recruiting teams publish openings, evaluate candidates using
                TF-IDF and skill-overlap scoring, and keep applicants informed at every stage.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link to="/register" className="btn-primary px-6 py-3 text-base">
                  Create free account
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/jobs" className="btn-secondary px-6 py-3 text-base">
                  Browse open jobs
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  PDF &amp; DOCX parsing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  JWT authentication &amp; RBAC
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Real-time status tracking
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 mb-3">
              Built around everyday recruiting workflows
            </h2>
            <p className="text-slate-600">
              Focused tools for both hiring teams and job seekers without clutter.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <feature.icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{feature.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="border-t border-slate-200 bg-slate-50/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="max-w-2xl mb-12">
              <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 mb-3">
                How SmartHire works
              </h2>
              <p className="text-slate-600">Three straightforward steps from posting to shortlist.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {WORKFLOW_STEPS.map((item) => (
                <div key={item.step} className="surface-card p-6">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-semibold flex items-center justify-center mb-4">
                    {item.step}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900 mb-1.5">
                Ready to manage your next hire?
              </h2>
              <p className="text-sm text-slate-600">
                Sign in to your dashboard or register a new candidate or recruiter account.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/login" className="btn-secondary">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary">
                Get started
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
            <Briefcase className="w-4 h-4 text-blue-600" />
            SmartHire ATS
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-600">
            <Link to="/jobs" className="hover:text-slate-900 transition-colors">Jobs</Link>
            <Link to="/login" className="hover:text-slate-900 transition-colors">Sign in</Link>
            <Link to="/register" className="hover:text-slate-900 transition-colors">Register</Link>
          </div>
          <p className="text-xs text-slate-500">&copy; {new Date().getFullYear()} SmartHire ATS</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
