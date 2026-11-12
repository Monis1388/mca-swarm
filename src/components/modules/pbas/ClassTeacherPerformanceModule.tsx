import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { PerformanceAppraisalRecord } from '../../../types/academic';
import { PBASReportModal } from './PBASReportModal';
import {
  ClipboardCheck,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Eye,
  Building2,
  Users,
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
  Paperclip,
  Check,
  X,
  Printer,
  Calendar,
  Layers,
  ChevronRight,
  ShieldCheck,
  ShieldAlert,
  Send,
  MessageSquare
} from 'lucide-react';

interface SubTeacherSummary {
  teacherId: string;
  teacherName: string;
  departmentId: string;
  departmentName: string;
  assignedSubjects: { subjectCode: string; subjectName: string; className: string }[];
  appraisalId: string;
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED';
  totalApiScore: number;
  categoryIScore: number;
  categoryIIScore: number;
  categoryIIIScore: number;
  submittedAt?: string;
  verification?: {
    verifiedById?: string;
    verifiedByName?: string;
    status: string;
    remarks?: string;
    verifiedAt?: string;
  };
}

export const ClassTeacherPerformanceModule: React.FC = () => {
  const { user, token } = useAuth();

  const [academicYears] = useState<string[]>(['2025-2026', '2026-2027', '2024-2025', '2023-2024']);
  const [selectedYear, setSelectedYear] = useState<string>('2025-2026');

  const [classSections, setClassSections] = useState<any[]>([]);
  const [subTeachers, setSubTeachers] = useState<SubTeacherSummary[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Selected Sub Teacher for Review Drawer / Modal
  const [selectedTeacherAppraisal, setSelectedTeacherAppraisal] = useState<PerformanceAppraisalRecord | null>(null);
  const [isLoadingAppraisal, setIsLoadingAppraisal] = useState<boolean>(false);

  // Verification Decision Form State
  const [verificationDecision, setVerificationDecision] = useState<'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED'>('APPROVED');
  const [verificationRemarks, setVerificationRemarks] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [verificationFeedback, setVerificationFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // PBAS Printable Report Modal
  const [reportAppraisal, setReportAppraisal] = useState<PerformanceAppraisalRecord | null>(null);

  useEffect(() => {
    fetchSubTeachers();
  }, [selectedYear, token]);

  const fetchSubTeachers = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/pbas/class-teacher/sub-teachers?academicYear=${selectedYear}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setClassSections(data.classSections || []);
        setSubTeachers(data.subTeachers || []);
      }
    } catch (err) {
      console.error('Error fetching sub teachers:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenReview = async (appraisalId: string) => {
    setIsLoadingAppraisal(true);
    setVerificationFeedback(null);
    try {
      const res = await fetch(`/api/pbas/class-teacher/appraisal/${appraisalId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSelectedTeacherAppraisal(data.appraisal);
        setVerificationDecision(
          data.appraisal.status === 'APPROVED' ? 'APPROVED' : data.appraisal.status === 'CHANGES_REQUESTED' ? 'CHANGES_REQUESTED' : 'APPROVED'
        );
        setVerificationRemarks(data.appraisal.verification?.remarks || '');
      } else {
        alert(data.message || 'Could not load appraisal details.');
      }
    } catch (err) {
      alert('Error fetching appraisal details.');
    } finally {
      setIsLoadingAppraisal(false);
    }
  };

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherAppraisal) return;

    if (!verificationRemarks.trim()) {
      alert('Please provide verification remarks or justification notes.');
      return;
    }

    setIsVerifying(true);
    setVerificationFeedback(null);
    try {
      const res = await fetch('/api/pbas/class-teacher/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          appraisalId: selectedTeacherAppraisal.id || (selectedTeacherAppraisal as any)._id,
          status: verificationDecision,
          remarks: verificationRemarks
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setVerificationFeedback({ text: `Appraisal successfully marked as ${verificationDecision}!`, type: 'success' });
        setSelectedTeacherAppraisal(data.appraisal);
        fetchSubTeachers();
      } else {
        setVerificationFeedback({ text: data.message || 'Verification failed', type: 'error' });
      }
    } catch (err) {
      setVerificationFeedback({ text: 'Error connecting to verification server', type: 'error' });
    } finally {
      setIsVerifying(false);
    }
  };

  // Filtered List
  const filteredSubTeachers = subTeachers.filter((t) => {
    const matchesSearch =
      t.teacherName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.assignedSubjects.some((s) => s.subjectName.toLowerCase().includes(searchTerm.toLowerCase()) || s.subjectCode.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Metrics
  const totalSubTeachersCount = subTeachers.length;
  const pendingCount = subTeachers.filter((t) => t.status === 'SUBMITTED').length;
  const approvedCount = subTeachers.filter((t) => t.status === 'APPROVED').length;
  const changesCount = subTeachers.filter((t) => t.status === 'CHANGES_REQUESTED' || t.status === 'REJECTED').length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800';
      case 'REJECTED':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-300 dark:border-rose-800';
      case 'CHANGES_REQUESTED':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-800';
      case 'SUBMITTED':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border-blue-300 dark:border-blue-800';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Scope Info */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl text-indigo-600 dark:text-indigo-400">
              <ClipboardCheck className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Class Teacher • Teacher Performance Verification
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Verify annual PBAS performance records, API scores and uploaded evidence for Sub Teachers assigned to your Class & Section.
              </p>
            </div>
          </div>

          {/* Assigned Scope Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Assigned Class Scope:</span>
            {classSections.length === 0 ? (
              <span className="text-[11px] text-amber-600 font-semibold">No assigned class section found</span>
            ) : (
              classSections.map((cs) => (
                <span
                  key={cs.id}
                  className="px-2.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-lg text-xs font-bold flex items-center space-x-1"
                >
                  <Layers className="w-3 h-3" />
                  <span>{cs.className} ({cs.departmentName || 'Computer Science'})</span>
                </span>
              ))
            )}
          </div>
        </div>

        {/* Academic Year Switcher */}
        <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0">
          <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Academic Year:</span>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="bg-transparent text-xs font-extrabold text-indigo-600 dark:text-indigo-400 outline-none cursor-pointer"
          >
            {academicYears.map((yr) => (
              <option key={yr} value={yr} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                {yr} {yr === '2025-2026' ? '(Current)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Verification Dashboard Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Total Sub Teachers</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{totalSubTeachersCount}</p>
            <p className="text-[11px] text-slate-500">In assigned department & class</p>
          </div>
          <div className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase">Pending Verification</p>
            <p className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">{pendingCount}</p>
            <p className="text-[11px] text-slate-500">Ready for review & sign-off</p>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-950 text-blue-600 rounded-xl">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">Approved Records</p>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{approvedCount}</p>
            <p className="text-[11px] text-slate-500">Verified & confirmed</p>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase">Changes / Returned</p>
            <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{changesCount}</p>
            <p className="text-[11px] text-slate-500">Awaiting faculty revision</p>
          </div>
          <div className="p-3 bg-amber-50 dark:bg-amber-950 text-amber-600 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search Sub Teacher name or assigned course..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-500">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">Under Verification (Submitted)</option>
            <option value="APPROVED">Approved</option>
            <option value="CHANGES_REQUESTED">Changes Requested</option>
            <option value="DRAFT">Draft / Not Submitted</option>
          </select>
        </div>
      </div>

      {/* Sub Teachers List Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
            <Users className="w-4 h-4 text-indigo-600" />
            <span>Eligible Sub Teachers Performance Records ({filteredSubTeachers.length})</span>
          </h3>
          <span className="text-xs text-slate-500">Strictly filtered to your class & section</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-bold border-b border-slate-100 dark:border-slate-800">
                <th className="p-3.5">Faculty Name & Dept</th>
                <th className="p-3.5">Assigned Subject(s) in Class</th>
                <th className="p-3.5 text-center">Cat I (Teach)</th>
                <th className="p-3.5 text-center">Cat II (Co-Curr)</th>
                <th className="p-3.5 text-center">Cat III (Research)</th>
                <th className="p-3.5 text-center">Total API Score</th>
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-slate-400">
                    <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <span>Loading assigned sub teachers...</span>
                  </td>
                </tr>
              ) : filteredSubTeachers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-slate-400">
                    No eligible Sub Teachers found matching current criteria.
                  </td>
                </tr>
              ) : (
                filteredSubTeachers.map((st) => (
                  <tr key={st.teacherId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="p-3.5 font-bold text-slate-900 dark:text-white">
                      <p className="text-sm">{st.teacherName}</p>
                      <p className="text-[11px] font-normal text-slate-500">{st.departmentName}</p>
                    </td>

                    <td className="p-3.5 text-slate-700 dark:text-slate-300">
                      <div className="space-y-1">
                        {st.assignedSubjects.map((s, i) => (
                          <div key={i} className="flex items-center space-x-1 text-[11px]">
                            <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{s.subjectCode}:</span>
                            <span className="truncate max-w-[200px]">{s.subjectName}</span>
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="p-3.5 text-center font-bold text-blue-600 dark:text-blue-400">
                      {st.categoryIScore || 0} pts
                    </td>
                    <td className="p-3.5 text-center font-bold text-purple-600 dark:text-purple-400">
                      {st.categoryIIScore || 0} pts
                    </td>
                    <td className="p-3.5 text-center font-bold text-emerald-600 dark:text-emerald-400">
                      {st.categoryIIIScore || 0} pts
                    </td>
                    <td className="p-3.5 text-center">
                      <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-xl font-black text-xs">
                        {st.totalApiScore || 0} pts
                      </span>
                    </td>

                    <td className="p-3.5 text-center">
                      <span className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold uppercase border ${getStatusBadge(st.status)}`}>
                        {st.status.replace('_', ' ')}
                      </span>
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleOpenReview(st.appraisalId)}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center space-x-1 shadow-xs transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Review & Verify</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: SUB TEACHER REVIEW & VERIFICATION DRAWER / DIALOG */}
      {/* ========================================================================= */}
      {selectedTeacherAppraisal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl p-6 space-y-6 my-8 max-h-[92vh] overflow-y-auto text-xs">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Performance Appraisal Review
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {selectedTeacherAppraisal.teacherName} • {selectedTeacherAppraisal.academicYear}
                </h3>
                <p className="text-slate-500">
                  {selectedTeacherAppraisal.departmentName} • {selectedTeacherAppraisal.designation || 'Assistant Professor'}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setReportAppraisal(selectedTeacherAppraisal);
                  }}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-lg font-semibold flex items-center space-x-1"
                >
                  <Printer className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Print Report</span>
                </button>
                <button
                  onClick={() => setSelectedTeacherAppraisal(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Score Snapshot */}
            <div className="grid grid-cols-4 gap-3 text-center">
              <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl">
                <span className="text-slate-500 block font-semibold text-[10px] uppercase">Category I</span>
                <span className="text-lg font-extrabold text-blue-700 dark:text-blue-400">
                  {selectedTeacherAppraisal.categoryIScore || 0} pts
                </span>
              </div>
              <div className="p-3 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-xl">
                <span className="text-slate-500 block font-semibold text-[10px] uppercase">Category II</span>
                <span className="text-lg font-extrabold text-purple-700 dark:text-purple-400">
                  {selectedTeacherAppraisal.categoryIIScore || 0} pts
                </span>
              </div>
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                <span className="text-slate-500 block font-semibold text-[10px] uppercase">Category III</span>
                <span className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                  {selectedTeacherAppraisal.categoryIIIScore || 0} pts
                </span>
              </div>
              <div className="p-3 bg-indigo-900 text-white rounded-xl">
                <span className="text-indigo-200 block font-semibold text-[10px] uppercase">Total API</span>
                <span className="text-xl font-black text-white">
                  {selectedTeacherAppraisal.totalApiScore || 0} pts
                </span>
              </div>
            </div>

            {/* Section 1: Category I Courses Table (Read-Only) */}
            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase text-xs flex items-center space-x-1.5">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span>1. Teaching, Learning & Evaluation Activities</span>
              </h4>
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold border-b border-slate-200 dark:border-slate-700">
                      <th className="p-2.5">Subject</th>
                      <th className="p-2.5">Class & Sec</th>
                      <th className="p-2.5 text-center">Hours (L/P/T)</th>
                      <th className="p-2.5 text-center">% Classes</th>
                      <th className="p-2.5">Innovative Methods / Resources</th>
                      <th className="p-2.5 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(selectedTeacherAppraisal.categoryICourses || []).map((c, i) => (
                      <tr key={i}>
                        <td className="p-2.5 font-bold">
                          {c.subjectName} ({c.subjectCode})
                        </td>
                        <td className="p-2.5">{c.className} (Sec {c.section})</td>
                        <td className="p-2.5 text-center font-mono">
                          {c.lectureHours || 0}L / {c.practicalHours || 0}P / {c.tutorialHours || 0}T
                        </td>
                        <td className="p-2.5 text-center font-bold text-blue-600">{c.percentageConducted}%</td>
                        <td className="p-2.5 text-[11px]">
                          <p>{c.teachingMaterialsUsed}</p>
                          {c.innovativeTeachingMethods && (
                            <p className="text-indigo-600 dark:text-indigo-400 font-semibold">{c.innovativeTeachingMethods}</p>
                          )}
                        </td>
                        <td className="p-2.5 text-right font-extrabold text-blue-600">{c.apiScore || 50} pts</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {selectedTeacherAppraisal.categoryIExamDuties && (
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="font-semibold text-slate-500">Invigilation:</span>{' '}
                    <span>{selectedTeacherAppraisal.categoryIExamDuties.examinationDuties || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-500">Valuation:</span>{' '}
                    <span>{selectedTeacherAppraisal.categoryIExamDuties.valuationDuties || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-500">Examiner Duties:</span>{' '}
                    <span>
                      {selectedTeacherAppraisal.categoryIExamDuties.internalExaminerDuties ||
                        selectedTeacherAppraisal.categoryIExamDuties.externalExaminerDuties ||
                        'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-500">Paper Setting:</span>{' '}
                    <span>{selectedTeacherAppraisal.categoryIExamDuties.paperSettingDuties || 'N/A'}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Section 2: Category II Activities (Read-Only) */}
            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase text-xs flex items-center space-x-1.5">
                <Briefcase className="w-4 h-4 text-purple-600" />
                <span>2. Co-curricular, Extension & Professional Activities</span>
              </h4>
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold border-b border-slate-200 dark:border-slate-700">
                      <th className="p-2.5">Type</th>
                      <th className="p-2.5">Title & Role</th>
                      <th className="p-2.5">Body / Org</th>
                      <th className="p-2.5 text-center">Duration</th>
                      <th className="p-2.5 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(selectedTeacherAppraisal.categoryIIActivities || []).length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-3 text-center text-slate-400">No Category II records claimed.</td>
                      </tr>
                    ) : (
                      selectedTeacherAppraisal.categoryIIActivities.map((act, i) => (
                        <tr key={i}>
                          <td className="p-2.5 font-bold uppercase text-[10px] text-purple-700">
                            {act.activityType.replace('_', ' ')}
                          </td>
                          <td className="p-2.5 font-semibold">
                            <p>{act.title}</p>
                            <span className="text-[10px] text-slate-500 font-normal">Role: {act.role}</span>
                          </td>
                          <td className="p-2.5">{act.organizationOrBody}</td>
                          <td className="p-2.5 text-center font-mono">{act.durationOrDate}</td>
                          <td className="p-2.5 text-right font-extrabold text-purple-600">{act.apiScore || 15} pts</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 3: Category III Research (Read-Only) */}
            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase text-xs flex items-center space-x-1.5">
                <GraduationCap className="w-4 h-4 text-emerald-600" />
                <span>3. Research, Publications & Academic Contributions</span>
              </h4>
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold border-b border-slate-200 dark:border-slate-700">
                      <th className="p-2.5">Output Type</th>
                      <th className="p-2.5">Title & Journal / Publisher</th>
                      <th className="p-2.5 text-center">Indexing / Role</th>
                      <th className="p-2.5 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(selectedTeacherAppraisal.categoryIIIActivities || []).length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-3 text-center text-slate-400">No Category III records claimed.</td>
                      </tr>
                    ) : (
                      selectedTeacherAppraisal.categoryIIIActivities.map((act, i) => (
                        <tr key={i}>
                          <td className="p-2.5 font-bold uppercase text-[10px] text-emerald-700">
                            {act.activityType.replace('_', ' ')}
                          </td>
                          <td className="p-2.5">
                            <p className="font-bold text-slate-900 dark:text-white">{act.title}</p>
                            <p className="text-[11px] text-slate-500">{act.details} • {act.issnIsbn || ''}</p>
                          </td>
                          <td className="p-2.5 text-center text-[10px]">
                            <span className="font-bold block">{act.indexing || 'UGC CARE / Scopus'}</span>
                            <span className="text-slate-500">{act.authorshipOrRole || 'Principal Author'}</span>
                          </td>
                          <td className="p-2.5 text-right font-extrabold text-emerald-600">{act.apiScore || 25} pts</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Evidence Documents Section */}
            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase text-xs flex items-center space-x-1.5">
                <Paperclip className="w-4 h-4 text-indigo-600" />
                <span>Uploaded Supporting Evidence ({selectedTeacherAppraisal.evidenceDocuments?.length || 0})</span>
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(selectedTeacherAppraisal.evidenceDocuments || []).length === 0 ? (
                  <p className="text-slate-400 italic p-2 col-span-full">No evidence files uploaded.</p>
                ) : (
                  selectedTeacherAppraisal.evidenceDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-between"
                    >
                      <div className="truncate pr-2">
                        <p className="font-bold truncate text-[11px]">{doc.fileName}</p>
                        <span className="text-[10px] text-indigo-600 font-semibold">{doc.category}</span>
                      </div>
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-bold flex items-center space-x-1 shrink-0"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </a>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Verification & Decision Form */}
            <div className="p-5 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 rounded-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-indigo-200 dark:border-indigo-900 pb-2">
                <h4 className="font-bold text-indigo-950 dark:text-indigo-200 text-xs uppercase flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  <span>Class Teacher Verification Decision & Remarks</span>
                </h4>
                <span className="text-[10px] text-slate-500 font-semibold">Verifier: {user?.fullName}</span>
              </div>

              {verificationFeedback && (
                <div
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center space-x-2 ${
                    verificationFeedback.type === 'success'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-rose-100 text-rose-800 border-rose-300'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{verificationFeedback.text}</span>
                </div>
              )}

              <form onSubmit={handleSubmitVerification} className="space-y-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Verification Decision Action
                  </label>
                  <select
                    value={verificationDecision}
                    onChange={(e) => setVerificationDecision(e.target.value as any)}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl font-bold text-xs outline-none"
                  >
                    <option value="APPROVED">APPROVE - Satisfactory & Verified Performance Record</option>
                    <option value="CHANGES_REQUESTED">REQUEST CHANGES - Return to Faculty for Corrections / Additional Proof</option>
                    <option value="REJECTED">REJECT - Unsatisfactory or Ineligible Submission</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Verification Remarks / Evaluator Feedback *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Provide constructive feedback, verification notes, or reasons for requested changes..."
                    value={verificationRemarks}
                    onChange={(e) => setVerificationRemarks(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs outline-none"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTeacherAppraisal(null)}
                    className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold rounded-xl"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={isVerifying}
                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-xs flex items-center space-x-1.5 disabled:opacity-50"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{isVerifying ? 'Saving Verification...' : 'Submit Verification Decision'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* PBAS Printable Report Modal */}
      {reportAppraisal && (
        <PBASReportModal appraisal={reportAppraisal} onClose={() => setReportAppraisal(null)} />
      )}
    </div>
  );
};
