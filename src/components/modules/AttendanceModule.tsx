import React, { useState, useEffect, useMemo } from 'react';
import { AttendanceRecord, SubjectTeacherAssignment } from '../../types/academic';
import { User } from '../../types/auth';
import { useAuth } from '../../context/AuthContext';
import { 
  ClipboardList, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Calendar, 
  Check, 
  AlertCircle, 
  BarChart2, 
  History, 
  Search, 
  BookOpen, 
  Building2, 
  Users, 
  Lock, 
  RefreshCw,
  Sparkles,
  Percent
} from 'lucide-react';
import { safeFetchJson } from '../../utils/api';

interface StudentAttendanceStat {
  studentId: string;
  studentName: string;
  studentRollNo: string;
  totalClasses: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  percentage: number;
}

export const AttendanceModule: React.FC = () => {
  const { token, user } = useAuth();

  // Allocations & Metadata
  const [allocations, setAllocations] = useState<SubjectTeacherAssignment[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedClassSectionId, setSelectedClassSectionId] = useState('');
  const [lectureDate, setLectureDate] = useState(new Date().toISOString().split('T')[0]);

  // Student Roster & Attendance Statuses
  const [students, setStudents] = useState<User[]>([]);
  const [studentStatusMap, setStudentStatusMap] = useState<Record<string, 'PRESENT' | 'ABSENT' | 'LATE'>>({});
  const [statsMap, setStatsMap] = useState<Record<string, StudentAttendanceStat>>({});
  const [searchQuery, setSearchQuery] = useState('');

  // UI & Loading State
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavedAttendance, setIsSavedAttendance] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'record' | 'history'>('record');

  // History Tab Filters & Data
  const [allAttendance, setAllAttendance] = useState<AttendanceRecord[]>([]);
  const [historyFilterDate, setHistoryFilterDate] = useState('');
  const [historyFilterSubject, setHistoryFilterSubject] = useState('');
  const [historyFilterClass, setHistoryFilterClass] = useState('');
  const [historySearchQuery, setHistorySearchQuery] = useState('');

  // Initial Fetch: Allocations & Initial Data
  useEffect(() => {
    fetchInitialData();
  }, [token]);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const [allocRes, attRes] = await Promise.all([
        safeFetchJson('/api/subjects/allocations', { headers }),
        safeFetchJson('/api/attendance', { headers })
      ]);

      let allocList: SubjectTeacherAssignment[] = [];
      if (allocRes.ok && allocRes.data?.allocations) {
        allocList = allocRes.data.allocations;
        setAllocations(allocList);
      }

      if (attRes.ok && attRes.data?.attendanceRecords) {
        setAllAttendance(attRes.data.attendanceRecords || []);
      }

      // Auto-select first allocation if available
      if (allocList.length > 0) {
        setSelectedSubjectId(allocList[0].subjectId);
        setSelectedClassSectionId(allocList[0].classSectionId || '');
      }
    } catch (err) {
      console.error('Error fetching initial attendance data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Derive available unique subjects from allocations
  const availableSubjects = useMemo(() => {
    const map = new Map<string, { id: string; name: string; code: string; classSectionId: string; className: string; departmentId: string }>();
    allocations.forEach(a => {
      if (!map.has(a.subjectId)) {
        map.set(a.subjectId, {
          id: a.subjectId,
          name: a.subjectName,
          code: a.subjectCode,
          classSectionId: a.classSectionId || '',
          className: a.className || '',
          departmentId: a.departmentId
        });
      }
    });
    return Array.from(map.values());
  }, [allocations]);

  // Derive available classes for selected subject
  const availableClasses = useMemo(() => {
    if (!selectedSubjectId) return [];
    const classes = allocations
      .filter(a => a.subjectId === selectedSubjectId && a.classSectionId)
      .map(a => ({
        id: a.classSectionId!,
        className: a.className || a.classSectionId!
      }));
    
    // Remove duplicates
    const uniqueMap = new Map<string, { id: string; className: string }>();
    classes.forEach(c => uniqueMap.set(c.id, c));
    return Array.from(uniqueMap.values());
  }, [allocations, selectedSubjectId]);

  // Check if current user is the authorized Subject Teacher for the selected subject/class
  const isAuthorizedSubjectTeacher = useMemo(() => {
    if (!user) return false;
    if (['ADMIN', 'ACADEMIC_INCHARGE'].includes(user.role)) return true;
    if (user.role === 'TEACHER' || user.role === 'CLASS_TEACHER') {
      return allocations.some(a => 
        a.subjectId === selectedSubjectId && 
        (!selectedClassSectionId || a.classSectionId === selectedClassSectionId) && 
        a.teacherId === user.id
      );
    }
    return false;
  }, [user, allocations, selectedSubjectId, selectedClassSectionId]);

  // Handle subject change
  const handleSubjectChange = (newSubjectId: string) => {
    setSelectedSubjectId(newSubjectId);
    const matchingAlloc = allocations.find(a => a.subjectId === newSubjectId);
    if (matchingAlloc && matchingAlloc.classSectionId) {
      setSelectedClassSectionId(matchingAlloc.classSectionId);
    } else {
      setSelectedClassSectionId('');
    }
  };

  // Fetch Students & Saved Attendance when Subject, Class, or Date changes
  useEffect(() => {
    if (selectedSubjectId && selectedClassSectionId) {
      loadStudentsAndAttendance();
    }
  }, [selectedSubjectId, selectedClassSectionId, lectureDate]);

  const loadStudentsAndAttendance = async () => {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      // 1. Fetch Students for Class Section
      const studentsRes = await safeFetchJson(`/api/marks/students?classSectionId=${selectedClassSectionId}`, { headers });
      let roster: User[] = [];
      if (studentsRes.ok && studentsRes.data?.students) {
        roster = studentsRes.data.students;
        setStudents(roster);
      }

      // 2. Fetch Existing Attendance for this specific Date
      const params = new URLSearchParams({
        subjectId: selectedSubjectId,
        classSectionId: selectedClassSectionId,
        lectureDate
      });
      const attRes = await safeFetchJson(`/api/attendance?${params.toString()}`, { headers });

      // 3. Fetch Overall Attendance Stats for this Subject & Class
      const statsRes = await safeFetchJson(`/api/attendance/stats?subjectId=${selectedSubjectId}&classSectionId=${selectedClassSectionId}`, { headers });
      if (statsRes.ok && statsRes.data?.stats) {
        const smap: Record<string, StudentAttendanceStat> = {};
        statsRes.data.stats.forEach((s: StudentAttendanceStat) => { smap[s.studentId] = s; });
        setStatsMap(smap);
      }

      const statusMap: Record<string, 'PRESENT' | 'ABSENT' | 'LATE'> = {};

      if (attRes.ok && attRes.data?.attendanceRecords && attRes.data.attendanceRecords.length > 0) {
        setIsSavedAttendance(true);
        attRes.data.attendanceRecords.forEach((r: AttendanceRecord) => {
          statusMap[r.studentId] = r.status || 'PRESENT';
        });
        // Default any missing students in roster to PRESENT
        roster.forEach(s => {
          if (!statusMap[s.id]) statusMap[s.id] = 'PRESENT';
        });
        setStudentStatusMap(statusMap);
        setMessage({
          type: 'info',
          text: `Loaded saved attendance for ${lectureDate} (${attRes.data.attendanceRecords.length} records). You can update and save changes.`
        });
      } else {
        setIsSavedAttendance(false);
        // Default all students to PRESENT
        roster.forEach(s => {
          statusMap[s.id] = 'PRESENT';
        });
        setStudentStatusMap(statusMap);
        setMessage(null);
      }
    } catch (err) {
      console.error('Error loading students or attendance:', err);
    }
  };

  // Toggle student status
  const handleStatusChange = (studentId: string, status: 'PRESENT' | 'ABSENT' | 'LATE') => {
    if (!isAuthorizedSubjectTeacher) return;
    setStudentStatusMap(prev => ({ ...prev, [studentId]: status }));
  };

  // Bulk set all students status
  const markAll = (status: 'PRESENT' | 'ABSENT' | 'LATE') => {
    if (!isAuthorizedSubjectTeacher) return;
    const updated: Record<string, 'PRESENT' | 'ABSENT' | 'LATE'> = {};
    students.forEach(s => {
      updated[s.id] = status;
    });
    setStudentStatusMap(updated);
  };

  // Save Attendance Permanently to MongoDB
  const handleSaveAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjectId || !selectedClassSectionId || !lectureDate) {
      setMessage({ type: 'error', text: 'Please select Subject, Class Section, and Lecture Date.' });
      return;
    }

    if (!isAuthorizedSubjectTeacher) {
      setMessage({ type: 'error', text: 'You are not authorized to save attendance for this subject.' });
      return;
    }

    setIsSaving(true);
    setMessage(null);

    try {
      const matchingAlloc = allocations.find(a => a.subjectId === selectedSubjectId && a.classSectionId === selectedClassSectionId);
      const payload = {
        subjectId: selectedSubjectId,
        classSectionId: selectedClassSectionId,
        departmentId: matchingAlloc?.departmentId || user?.departmentId || '',
        lectureDate,
        studentStatusMap,
        isEdit: isSavedAttendance
      };

      const res = await safeFetchJson('/api/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok && res.data?.success) {
        setIsSavedAttendance(true);
        setMessage({
          type: 'success',
          text: `Attendance for ${lectureDate} successfully saved in MongoDB (${res.data.count} students).`
        });

        // Refresh stats and history list
        const [statsRes, historyRes] = await Promise.all([
          safeFetchJson(`/api/attendance/stats?subjectId=${selectedSubjectId}&classSectionId=${selectedClassSectionId}`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          safeFetchJson('/api/attendance', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        if (statsRes.ok && statsRes.data?.stats) {
          const smap: Record<string, StudentAttendanceStat> = {};
          statsRes.data.stats.forEach((s: StudentAttendanceStat) => { smap[s.studentId] = s; });
          setStatsMap(smap);
        }

        if (historyRes.ok && historyRes.data?.attendanceRecords) {
          setAllAttendance(historyRes.data.attendanceRecords);
        }
      } else {
        setMessage({
          type: 'error',
          text: res.data?.message || res.error || 'Failed to save attendance.'
        });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Server communication error.' });
    } finally {
      setIsSaving(false);
    }
  };

  // Filtered Students for recording view
  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const q = searchQuery.toLowerCase().trim();
    return students.filter(s => 
      s.fullName.toLowerCase().includes(q) || 
      (s.studentRollNo && s.studentRollNo.toLowerCase().includes(q))
    );
  }, [students, searchQuery]);

  // Filtered Attendance Records for history view
  const filteredHistory = useMemo(() => {
    return allAttendance.filter(r => {
      if (user?.role === 'TEACHER' && r.teacherId !== user.id) return false;
      if (historyFilterDate && r.lectureDate !== historyFilterDate) return false;
      if (historyFilterSubject && r.subjectId !== historyFilterSubject && r.subjectName !== historyFilterSubject) return false;
      if (historyFilterClass && r.className !== historyFilterClass && r.classSectionId !== historyFilterClass) return false;
      if (historySearchQuery.trim()) {
        const q = historySearchQuery.toLowerCase().trim();
        const matchStudent = r.studentName.toLowerCase().includes(q);
        const matchRoll = r.studentRollNo && r.studentRollNo.toLowerCase().includes(q);
        if (!matchStudent && !matchRoll) return false;
      }
      return true;
    });
  }, [allAttendance, user, historyFilterDate, historyFilterSubject, historyFilterClass, historySearchQuery]);

  // Student specific view data
  const myStudentRecords = user?.role === 'STUDENT' ? allAttendance.filter(a => a.studentId === user.id) : [];
  const totalMyLectures = myStudentRecords.length;
  const presentMyLectures = myStudentRecords.filter(r => r.status === 'PRESENT' || r.status === 'LATE').length;
  const myPercentage = totalMyLectures > 0 ? Math.round((presentMyLectures / totalMyLectures) * 100) : 100;

  // Render Student Portal View
  if (user?.role === 'STUDENT') {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <ClipboardList className="w-5 h-5 text-indigo-600" />
              <span>My Official Attendance Record</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Class Roll No: <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{user.studentRollNo || 'N/A'}</span> | Section: <span className="font-bold text-slate-800 dark:text-slate-200">{user.className || 'Assigned Class'}</span>
            </p>
          </div>

          <div className="flex items-center space-x-3 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 px-5 py-3 rounded-2xl">
            <BarChart2 className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <div>
              <div className="text-[10px] uppercase tracking-wider font-extrabold text-indigo-800 dark:text-indigo-300">Overall Attendance</div>
              <div className="text-2xl font-black text-indigo-950 dark:text-white">{myPercentage}%</div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Subject & Lecture Attendance Logs</h4>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-semibold uppercase">
                <tr>
                  <th className="py-3 px-4">Lecture Date</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Faculty</th>
                  <th className="py-3 px-4 text-center">Recorded Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {myStudentRecords.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">No attendance records logged for your account yet.</td>
                  </tr>
                ) : (
                  myStudentRecords.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">{r.lectureDate}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{r.subjectName}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{r.teacherName}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase ${
                          r.status === 'PRESENT'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                            : r.status === 'LATE'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Teacher / Class Teacher / HOD / Admin View
  const selectedSubject = availableSubjects.find(s => s.id === selectedSubjectId);
  const selectedClass = availableClasses.find(c => c.id === selectedClassSectionId);
  const presentCount = Object.values(studentStatusMap).filter(v => v === 'PRESENT').length;
  const absentCount = Object.values(studentStatusMap).filter(v => v === 'ABSENT').length;
  const lateCount = Object.values(studentStatusMap).filter(v => v === 'LATE').length;

  return (
    <div className="space-y-6">
      {/* Top Header & Tab Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <ClipboardList className="w-6 h-6" />
            </div>
            <span>Attendance Management</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-xs">
            {user?.role === 'TEACHER' ? 'Record and track daily attendance for your assigned subjects and classes.' :
             user?.role === 'CLASS_TEACHER' ? 'Class Teacher Portal — view and manage class attendance records.' :
             'Monitor faculty attendance logs, student attendance rates, and date-wise records.'}
          </p>
        </div>

        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('record')}
            className={`flex-1 sm:flex-initial justify-center px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center space-x-2 ${
              activeTab === 'record'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Record Attendance</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 sm:flex-initial justify-center px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center space-x-2 ${
              activeTab === 'history'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Attendance History</span>
          </button>
        </div>
      </div>

      {activeTab === 'record' ? (
        <div className="space-y-6">
          {/* Filter Card: Subject, Class, Section, Date */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 flex items-center space-x-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <span>Select Assigned Subject, Class & Date</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Subject Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Assigned Subject <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {availableSubjects.length === 0 ? (
                    <option value="">No Assigned Subjects Found</option>
                  ) : (
                    availableSubjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))
                  )}
                </select>
              </div>

              {/* Class & Section Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Class & Section <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedClassSectionId}
                  onChange={(e) => setSelectedClassSectionId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {availableClasses.length === 0 ? (
                    <option value="">No Classes for Subject</option>
                  ) : (
                    availableClasses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.className}
                      </option>
                    ))
                  )}
                </select>
              </div>

              {/* Lecture Date Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Lecture Date <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="date"
                    required
                    value={lectureDate}
                    onChange={(e) => setLectureDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* Read-Only Notice for Non-Subject-Teachers */}
            {!isAuthorizedSubjectTeacher && (
              <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl flex items-center space-x-2 text-xs text-amber-800 dark:text-amber-300">
                <Lock className="w-4 h-4 shrink-0 text-amber-600" />
                <span>
                  <strong>Read-Only View:</strong> You are viewing attendance as a {user?.role.replace('_', ' ')}. Only the assigned Subject Teacher can record or update attendance for this subject.
                </span>
              </div>
            )}
          </div>

          {/* Feedback Message */}
          {message && (
            <div className={`p-4 rounded-xl text-xs font-semibold flex items-center space-x-2.5 ${
              message.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                : message.type === 'error'
                ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                : 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
            }`}>
              {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> :
               message.type === 'error' ? <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" /> :
               <RefreshCw className="w-4 h-4 text-indigo-600 shrink-0" />}
              <span>{message.text}</span>
            </div>
          )}

          {/* Student Attendance Sheet */}
          {selectedSubjectId && selectedClassSectionId && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
              {/* Sheet Header with Live Summary Counts & Quick Actions */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                    <Users className="w-5 h-5 text-indigo-600" />
                    <span>Class Student Roster ({students.length} Students)</span>
                  </h3>
                  <div className="flex items-center space-x-3 text-xs font-bold mt-1.5">
                    <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 rounded-lg border border-emerald-200/50">
                      Present: {presentCount}
                    </span>
                    <span className="px-2.5 py-1 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 rounded-lg border border-rose-200/50">
                      Absent: {absentCount}
                    </span>
                    {lateCount > 0 && (
                      <span className="px-2.5 py-1 bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 rounded-lg border border-amber-200/50">
                        Late: {lateCount}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
                  {/* Search Student Box */}
                  <div className="relative w-full sm:w-56">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search student by name / roll..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Mark All Buttons */}
                  {isAuthorizedSubjectTeacher && (
                    <div className="flex items-center space-x-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => markAll('PRESENT')}
                        className="flex-1 sm:flex-initial text-center px-3.5 py-2 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-950/80 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-300 font-bold text-xs rounded-xl transition-all shadow-xs"
                      >
                        Mark All Present
                      </button>
                      <button
                        type="button"
                        onClick={() => markAll('ABSENT')}
                        className="flex-1 sm:flex-initial text-center px-3.5 py-2 bg-rose-100 hover:bg-rose-200 dark:bg-rose-950/80 dark:hover:bg-rose-900 text-rose-800 dark:text-rose-300 font-bold text-xs rounded-xl transition-all shadow-xs"
                      >
                        Mark All Absent
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Roster Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-4">Roll No</th>
                      <th className="py-3.5 px-4">Student Name</th>
                      <th className="py-3.5 px-4 text-center">Classes Attended</th>
                      <th className="py-3.5 px-4 text-center">Attendance %</th>
                      <th className="py-3.5 px-4 text-center">Attendance Status ({lectureDate})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-slate-400 font-medium">
                          {students.length === 0 ? 'No active students found in this class section.' : 'No students matching search filter.'}
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((s) => {
                        const stat = statsMap[s.id];
                        const pct = stat ? stat.percentage : 0;
                        const attended = stat ? stat.presentCount : 0;
                        const total = stat ? stat.totalClasses : 0;
                        const currentStatus = studentStatusMap[s.id] || 'PRESENT';

                        return (
                          <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                              {s.studentRollNo || 'N/A'}
                            </td>
                            <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                              {s.fullName}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span className="font-mono text-slate-700 dark:text-slate-300 font-bold">
                                {attended} / {total}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                                pct >= 75
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                                  : pct >= 50
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300'
                              }`}>
                                {pct}%
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <div className="flex items-center justify-center space-x-1.5">
                                <button
                                  type="button"
                                  disabled={!isAuthorizedSubjectTeacher}
                                  onClick={() => handleStatusChange(s.id, 'PRESENT')}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                    currentStatus === 'PRESENT'
                                      ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-600/30'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50'
                                  } ${!isAuthorizedSubjectTeacher ? 'opacity-70 cursor-not-allowed' : ''}`}
                                >
                                  PRESENT
                                </button>
                                <button
                                  type="button"
                                  disabled={!isAuthorizedSubjectTeacher}
                                  onClick={() => handleStatusChange(s.id, 'ABSENT')}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                    currentStatus === 'ABSENT'
                                      ? 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-600/30'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/50'
                                  } ${!isAuthorizedSubjectTeacher ? 'opacity-70 cursor-not-allowed' : ''}`}
                                >
                                  ABSENT
                                </button>
                                <button
                                  type="button"
                                  disabled={!isAuthorizedSubjectTeacher}
                                  onClick={() => handleStatusChange(s.id, 'LATE')}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                    currentStatus === 'LATE'
                                      ? 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-600/30'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-amber-50 dark:hover:bg-amber-950/50'
                                  } ${!isAuthorizedSubjectTeacher ? 'opacity-70 cursor-not-allowed' : ''}`}
                                >
                                  LATE
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Bottom Action Footer */}
              {isAuthorizedSubjectTeacher && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Recording attendance for <strong>{students.length}</strong> students on <strong>{lectureDate}</strong>. Changes will be saved permanently in MongoDB.
                  </div>
                  <button
                    type="button"
                    disabled={isSaving || students.length === 0}
                    onClick={handleSaveAttendance}
                    className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2"
                  >
                    {isSaving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Saving in MongoDB...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{isSavedAttendance ? 'Update Official Attendance' : 'Save Official Attendance'}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Attendance History View */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <History className="w-5 h-5 text-indigo-600" />
                <span>Attendance History Logs</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Browse, filter, and inspect past date-wise attendance records stored in MongoDB.
              </p>
            </div>
            <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 rounded-full text-xs font-bold">
              {filteredHistory.length} Total Logs
            </span>
          </div>

          {/* History Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Filter by Date</label>
              <input
                type="date"
                value={historyFilterDate}
                onChange={(e) => setHistoryFilterDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Filter by Subject</label>
              <select
                value={historyFilterSubject}
                onChange={(e) => setHistoryFilterSubject(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">All Subjects</option>
                {availableSubjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Filter by Class</label>
              <select
                value={historyFilterClass}
                onChange={(e) => setHistoryFilterClass(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">All Classes</option>
                {Array.from(new Set(allAttendance.map(a => a.className))).filter(Boolean).map(cName => (
                  <option key={cName} value={cName}>{cName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Search Student</label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Student name/roll..."
                  value={historySearchQuery}
                  onChange={(e) => setHistorySearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* History Records Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Lecture Date</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Student Roll</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Recorded By</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400 font-medium">
                      No attendance records found matching filters.
                    </td>
                  </tr>
                ) : (
                  filteredHistory.slice(0, 100).map((r) => (
                    <tr key={r.id || `${r.subjectId}_${r.studentId}_${r.lectureDate}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                        {r.lectureDate}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                        {r.className}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">
                        {r.subjectName}
                      </td>
                      <td className="py-3 px-4 font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                        {r.studentRollNo || 'N/A'}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                        {r.studentName}
                      </td>
                      <td className="py-3 px-4 text-slate-500 text-xs">
                        {r.teacherName || r.teacherId}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase ${
                          r.status === 'PRESENT'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                            : r.status === 'LATE'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300'
                        }`}>
                          {r.status}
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
