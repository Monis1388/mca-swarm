import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Activity, BookOpen, Search, UserCircle, Users, CheckSquare, Presentation } from 'lucide-react';
import { safeFetchJson } from '../../utils/api';
import { Department, ClassSection, Subject } from '../../types/academic';

interface MarkRecord {
  _id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  subjectId: string;
  subjectName: string;
  classSectionId: string;
  className: string;
  teacherId: string;
  teacherName?: string;
  internalMarks: number;
  totalMarks: number;
}

interface LectureRecord {
  id: string;
  lectureDate: string;
  timeSlot: string;
  classSectionId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  actualTeacherId: string;
  topicCovered?: string;
  status: string;
}

export const SubactivitiesModule: React.FC = () => {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState<'MARKS' | 'LECTURES'>('MARKS');
  
  const [marks, setMarks] = useState<MarkRecord[]>([]);
  const [lectures, setLectures] = useState<LectureRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [departments, setDepartments] = useState<Department[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  // Filters
  const [filters, setFilters] = useState({
    departmentId: '',
    classSectionId: '',
    subjectId: ''
  });

  useEffect(() => {
    fetchMetadata();
    fetchData();
  }, [filters.departmentId, filters.classSectionId, filters.subjectId]);

  const fetchMetadata = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [deptRes, classRes, subRes] = await Promise.all([
        safeFetchJson('/api/departments', { headers }),
        safeFetchJson('/api/classes', { headers }),
        safeFetchJson('/api/subjects', { headers })
      ]);
      if (deptRes.ok) setDepartments(deptRes.data.departments || []);
      if (classRes.ok) setClasses(classRes.data.classSections || []);
      if (subRes.ok) setSubjects(subRes.data.subjects || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.append('viewAsClassTeacher', 'true');
      if (filters.subjectId) params.append('subjectId', filters.subjectId);
      if (filters.classSectionId) params.append('classSectionId', filters.classSectionId);

      const headers = { Authorization: `Bearer ${token}` };

      const [marksRes, lecturesRes] = await Promise.all([
        safeFetchJson(`/api/marks?${params.toString()}`, { headers }),
        safeFetchJson(`/api/lecture-executions?${params.toString()}`, { headers })
      ]);

      if (marksRes.ok && marksRes.data?.marks) {
        setMarks(marksRes.data.marks);
      }
      if (lecturesRes.ok && lecturesRes.data?.lectureExecutions) {
        setLectures(lecturesRes.data.lectureExecutions);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load subactivities data.');
    } finally {
      setLoading(false);
    }
  };

  const [usersMap, setUsersMap] = useState<Record<string, string>>({});
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await safeFetchJson('/api/users', { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok && res.data?.users) {
          const map: Record<string, string> = {};
          res.data.users.forEach((u: any) => map[u.id] = u.fullName);
          setUsersMap(map);
        }
      } catch (e) {}
    };
    fetchUsers();
  }, [token]);

  // Derived filtered options
  const availableClasses = filters.departmentId 
    ? classes.filter(c => c.departmentId === filters.departmentId)
    : classes;
    
  const availableSubjects = filters.departmentId
    ? subjects.filter(s => s.departmentId === filters.departmentId)
    : subjects;

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => {
      const next = { ...prev, [key]: value };
      if (key === 'departmentId') {
        next.classSectionId = '';
        next.subjectId = '';
      }
      return next;
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Activity className="w-6 h-6" />
            </div>
            <span>Subactivities</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Class Teacher Dashboard - View Subject Teacher Data
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-1 shadow-sm flex space-x-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab('MARKS')}
          className={`flex-1 flex items-center justify-center space-x-2 py-3 px-6 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
            activeTab === 'MARKS'
              ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          <span>Student Internal Marks</span>
        </button>
        <button
          onClick={() => setActiveTab('LECTURES')}
          className={`flex-1 flex items-center justify-center space-x-2 py-3 px-6 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
            activeTab === 'LECTURES'
              ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Presentation className="w-4 h-4" />
          <span>Subject Teacher Lectures</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg text-indigo-600 dark:text-indigo-400">
            <Search className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-200">Filter Data</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Department</label>
            <select
              value={filters.departmentId}
              onChange={(e) => handleFilterChange('departmentId', e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
            >
              <option value="">All Departments</option>
              {departments.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Class & Section</label>
            <select
              value={filters.classSectionId}
              onChange={(e) => handleFilterChange('classSectionId', e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
            >
              <option value="">All My Classes</option>
              {availableClasses.map(c => (
                <option key={c.id} value={c.id}>{c.className}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Subject</label>
            <select
              value={filters.subjectId}
              onChange={(e) => handleFilterChange('subjectId', e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
            >
              <option value="">All Subjects</option>
              {availableSubjects.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : activeTab === 'MARKS' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/20">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <CheckSquare className="w-5 h-5 text-indigo-500" />
              <span>Student Internal Marks</span>
            </h2>
            <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 rounded-full text-xs font-bold">
              {marks.length} Records Found
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold">
                  <th className="p-4 pl-6">Roll No</th>
                  <th className="p-4">Student Name</th>
                  <th className="p-4">Subject</th>
                  <th className="p-4">Subject Teacher</th>
                  <th className="p-4 text-center">Internal (Max 20)</th>
                  <th className="p-4 pr-6 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {marks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      No internal marks found for the selected filters.
                    </td>
                  </tr>
                ) : (
                  marks.map((m, idx) => (
                    <tr key={m._id || idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="p-4 pl-6 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {m.rollNumber}
                      </td>
                      <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">
                        {m.studentName}
                      </td>
                      <td className="p-4 text-sm text-slate-600 dark:text-slate-300 font-medium">
                        {m.subjectName}
                      </td>
                      <td className="p-4 text-sm text-slate-600 dark:text-slate-300">
                        <div className="flex items-center space-x-2">
                          <UserCircle className="w-4 h-4 text-slate-400" />
                          <span>{m.teacherName || usersMap[m.teacherId] || m.teacherId}</span>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <span className="inline-flex items-center justify-center px-2.5 py-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 font-bold text-sm rounded-lg border border-indigo-200/50 dark:border-indigo-500/20">
                          {m.internalMarks ?? 0}
                        </span>
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <span className="inline-flex items-center justify-center px-3 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-black text-sm rounded-lg border border-emerald-200/50 dark:border-emerald-500/20">
                          {m.internalMarks ?? 0}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/20">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Presentation className="w-5 h-5 text-indigo-500" />
              <span>Subject Teacher Lectures</span>
            </h2>
            <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 rounded-full text-xs font-bold">
              {lectures.length} Lectures Found
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold">
                  <th className="p-4 pl-6">Date</th>
                  <th className="p-4">Class</th>
                  <th className="p-4">Subject</th>
                  <th className="p-4">Topic Covered</th>
                  <th className="p-4">Teacher</th>
                  <th className="p-4 pr-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {lectures.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      No lecture records found for the selected filters.
                    </td>
                  </tr>
                ) : (
                  lectures.map((l, idx) => (
                    <tr key={l.id || idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="p-4 pl-6 font-semibold text-slate-800 dark:text-slate-200 text-sm">
                        {l.lectureDate} <span className="text-xs text-slate-500 font-normal ml-1">({l.timeSlot})</span>
                      </td>
                      <td className="p-4 text-sm text-slate-600 dark:text-slate-300 font-medium">
                        {l.className}
                      </td>
                      <td className="p-4 text-sm text-slate-600 dark:text-slate-300">
                        {l.subjectName}
                      </td>
                      <td className="p-4 text-sm text-slate-700 dark:text-slate-300 font-medium">
                        {l.topicCovered || '-'}
                      </td>
                      <td className="p-4 text-sm text-slate-600 dark:text-slate-300">
                        <div className="flex items-center space-x-2">
                          <UserCircle className="w-4 h-4 text-slate-400" />
                          <span>{usersMap[l.actualTeacherId] || l.actualTeacherId}</span>
                        </div>
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <span className={`inline-flex items-center justify-center px-2.5 py-1 text-[10px] font-bold uppercase rounded-md border ${
                          l.status === 'COMPLETED' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : l.status === 'CANCELLED' 
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {l.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
