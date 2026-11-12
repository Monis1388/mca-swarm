import React, { useState, useEffect } from 'react';
import { Task, TaskAssignee } from '../../types/academic';
import { User } from '../../types/auth';
import { useAuth } from '../../context/AuthContext';
import { safeFetchJson } from '../../utils/api';
import { CheckSquare, Plus, Clock, AlertCircle, FileCheck, CheckCircle2, RotateCcw, Upload, Users, ShieldAlert } from 'lucide-react';

export const TasksModule: React.FC = () => {
  const { token, user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State for Task Creation
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignmentMode, setAssignmentMode] = useState<'INDIVIDUAL' | 'BULK' | 'ROLE_BASED' | 'DEPARTMENT_WIDE' | 'CLASS_SPECIFIC' | 'COMMITTEE'>('INDIVIDUAL');
  const [selectedTeacherIds, setSelectedTeacherIds] = useState<string[]>([]);
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'>('MEDIUM');
  const [dueDate, setDueDate] = useState('');

  // Assignee Duty Execution Modal
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedAssignee, setSelectedAssignee] = useState<TaskAssignee | null>(null);
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [evidenceNotes, setEvidenceNotes] = useState('');
  const [returnComments, setReturnComments] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    fetchData();
  }, [token, user]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const canManageUsers = ['ADMIN', 'HOD', 'ACADEMIC_INCHARGE'].includes(user?.role || '');

      const tRes = await safeFetchJson('/api/tasks', { headers });
      if (tRes.ok && tRes.data?.success) {
        setTasks(tRes.data.tasks || []);
      }

      if (canManageUsers) {
        const uRes = await safeFetchJson('/api/users', { headers });
        if (uRes.ok && uRes.data?.success) {
          setTeachers((uRes.data.users || []).filter((u: User) => (u.role === 'TEACHER' || u.role === 'CLASS_TEACHER')));
        }
      }
    } catch (err) {
      console.error('Tasks fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    try {
      const res = await safeFetchJson('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          targetTeacherIds: selectedTeacherIds,
          assignmentMode,
          priority,
          dueDate,
          departmentId: user?.departmentId
        })
      });

      if (res.ok && res.data?.success) {
        setTasks([res.data.task, ...tasks]);
        setIsModalOpen(false);
        setTitle('');
        setDescription('');
        setSelectedTeacherIds([]);
      } else {
        setActionError(res.data?.message || res.error || 'Failed to create task');
      }
    } catch (err) {
      console.error('Create task error:', err);
      setActionError('Server error creating task');
    }
  };

  const handleUpdateAssigneeStatus = async (taskId: string, assigneeId: string, status: string) => {
    setActionError('');
    if (status === 'RETURNED' && (!returnComments || !returnComments.trim())) {
      setActionError('Detailed return comments are required when returning work for correction.');
      return;
    }

    try {
      const res = await safeFetchJson(`/api/tasks/${taskId}/assignees/${assigneeId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status,
          evidenceUrl,
          evidenceNotes,
          returnComments
        })
      });

      if (res.ok && res.data?.success) {
        setTasks(tasks.map(t => t.id === taskId ? res.data.task : t));
        setSelectedTask(null);
        setSelectedAssignee(null);
        setEvidenceUrl('');
        setEvidenceNotes('');
        setReturnComments('');
      } else {
        setActionError(res.data?.message || res.error || 'Failed to update assignee status.');
      }
    } catch (err) {
      console.error('Update assignee status error:', err);
      setActionError('Network error updating status.');
    }
  };

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case 'URGENT': return 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300';
      case 'HIGH': return 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300';
      default: return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'APPROVED':
      case 'CLOSED':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300';
      case 'SUBMITTED':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300';
      case 'RETURNED':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300';
      case 'OVERDUE':
      case 'ESCALATED':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 font-extrabold';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <CheckSquare className="w-5 h-5 text-indigo-600" />
            <span>Faculty Duty Assignment & Multi-Assignee Workflow</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Assign duties (Individual, Bulk, Dept-wide, Committee), track evidence submissions, enforce Maker-Checker checks, and process corrections.
          </p>
        </div>

        {['ADMIN', 'HOD', 'ACADEMIC_INCHARGE'].includes(user?.role || '') && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Assign Academic Task / Duty</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {isLoading ? (
          <div className="col-span-2 py-12 text-center text-slate-400">Loading duty tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="col-span-2 py-12 text-center text-slate-400">No active duty tasks found.</div>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4 hover:border-indigo-300 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${getPriorityBadge(task.priority)}`}>
                      {task.priority} Priority
                    </span>
                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full text-[10px] font-bold">
                      {task.assignmentMode || 'INDIVIDUAL'}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400 flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Due: {task.dueDate}</span>
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">{task.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">{task.description}</p>
                </div>

                {/* Individual Assignee Status List (Requirement 2: Separate assignee record for every employee) */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-2">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                    <span className="flex items-center space-x-1">
                      <Users className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Assignees ({task.assignees?.length || 1})</span>
                    </span>
                    <span className="text-[10px] text-slate-400">Created by {task.createdByName}</span>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {(task.assignees && task.assignees.length > 0 ? task.assignees : [
                      {
                        id: `asg_${task.id}`,
                        taskId: task.id,
                        assigneeUserId: task.assignedToTeacherId || '',
                        assigneeName: task.assignedToTeacherName || 'Faculty',
                        status: task.status as any,
                        evidenceHistory: []
                      }
                    ]).map((asg) => (
                      <div
                        key={asg.id}
                        className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-lg text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white flex items-center space-x-1.5">
                            <span>{asg.assigneeName}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${getStatusBadge(asg.status)}`}>
                              {asg.status}
                            </span>
                          </div>
                          {asg.returnComments && (
                            <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium mt-0.5">
                              Return Remark: "{asg.returnComments}"
                            </p>
                          )}
                        </div>

                        <div className="flex items-center space-x-2 shrink-0">
                          {/* Teacher controls for their own assignment */}
                          {asg.assigneeUserId === user?.id && ['ASSIGNED', 'IN_PROGRESS', 'RETURNED'].includes(asg.status) && (
                            <button
                              onClick={() => {
                                setSelectedTask(task);
                                setSelectedAssignee(asg);
                              }}
                              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] rounded-md shadow-xs flex items-center space-x-1"
                            >
                              <Upload className="w-3 h-3" />
                              <span>Submit Duty Work</span>
                            </button>
                          )}

                          {/* Checker controls (Admin / HOD) */}
                          {['ADMIN', 'HOD', 'ACADEMIC_INCHARGE'].includes(user?.role || '') && asg.status === 'SUBMITTED' && (
                            <div className="flex items-center space-x-1">
                              <button
                                onClick={() => handleUpdateAssigneeStatus(task.id, asg.id, 'APPROVED')}
                                className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-md shadow-xs"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedTask(task);
                                  setSelectedAssignee(asg);
                                }}
                                className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] rounded-md shadow-xs"
                              >
                                Return
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span>Overall Duty Status: <strong className="text-slate-900 dark:text-white uppercase">{task.status}</strong></span>
                <span>Due: {task.dueDate}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Assign Duty Task */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Assign Duty / Academic Task</h3>

            {actionError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
                {actionError}
              </div>
            )}

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Task / Duty Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. End Semester Exam Valuation & Attendance Audit"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Assignment Scope Mode</label>
                  <select
                    value={assignmentMode}
                    onChange={(e) => setAssignmentMode(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                  >
                    <option value="INDIVIDUAL">Individual Faculty</option>
                    <option value="BULK">Bulk Faculty Selection</option>
                    <option value="DEPARTMENT_WIDE">Department-Wide</option>
                    <option value="COMMITTEE">Committee / Custom Group</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Select Assignee Faculty</label>
                <div className="max-h-32 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-xl p-2 space-y-1 bg-slate-50 dark:bg-slate-800">
                  {teachers.map((t) => (
                    <label key={t.id} className="flex items-center space-x-2 text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedTeacherIds.includes(t.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedTeacherIds([...selectedTeacherIds, t.id]);
                          } else {
                            setSelectedTeacherIds(selectedTeacherIds.filter(id => id !== t.id));
                          }
                        }}
                        className="rounded text-indigo-600 focus:ring-0"
                      />
                      <span>{t.fullName} ({t.departmentName || 'CS'})</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Due Date</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Detailed Work Deliverables</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Specify clear deliverables, evidence format, and guidelines..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none h-20"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-xs font-medium text-slate-500">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-medium text-xs rounded-xl shadow-xs">
                  Create & Assign Duty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Duty Execution & Correction Return Modal */}
      {selectedTask && selectedAssignee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Duty Work Execution — {selectedAssignee.assigneeName}
            </h3>

            {actionError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
                {actionError}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Evidence / Deliverable Document Link</label>
                <input
                  type="text"
                  value={evidenceUrl}
                  onChange={(e) => setEvidenceUrl(e.target.value)}
                  placeholder="https://docs.google.com/document/d/... or document URL"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Submission Notes / Deliverable Summary</label>
                <textarea
                  value={evidenceNotes}
                  onChange={(e) => setEvidenceNotes(e.target.value)}
                  placeholder="Summarize evidence proof of work..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none h-20"
                />
              </div>

              {['ADMIN', 'HOD', 'ACADEMIC_INCHARGE'].includes(user?.role || '') && (
                <div>
                  <label className="block text-xs font-semibold text-rose-600 dark:text-rose-400 mb-1">
                    Return Comments (Mandatory for Return)
                  </label>
                  <textarea
                    value={returnComments}
                    onChange={(e) => setReturnComments(e.target.value)}
                    placeholder="Specify exact corrections required for resubmission..."
                    className="w-full px-3 py-2 bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-xl text-xs text-slate-900 dark:text-white outline-none h-20"
                  />
                </div>
              )}

              <div className="pt-2 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTask(null);
                    setSelectedAssignee(null);
                  }}
                  className="px-4 py-2 text-xs font-medium text-slate-500"
                >
                  Cancel
                </button>

                {selectedAssignee.assigneeUserId === user?.id && (
                  <button
                    type="button"
                    onClick={() => handleUpdateAssigneeStatus(selectedTask.id, selectedAssignee.id, 'SUBMITTED')}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs"
                  >
                    Submit Proof of Work
                  </button>
                )}

                {['ADMIN', 'HOD', 'ACADEMIC_INCHARGE'].includes(user?.role || '') && (
                  <button
                    type="button"
                    onClick={() => handleUpdateAssigneeStatus(selectedTask.id, selectedAssignee.id, 'RETURNED')}
                    className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs"
                  >
                    Return for Correction
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

