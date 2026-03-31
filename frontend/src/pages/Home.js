import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  CheckCircle, 
  Users, 
  Briefcase, 
  BarChart2, 
  Zap, 
  Globe, 
  Shield, 
  Search, 
  Cpu 
} from 'lucide-react';
import Navbar from '../components/Navbar';

const Home = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-blue-500 selection:text-white overflow-x-hidden">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-72 h-72 bg-primary-500/20 rounded-full blur-[100px] animate-pulse-slow" />
          <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-secondary-500/20 rounded-full blur-[100px] animate-pulse-slow delay-1000" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="text-center max-w-5xl mx-auto"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-sm">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary-500"></span>
              </span>
              <span className="text-sm font-medium text-blue-600">AI-Powered Recruitment Platform</span>
            </motion.div>

            <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-bold mb-8 leading-tight tracking-tight">
              The Future of <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 animate-shimmer bg-[length:200%_auto]">
                Intelligent Hiring
              </span>
            </motion.h1>

            <motion.p variants={itemVariants} className="text-xl text-blue-700 mb-10 max-w-2xl mx-auto leading-relaxed">
              Streamline your recruitment process with our advanced AI algorithms. 
              Find the perfect match for your company in seconds, not days.
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                to="/register"
                className="btn-primary px-8 py-4 text-lg rounded-xl group relative overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Get Started Free <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-secondary-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Link>
              <Link
                to="/login"
                className="px-8 py-4 rounded-xl font-semibold text-blue-700 border border-blue-200 hover:bg-blue-50 transition-all flex items-center gap-2"
              >
                <Zap className="w-5 h-5 text-yellow-500" />
                Live Demo
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Powered by Advanced AI</h2>
            <p className="text-blue-700 max-w-2xl mx-auto text-lg">
              Our platform uses cutting-edge artificial intelligence to revolutionize how you hire and get hired.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                icon: <Cpu className="w-8 h-8 text-blue-600" />,
                title: 'Smart Matching',
                description: 'AI algorithms analyze resumes and job descriptions to find the perfect fit instantly.'
              },
              {
                icon: <BarChart2 className="w-8 h-8 text-purple-600" />,
                title: 'Predictive Analytics',
                description: 'Data-driven insights to help you make informed hiring decisions.'
              },
              {
                icon: <Shield className="w-8 h-8 text-green-600" />,
                title: 'Verified Profiles',
                description: 'Automated background checks and skill verification for reliable candidates.'
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-8 group"
              >
                <div className="mb-6 p-4 rounded-2xl bg-blue-50 w-fit group-hover:scale-110 transition-transform duration-300 border border-blue-200">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-bold mb-4 text-blue-900 group-hover:text-purple-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-blue-700 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-y border-blue-200 bg-blue-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { number: '10k+', label: 'Active Jobs', color: 'text-blue-600' },
              { number: '50k+', label: 'Candidates', color: 'text-purple-600' },
              { number: '98%', label: 'Match Rate', color: 'text-green-600' },
              { number: '24h', label: 'Avg. Hire Time', color: 'text-yellow-600' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0.5, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className={`text-4xl md:text-5xl font-bold mb-2 ${stat.color}`}>
                  {stat.number}
                </div>
                <div className="text-blue-700 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Simple 3-Step Process</h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-12 left-0 w-full h-0.5 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-blue-500/20 -z-10" />

            {[
              {
                step: '01',
                title: 'Create Account',
                desc: 'Sign up as a candidate or employer in seconds.'
              },
              {
                step: '02',
                title: 'Post or Apply',
                desc: 'Post jobs or apply to opportunities with one click.'
              },
              {
                step: '03',
                title: 'Get Hired',
                desc: 'Connect, interview, and start your new journey.'
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="text-center relative bg-background md:bg-transparent p-4"
              >
                <div className="w-24 h-24 mx-auto bg-white rounded-full flex items-center justify-center border-4 border-blue-100 shadow-xl mb-6 relative z-10 group hover:border-blue-500 transition-colors duration-300">
                  <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-blue-600 to-purple-600">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-3 text-blue-900">{item.title}</h3>
                <p className="text-blue-700">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50 to-white pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10 text-center max-w-4xl">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            className="bg-white/80 backdrop-blur-xl border border-blue-200 rounded-3xl p-12 md:p-20 shadow-xl"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-8 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Ready to Transform Your Hiring?</h2>
            <p className="text-xl text-blue-700 mb-10">
              Join thousands of companies and candidates already using SmartHire.
            </p>
            <Link
              to="/register"
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transform hover:-translate-y-1 transition-all duration-300"
            >
              Start Your Journey Now
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-blue-200 bg-blue-50">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold">S</span>
            </div>
            <span className="text-xl font-bold text-blue-900">SmartHire</span>
          </div>
          <div className="flex justify-center gap-8 mb-8 text-blue-700">
            <a href="#" className="hover:text-purple-600 transition-colors">About</a>
            <a href="#" className="hover:text-purple-600 transition-colors">Careers</a>
            <a href="#" className="hover:text-purple-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-purple-600 transition-colors">Terms</a>
          </div>
          <p className="text-blue-600">© 2025 SmartHire ATS. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
