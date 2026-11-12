import React, { useState, useEffect } from 'react';
import { User, Shield, CheckCircle2, AlertCircle, X, UserCheck, GraduationCap, Building2, BookOpen } from 'lucide-react';

interface Department {
  id: string;
  name: string;
  code: string;
}

interface ClassSection {
  id: string;
  className: string;
  departmentId: string;
  semesterNumber?: number;
}

interface StudentRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessLogin?: (email: string, pwd: string) => void;
}

export const StudentRegistrationModal: React.FC<StudentRegistrationModalProps> = ({
  isOpen,
  onClose,
  onSuccessLogin
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [studentRollNo, setStudentRollNo] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [classSectionId, setClassSectionId] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [departments, setDepartments] = useState<Department[]>([]);
  const [classSections, setClassSections] = useState<ClassSection[]>([]);
  const [filteredClasses, setFilteredClasses] = useState<ClassSection[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchMetadata();
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [isOpen]);

  const fetchMetadata = async () => {
    setIsFetchingMeta(true);
    try {
      const [dRes, cRes] = await Promise.all([
        fetch('/api/public/departments'),
        fetch('/api/public/classes')
      ]);

      const dData = await dRes.json();
      const cData = await cRes.json();

      if (dData.success) setDepartments(dData.departments || []);
      if (cData.success) setClassSections(cData.classSections || []);
    } catch (err) {
      console.error('Failed to load departments/classes metadata:', err);
    } finally {
      setIsFetchingMeta(false);
    }
  };

  useEffect(() => {
    if (departmentId) {
      setFilteredClasses(classSections.filter(c => c.departmentId === departmentId));
      setClassSectionId('');
    } else {
      setFilteredClasses(classSections);
    }
  }, [departmentId, classSections]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/register-student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          username: username || email,
          studentRollNo: studentRollNo || `STU${Math.floor(100000 + Math.random() * 900000)}`,
          departmentId,
          classSectionId,
          phone,
          password
        })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSuccessMsg('Student registration successful! You can now log in.');
        setTimeout(() => {
          if (onSuccessLogin) {
            onSuccessLogin(email, password);
          }
          onClose();
        }, 1800);
      } else {
        setErrorMsg(data.message || 'Registration failed. Please check form details.');
      }
    } catch (err) {
      setErrorMsg('Network error. Unable to process student registration.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillDemoStudent = () => {
    const randomId = Math.floor(100 + Math.random() * 900);
    setFullName(`Rohan Verma`);
    setEmail(`rohan.v${randomId}@student.sarwms.edu`);
    setUsername(`rohan.v${randomId}`);
    setStudentRollNo(`CS2026${randomId}`);
    setPhone(`9876543${randomId}`);
    if (departments.length > 0) setDepartmentId(departments[0].id);
    if (classSections.length > 0) setClassSectionId(classSections[0].id);
    setPassword('Student@123');
    setConfirmPassword('Student@123');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl w-full max-w-xl p-6 sm:p-8 space-y-6 text-slate-100 relative my-8 animate-in fade-in zoom-in-95">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-indigo-400 font-bold text-xs uppercase tracking-wider">
            <GraduationCap className="w-4 h-4" />
            <span>Academic Portal Enrollment</span>
          </div>
          <h2 className="text-2xl font-black text-white">Student Registration Form</h2>
          <p className="text-xs text-slate-400">
            Create your student account to access course schedules, attendance, class tests, and study materials.
          </p>
        </div>

        {/* Banners */}
        {errorMsg && (
          <div className="p-3.5 bg-rose-950/70 border border-rose-800 text-rose-200 rounded-xl text-xs flex items-center space-x-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 bg-emerald-950/70 border border-emerald-800 text-emerald-200 rounded-xl text-xs flex items-center space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Full Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rohan Verma"
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-700 focus:border-indigo-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Email Address <span className="text-rose-400">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. student@sarwms.edu"
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-700 focus:border-indigo-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Roll Number & Username */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Student Roll No. / Enrolment ID
              </label>
              <input
                type="text"
                value={studentRollNo}
                onChange={(e) => setStudentRollNo(e.target.value)}
                placeholder="e.g. CS202609 (Auto-generated if empty)"
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-700 focus:border-indigo-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Contact Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 9876543210"
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-700 focus:border-indigo-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Department & Class Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Department <span className="text-rose-400">*</span>
              </label>
              <select
                required
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-700 focus:border-indigo-500 rounded-xl text-xs text-white outline-none transition-all"
              >
                <option value="">Select Academic Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Class / Semester Section <span className="text-rose-400">*</span>
              </label>
              <select
                required
                value={classSectionId}
                onChange={(e) => setClassSectionId(e.target.value)}
                disabled={!departmentId || filteredClasses.length === 0}
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-700 focus:border-indigo-500 rounded-xl text-xs text-white outline-none transition-all disabled:opacity-50"
              >
                <option value="">
                  {!departmentId 
                    ? 'Select Department First' 
                    : filteredClasses.length === 0 
                      ? 'No classes available for this department' 
                      : 'Select Class Section'}
                </option>
                {filteredClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.className}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Password & Confirm Password */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Password <span className="text-rose-400">*</span>
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-700 focus:border-indigo-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Confirm Password <span className="text-rose-400">*</span>
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-700 focus:border-indigo-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Buttons & Demo autofill */}
          <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleFillDemoStudent}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium underline shrink-0"
            >
              Fill Sample Form Data
            </button>

            <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-semibold text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Registering...</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    <span>Register Student Account</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
