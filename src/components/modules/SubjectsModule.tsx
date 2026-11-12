import React, { useState, useEffect } from 'react';
import { Subject, SubjectTeacherAssignment, Department, ClassSection } from '../../types/academic';
import { User } from '../../types/auth';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Plus, UserPlus, Layers, CheckCircle2, AlertCircle } from 'lucide-react';

export const SubjectsModule: React.FC = () => {
  const { token, user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [allocations, setAllocations] = useState<SubjectTeacherAssignment[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeSubTab, setActiveSubTab] = useState<'subjects' | 'allocations'>('subjects');

  // New Subject Form
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [credits, setCredits] = useState(4);
  const [lectureHoursPerWeek, setLectureHoursPerWeek] = useState(4);

  // New Allocation Form
  const [isAllocModalOpen, setIsAllocModalOpen] = useState(false);
  const [allocSubjectId, setAllocSubjectId] = useState('');
  const [allocTeacherId, setAllocTeacherId] = useState('');
  const [allocClassId, setAllocClassId] = useState('');
  const [assignedHours, setAssignedHours] = useState(4);

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [sRes, aRes, dRes, cRes, uRes] = await Promise.all([
        fetch('/api/subjects', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/subjects/allocations', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/departments', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/classes', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/users', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      const [sData, aData, dData, cData, uData] = await Promise.all([
        sRes.json(), aRes.json(), dRes.json(), cRes.json(), uRes.json()
      ]);

      if (sRes.ok && sData.success) setSubjects(sData.subjects);
      if (aRes.ok && aData.success) setAllocations(aData.allocations);
      if (dRes.ok && dData.success) setDepartments(dData.departments);
      if (cRes.ok && cData.success) setClasses(cData.classSections);
      if (uRes.ok && uData.success) {
        setTeachers(uData.users.filter((u: User) => (u.role === 'TEACHER' || u.role === 'CLASS_TEACHER') || u.role === 'CLASS_TEACHER' || u.role === 'HOD'));
      }
    } catch (err) {
      console.error('Subjects fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/subjects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ code, name, departmentId, credits, lectureHoursPerWeek })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSubjects([...subjects, data.subject]);
        setIsSubjectModalOpen(false);
        setCode('');
        setName('');
      }
    } catch (err) {
      console.error('Create subject error:', err);
    }
  };

  const handleCreateAllocation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/subjects/assign-teacher', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          subjectId: allocSubjectId,
          teacherId: allocTeacherId,
          classSectionId: allocClassId,
          assignedHours
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setAllocations([...allocations, data.allocation]);
        setIsAllocModalOpen(false);
      }
    } catch (err) {
      console.error('Create allocation error:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <span>Course & Faculty Workload Allocation</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Repository of institutional subjects and assignment of faculty workload per class section.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {['ADMIN', 'HOD'].includes(user?.role || '') && (
            <button
              onClick={() => setIsSubjectModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Subject</span>
            </button>
          )}

          {['ADMIN', 'HOD', 'ACADEMIC_INCHARGE'].includes(user?.role || '') && (
            <button
              onClick={() => setIsAllocModalOpen(true)}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Allocate Faculty Workload</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveSubTab('subjects')}
          className={`px-5 py-3 font-bold text-xs border-b-2 transition-all flex items-center space-x-2 ${
            activeSubTab === 'subjects'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Course Subjects ({subjects.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('allocations')}
          className={`px-5 py-3 font-bold text-xs border-b-2 transition-all flex items-center space-x-2 ${
            activeSubTab === 'allocations'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Active Subject-Teacher Allocations ({allocations.length})</span>
        </button>
      </div>

      {/* Content */}
      {activeSubTab === 'subjects' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((s) => (
            <div
              key={s.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-3 hover:border-indigo-300 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 rounded-lg text-xs font-black font-mono">
                  {s.code}
                </span>
                <span className="text-xs font-bold text-slate-500">{s.credits} Credits • {s.lectureHoursPerWeek} hrs/wk</span>
              </div>

              <h4 className="text-base font-bold text-slate-900 dark:text-white">{s.name}</h4>

              <div className="text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                Department: <span className="font-semibold text-slate-800 dark:text-slate-200">{s.departmentName}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-bold">
              <tr>
                <th className="p-4">Subject</th>
                <th className="p-4">Assigned Faculty</th>
                <th className="p-4">Class Section</th>
                <th className="p-4">Weekly Hours</th>
                <th className="p-4">Academic Year</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200 font-medium">
              {allocations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">No subject allocations recorded yet.</td>
                </tr>
              ) : (
                allocations.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="p-4 font-bold">
                      <span className="font-mono text-indigo-600 mr-2">{a.subjectCode}</span>
                      {a.subjectName}
                    </td>
                    <td className="p-4 font-semibold text-slate-900 dark:text-white">{a.teacherName}</td>
                    <td className="p-4 font-mono font-bold">{a.className}</td>
                    <td className="p-4 font-bold text-teal-600 dark:text-teal-400">{a.assignedHours} hrs/week</td>
                    <td className="p-4 text-slate-500">{a.academicYear}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Subject */}
      {isSubjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Add Subject</h3>
            <form onSubmit={handleCreateSubject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Subject Code</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. CS201"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Subject Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Object Oriented Programming with Java"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Department</label>
                <select
                  required
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                >
                  <option value="">Select Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Credits</label>
                  <input
                    type="number"
                    value={credits}
                    onChange={(e) => setCredits(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Weekly Lecture Hrs</label>
                  <input
                    type="number"
                    value={lectureHoursPerWeek}
                    onChange={(e) => setLectureHoursPerWeek(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsSubjectModalOpen(false)} className="px-4 py-2 text-xs font-medium text-slate-500">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-medium text-xs rounded-xl shadow-xs">
                  Save Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Allocation */}
      {isAllocModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Allocate Faculty Workload</h3>
            <form onSubmit={handleCreateAllocation} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Select Subject</label>
                <select
                  required
                  value={allocSubjectId}
                  onChange={(e) => setAllocSubjectId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                >
                  <option value="">Select Subject</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Select Teacher</label>
                <select
                  required
                  value={allocTeacherId}
                  onChange={(e) => setAllocTeacherId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                >
                  <option value="">Select Teacher</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>{t.fullName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Select Class Section</label>
                <select
                  required
                  value={allocClassId}
                  onChange={(e) => setAllocClassId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                >
                  <option value="">Select Class Section</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.className}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Assigned Teaching Hours/Week</label>
                <input
                  type="number"
                  value={assignedHours}
                  onChange={(e) => setAssignedHours(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none font-bold"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsAllocModalOpen(false)} className="px-4 py-2 text-xs font-medium text-slate-500">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-teal-600 text-white font-medium text-xs rounded-xl shadow-xs">
                  Save Workload Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
