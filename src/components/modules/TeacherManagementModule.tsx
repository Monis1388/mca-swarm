import React, { useState, useEffect } from 'react';
import { User } from '../../types/auth';
import { SubjectTeacherAssignment, Department, Subject, ClassSection } from '../../types/academic';
import { useAuth } from '../../context/AuthContext';
import { Users, UserPlus, BookOpen, KeyRound, Building2, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { safeFetchJson } from '../../utils/api';

export const TeacherManagementModule: React.FC = () => {
  const { token, user } = useAuth();
  const [teachers, setTeachers] = useState<User[]>([]);
  const [assignments, setAssignments] = useState<SubjectTeacherAssignment[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // UI State
  const [isAddTeacherModalOpen, setIsAddTeacherModalOpen] = useState(false);
  const [isManageAssignmentsModalOpen, setIsManageAssignmentsModalOpen] = useState(false);
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<User | null>(null);

  // Forms State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [password, setPassword] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [assignmentSubjectId, setAssignmentSubjectId] = useState('');
  const [assignmentClassId, setAssignmentClassId] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [tRes, aRes, dRes, sRes, cRes] = await Promise.all([
        safeFetchJson('/api/teachers', { headers }),
        safeFetchJson('/api/subjects/allocations', { headers }),
        safeFetchJson('/api/departments', { headers }),
        safeFetchJson('/api/subjects', { headers }),
        safeFetchJson('/api/classes', { headers })
      ]);

      if (tRes.ok && tRes.data?.success) setTeachers(tRes.data.teachers || []);
      if (aRes.ok && aRes.data?.success) setAssignments(aRes.data.allocations || aRes.data.assignments || []);
      if (dRes.ok && dRes.data?.success) setDepartments(dRes.data.departments || []);
      if (sRes.ok && sRes.data?.success) setSubjects(sRes.data.subjects || []);
      if (cRes.ok && cRes.data?.success) setClasses(cRes.data.classSections || []);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveTeacher = async () => {
    setError(null);
    if (!fullName || !email || (!selectedTeacher && !password)) {
      setError('Please fill in all required fields.');
      return;
    }

    const dept = departments.find(d => d.id === departmentId);
    
    try {
      const url = selectedTeacher ? `/api/teachers/${selectedTeacher.id}` : '/api/teachers';
      const method = selectedTeacher ? 'PUT' : 'POST';

      const res = await safeFetchJson(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          fullName, email, employeeId, departmentId, 
          departmentName: dept?.name || '', 
          password: selectedTeacher ? undefined : password,
          isActive
        })
      });

      if (res.ok && res.data?.success) {
        setIsAddTeacherModalOpen(false);
        fetchData();
      } else {
        setError(res.data?.message || 'Failed to save teacher');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAddAssignment = async () => {
    setError(null);
    if (!selectedTeacher || !assignmentSubjectId || !assignmentClassId) {
      setError('Select a subject and class.');
      return;
    }

    const sub = subjects.find(s => s.id === assignmentSubjectId);
    const cls = classes.find(c => c.id === assignmentClassId);
    if (!sub || !cls) return;

    try {
      const res = await safeFetchJson('/api/subjects/assign-teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          teacherId: selectedTeacher.id,
          teacherName: selectedTeacher.fullName,
          subjectId: sub.id,
          subjectName: sub.name,
          subjectCode: sub.code,
          classSectionId: cls.id,
          className: cls.className,
          departmentId: sub.departmentId
        })
      });

      if (res.ok && res.data?.success) {
        setAssignmentSubjectId('');
        setAssignmentClassId('');
        fetchData();
      } else {
        setError(res.data?.message || 'Failed to add assignment');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRemoveAssignment = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this assignment?')) return;
    try {
      const res = await safeFetchJson(`/api/teacher-assignments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok && res.data?.success) {
        fetchData();
      } else {
        alert(res.data?.message || 'Failed to remove assignment');
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleResetPassword = async () => {
    setError(null);
    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    
    try {
      const res = await safeFetchJson(`/api/teachers/${selectedTeacher!.id}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ newPassword })
      });

      if (res.ok && res.data?.success) {
        setIsResetPasswordModalOpen(false);
        alert('Password reset successfully');
      } else {
        setError(res.data?.message || 'Failed to reset password');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const openEditModal = (t: User) => {
    setSelectedTeacher(t);
    setFullName(t.fullName);
    setEmail(t.email);
    setEmployeeId(t.employeeId || '');
    setDepartmentId(t.departmentId || '');
    setIsActive(t.isActive);
    setIsAddTeacherModalOpen(true);
  };

  if (user?.role !== 'ACADEMIC_INCHARGE') {
    return <div className="p-6 text-red-500 font-medium">Access Denied. Academic Incharge only.</div>;
  }

  if (isLoading) return <div className="p-6 text-indigo-200">Loading teacher data...</div>;

  const totalTeachers = teachers.length;
  const activeTeachers = teachers.filter(t => t.isActive).length;
  const totalAssignments = assignments.length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in zoom-in-95 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1 sm:mb-2 flex items-center gap-3">
            <Users className="text-indigo-400 w-7 h-7 sm:w-8 sm:h-8" />
            <span>Teacher Management</span>
          </h1>
          <p className="text-xs sm:text-sm text-indigo-200/80">Manage teacher accounts, passwords, and academic assignments.</p>
        </div>
        <button
          onClick={() => {
            setSelectedTeacher(null);
            setFullName(''); setEmail(''); setEmployeeId(''); setDepartmentId(''); setPassword(''); setIsActive(true);
            setIsAddTeacherModalOpen(true);
          }}
          className="w-full sm:w-auto justify-center flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-900/20 text-xs sm:text-sm font-semibold transition-all active:scale-95"
        >
          <UserPlus size={18} />
          <span>Add New Teacher</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-900/50 border border-slate-700/50 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 rounded-xl"><Users className="text-blue-400" size={24} /></div>
          <div>
            <p className="text-slate-400 text-sm">Total Teachers</p>
            <p className="text-2xl font-bold text-white">{totalTeachers}</p>
          </div>
        </div>
        <div className="bg-slate-900/50 border border-slate-700/50 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl"><CheckCircle className="text-emerald-400" size={24} /></div>
          <div>
            <p className="text-slate-400 text-sm">Active Teachers</p>
            <p className="text-2xl font-bold text-white">{activeTeachers}</p>
          </div>
        </div>
        <div className="bg-slate-900/50 border border-slate-700/50 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 rounded-xl"><BookOpen className="text-purple-400" size={24} /></div>
          <div>
            <p className="text-slate-400 text-sm">Total Assignments</p>
            <p className="text-2xl font-bold text-white">{totalAssignments}</p>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/50 border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/50 border-b border-slate-700/50">
                <th className="p-4 text-slate-300 font-medium">Teacher</th>
                <th className="p-4 text-slate-300 font-medium">Department</th>
                <th className="p-4 text-slate-300 font-medium">Status</th>
                <th className="p-4 text-slate-300 font-medium">Assignments</th>
                <th className="p-4 text-slate-300 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map(teacher => {
                const teacherAssignments = assignments.filter(a => a.teacherId === teacher.id);
                return (
                  <tr key={teacher.id} className="border-b border-slate-700/50 hover:bg-slate-800/30 transition-colors">
                    <td className="p-4">
                      <div className="font-medium text-white">{teacher.fullName}</div>
                      <div className="text-sm text-slate-400">{teacher.email}</div>
                    </td>
                    <td className="p-4 text-slate-300">{teacher.departmentName || 'N/A'}</td>
                    <td className="p-4">
                      {teacher.isActive ? 
                        <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 text-xs rounded-lg border border-emerald-500/20">Active</span> : 
                        <span className="px-2 py-1 bg-red-500/10 text-red-400 text-xs rounded-lg border border-red-500/20">Inactive</span>
                      }
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2 flex-wrap">
                        {teacherAssignments.slice(0, 2).map(a => (
                          <span key={a.id} className="px-2 py-1 bg-indigo-500/10 text-indigo-300 text-xs rounded-md border border-indigo-500/20">
                            {a.subjectCode} - {a.className}
                          </span>
                        ))}
                        {teacherAssignments.length > 2 && (
                          <span className="px-2 py-1 bg-slate-800 text-slate-400 text-xs rounded-md">+{teacherAssignments.length - 2} more</span>
                        )}
                        {teacherAssignments.length === 0 && <span className="text-slate-500 text-xs">No assignments</span>}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => { setSelectedTeacher(teacher); setIsManageAssignmentsModalOpen(true); }} className="p-2 hover:bg-indigo-500/20 text-indigo-400 rounded-lg transition-colors" title="Manage Assignments">
                          <BookOpen size={18} />
                        </button>
                        <button onClick={() => openEditModal(teacher)} className="p-2 hover:bg-blue-500/20 text-blue-400 rounded-lg transition-colors" title="Edit Teacher">
                          <Edit size={18} />
                        </button>
                        <button onClick={() => { setSelectedTeacher(teacher); setNewPassword(''); setIsResetPasswordModalOpen(true); }} className="p-2 hover:bg-amber-500/20 text-amber-400 rounded-lg transition-colors" title="Reset Password">
                          <KeyRound size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODALS */}
      {isAddTeacherModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl w-full max-w-lg shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-4">{selectedTeacher ? 'Edit Teacher' : 'Add New Teacher'}</h2>
            {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{error}</div>}
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Full Name</label>
                <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2" />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Institutional Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Employee ID</label>
                  <input type="text" value={employeeId} onChange={e => setEmployeeId(e.target.value)} className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Department</label>
                  <select value={departmentId} onChange={e => setDepartmentId(e.target.value)} className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2">
                    <option value="">Select Dept</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>
              
              {!selectedTeacher && (
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Initial Password</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2" />
                </div>
              )}

              <div className="flex items-center gap-2 mt-2">
                <input type="checkbox" id="isActive" checked={isActive} onChange={e => setIsActive(e.target.checked)} className="rounded border-slate-700 bg-slate-800" />
                <label htmlFor="isActive" className="text-slate-300">Account Active</label>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setIsAddTeacherModalOpen(false)} className="px-4 py-2 text-slate-300 hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
              <button onClick={handleSaveTeacher} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors">Save</button>
            </div>
          </div>
        </div>
      )}

      {isManageAssignmentsModalOpen && selectedTeacher && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <BookOpen className="text-indigo-400" />
              Manage Assignments: {selectedTeacher.fullName}
            </h2>
            <p className="text-slate-400 mb-6 text-sm">Assign subjects and classes to this teacher. They will only have access to manage academics for these specific assignments.</p>
            
            {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{error}</div>}

            <div className="bg-slate-800/50 border border-slate-700/50 p-4 rounded-xl mb-6">
              <h3 className="text-sm font-medium text-slate-300 mb-3">Add New Assignment</h3>
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-xs text-slate-400 mb-1">Subject</label>
                  <select value={assignmentSubjectId} onChange={e => setAssignmentSubjectId(e.target.value)} className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm">
                    <option value="">Select Subject</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-xs text-slate-400 mb-1">Class Section</label>
                  <select value={assignmentClassId} onChange={e => setAssignmentClassId(e.target.value)} className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm">
                    <option value="">Select Class</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                  </select>
                </div>
                <button onClick={handleAddAssignment} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors">
                  Assign
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-300 mb-3">Current Assignments</h3>
              <div className="space-y-2">
                {assignments.filter(a => a.teacherId === selectedTeacher.id).map(a => (
                  <div key={a.id} className="flex items-center justify-between p-3 bg-slate-800/30 border border-slate-700/50 rounded-lg">
                    <div>
                      <div className="text-indigo-300 font-medium text-sm">{a.subjectName} ({a.subjectCode})</div>
                      <div className="text-slate-400 text-xs">{a.className}</div>
                    </div>
                    <button onClick={() => handleRemoveAssignment(a.id)} className="p-2 hover:bg-red-500/10 text-red-400 rounded-lg transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                {assignments.filter(a => a.teacherId === selectedTeacher.id).length === 0 && (
                  <div className="text-slate-500 text-sm p-4 text-center bg-slate-800/20 rounded-lg">No assignments yet.</div>
                )}
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button onClick={() => setIsManageAssignmentsModalOpen(false)} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}

      {isResetPasswordModalOpen && selectedTeacher && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl w-full max-w-sm shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-2">Reset Password</h2>
            <p className="text-slate-400 mb-4 text-sm">For {selectedTeacher.fullName}</p>
            {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{error}</div>}
            
            <div className="mb-6">
              <label className="block text-sm text-slate-400 mb-1">New Password</label>
              <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2" />
            </div>

            <div className="flex justify-end gap-3">
              <button onClick={() => setIsResetPasswordModalOpen(false)} className="px-4 py-2 text-slate-300 hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
              <button onClick={handleResetPassword} className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl transition-colors">Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
