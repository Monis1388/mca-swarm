import React, { useState, useEffect, useMemo } from 'react';
import { ClassSection, Department } from '../../types/academic';
import { User } from '../../types/auth';
import { useAuth } from '../../context/AuthContext';
import { safeFetchJson } from '../../utils/api';
import {
  Users,
  Plus,
  UserCheck,
  BookOpen,
  Search,
  Edit,
  Trash2,
  GraduationCap,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  Layers,
  Building2,
  SlidersHorizontal
} from 'lucide-react';

export const ClassesModule: React.FC = () => {
  const { token, user } = useAuth();
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');

  // Feedback State
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Create Class Section Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [programName, setProgramName] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [semesterNumber, setSemesterNumber] = useState(1);
  const [section, setSection] = useState('A');
  const [classTeacherId, setClassTeacherId] = useState('');
  const [studentCount, setStudentCount] = useState(45);

  // Edit Class Section Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassSection | null>(null);
  const [editProgramName, setEditProgramName] = useState('');
  const [editDepartmentId, setEditDepartmentId] = useState('');
  const [editSemesterNumber, setEditSemesterNumber] = useState(1);
  const [editSection, setEditSection] = useState('A');
  const [editClassTeacherId, setEditClassTeacherId] = useState('');
  const [editStudentCount, setEditStudentCount] = useState(45);

  // Assign Class Teacher Modal State
  const [selectedClass, setSelectedClass] = useState<ClassSection | null>(null);
  const [assignTeacherId, setAssignTeacherId] = useState('');

  useEffect(() => {
    fetchData();
  }, [token]);

  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [cRes, dRes, uRes] = await Promise.all([
        safeFetchJson('/api/classes', { headers }),
        safeFetchJson('/api/departments', { headers }),
        safeFetchJson('/api/users', { headers })
      ]);

      if (cRes.ok && cRes.data?.success) setClasses(cRes.data.classSections || []);
      if (dRes.ok && dRes.data?.success) setDepartments(dRes.data.departments || []);
      if (uRes.ok && uRes.data?.success) {
        setTeachers((uRes.data.users || []).filter((u: User) => (u.role === 'TEACHER' || u.role === 'CLASS_TEACHER') || u.role === 'CLASS_TEACHER' || u.role === 'HOD'));
      }
    } catch (err) {
      console.error('Classes fetch error:', err);
      setFeedback({ type: 'error', message: 'Failed to load class sections.' });
    } finally {
      setIsLoading(false);
    }
  };

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setProgramName('');
    setDepartmentId(departments[0]?.id || 'dept_cs');
    setSemesterNumber(1);
    setSection('A');
    setClassTeacherId('');
    setStudentCount(45);
    setIsCreateModalOpen(true);
  };

  // Submit Create Class Section
  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programName.trim()) {
      setFeedback({ type: 'error', message: 'Program Name cannot be empty. Please enter a program name.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await safeFetchJson('/api/classes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          programName: programName.trim(),
          departmentId: departmentId || (departments[0]?.id || 'dept_cs'),
          semesterNumber: Number(semesterNumber) || 1,
          section: (section || 'A').trim().toUpperCase(),
          classTeacherId: classTeacherId || undefined,
          studentCount: Number(studentCount) || 0
        })
      });

      if (res.ok && res.data?.success) {
        setFeedback({ type: 'success', message: res.data.message || `Class Section created successfully!` });
        setIsCreateModalOpen(false);
        fetchData();
      } else {
        setFeedback({ type: 'error', message: res.data?.message || 'Failed to create class section.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error creating class section.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Edit Modal
  const handleOpenEditModal = (cls: ClassSection) => {
    setEditingClass(cls);
    setEditProgramName(cls.programName || '');
    setEditDepartmentId(cls.departmentId || departments[0]?.id || 'dept_cs');
    setEditSemesterNumber(cls.semesterNumber || 1);
    setEditSection(cls.section || 'A');
    setEditClassTeacherId(cls.classTeacherId || '');
    setEditStudentCount(cls.studentCount || 0);
    setIsEditModalOpen(true);
  };

  // Submit Edit Class Section
  const handleUpdateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClass) return;
    if (!editProgramName.trim()) {
      setFeedback({ type: 'error', message: 'Program Name cannot be empty. Please enter a valid program name.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await safeFetchJson(`/api/classes/${editingClass.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          programName: editProgramName.trim(),
          departmentId: editDepartmentId,
          semesterNumber: Number(editSemesterNumber) || 1,
          section: (editSection || 'A').trim().toUpperCase(),
          classTeacherId: editClassTeacherId || undefined,
          studentCount: Number(editStudentCount) || 0
        })
      });

      if (res.ok && res.data?.success) {
        setFeedback({ type: 'success', message: res.data.message || 'Class section updated successfully!' });
        setIsEditModalOpen(false);
        fetchData();
      } else {
        setFeedback({ type: 'error', message: res.data?.message || 'Failed to update class section.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error updating class section.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Assign Class Teacher
  const handleAssignTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass || !assignTeacherId) return;

    setIsSubmitting(true);
    try {
      const res = await safeFetchJson(`/api/classes/${selectedClass.id}/assign-teacher`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ teacherId: assignTeacherId })
      });

      if (res.ok && res.data?.success) {
        setFeedback({ type: 'success', message: `Class teacher allocated for ${selectedClass.className}!` });
        setSelectedClass(null);
        fetchData();
      } else {
        setFeedback({ type: 'error', message: res.data?.message || 'Failed to assign class teacher.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error assigning class teacher.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Class Section
  const handleDeleteClass = async (cls: ClassSection) => {
    if (!window.confirm(`Are you sure you want to delete class section "${cls.className}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await safeFetchJson(`/api/classes/${cls.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok && res.data?.success) {
        setFeedback({ type: 'success', message: `Class section "${cls.className}" deleted.` });
        fetchData();
      } else {
        setFeedback({ type: 'error', message: res.data?.message || 'Failed to delete class section.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error deleting class section.' });
    }
  };

  // Filtered Class List
  const filteredClasses = useMemo(() => {
    return classes.filter(cls => {
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchesClass = (cls.className || '').toLowerCase().includes(q);
        const matchesProgram = (cls.programName || '').toLowerCase().includes(q);
        const matchesDept = (cls.departmentName || '').toLowerCase().includes(q);
        const matchesTeacher = (cls.classTeacherName || '').toLowerCase().includes(q);
        if (!matchesClass && !matchesProgram && !matchesDept && !matchesTeacher) {
          return false;
        }
      }

      if (selectedDeptFilter !== 'ALL' && cls.departmentId !== selectedDeptFilter) {
        return false;
      }

      return true;
    });
  }, [classes, searchTerm, selectedDeptFilter]);

  // Unique program names count
  const uniqueProgramsCount = useMemo(() => {
    return new Set(classes.map(c => c.programName)).size;
  }, [classes]);

  const assignedTeachersCount = useMemo(() => {
    return classes.filter(c => !!c.classTeacherId).length;
  }, [classes]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/80 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />
              <span>Academic Cohorts & Class Section Directory</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Class & Section Roster Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              Create and manage institutional class sections across academic programs (e.g. BCA, MCA, B.Tech, MBA), allocate designated Class Teachers, and monitor cohort enrollment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={fetchData}
              disabled={isLoading}
              className="p-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl transition-all shadow-xs"
              title="Refresh Class Sections"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>

            {['ADMIN', 'ACADEMIC_INCHARGE'].includes(user?.role || '') && (
              <button
                onClick={handleOpenCreateModal}
                className="px-5 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold text-xs sm:text-sm rounded-2xl shadow-lg shadow-indigo-500/25 transition-all flex items-center space-x-2 active:scale-95"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Add Class Section</span>
              </button>
            )}
          </div>
        </div>

        {/* Feedback Alert Toast */}
        {feedback && (
          <div
            className={`mt-4 p-4 rounded-2xl text-xs font-semibold flex items-center justify-between border transition-all animate-fadeIn ${
              feedback.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Metrics Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Total Sections</span>
            <Layers className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{classes.length}</div>
          <div className="text-[10px] text-slate-400 font-medium mt-1">Configured cohorts</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Distinct Programs</span>
            <GraduationCap className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{uniqueProgramsCount}</div>
          <div className="text-[10px] text-teal-500 font-medium mt-1">e.g. BCA, MCA, B.Tech</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Class Teachers</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{assignedTeachersCount}</div>
          <div className="text-[10px] text-emerald-500 font-medium mt-1">{classes.length - assignedTeachersCount} unassigned</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Departments</span>
            <Building2 className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{departments.length}</div>
          <div className="text-[10px] text-amber-500 font-medium mt-1">Academic departments</div>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by class name, program (e.g. BCA), department, or teacher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-48">
            <div className="w-full">
              <select
                value={selectedDeptFilter}
                onChange={(e) => setSelectedDeptFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-200 font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ALL">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Class Section Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-16 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-semibold text-slate-500">Loading class sections...</p>
          </div>
        ) : filteredClasses.length === 0 ? (
          <div className="col-span-full py-16 text-center space-y-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8">
            <GraduationCap className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">No class sections found</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Try adjusting your search criteria or click "Add Class Section" to create a new class cohort.
            </p>
          </div>
        ) : (
          filteredClasses.map((cls) => (
            <div
              key={cls.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Header Badge */}
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 rounded-xl text-xs font-black font-mono border border-indigo-100 dark:border-indigo-900">
                    {cls.className}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
                    {cls.departmentName || 'General Dept'}
                  </span>
                </div>

                {/* Program Name Display */}
                <div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider font-extrabold">Program</div>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                    {cls.programName}
                  </h4>
                </div>

                {/* Info Block */}
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl space-y-2 border border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Class Teacher:</span>
                    <span className={`font-bold ${cls.classTeacherName ? 'text-indigo-600 dark:text-indigo-400' : 'text-amber-600 dark:text-amber-400'}`}>
                      {cls.classTeacherName || 'Unassigned'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Semester & Section:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Semester {cls.semesterNumber} • Section {cls.section}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Enrolled Strength:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                      {cls.studentCount || 0} Students
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center space-x-2">
                  {['ADMIN', 'HOD', 'ACADEMIC_INCHARGE'].includes(user?.role || '') && (
                    <button
                      onClick={() => {
                        setSelectedClass(cls);
                        setAssignTeacherId(cls.classTeacherId || '');
                      }}
                      className="flex-1 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:hover:bg-indigo-900 dark:text-indigo-300 font-bold text-xs rounded-xl transition-all flex items-center justify-center space-x-1.5 border border-indigo-200 dark:border-indigo-800"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>{cls.classTeacherId ? 'Change Teacher' : 'Assign Teacher'}</span>
                    </button>
                  )}

                  {['ADMIN', 'ACADEMIC_INCHARGE'].includes(user?.role || '') && (
                    <button
                      onClick={() => handleOpenEditModal(cls)}
                      className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                      title="Edit Class Section"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  )}

                  {user?.role === 'ADMIN' && (
                    <button
                      onClick={() => handleDeleteClass(cls)}
                      className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-all"
                      title="Delete Class Section"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL: ADD CLASS SECTION (MANUAL TEXT INPUT FOR PROGRAM NAME) */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8 space-y-6 my-8 animate-scaleIn">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Add Class Section</h3>
                  <p className="text-[11px] text-slate-400 font-medium">Create a new class section cohort</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateClass} className="space-y-4">
              {/* Program Name Manual Text Input Field */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Program Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BCA, MCA, B.Tech, MBA"
                  value={programName}
                  onChange={(e) => setProgramName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Enter program name directly (e.g. BCA, MCA, B.Tech, MBA).
                </p>
              </div>

              {/* Department */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Department <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                >
                  <option value="" disabled>Select Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                  ))}
                </select>
              </div>

              {/* Semester & Section */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Semester No. <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    required
                    value={semesterNumber}
                    onChange={(e) => setSemesterNumber(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Section Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={section}
                    onChange={(e) => setSection(e.target.value.toUpperCase())}
                    placeholder="e.g. A, B, C"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-hidden font-mono font-bold uppercase focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Class Teacher */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Class Teacher (Optional)
                </label>
                <select
                  value={classTeacherId}
                  onChange={(e) => setClassTeacherId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                >
                  <option value="">-- Assign Later --</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.employeeId || 'Faculty'}) - {t.departmentName || 'General'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Student Strength */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Estimated Student Strength
                </label>
                <input
                  type="number"
                  min="0"
                  max="300"
                  value={studentCount}
                  onChange={(e) => setStudentCount(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30 transition-all flex items-center space-x-2 disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save Class Section'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT CLASS SECTION (SHOWS AND EDITS SAVED PROGRAM NAME) */}
      {isEditModalOpen && editingClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8 space-y-6 my-8 animate-scaleIn">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-2xl bg-indigo-600 text-white flex items-center justify-center">
                  <Edit className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Edit Class Section</h3>
                  <p className="text-[11px] text-slate-400">{editingClass.className}</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateClass} className="space-y-4">
              {/* Program Name Manual Text Input Field */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Program Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BCA, MCA, B.Tech, MBA"
                  value={editProgramName}
                  onChange={(e) => setEditProgramName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>

              {/* Department */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Department
                </label>
                <select
                  value={editDepartmentId}
                  onChange={(e) => setEditDepartmentId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                  ))}
                </select>
              </div>

              {/* Semester & Section */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Semester No. <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    required
                    value={editSemesterNumber}
                    onChange={(e) => setEditSemesterNumber(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Section Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editSection}
                    onChange={(e) => setEditSection(e.target.value.toUpperCase())}
                    placeholder="e.g. A, B"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-hidden font-mono font-bold uppercase focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Class Teacher */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Class Teacher
                </label>
                <select
                  value={editClassTeacherId}
                  onChange={(e) => setEditClassTeacherId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                >
                  <option value="">-- No Class Teacher Assigned --</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.employeeId || 'Faculty'}) - {t.departmentName || 'General'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Student Strength */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Enrolled Students
                </label>
                <input
                  type="number"
                  min="0"
                  max="300"
                  value={editStudentCount}
                  onChange={(e) => setEditStudentCount(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30 transition-all flex items-center space-x-2 disabled:opacity-50"
                >
                  {isSubmitting ? 'Updating...' : 'Update Class Section'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ASSIGN CLASS TEACHER */}
      {selectedClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8 space-y-4 animate-scaleIn">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                Assign Class Teacher
              </h3>
              <button onClick={() => setSelectedClass(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl text-xs space-y-1">
              <div className="font-bold text-slate-900 dark:text-white">{selectedClass.className}</div>
              <div className="text-slate-500">Program: {selectedClass.programName} • {selectedClass.departmentName}</div>
            </div>

            <form onSubmit={handleAssignTeacher} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Select Faculty Member <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={assignTeacherId}
                  onChange={(e) => setAssignTeacherId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="" disabled>-- Select Faculty --</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.employeeId || 'Faculty'}) - Dept: {t.departmentName || 'General'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setSelectedClass(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Confirm Allocation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
