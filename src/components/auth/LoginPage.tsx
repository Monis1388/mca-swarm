import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import { StudentRegistrationModal } from './StudentRegistrationModal';
import { Shield, Eye, EyeOff, Lock, User as UserIcon, AlertCircle, Sparkles, CheckCircle2, GraduationCap } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, error, clearError, sessionExpiredMsg } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  // Quick Preset Accounts for testing each of the 5 roles seamlessly
  const PRESET_ACCOUNTS = [
    { label: 'Admin', email: 'admin@sarwms.edu', pwd: 'Admin@123', role: 'ADMIN', color: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900' },
    { label: 'HOD (CS)', email: 'hod.cs@sarwms.edu', pwd: 'Hod@123', role: 'HOD', color: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900' },
    { label: 'Academic In-Charge', email: 'academic.incharge@sarwms.edu', pwd: 'Academic@123', role: 'ACADEMIC_INCHARGE', color: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-900' },
    { label: 'Sub(Teacher)', email: 'sub.teacher@sarwms.edu', pwd: 'Teacher@123', role: 'TEACHER', color: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-900' },
    { label: 'Class Teacher', email: 'class.teacher@sarwms.edu', pwd: 'Teacher@123', role: 'CLASS_TEACHER', color: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-900' },
    { label: 'Student (BCA)', email: 'student.bca1@sarwms.edu', pwd: 'Student@123', role: 'STUDENT', color: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-900' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;

    setIsLoading(true);
    await login(username, password, rememberMe);
    setIsLoading(false);
  };

  const fillPreset = (email: string, pwd: string) => {
    setUsername(email);
    setPassword(pwd);
    clearError();
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-slate-900 text-slate-100 relative overflow-hidden font-sans">
      {/* Subtle Institutional Background Graphics */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none" />

      {/* Header Bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-4 py-4 sm:px-6 sm:py-6 flex items-center justify-between">
        <div className="flex items-center space-x-2.5 sm:space-x-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 shrink-0">
            <Shield className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white">SARWMS</span>
            <span className="hidden sm:inline-block text-xs text-indigo-300 font-medium ml-2 px-2 py-0.5 bg-indigo-950/80 border border-indigo-800/80 rounded-full">
              Enterprise Academic Portal
            </span>
          </div>
        </div>
        <div className="text-xs text-slate-400 flex items-center space-x-1 shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
          <span className="text-[11px] sm:text-xs">Role Auth Active</span>
        </div>
      </header>

      {/* Main Login Form Section */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-3 sm:px-4 py-6 sm:py-8">
        <div className="w-full max-w-md bg-slate-800/90 border border-slate-700/80 backdrop-blur-xl rounded-2xl shadow-2xl p-5 sm:p-7 md:p-8 transition-all">
          
          {/* Institutional Title & Subtitle */}
          <div className="text-center mb-6">
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-1">SARWMS</h1>
            <p className="text-xs sm:text-sm font-medium text-indigo-300/90 leading-snug">
              Smart Academic Role Workflow Management System
            </p>
          </div>

          {/* Session Expiry Banner */}
          {sessionExpiredMsg && (
            <div className="mb-5 p-3.5 bg-amber-950/60 border border-amber-800/80 text-amber-200 rounded-xl text-xs flex items-center space-x-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{sessionExpiredMsg}</span>
            </div>
          )}

          {/* Login Error Banner */}
          {error && (
            <div className="mb-5 p-3.5 bg-rose-950/60 border border-rose-800/80 text-rose-200 rounded-xl text-xs flex items-center space-x-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Username / Institutional Email
              </label>
              <div className="relative">
                <UserIcon className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. admin@sarwms.edu"
                  className="w-full pl-11 pr-4 py-3 bg-slate-900/80 border border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 rounded-xl text-sm text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(true)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 hover:underline transition-colors font-medium"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-11 pr-11 py-3 bg-slate-900/80 border border-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 rounded-xl text-sm text-white placeholder-slate-500 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors p-1"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500/50"
                />
                <span>Remember me on this device</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 mt-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Sign In to SARWMS</span>
              )}
            </button>
          </form>

          {/* New Student Registration Banner */}
          <div className="mt-5 p-3.5 bg-indigo-950/60 border border-indigo-800/80 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2.5">
              <GraduationCap className="w-5 h-5 text-indigo-400 shrink-0" />
              <div>
                <p className="font-bold text-white">New Student Enrollment</p>
                <p className="text-[11px] text-indigo-300/80">Self-register for the 2025-2026 Academic Session</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsRegisterModalOpen(true)}
              className="w-full sm:w-auto text-center px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-xs transition-all shrink-0"
            >
              Register Now
            </button>
          </div>

          {/* Quick Preset Role Testing Selector */}
          <div className="mt-8 pt-6 border-t border-slate-700/80">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Test Role Credentials</span>
              </span>
              <span className="text-[10px] text-slate-400">Database Auth</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PRESET_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillPreset(acc.email, acc.pwd)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all text-left min-w-0 flex flex-col hover:scale-[1.02] active:scale-[0.98] ${acc.color}`}
                >
                  <span className="font-bold truncate w-full">{acc.label}</span>
                  <span className="text-[10px] opacity-80 truncate w-full">{acc.email}</span>
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] text-slate-400 text-center leading-normal">
              Clicking a role populates authenticated credentials stored in database. Roles are enforced server-side.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 text-center text-xs text-slate-400 border-t border-slate-800/80">
        <p>© 2026 Smart Academic Role Workflow Management System (SARWMS). All rights reserved.</p>
      </footer>

      <ForgotPasswordModal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
      />

      <StudentRegistrationModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onSuccessLogin={(email, pwd) => {
          setUsername(email);
          setPassword(pwd);
          clearError();
        }}
      />
    </div>
  );
};
