import React, { useState, useEffect } from 'react';
import { Department } from '../../types/academic';
import { User } from '../../types/auth';
import { useAuth } from '../../context/AuthContext';
import { safeFetchJson } from '../../utils/api';
import { Building2, Plus, Users, UserCheck, CheckCircle2, ShieldAlert, Trash2 } from 'lucide-react';

export const DepartmentsModule: React.FC = () => {
  const { token, user } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [hodId, setHodId] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [token, user]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const canManageUsers = ['ADMIN', 'HOD', 'ACADEMIC_INCHARGE'].includes(user?.role || '');

      const dRes = await safeFetchJson('/api/departments', { headers });
      if (dRes.ok && dRes.data?.success) {
        setDepartments(dRes.data.departments || []);
      }

      if (canManageUsers) {
        const uRes = await safeFetchJson('/api/users', { headers });
        if (uRes.ok && uRes.data?.success) {
          setTeachers((uRes.data.users || []).filter((u: User) => u.role === 'HOD' || (u.role === 'TEACHER' || u.role === 'CLASS_TEACHER') || u.role === 'CLASS_TEACHER'));
        }
      }
    } catch (err) {
      console.error('Departments fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const res = await fetch('/api/departments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ code, name, hodId })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setDepartments([...departments, data.department]);
        setIsModalOpen(false);
        setCode('');
        setName('');
        setHodId('');
      } else {
        setError(data.message || 'Failed to create department.');
      }
    } catch (err) {
      setError('Server communication failed.');
    }
  };

  const handleDeleteDepartment = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return;
    
    try {
      const res = await fetch(`/api/departments/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDepartments(departments.filter(d => (d as any)._id !== id && d.id !== id));
      } else {
        alert(data.message || 'Failed to delete department.');
      }
    } catch (err) {
      alert('Server communication failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-indigo-600" />
            <span>Academic Department Management</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage academic departments, assign Head of Departments (HOD), and track faculty staffing statistics.
          </p>
        </div>

        {user?.role === 'ADMIN' && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto justify-center px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Department</span>
          </button>
        )}
      </div>

      {/* Department Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-3 py-12 text-center text-slate-400">Loading departments...</div>
        ) : departments.length === 0 ? (
          <div className="col-span-3 py-12 text-center text-slate-400">No departments configured yet.</div>
        ) : (
          departments.map((dept) => (
            <div
              key={dept.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4 hover:border-indigo-300 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-3 py-1 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 rounded-lg text-xs font-black font-mono">
                    {dept.code}
                  </span>
                  <span className="text-[10px] uppercase font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Active</span>
                  </span>
                </div>

                <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                  {dept.name}
                </h4>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1.5 border border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Head of Dept (HOD):</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{dept.hodName || 'Vacant'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Faculty Strength:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{dept.teacherCount || 8} Members</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Enrolled Students:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{dept.studentCount || 120} Students</span>
                  </div>
                </div>
              </div>
              {user?.role === 'ADMIN' && (
                <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button
                    onClick={() => handleDeleteDepartment((dept as any)._id || dept.id)}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 rounded-lg text-xs font-semibold transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in my-8">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center space-x-2">
                <Building2 className="w-5 h-5 text-indigo-600" />
                <span>Create Department</span>
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreateDepartment} className="p-6 space-y-4 overflow-y-auto flex-1">
              {error && (
                <div className="p-3 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-xs font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Department Code</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. CSE or ECE"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Department Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Computer Science & Engineering"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Assigned HOD</label>
                <select
                  value={hodId}
                  onChange={(e) => setHodId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                >
                  <option value="">Select HOD (Optional)</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.fullName} ({t.role})</option>
                  ))}
                </select>
              </div>

              <div className="pt-3 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-500 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-xl shadow-xs"
                >
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
