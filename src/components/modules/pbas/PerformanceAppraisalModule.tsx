import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import {
  PerformanceAppraisalRecord,
  CategoryICourse,
  CategoryIExamDuties,
  CategoryIIActivity,
  CategoryIIIActivity,
  EvidenceDocument
} from '../../../types/academic';
import {
  calculateFullPBASScore,
  calculateCategoryICourseScore,
  calculateCategoryIExamDutiesScore,
  calculateCategoryIIActivityScore,
  calculateCategoryIIIActivityScore
} from '../../../utils/pbasScoring';
import { PBASReportModal } from './PBASReportModal';
import {
  Award,
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  Upload,
  CheckCircle2,
  Clock,
  FileText,
  AlertTriangle,
  Send,
  Save,
  Printer,
  ChevronRight,
  Sparkles,
  Layers,
  GraduationCap,
  Briefcase,
  Paperclip,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  Calendar,
  Eye,
  Check,
  X
} from 'lucide-react';

export const PerformanceAppraisalModule: React.FC = () => {
  const { user, token } = useAuth();

  const [academicYears] = useState<string[]>(['2025-2026', '2026-2027', '2024-2025', '2023-2024']);
  const [selectedYear, setSelectedYear] = useState<string>('2025-2026');
  const [appraisal, setAppraisal] = useState<PerformanceAppraisalRecord | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [saveMessage, setSaveMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Active Category Tab
  const [activeCategoryTab, setActiveCategoryTab] = useState<'CAT_I' | 'CAT_II' | 'CAT_III' | 'EVIDENCE'>('CAT_I');

  // Report Modal
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);

  // Modals for adding/editing items
  const [isCourseModalOpen, setIsCourseModalOpen] = useState<boolean>(false);
  const [editingCourse, setEditingCourse] = useState<CategoryICourse | null>(null);

  const [isCatIIModalOpen, setIsCatIIModalOpen] = useState<boolean>(false);
  const [editingCatII, setEditingCatII] = useState<CategoryIIActivity | null>(null);

  const [isCatIIIModalOpen, setIsCatIIIModalOpen] = useState<boolean>(false);
  const [editingCatIII, setEditingCatIII] = useState<CategoryIIIActivity | null>(null);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [uploadCategory, setUploadCategory] = useState<'CAT_I' | 'CAT_II' | 'CAT_III'>('CAT_I');
  const [uploadActivityTitle, setUploadActivityTitle] = useState<string>('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // Fetch record on mount and year switch
  useEffect(() => {
    fetchAppraisalRecord(selectedYear);
  }, [selectedYear, token]);

  const fetchAppraisalRecord = async (year: string) => {
    setIsLoading(true);
    setSaveMessage(null);
    try {
      const res = await fetch(`/api/pbas/my-record?academicYear=${year}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAppraisal(data.appraisal);
      } else {
        setSaveMessage({ text: data.message || 'Could not fetch record', type: 'error' });
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setSaveMessage({ text: 'Error connecting to server', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  // Recalculate local scores whenever state changes
  const updateLocalAppraisalAndScores = (updated: Partial<PerformanceAppraisalRecord>) => {
    if (!appraisal) return;
    const courses = updated.categoryICourses ?? appraisal.categoryICourses ?? [];
    const exams = updated.categoryIExamDuties ?? appraisal.categoryIExamDuties ?? {
      examinationDuties: '',
      valuationDuties: '',
      internalExaminerDuties: '',
      externalExaminerDuties: '',
      paperSettingDuties: '',
      apiScore: 0
    };
    const catII = updated.categoryIIActivities ?? appraisal.categoryIIActivities ?? [];
    const catIII = updated.categoryIIIActivities ?? appraisal.categoryIIIActivities ?? [];

    const scores = calculateFullPBASScore(courses, exams, catII, catIII);

    setAppraisal({
      ...appraisal,
      ...updated,
      categoryICourses: courses,
      categoryIExamDuties: {
        ...exams,
        apiScore: calculateCategoryIExamDutiesScore(exams)
      },
      categoryIScore: scores.categoryIScore,
      categoryIIActivities: catII,
      categoryIIScore: scores.categoryIIScore,
      categoryIIIActivities: catIII,
      categoryIIIScore: scores.categoryIIIScore,
      totalApiScore: scores.totalApiScore,
      scoreBreakdown: scores.scoreBreakdown
    });
  };

  // Save Draft (Permanent DB)
  const handleSaveDraft = async () => {
    if (!appraisal) return;
    setIsSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch('/api/pbas/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          academicYear: selectedYear,
          categoryICourses: appraisal.categoryICourses,
          categoryIExamDuties: appraisal.categoryIExamDuties,
          categoryIIActivities: appraisal.categoryIIActivities,
          categoryIIIActivities: appraisal.categoryIIIActivities,
          evidenceDocuments: appraisal.evidenceDocuments
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAppraisal(data.appraisal);
        setSaveMessage({ text: 'Draft performance record successfully saved permanently.', type: 'success' });
        setTimeout(() => setSaveMessage(null), 4000);
      } else {
        setSaveMessage({ text: data.message || 'Failed to save record', type: 'error' });
      }
    } catch (err: any) {
      setSaveMessage({ text: 'Server connection error during save.', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  // Submit for Verification
  const handleSubmitForVerification = async () => {
    if (!appraisal) return;
    const confirm = window.confirm(
      'Are you sure you want to submit your PBAS appraisal record for Class Teacher verification? You will not be able to edit it while it is under verification.'
    );
    if (!confirm) return;

    setIsSubmitting(true);
    setSaveMessage(null);
    try {
      // First save current changes
      await handleSaveDraft();

      const res = await fetch('/api/pbas/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ academicYear: selectedYear })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAppraisal(data.appraisal);
        setSaveMessage({ text: 'Appraisal successfully submitted for Class Teacher verification!', type: 'success' });
      } else {
        setSaveMessage({ text: data.message || 'Failed to submit appraisal', type: 'error' });
      }
    } catch (err) {
      setSaveMessage({ text: 'Error submitting appraisal', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Evidence File Upload handler
  const handleUploadEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('category', uploadCategory);
      formData.append('activityTitle', uploadActivityTitle || uploadFile.name);

      const res = await fetch('/api/pbas/upload-evidence', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const updatedDocs = [...(appraisal?.evidenceDocuments || []), data.evidence];
        updateLocalAppraisalAndScores({ evidenceDocuments: updatedDocs });
        setIsUploadModalOpen(false);
        setUploadFile(null);
        setUploadActivityTitle('');
        setSaveMessage({ text: 'Supporting evidence uploaded successfully! Click "Save Draft" to keep changes.', type: 'success' });
      } else {
        alert(data.message || 'Failed to upload document.');
      }
    } catch (err) {
      alert('Error uploading document.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteEvidence = (docId: string) => {
    const updatedDocs = (appraisal?.evidenceDocuments || []).filter(d => d.id !== docId);
    updateLocalAppraisalAndScores({ evidenceDocuments: updatedDocs });
  };

  // Check if form is editable
  const isEditable = appraisal?.status === 'DRAFT' || appraisal?.status === 'CHANGES_REQUESTED';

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
        return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700';
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-slate-500">Loading PBAS appraisal records from database...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner & Academic Year Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl text-indigo-600 dark:text-indigo-400">
              <Award className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Faculty PBAS Performance Self-Appraisal
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Annual Performance Based Appraisal System (Category I, II & III) with UGC/AICTE standard API scoring.
              </p>
            </div>
          </div>
        </div>

        {/* Year Selector & Top Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Academic Year Switcher */}
          <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Session:</span>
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

          {/* Status Badge */}
          {appraisal && (
            <span className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border uppercase ${getStatusBadge(appraisal.status)}`}>
              {appraisal.status.replace('_', ' ')}
            </span>
          )}

          {/* Action Buttons */}
          <button
            onClick={() => setIsReportOpen(true)}
            className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-xs"
          >
            <Printer className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>PBAS Report</span>
          </button>

          {isEditable && (
            <>
              <button
                onClick={handleSaveDraft}
                disabled={isSaving}
                className="px-4 py-2 bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-xs disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Saving...' : 'Save Draft'}</span>
              </button>

              <button
                onClick={handleSubmitForVerification}
                disabled={isSubmitting}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all shadow-xs disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Submitting...' : 'Submit for Verification'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Save / Status Message Banner */}
      {saveMessage && (
        <div
          className={`p-4 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${
            saveMessage.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center space-x-2">
            {saveMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
            <span>{saveMessage.text}</span>
          </div>
          <button onClick={() => setSaveMessage(null)} className="p-1 hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Verification Feedback Banner (if returned or approved) */}
      {appraisal?.verification?.remarks && (
        <div
          className={`p-4 rounded-2xl border flex items-start space-x-3 ${
            appraisal.status === 'APPROVED'
              ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : appraisal.status === 'CHANGES_REQUESTED'
              ? 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
              : 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
          }`}
        >
          {appraisal.status === 'APPROVED' ? (
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1 text-xs">
            <p className="font-bold uppercase tracking-wider">
              Class Teacher Verification Remarks ({appraisal.verification.verifiedByName || 'Verifier'}):
            </p>
            <p className="font-medium">{appraisal.verification.remarks}</p>
            {appraisal.verification.verifiedAt && (
              <p className="text-[10px] opacity-75">
                Verified on {new Date(appraisal.verification.verifiedAt).toLocaleString()}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Executive Score Summary Cards */}
      {appraisal && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Category I (Teaching)
              </span>
              <BookOpen className="w-4 h-4 text-blue-600" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">
                {appraisal.categoryIScore || 0}
              </span>
              <span className="text-xs text-slate-500 font-medium">pts</span>
            </div>
            <p className="text-[11px] text-slate-500">Lectures, Practicals & Exam Duties</p>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, (appraisal.categoryIScore / 100) * 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Category II (Co-Curricular)
              </span>
              <Briefcase className="w-4 h-4 text-purple-600" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-purple-600 dark:text-purple-400">
                {appraisal.categoryIIScore || 0}
              </span>
              <span className="text-xs text-slate-500 font-medium">/ 50 max</span>
            </div>
            <p className="text-[11px] text-slate-500">Extension, Admin & FDPs</p>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-purple-600 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, ((appraisal.categoryIIScore || 0) / 50) * 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Category III (Research)
              </span>
              <GraduationCap className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {appraisal.categoryIIIScore || 0}
              </span>
              <span className="text-xs text-slate-500 font-medium">pts</span>
            </div>
            <p className="text-[11px] text-slate-500">Papers, Books, Projects & Talks</p>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, ((appraisal.categoryIIIScore || 0) / 100) * 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white rounded-2xl p-5 shadow-md space-y-2 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-indigo-200 uppercase tracking-wider">
                TOTAL API SCORE
              </span>
              <Sparkles className="w-4 h-4 text-indigo-300" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-black text-white">
                {appraisal.totalApiScore || 0}
              </span>
              <span className="text-xs text-indigo-300 font-medium">PBAS Score</span>
            </div>
            <p className="text-[11px] text-indigo-200">Annual Academic Contribution</p>
            <div className="w-full bg-indigo-800/80 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-300 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, ((appraisal.totalApiScore || 0) / 200) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Category Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveCategoryTab('CAT_I')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 transition-all shrink-0 ${
            activeCategoryTab === 'CAT_I'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Category I: Teaching & Evaluation</span>
          <span className="ml-1.5 px-2 py-0.5 bg-white/20 rounded-full text-[10px]">
            {appraisal?.categoryIScore || 0} pts
          </span>
        </button>

        <button
          onClick={() => setActiveCategoryTab('CAT_II')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 transition-all shrink-0 ${
            activeCategoryTab === 'CAT_II'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Category II: Co-Curricular & Extension</span>
          <span className="ml-1.5 px-2 py-0.5 bg-white/20 rounded-full text-[10px]">
            {appraisal?.categoryIIScore || 0} pts
          </span>
        </button>

        <button
          onClick={() => setActiveCategoryTab('CAT_III')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 transition-all shrink-0 ${
            activeCategoryTab === 'CAT_III'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Category III: Research & Publications</span>
          <span className="ml-1.5 px-2 py-0.5 bg-white/20 rounded-full text-[10px]">
            {appraisal?.categoryIIIScore || 0} pts
          </span>
        </button>

        <button
          onClick={() => setActiveCategoryTab('EVIDENCE')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 transition-all shrink-0 ${
            activeCategoryTab === 'EVIDENCE'
              ? 'bg-slate-800 text-white shadow-xs dark:bg-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Paperclip className="w-4 h-4" />
          <span>Evidence Documents</span>
          <span className="ml-1.5 px-2 py-0.5 bg-white/20 rounded-full text-[10px]">
            {appraisal?.evidenceDocuments?.length || 0}
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* CATEGORY I TAB CONTENT */}
      {/* ========================================================================= */}
      {activeCategoryTab === 'CAT_I' && (
        <div className="space-y-6">
          {/* Courses Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  <span>1. Lectures, Seminars, Tutorials & Practical Hours Conducted</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Course teaching metrics, percentage of classes conducted, innovative teaching methods & course improvement.
                </p>
              </div>

              {isEditable && (
                <button
                  onClick={() => {
                    setEditingCourse(null);
                    setIsCourseModalOpen(true);
                  }}
                  className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all shrink-0 shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Course / Subject</span>
                </button>
              )}
            </div>

            {/* Courses Table */}
            <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-bold border-b border-slate-100 dark:border-slate-800">
                    <th className="p-3">Course / Subject</th>
                    <th className="p-3">Class & Section</th>
                    <th className="p-3 text-center">L / P / T Hours</th>
                    <th className="p-3 text-center">Classes (Cond / Sched)</th>
                    <th className="p-3 text-center">% Conducted</th>
                    <th className="p-3">Methods & Resources</th>
                    <th className="p-3 text-right">API Score</th>
                    {isEditable && <th className="p-3 text-center w-20">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(appraisal?.categoryICourses || []).length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-6 text-center text-slate-400">
                        No courses added for this academic year yet. Click "+ Add Course" to add.
                      </td>
                    </tr>
                  ) : (
                    appraisal?.categoryICourses.map((course, idx) => (
                      <tr key={course.id || idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="p-3 font-bold text-slate-900 dark:text-white">
                          <p>{course.subjectName}</p>
                          <span className="text-[10px] text-slate-400 font-mono">{course.subjectCode}</span>
                        </td>
                        <td className="p-3 text-slate-700 dark:text-slate-300">
                          {course.className} (Sec {course.section})
                        </td>
                        <td className="p-3 text-center font-mono text-slate-600 dark:text-slate-400">
                          {course.lectureHours || 0}L / {course.practicalHours || 0}P / {course.tutorialHours || 0}T
                        </td>
                        <td className="p-3 text-center font-mono text-slate-800 dark:text-slate-200">
                          {course.totalClassesConducted} / {course.totalClassesScheduled}
                        </td>
                        <td className="p-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                              course.percentageConducted >= 80
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            }`}
                          >
                            {course.percentageConducted}%
                          </span>
                        </td>
                        <td className="p-3 space-y-0.5 text-[11px]">
                          {course.teachingMaterialsUsed && (
                            <p className="text-slate-600 dark:text-slate-300">
                              <span className="font-semibold text-slate-800 dark:text-white">Materials:</span>{' '}
                              {course.teachingMaterialsUsed}
                            </p>
                          )}
                          {course.innovativeTeachingMethods && (
                            <p className="text-indigo-600 dark:text-indigo-400">
                              <span className="font-semibold">Methods:</span> {course.innovativeTeachingMethods}
                            </p>
                          )}
                        </td>
                        <td className="p-3 text-right font-extrabold text-blue-600 dark:text-blue-400 text-sm">
                          {course.apiScore || 50} pts
                        </td>
                        {isEditable && (
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center space-x-1">
                              <button
                                onClick={() => {
                                  setEditingCourse(course);
                                  setIsCourseModalOpen(true);
                                }}
                                className="p-1.5 text-slate-400 hover:text-blue-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                                title="Edit Course"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  const filtered = (appraisal?.categoryICourses || []).filter(c => c.id !== course.id);
                                  updateLocalAppraisalAndScores({ categoryICourses: filtered });
                                }}
                                className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                                title="Delete Course"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Examination, Valuation & Paper Setting Duties */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span>2. Examination Duties Assigned & Undertaken</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Invigilation, internal/external examiner, answer sheet valuation and question paper setting duties.
                </p>
              </div>
              <span className="text-sm font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-3 py-1 rounded-xl">
                {appraisal?.categoryIExamDuties?.apiScore || 0} pts
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Examination & Invigilation Duties (+10 pts)
                </label>
                <textarea
                  disabled={!isEditable}
                  rows={2}
                  value={appraisal?.categoryIExamDuties?.examinationDuties || ''}
                  onChange={(e) => {
                    const exams = { ...(appraisal?.categoryIExamDuties || {}), examinationDuties: e.target.value } as CategoryIExamDuties;
                    updateLocalAppraisalAndScores({ categoryIExamDuties: exams });
                  }}
                  placeholder="e.g. Mid-term and End-Term invigilation sessions (24 hours logged)..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500 disabled:opacity-75"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Valuation / Answer Sheet Evaluation (+10 pts)
                </label>
                <textarea
                  disabled={!isEditable}
                  rows={2}
                  value={appraisal?.categoryIExamDuties?.valuationDuties || ''}
                  onChange={(e) => {
                    const exams = { ...(appraisal?.categoryIExamDuties || {}), valuationDuties: e.target.value } as CategoryIExamDuties;
                    updateLocalAppraisalAndScores({ categoryIExamDuties: exams });
                  }}
                  placeholder="e.g. Evaluated 120 scripts for BCA Sem 4 Advanced Java examinations..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500 disabled:opacity-75"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Internal / External Examiner Duties (+10 pts)
                </label>
                <textarea
                  disabled={!isEditable}
                  rows={2}
                  value={appraisal?.categoryIExamDuties?.internalExaminerDuties || appraisal?.categoryIExamDuties?.externalExaminerDuties || ''}
                  onChange={(e) => {
                    const exams = {
                      ...(appraisal?.categoryIExamDuties || {}),
                      internalExaminerDuties: e.target.value,
                      externalExaminerDuties: e.target.value
                    } as CategoryIExamDuties;
                    updateLocalAppraisalAndScores({ categoryIExamDuties: exams });
                  }}
                  placeholder="e.g. Internal Examiner for Java Practical Viva / External university lab examiner..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500 disabled:opacity-75"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Question Paper Setting Duties (+10 pts)
                </label>
                <textarea
                  disabled={!isEditable}
                  rows={2}
                  value={appraisal?.categoryIExamDuties?.paperSettingDuties || ''}
                  onChange={(e) => {
                    const exams = { ...(appraisal?.categoryIExamDuties || {}), paperSettingDuties: e.target.value } as CategoryIExamDuties;
                    updateLocalAppraisalAndScores({ categoryIExamDuties: exams });
                  }}
                  placeholder="e.g. Set question papers for Mid-Term & Pre-University assessments..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500 disabled:opacity-75"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CATEGORY II TAB CONTENT */}
      {/* ========================================================================= */}
      {activeCategoryTab === 'CAT_II' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <Briefcase className="w-4 h-4 text-purple-600" />
                <span>Category II: Co-curricular, Extension & Professional Development Activities</span>
              </h3>
              <p className="text-xs text-slate-500">
                Extension, NSS/NCC, field visits, committee responsibilities, professional memberships, FDPs & workshops.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <span className="text-xs font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-3 py-1.5 rounded-xl">
                Capped Score: {appraisal?.categoryIIScore || 0} / 50 pts
              </span>
              {isEditable && (
                <button
                  onClick={() => {
                    setEditingCatII(null);
                    setIsCatIIModalOpen(true);
                  }}
                  className="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Activity</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-bold border-b border-slate-100 dark:border-slate-800">
                  <th className="p-3 w-10 text-center">#</th>
                  <th className="p-3">Activity Type</th>
                  <th className="p-3">Title & Details</th>
                  <th className="p-3">Role / Responsibility</th>
                  <th className="p-3">Organization / Body</th>
                  <th className="p-3 text-center">Duration / Date</th>
                  <th className="p-3 text-right">API Score</th>
                  {isEditable && <th className="p-3 text-center w-20">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(appraisal?.categoryIIActivities || []).length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">
                      No Category II activities added yet. Click "+ Add Activity" to add professional or extension records.
                    </td>
                  </tr>
                ) : (
                  appraisal?.categoryIIActivities.map((act, idx) => (
                    <tr key={act.id || idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="p-3 text-center font-bold text-slate-400">{idx + 1}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 rounded font-bold text-[10px] uppercase">
                          {act.activityType.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-slate-900 dark:text-white">
                        <p>{act.title}</p>
                        {act.description && (
                          <p className="text-[11px] font-normal text-slate-500 truncate max-w-xs">{act.description}</p>
                        )}
                      </td>
                      <td className="p-3 text-slate-700 dark:text-slate-300">{act.role || 'Member'}</td>
                      <td className="p-3 text-slate-600 dark:text-slate-400">{act.organizationOrBody || 'Institute'}</td>
                      <td className="p-3 text-center text-slate-500 font-mono text-[11px]">{act.durationOrDate || 'Annual'}</td>
                      <td className="p-3 text-right font-extrabold text-purple-600 dark:text-purple-400">
                        {act.apiScore || calculateCategoryIIActivityScore(act)} pts
                      </td>
                      {isEditable && (
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center space-x-1">
                            <button
                              onClick={() => {
                                setEditingCatII(act);
                                setIsCatIIModalOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-purple-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                const filtered = (appraisal?.categoryIIActivities || []).filter(a => a.id !== act.id);
                                updateLocalAppraisalAndScores({ categoryIIActivities: filtered });
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CATEGORY III TAB CONTENT */}
      {/* ========================================================================= */}
      {activeCategoryTab === 'CAT_III' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <GraduationCap className="w-4 h-4 text-emerald-600" />
                <span>Category III: Research, Publications & Academic Contributions</span>
              </h3>
              <p className="text-xs text-slate-500">
                Peer-reviewed / UGC-CARE journals, conference proceedings, books, chapters, funded projects, consultancies & invited talks.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-xl">
                Research Score: {appraisal?.categoryIIIScore || 0} pts
              </span>
              {isEditable && (
                <button
                  onClick={() => {
                    setEditingCatIII(null);
                    setIsCatIIIModalOpen(true);
                  }}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Research Output</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-bold border-b border-slate-100 dark:border-slate-800">
                  <th className="p-3 w-10 text-center">#</th>
                  <th className="p-3">Output Type</th>
                  <th className="p-3">Title & Topic</th>
                  <th className="p-3">Journal / Publisher / Agency</th>
                  <th className="p-3">ISSN / ISBN / Funding</th>
                  <th className="p-3 text-center">Indexing / Authorship</th>
                  <th className="p-3 text-right">API Score</th>
                  {isEditable && <th className="p-3 text-center w-20">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(appraisal?.categoryIIIActivities || []).length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">
                      No Category III research outputs added yet. Click "+ Add Research Output" to add journal papers, books, or projects.
                    </td>
                  </tr>
                ) : (
                  appraisal?.categoryIIIActivities.map((act, idx) => (
                    <tr key={act.id || idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="p-3 text-center font-bold text-slate-400">{idx + 1}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded font-bold text-[10px] uppercase">
                          {act.activityType.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-slate-900 dark:text-white">
                        <p>{act.title}</p>
                        <span className="text-[10px] font-normal text-slate-500">{act.dateOrYear}</span>
                      </td>
                      <td className="p-3 text-slate-700 dark:text-slate-300">{act.details}</td>
                      <td className="p-3 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                        {act.issnIsbn || act.impactFactorOrFunding || 'N/A'}
                      </td>
                      <td className="p-3 text-center text-[10px]">
                        <span className="font-bold block text-slate-800 dark:text-slate-200">
                          {act.indexing || 'UGC CARE / Scopus'}
                        </span>
                        <span className="text-slate-500">{act.authorshipOrRole || 'Principal Author'}</span>
                      </td>
                      <td className="p-3 text-right font-extrabold text-emerald-600 dark:text-emerald-400">
                        {act.apiScore || calculateCategoryIIIActivityScore(act)} pts
                      </td>
                      {isEditable && (
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center space-x-1">
                            <button
                              onClick={() => {
                                setEditingCatIII(act);
                                setIsCatIIIModalOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-emerald-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                const filtered = (appraisal?.categoryIIIActivities || []).filter(a => a.id !== act.id);
                                updateLocalAppraisalAndScores({ categoryIIIActivities: filtered });
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* EVIDENCE DOCUMENTS TAB CONTENT */}
      {/* ========================================================================= */}
      {activeCategoryTab === 'EVIDENCE' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <Paperclip className="w-4 h-4 text-indigo-600" />
                <span>Supporting Evidence & Attached Documents</span>
              </h3>
              <p className="text-xs text-slate-500">
                Certificates, research papers, appointment orders, FDP proofs permanently stored for verification.
              </p>
            </div>

            {isEditable && (
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-xs"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Evidence File</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(appraisal?.evidenceDocuments || []).length === 0 ? (
              <div className="col-span-full py-12 text-center text-slate-400">
                No supporting evidence documents uploaded yet. Click "Upload Evidence File" to attach PDFs or images.
              </div>
            ) : (
              appraisal?.evidenceDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold text-[10px] rounded">
                        {doc.category}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{doc.fileSize || 'Attached'}</span>
                    </div>
                    <p className="font-bold text-xs text-slate-900 dark:text-white truncate" title={doc.fileName}>
                      {doc.fileName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{doc.activityTitle}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View File</span>
                    </a>
                    {isEditable && (
                      <button
                        onClick={() => handleDeleteEvidence(doc.id)}
                        className="text-rose-500 hover:text-rose-700 p-1"
                        title="Delete Document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD/EDIT CATEGORY I COURSE */}
      {/* ========================================================================= */}
      {isCourseModalOpen && (
        <CourseModal
          course={editingCourse}
          onClose={() => setIsCourseModalOpen(false)}
          onSave={(c) => {
            let updatedCourses = [...(appraisal?.categoryICourses || [])];
            if (editingCourse) {
              updatedCourses = updatedCourses.map(item => item.id === c.id ? c : item);
            } else {
              updatedCourses.push(c);
            }
            updateLocalAppraisalAndScores({ categoryICourses: updatedCourses });
            setIsCourseModalOpen(false);
          }}
        />
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD/EDIT CATEGORY II ACTIVITY */}
      {/* ========================================================================= */}
      {isCatIIModalOpen && (
        <CatIIModal
          activity={editingCatII}
          onClose={() => setIsCatIIModalOpen(false)}
          onSave={(act) => {
            let updated = [...(appraisal?.categoryIIActivities || [])];
            if (editingCatII) {
              updated = updated.map(item => item.id === act.id ? act : item);
            } else {
              updated.push(act);
            }
            updateLocalAppraisalAndScores({ categoryIIActivities: updated });
            setIsCatIIModalOpen(false);
          }}
        />
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD/EDIT CATEGORY III RESEARCH */}
      {/* ========================================================================= */}
      {isCatIIIModalOpen && (
        <CatIIIModal
          activity={editingCatIII}
          onClose={() => setIsCatIIIModalOpen(false)}
          onSave={(act) => {
            let updated = [...(appraisal?.categoryIIIActivities || [])];
            if (editingCatIII) {
              updated = updated.map(item => item.id === act.id ? act : item);
            } else {
              updated.push(act);
            }
            updateLocalAppraisalAndScores({ categoryIIIActivities: updated });
            setIsCatIIIModalOpen(false);
          }}
        />
      )}

      {/* ========================================================================= */}
      {/* MODAL: UPLOAD EVIDENCE DOCUMENT */}
      {/* ========================================================================= */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
                <Upload className="w-4 h-4 text-indigo-600" />
                <span>Upload PBAS Supporting Evidence</span>
              </h3>
              <button onClick={() => setIsUploadModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadEvidence} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Target Category</label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold outline-none"
                >
                  <option value="CAT_I">Category I: Teaching & Evaluation Proof</option>
                  <option value="CAT_II">Category II: Co-Curricular & Extension Certificate</option>
                  <option value="CAT_III">Category III: Research Paper / Publication Proof</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Activity Title / Context</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Scopus Paper First Page / FDP Certificate..."
                  value={uploadActivityTitle}
                  onChange={(e) => setUploadActivityTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Select File (PDF, PNG, JPG, DOCX - max 10MB)</label>
                <input
                  type="file"
                  required
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                  onChange={(e) => setUploadFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 text-slate-500 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading || !uploadFile}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-xs disabled:opacity-50"
                >
                  {isUploading ? 'Uploading...' : 'Upload Permanently'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PBAS PRINTABLE REPORT MODAL */}
      {/* ========================================================================= */}
      {isReportOpen && appraisal && (
        <PBASReportModal appraisal={appraisal} onClose={() => setIsReportOpen(false)} />
      )}
    </div>
  );
};

/* ========================================================================= */
/* COURSE SUB-MODAL */
/* ========================================================================= */
interface CourseModalProps {
  course: CategoryICourse | null;
  onClose: () => void;
  onSave: (course: CategoryICourse) => void;
}

const CourseModal: React.FC<CourseModalProps> = ({ course, onClose, onSave }) => {
  const [subjectCode, setSubjectCode] = useState(course?.subjectCode || 'CS-401');
  const [subjectName, setSubjectName] = useState(course?.subjectName || 'Advanced Java Programming');
  const [className, setClassName] = useState(course?.className || 'BCA Sem 4 Sec A');
  const [section, setSection] = useState(course?.section || 'A');
  const [lectureHours, setLectureHours] = useState(course?.lectureHours || 45);
  const [practicalHours, setPracticalHours] = useState(course?.practicalHours || 0);
  const [tutorialHours, setTutorialHours] = useState(course?.tutorialHours || 0);
  const [totalClassesScheduled, setTotalClassesScheduled] = useState(course?.totalClassesScheduled || 45);
  const [totalClassesConducted, setTotalClassesConducted] = useState(course?.totalClassesConducted || 45);
  const [teachingMaterialsUsed, setTeachingMaterialsUsed] = useState(course?.teachingMaterialsUsed || 'Course Slides, Notes');
  const [additionalResourcesProvided, setAdditionalResourcesProvided] = useState(course?.additionalResourcesProvided || 'Problem sets, code samples');
  const [innovativeTeachingMethods, setInnovativeTeachingMethods] = useState(course?.innovativeTeachingMethods || 'Problem-based learning');
  const [courseImprovementActivities, setCourseImprovementActivities] = useState(course?.courseImprovementActivities || 'Updated syllabus case studies');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const scheduled = Number(totalClassesScheduled) || 45;
    const conducted = Number(totalClassesConducted) || 45;
    const pct = scheduled > 0 ? Math.min(100, Math.round((conducted / scheduled) * 100)) : 100;

    const item: CategoryICourse = {
      id: course?.id || `crs_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      subjectCode,
      subjectName,
      className,
      section,
      lectureHours: Number(lectureHours),
      practicalHours: Number(practicalHours),
      tutorialHours: Number(tutorialHours),
      totalClassesScheduled: scheduled,
      totalClassesConducted: conducted,
      percentageConducted: pct,
      teachingMaterialsUsed,
      additionalResourcesProvided,
      innovativeTeachingMethods,
      courseImprovementActivities,
      apiScore: calculateCategoryICourseScore({
        totalClassesScheduled: scheduled,
        totalClassesConducted: conducted,
        innovativeTeachingMethods,
        courseImprovementActivities
      })
    };

    onSave(item);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4 my-8">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">
            {course ? 'Edit Course / Teaching Metric' : 'Add Course / Teaching Metric'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Subject Code</label>
              <input
                type="text"
                required
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Subject Name</label>
              <input
                type="text"
                required
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Class</label>
              <input
                type="text"
                required
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Section</label>
              <input
                type="text"
                required
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Lecture Hrs</label>
              <input
                type="number"
                value={lectureHours}
                onChange={(e) => setLectureHours(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Practical Hrs</label>
              <input
                type="number"
                value={practicalHours}
                onChange={(e) => setPracticalHours(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Tutorial Hrs</label>
              <input
                type="number"
                value={tutorialHours}
                onChange={(e) => setTutorialHours(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Classes Scheduled</label>
              <input
                type="number"
                value={totalClassesScheduled}
                onChange={(e) => setTotalClassesScheduled(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Classes Conducted</label>
              <input
                type="number"
                value={totalClassesConducted}
                onChange={(e) => setTotalClassesConducted(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Teaching Materials / Resources Used</label>
            <input
              type="text"
              value={teachingMaterialsUsed}
              onChange={(e) => setTeachingMaterialsUsed(e.target.value)}
              placeholder="e.g. PPT slides, Lab manuals, LMS modules..."
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Innovative Teaching Methods (+10 pts)</label>
            <input
              type="text"
              value={innovativeTeachingMethods}
              onChange={(e) => setInnovativeTeachingMethods(e.target.value)}
              placeholder="e.g. Problem-based learning, Flipped classroom, Live code reviews..."
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Course / Curriculum Improvement (+5 pts)</label>
            <input
              type="text"
              value={courseImprovementActivities}
              onChange={(e) => setCourseImprovementActivities(e.target.value)}
              placeholder="e.g. Introduced hands-on mini-projects and unit test exercises..."
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
            />
          </div>

          <div className="pt-2 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-500 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs"
            >
              Save Course
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* CATEGORY II SUB-MODAL */
/* ========================================================================= */
interface CatIIModalProps {
  activity: CategoryIIActivity | null;
  onClose: () => void;
  onSave: (act: CategoryIIActivity) => void;
}

const CatIIModal: React.FC<CatIIModalProps> = ({ activity, onClose, onSave }) => {
  const [activityType, setActivityType] = useState<CategoryIIActivity['activityType']>(activity?.activityType || 'EXTENSION');
  const [title, setTitle] = useState(activity?.title || '');
  const [description, setDescription] = useState(activity?.description || '');
  const [role, setRole] = useState(activity?.role || 'Coordinator');
  const [organizationOrBody, setOrganizationOrBody] = useState(activity?.organizationOrBody || 'Institute');
  const [durationOrDate, setDurationOrDate] = useState(activity?.durationOrDate || 'Annual 2025-26');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const item: CategoryIIActivity = {
      id: activity?.id || `act_ii_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      activityType,
      title,
      description,
      role,
      organizationOrBody,
      durationOrDate,
      apiScore: calculateCategoryIIActivityScore({ activityType })
    };
    onSave(item);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4 my-8">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">
            {activity ? 'Edit Category II Activity' : 'Add Category II Activity'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Activity Type</label>
            <select
              value={activityType}
              onChange={(e) => setActivityType(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold outline-none"
            >
              <option value="EXTENSION">Extension Activities (NSS / NCC / Outreach) [15 pts]</option>
              <option value="CO_CURRICULAR">Co-curricular / Cultural / Sports / Tech Fest [15 pts]</option>
              <option value="FIELD_BASED">Field-based Activities / Industrial Visits [10 pts]</option>
              <option value="SYSTEM_ADMIN">System / Technical / Lab Administration [15 pts]</option>
              <option value="INSTITUTIONAL">Institutional / Departmental Responsibilities [15 pts]</option>
              <option value="COMMITTEE">Committee Responsibilities / Disciplinary Convener [10 pts]</option>
              <option value="PROFESSIONAL_MEMBERSHIP">Professional Memberships (IEEE / ACM / CSI) [5 pts]</option>
              <option value="TRAINING_FDP">Training / FDP / STTP / Workshops Attended [15 pts]</option>
              <option value="OTHER_DEVELOPMENT">Other Professional Development Activities [10 pts]</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Activity Title / Name</label>
            <input
              type="text"
              required
              placeholder="e.g. 5-Day National Workshop on Cloud Architecture..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Role / Responsibility</label>
              <input
                type="text"
                required
                placeholder="e.g. Convener, Participant, Member..."
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Organization / Body</label>
              <input
                type="text"
                required
                placeholder="e.g. IEEE Computer Society, AICTE..."
                value={organizationOrBody}
                onChange={(e) => setOrganizationOrBody(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Duration / Date</label>
            <input
              type="text"
              required
              placeholder="e.g. Nov 10-15, 2025 (1 Week)..."
              value={durationOrDate}
              onChange={(e) => setDurationOrDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Brief Description / Contribution Notes</label>
            <textarea
              rows={2}
              placeholder="Summary of contributions or outcomes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
            />
          </div>

          <div className="pt-2 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-500 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-xs"
            >
              Save Activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* CATEGORY III SUB-MODAL */
/* ========================================================================= */
interface CatIIIModalProps {
  activity: CategoryIIIActivity | null;
  onClose: () => void;
  onSave: (act: CategoryIIIActivity) => void;
}

const CatIIIModal: React.FC<CatIIIModalProps> = ({ activity, onClose, onSave }) => {
  const [activityType, setActivityType] = useState<CategoryIIIActivity['activityType']>(activity?.activityType || 'JOURNAL_PAPER');
  const [title, setTitle] = useState(activity?.title || '');
  const [details, setDetails] = useState(activity?.details || '');
  const [issnIsbn, setIssnIsbn] = useState(activity?.issnIsbn || '');
  const [impactFactorOrFunding, setImpactFactorOrFunding] = useState(activity?.impactFactorOrFunding || '');
  const [indexing, setIndexing] = useState(activity?.indexing || 'UGC CARE / Scopus Indexed');
  const [authorshipOrRole, setAuthorshipOrRole] = useState(activity?.authorshipOrRole || 'First Author');
  const [dateOrYear, setDateOrYear] = useState(activity?.dateOrYear || '2025');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const item: CategoryIIIActivity = {
      id: activity?.id || `act_iii_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      activityType,
      title,
      details,
      issnIsbn,
      impactFactorOrFunding,
      indexing,
      authorshipOrRole,
      dateOrYear,
      apiScore: calculateCategoryIIIActivityScore({
        activityType,
        authorshipOrRole,
        details,
        indexing,
        impactFactorOrFunding,
        title
      })
    };
    onSave(item);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4 my-8">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">
            {activity ? 'Edit Research / Publication Output' : 'Add Research / Publication Output'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Research Output Category</label>
            <select
              value={activityType}
              onChange={(e) => setActivityType(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold outline-none"
            >
              <option value="JOURNAL_PAPER">Journal Paper (UGC-CARE / Scopus / SCI) [25 pts / 15 pts]</option>
              <option value="CONFERENCE_PAPER">Conference Proceedings / Paper [10 pts]</option>
              <option value="BOOK">Authored Book (International/National) [30 pts / 20 pts]</option>
              <option value="BOOK_CHAPTER">Book Chapter in Edited Volume [10 pts]</option>
              <option value="RESEARCH_PROJECT">Sponsored Research Project [20 pts / 10 pts]</option>
              <option value="CONSULTANCY">Industry Consultancy Project [10 pts]</option>
              <option value="RESEARCH_GUIDANCE">Research Guidance (Ph.D. / M.Tech / M.Phil) [15 pts / 5 pts]</option>
              <option value="TRAINING_FDP_CONDUCTED">Training / FDP Coordinated / Conducted [10 pts]</option>
              <option value="CONFERENCE_PRESENTATION">Conference Presentation [5 pts]</option>
              <option value="INVITED_LECTURE">Invited Expert Lecture / Keynote [10 pts]</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Title of Paper / Book / Project</label>
            <input
              type="text"
              required
              placeholder="e.g. Distributed Consensus in Cloud Systems..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Journal Name / Publisher / Funding Agency
            </label>
            <input
              type="text"
              required
              placeholder="e.g. IEEE Transactions on Software Engineering / Springer / DST..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">ISSN / ISBN / Grant No</label>
              <input
                type="text"
                placeholder="e.g. ISSN 0098-5589..."
                value={issnIsbn}
                onChange={(e) => setIssnIsbn(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Impact Factor / Grant Amount</label>
              <input
                type="text"
                placeholder="e.g. IF: 6.8 / ₹12.5 Lakhs..."
                value={impactFactorOrFunding}
                onChange={(e) => setImpactFactorOrFunding(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Indexing</label>
              <input
                type="text"
                value={indexing}
                onChange={(e) => setIndexing(e.target.value)}
                placeholder="UGC CARE / Scopus"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Authorship / Role</label>
              <input
                type="text"
                value={authorshipOrRole}
                onChange={(e) => setAuthorshipOrRole(e.target.value)}
                placeholder="First / Co-Author / PI"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Publication Year</label>
              <input
                type="text"
                value={dateOrYear}
                onChange={(e) => setDateOrYear(e.target.value)}
                placeholder="2025"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-500 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs"
            >
              Save Research Item
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
