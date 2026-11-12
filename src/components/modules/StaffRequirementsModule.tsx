import React, { useState, useEffect } from 'react';
import { TeacherRequirement } from '../../types/academic';
import { useAuth } from '../../context/AuthContext';
import { Users, Plus, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

export const StaffRequirementsModule: React.FC = () => {
  const { token, user } = useAuth();
  const [requirements, setRequirements] = useState<TeacherRequirement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [subjectCode, setSubjectCode] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [requiredTeachersCount, setRequiredTeachersCount] = useState(1);
  const [reason, setReason] = useState('');

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/teacher-requirements', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) setRequirements(data.requirements);
    } catch (err) {
      console.error('Requirements fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateRequirement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/teacher-requirements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ subjectCode, subjectName, requiredTeachersCount, reason })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setRequirements([...requirements, data.requirement]);
        setIsModalOpen(false);
        setSubjectCode('');
        setSubjectName('');
      }
    } catch (err) {
      console.error('Create requirement error:', err);
    }
  };

  const handleReviewRequirement = async (reqId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      const res = await fetch(`/api/teacher-requirements/${reqId}/review`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setRequirements(requirements.map(r => r.id === reqId ? data.requirement : r));
      }
    } catch (err) {
      console.error('Review requirement error:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <span>Department Staffing Deficit Requests</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            HOD-initiated faculty hiring requests based on subject workload deficits and student intake growth.
          </p>
        </div>

        {['HOD', 'ADMIN'].includes(user?.role || '') && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto justify-center px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Request Additional Faculty</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-3 py-12 text-center text-slate-400">Loading requirements...</div>
        ) : requirements.length === 0 ? (
          <div className="col-span-3 py-12 text-center text-slate-400">No staffing requests submitted.</div>
        ) : (
          requirements.map((req) => (
            <div
              key={req.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs space-y-4 hover:border-indigo-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 rounded-md text-xs font-black font-mono">
                    {req.subjectCode}
                  </span>
                  <span className="text-xs font-bold uppercase text-amber-600 dark:text-amber-400">{req.status}</span>
                </div>

                <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">{req.subjectName}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">{req.reason}</p>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs space-y-1">
                  <div>Department: <span className="font-bold text-slate-800 dark:text-slate-200">{req.departmentName}</span></div>
                  <div>Faculty Requested: <span className="font-bold text-indigo-600 dark:text-indigo-400">{req.requiredTeachersCount} Post(s)</span></div>
                  <div>Submitted By: <span className="font-medium text-slate-700 dark:text-slate-300">{req.submittedByName}</span></div>
                </div>
              </div>

              {user?.role === 'ADMIN' && req.status === 'PENDING' && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center space-x-2">
                  <button
                    onClick={() => handleReviewRequirement(req.id, 'APPROVED')}
                    className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReviewRequirement(req.id, 'REJECTED')}
                    className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Request Additional Faculty Staff</h3>
            <form onSubmit={handleCreateRequirement} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Subject Code</label>
                <input
                  type="text"
                  required
                  value={subjectCode}
                  onChange={(e) => setSubjectCode(e.target.value.toUpperCase())}
                  placeholder="e.g. CS302"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Subject Name</label>
                <input
                  type="text"
                  required
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder="e.g. Operating Systems & Kernel Architecture"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Number of Faculty Required</label>
                <input
                  type="number"
                  min="1"
                  value={requiredTeachersCount}
                  onChange={(e) => setRequiredTeachersCount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Justification & Workload Deficit Reason</label>
                <textarea
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe student intake increase or existing faculty overload..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none h-20"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-xs font-medium text-slate-500">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-medium text-xs rounded-xl shadow-xs">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
