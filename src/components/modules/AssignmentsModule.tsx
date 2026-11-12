import React, { useState, useEffect } from 'react';
import { Assignment, AssignmentSubmission, ClassSection, Subject } from '../../types/academic';
import { useAuth } from '../../context/AuthContext';
import { FileCheck, Plus, Upload, Download, CheckCircle, Clock, Award, FileText, Send, MessageSquare } from 'lucide-react';
import { safeFetchJson } from '../../utils/api';

export const AssignmentsModule: React.FC = () => {
  const { token, user } = useAuth();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClassId, setSelectedClassId] = useState<string>('ALL');

  // Modal State for Teacher Creating Assignment
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [classSectionId, setClassSectionId] = useState('');
  const [deadline, setDeadline] = useState('2026-08-25T23:59');
  const [documentName, setDocumentName] = useState('Assignment_Specs.pdf');
  const [totalPoints, setTotalPoints] = useState(100);

  // Student Submit State
  const [submittingAssignmentId, setSubmittingAssignmentId] = useState<string | null>(null);
  const [submitFileName, setSubmitFileName] = useState('');
  const [submitNotes, setSubmitNotes] = useState('');

  // Teacher Grade State
  const [gradingSubmission, setGradingSubmission] = useState<any | null>(null);
  const [gradeMarks, setGradeMarks] = useState(90);
  const [gradeFeedback, setGradeFeedback] = useState('Great work on this task!');

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [aRes, cRes, sRes] = await Promise.all([
        safeFetchJson('/api/assignments', { headers }),
        safeFetchJson('/api/classes', { headers }),
        safeFetchJson('/api/subjects', { headers })
      ]);

      if (aRes.ok && aRes.data?.success) setAssignments(aRes.data.assignments || []);
      if (cRes.ok && cRes.data?.success) setClasses(cRes.data.classSections || []);
      if (sRes.ok && sRes.data?.success) setSubjects(sRes.data.subjects || []);
    } catch (err) {
      console.error('Assignments fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          subjectId,
          classSectionId,
          deadline: new Date(deadline).toISOString(),
          documentName,
          documentUrl: `/docs/${documentName}`,
          totalPoints
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setAssignments([data.assignment, ...assignments]);
        setIsCreateModalOpen(false);
        setTitle('');
        setDescription('');
      } else {
        alert(data.message || 'Failed to create assignment');
      }
    } catch (err) {
      console.error('Create assignment error:', err);
    }
  };

  const handleStudentSubmit = async (assignmentId: string) => {
    if (!submitFileName) return;
    try {
      const res = await fetch(`/api/assignments/${assignmentId}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          fileName: submitFileName,
          fileUrl: `/uploads/${submitFileName}`,
          notes: submitNotes
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSubmittingAssignmentId(null);
        setSubmitFileName('');
        setSubmitNotes('');
        fetchData(); // Refresh assignments list
      }
    } catch (err) {
      console.error('Submit assignment error:', err);
    }
  };

  const isTeacher = (user?.role === 'TEACHER' || user?.role === 'CLASS_TEACHER') || user?.role === 'ADMIN' || user?.role === 'HOD';

  const filteredAssignments = assignments.filter((asg) => {
    if (selectedClassId === 'ALL') return true;
    return asg.classSectionId === selectedClassId;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <FileCheck className="w-5 h-5 text-indigo-600" />
            <span>Academic Assignments & Submissions</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isTeacher
              ? 'Create course assignments, inspect student file uploads, award points, and provide feedback.'
              : 'Download assignment PDF documents, submit your completed work before deadlines, and review feedback.'}
          </p>
        </div>

        {isTeacher && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="w-full sm:w-auto justify-center px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Assignment</span>
          </button>
        )}
      </div>

      {/* Class Section Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Filter by Class Section:</span>
        <select
          value={selectedClassId}
          onChange={(e) => setSelectedClassId(e.target.value)}
          className="w-full sm:w-auto px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
        >
          <option value="ALL">All Assigned Classes ({assignments.length})</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.className}
            </option>
          ))}
        </select>
      </div>

      {/* Assignments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          <div className="col-span-2 py-12 text-center text-slate-400">Loading assignments...</div>
        ) : filteredAssignments.length === 0 ? (
          <div className="col-span-2 py-12 text-center text-slate-400">No active assignments posted for this class section.</div>
        ) : (
          filteredAssignments.map((asg) => {
            const isSubmitting = submittingAssignmentId === asg.id;
            const sub = asg.mySubmission;

            return (
              <div
                key={asg.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                      {asg.subjectName}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {asg.totalPoints} Points
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug mb-2">
                    {asg.title}
                  </h4>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 mb-4 leading-relaxed">
                    {asg.description}
                  </p>

                  <div className="text-[11px] text-slate-500 space-y-1 font-medium bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="flex justify-between">
                      <span>Class Target:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{asg.className}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Faculty:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{asg.teacherName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Deadline:</span>
                      <span className="font-bold text-rose-600 dark:text-rose-400">
                        {new Date(asg.deadline).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions based on Role */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  {user?.role === 'STUDENT' ? (
                    sub ? (
                      <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-xl space-y-1.5 text-xs text-emerald-900 dark:text-emerald-200">
                        <div className="flex items-center justify-between font-bold">
                          <span className="flex items-center space-x-1">
                            <CheckCircle className="w-4 h-4 text-emerald-600" />
                            <span>Status: {sub.status}</span>
                          </span>
                          {sub.marksObtained !== undefined && (
                            <span className="px-2 py-0.5 bg-emerald-600 text-white rounded font-mono font-bold">
                              {sub.marksObtained} / {asg.totalPoints}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300">
                          Submitted File: <code className="font-mono bg-emerald-100 dark:bg-emerald-900 px-1 py-0.5 rounded">{sub.fileName}</code>
                        </div>
                        {sub.feedback && (
                          <div className="mt-2 pt-2 border-t border-emerald-200 dark:border-emerald-800/60 text-[11px] italic text-indigo-900 dark:text-indigo-200">
                            <strong>Teacher Feedback:</strong> "{sub.feedback}"
                          </div>
                        )}
                      </div>
                    ) : isSubmitting ? (
                      <div className="space-y-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
                        <input
                          type="text"
                          placeholder="e.g. Rahul_Kumar_Java_RestAPI.zip"
                          value={submitFileName}
                          onChange={(e) => setSubmitFileName(e.target.value)}
                          className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs outline-none"
                        />
                        <textarea
                          rows={2}
                          placeholder="Optional submission notes for teacher..."
                          value={submitNotes}
                          onChange={(e) => setSubmitNotes(e.target.value)}
                          className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs outline-none"
                        />
                        <div className="flex justify-end space-x-2">
                          <button
                            type="button"
                            onClick={() => setSubmittingAssignmentId(null)}
                            className="px-3 py-1 text-xs text-slate-500 font-medium"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStudentSubmit(asg.id)}
                            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-xs"
                          >
                            Submit File
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setSubmittingAssignmentId(asg.id)}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload Assignment Solution</span>
                      </button>
                    )
                  ) : (
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-600 dark:text-slate-300">
                        {asg.submissionCount || 0} Student Submissions Received
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Assignment Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center space-x-2">
                <Plus className="w-5 h-5 text-indigo-600" />
                <span>Create & Publish Assignment</span>
              </h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreateAssignment} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Assignment Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Spring REST API with Hibernate"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Detailed Instructions</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Specify problem statement, submission format, and grading rubric..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Subject</label>
                  <select
                    required
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Target Class</label>
                  <select
                    required
                    value={classSectionId}
                    onChange={(e) => setClassSectionId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                  >
                    <option value="">Select Class Section</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.className}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Submission Deadline</label>
                  <input
                    type="datetime-local"
                    required
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Total Points</label>
                  <input
                    type="number"
                    value={totalPoints}
                    onChange={(e) => setTotalPoints(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-500 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-xl shadow-xs"
                >
                  Publish Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
