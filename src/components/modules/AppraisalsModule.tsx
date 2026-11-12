import React, { useState, useEffect } from 'react';
import { TeacherAppraisal } from '../../types/academic';
import { useAuth } from '../../context/AuthContext';
import { Award, Plus, CheckCircle2, ShieldAlert, FileText, AlertTriangle } from 'lucide-react';

export const AppraisalsModule: React.FC = () => {
  const { token, user } = useAuth();
  const [appraisals, setAppraisals] = useState<TeacherAppraisal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [teachingHoursLogged, setTeachingHoursLogged] = useState(180);
  const [coursesHandledCount, setCoursesHandledCount] = useState(3);
  const [researchPublicationsCount, setResearchPublicationsCount] = useState(2);
  const [workshopsAttendedCount, setWorkshopsAttendedCount] = useState(1);
  const [selfAssessmentSummary, setSelfAssessmentSummary] = useState('');

  // Review Modal
  const [selectedAppraisal, setSelectedAppraisal] = useState<TeacherAppraisal | null>(null);
  const [reviewStatus, setReviewStatus] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [reviewerFeedback, setReviewerFeedback] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/appraisals', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) setAppraisals(data.appraisals);
    } catch (err) {
      console.error('Appraisals fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitAppraisal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/appraisals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          teachingHoursLogged,
          coursesHandledCount,
          researchPublicationsCount,
          workshopsAttendedCount,
          selfAssessmentSummary,
          status: 'SUBMITTED'
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setAppraisals(appraisals.map(a => a.id === data.appraisal.id ? data.appraisal : a).concat(
          appraisals.some(a => a.id === data.appraisal.id) ? [] : [data.appraisal]
        ));
        setIsModalOpen(false);
      }
    } catch (err) {
      console.error('Submit appraisal error:', err);
    }
  };

  const handleReviewAppraisal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppraisal) return;

    setReviewError(null);

    // CRITICAL FRONTEND PREVENTION RULE: Prevent teacher self-approval
    if (selectedAppraisal.teacherId === user?.id) {
      setReviewError('403 Forbidden: Teachers cannot approve or review their own appraisal form.');
      return;
    }

    try {
      const res = await fetch(`/api/appraisals/${selectedAppraisal.id}/review`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: reviewStatus,
          reviewerFeedback
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setAppraisals(appraisals.map(a => a.id === selectedAppraisal.id ? data.appraisal : a));
        setSelectedAppraisal(null);
      } else {
        setReviewError(data.message || 'Review failed.');
      }
    } catch (err) {
      setReviewError('Server error while submitting appraisal review.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300';
      case 'REJECTED': return 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300';
      default: return 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Award className="w-5 h-5 text-indigo-600" />
            <span>Faculty Self-Appraisal & Performance Workflow</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Submit annual performance appraisal forms with teaching metrics, publication outputs, and HOD/Admin review logic.
          </p>
        </div>

        {(user?.role === 'TEACHER' || user?.role === 'CLASS_TEACHER') && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Self-Appraisal</span>
          </button>
        )}
      </div>

      {/* Appraisals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-3 py-12 text-center text-slate-400">Loading appraisal records...</div>
        ) : appraisals.length === 0 ? (
          <div className="col-span-3 py-12 text-center text-slate-400">No appraisal forms submitted yet.</div>
        ) : (
          appraisals.map((apr) => (
            <div
              key={apr.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4 hover:border-indigo-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${getStatusBadge(apr.status)}`}>
                    {apr.status}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-500">{apr.academicYear}</span>
                </div>

                <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">{apr.teacherName}</h4>
                <p className="text-xs text-slate-500 mb-3">{apr.departmentName}</p>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs space-y-2 border border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Teaching Hours:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{apr.teachingHoursLogged} hrs</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Courses Handled:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{apr.coursesHandledCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Research Papers:</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{apr.researchPublicationsCount} Published</span>
                  </div>
                </div>

                {apr.reviewerFeedback && (
                  <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl text-xs text-amber-900 dark:text-amber-200">
                    <span className="font-bold block mb-1">Reviewer Feedback:</span>
                    {apr.reviewerFeedback}
                  </div>
                )}
              </div>

              {['ADMIN', 'HOD', 'ACADEMIC_INCHARGE'].includes(user?.role || '') && apr.status === 'SUBMITTED' && (
                <button
                  onClick={() => setSelectedAppraisal(apr)}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all"
                >
                  Review & Decision
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal Self Appraisal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Submit Faculty Self-Appraisal Form</h3>
            <form onSubmit={handleSubmitAppraisal} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Teaching Hours Logged</label>
                  <input
                    type="number"
                    value={teachingHoursLogged}
                    onChange={(e) => setTeachingHoursLogged(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Courses Taught</label>
                  <input
                    type="number"
                    value={coursesHandledCount}
                    onChange={(e) => setCoursesHandledCount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Research Publications</label>
                  <input
                    type="number"
                    value={researchPublicationsCount}
                    onChange={(e) => setResearchPublicationsCount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Workshops Attended</label>
                  <input
                    type="number"
                    value={workshopsAttendedCount}
                    onChange={(e) => setWorkshopsAttendedCount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Self-Assessment Narrative</label>
                <textarea
                  value={selfAssessmentSummary}
                  onChange={(e) => setSelfAssessmentSummary(e.target.value)}
                  placeholder="Key academic contributions, curriculum updates, and student mentorship achievements..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none h-20"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-xs font-medium text-slate-500">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-medium text-xs rounded-xl shadow-xs">
                  Submit Form
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {selectedAppraisal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Review Appraisal: {selectedAppraisal.teacherName}
            </h3>

            {reviewError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-xl flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{reviewError}</span>
              </div>
            )}

            <form onSubmit={handleReviewAppraisal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Decision</label>
                <select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none font-bold"
                >
                  <option value="APPROVED">APPROVE</option>
                  <option value="REJECTED">REJECT / REVISED SUBMISSION REQUIRED</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Reviewer Feedback & Comments</label>
                <textarea
                  required
                  value={reviewerFeedback}
                  onChange={(e) => setReviewerFeedback(e.target.value)}
                  placeholder="Institutional evaluation feedback..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none h-20"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button type="button" onClick={() => setSelectedAppraisal(null)} className="px-4 py-2 text-xs font-medium text-slate-500">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-medium text-xs rounded-xl shadow-xs">
                  Save Decision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
