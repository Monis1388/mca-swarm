import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Subject, Department, ClassSection, SubjectTeacherAssignment, SubjectType, SubjectStatus } from '../../types/academic';
import { User } from '../../types/auth';
import { safeFetchJson } from '../../utils/api';
import {
  BookOpen,
  Plus,
  Search,
  Filter,
  UserCheck,
  UserPlus,
  UserMinus,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Building2,
  Layers,
  GraduationCap,
  Sparkles,
  RefreshCw,
  Eye,
  SlidersHorizontal,
  ChevronDown,
  X,
  Clock,
  Award,
  CalendarDays
} from 'lucide-react';

export const SubjectManagementModule: React.FC = () => {
  const { token, user } = useAuth();

  // Data States
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [allocations, setAllocations] = useState<SubjectTeacherAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');
  const [selectedClassFilter, setSelectedClassFilter] = useState('ALL');
  const [selectedSectionFilter, setSelectedSectionFilter] = useState('ALL');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');

  // Notification / Feedback State
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Create Subject Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createDeptId, setCreateDeptId] = useState('');
  const [createClassId, setCreateClassId] = useState('');
  const [createSubjectName, setCreateSubjectName] = useState('');
  const [createSubjectCode, setCreateSubjectCode] = useState('');
  const [createSubjectType, setCreateSubjectType] = useState<SubjectType>('Theory');
  const [createStatus, setCreateStatus] = useState<SubjectStatus>('Active');
  const [createCredits, setCreateCredits] = useState(4);
  const [createWeeklyHours, setCreateWeeklyHours] = useState(4);
  const [createOverview, setCreateOverview] = useState('');
  const [createTeacherId, setCreateTeacherId] = useState('');

  // Edit Subject Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editSubjectName, setEditSubjectName] = useState('');
  const [editSubjectCode, setEditSubjectCode] = useState('');
  const [editSubjectType, setEditSubjectType] = useState<SubjectType>('Theory');
  const [editStatus, setEditStatus] = useState<SubjectStatus>('Active');
  const [editCredits, setEditCredits] = useState(4);
  const [editWeeklyHours, setEditWeeklyHours] = useState(4);
  const [editOverview, setEditOverview] = useState('');

  // Assign / Change Teacher Modal State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assignSubject, setAssignSubject] = useState<Subject | null>(null);
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [assignedHours, setAssignedHours] = useState(4);
  const [showAllFaculty, setShowAllFaculty] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, [token]);

  // Clear feedback after 5 seconds
  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [sRes, dRes, cRes, uRes, aRes] = await Promise.all([
        safeFetchJson('/api/subjects', { headers }),
        safeFetchJson('/api/departments', { headers }),
        safeFetchJson('/api/classes', { headers }),
        safeFetchJson('/api/users', { headers }),
        safeFetchJson('/api/subjects/allocations', { headers })
      ]);

      if (sRes.ok && sRes.data?.success) setSubjects(sRes.data.subjects || []);
      if (dRes.ok && dRes.data?.success) setDepartments(dRes.data.departments || []);
      if (cRes.ok && cRes.data?.success) setClasses(cRes.data.classSections || []);
      if (uRes.ok && uRes.data?.success) {
        setTeachers((uRes.data.users || []).filter((u: User) => (u.role === 'TEACHER' || u.role === 'CLASS_TEACHER') || u.role === 'CLASS_TEACHER' || u.role === 'HOD'));
      }
      if (aRes.ok && aRes.data?.success) {
        setAllocations(aRes.data.allocations || aRes.data.assignments || []);
      }
    } catch (err) {
      console.error('Error loading subject data:', err);
      setFeedback({ type: 'error', message: 'Failed to fetch academic subjects data.' });
    } finally {
      setIsLoading(false);
    }
  };

  // Available classes for selected department in Create Form
  const availableClassesForCreate = useMemo(() => {
    if (!createDeptId) return classes;
    return classes.filter(c => c.departmentId === createDeptId);
  }, [classes, createDeptId]);

  // Available classes for Filter toolbar based on selectedDeptFilter
  const availableClassesForFilter = useMemo(() => {
    if (selectedDeptFilter === 'ALL') return classes;
    return classes.filter(c => c.departmentId === selectedDeptFilter);
  }, [classes, selectedDeptFilter]);

  // Available sections for Filter toolbar based on selectedClassFilter
  const availableSectionsForFilter = useMemo(() => {
    const classList = selectedDeptFilter === 'ALL' ? classes : classes.filter(c => c.departmentId === selectedDeptFilter);
    const sections = Array.from(new Set(classList.map(c => c.section)));
    return sections.sort();
  }, [classes, selectedDeptFilter]);

  // Filtered Subject List
  const filteredSubjects = useMemo(() => {
    return subjects.filter(s => {
      // Search term
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchesName = s.name.toLowerCase().includes(q);
        const matchesCode = s.code.toLowerCase().includes(q);
        const matchesDept = (s.departmentName || '').toLowerCase().includes(q);
        const matchesClass = (s.className || '').toLowerCase().includes(q);
        const matchesTeacher = (s.assignedTeacherName || '').toLowerCase().includes(q);
        if (!matchesName && !matchesCode && !matchesDept && !matchesClass && !matchesTeacher) {
          return false;
        }
      }

      // Department Filter
      if (selectedDeptFilter !== 'ALL' && s.departmentId !== selectedDeptFilter) {
        return false;
      }

      // Class Filter
      if (selectedClassFilter !== 'ALL' && s.classSectionId !== selectedClassFilter) {
        return false;
      }

      // Section Filter
      if (selectedSectionFilter !== 'ALL' && s.section !== selectedSectionFilter) {
        return false;
      }

      // Type Filter
      if (selectedTypeFilter !== 'ALL' && s.subjectType !== selectedTypeFilter) {
        return false;
      }

      // Status Filter
      if (selectedStatusFilter !== 'ALL') {
        const sStatus = s.status || (s.isActive !== false ? 'Active' : 'Inactive');
        if (sStatus !== selectedStatusFilter) return false;
      }

      return true;
    });
  }, [subjects, searchTerm, selectedDeptFilter, selectedClassFilter, selectedSectionFilter, selectedTypeFilter, selectedStatusFilter]);

  // Eligible Teachers for Assignment
  const eligibleTeachersForAssignment = useMemo(() => {
    if (!assignSubject) return teachers;
    if (showAllFaculty) return teachers;
    // Filter teachers in the subject's department
    const deptTeachers = teachers.filter(t => t.departmentId === assignSubject.departmentId);
    return deptTeachers.length > 0 ? deptTeachers : teachers;
  }, [teachers, assignSubject, showAllFaculty]);

  // Eligible Teachers for Create Modal
  const eligibleTeachersForCreate = useMemo(() => {
    if (!createDeptId) return teachers;
    const deptTeachers = teachers.filter(t => t.departmentId === createDeptId);
    return deptTeachers.length > 0 ? deptTeachers : teachers;
  }, [teachers, createDeptId]);

  // Open Create Modal with default Department if available
  const handleOpenCreateModal = () => {
    setCreateDeptId(departments[0]?.id || '');
    const firstClass = classes.find(c => c.departmentId === departments[0]?.id) || classes[0];
    setCreateClassId(firstClass?.id || '');
    setCreateSubjectName('');
    setCreateSubjectCode('');
    setCreateSubjectType('Theory');
    setCreateStatus('Active');
    setCreateCredits(4);
    setCreateWeeklyHours(4);
    setCreateOverview('');
    setCreateTeacherId('');
    setIsCreateModalOpen(true);
  };

  // Submit Create Subject
  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createSubjectName.trim() || !createSubjectCode.trim() || !createDeptId) {
      setFeedback({ type: 'error', message: 'Please fill in all mandatory fields.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await safeFetchJson('/api/subjects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: createSubjectName.trim(),
          code: createSubjectCode.trim(),
          departmentId: createDeptId,
          classSectionId: createClassId,
          subjectType: createSubjectType,
          status: createStatus,
          credits: createCredits,
          lectureHoursPerWeek: createWeeklyHours,
          syllabusOverview: createOverview,
          teacherId: createTeacherId || undefined
        })
      });

      if (res.ok && res.data?.success) {
        setFeedback({ type: 'success', message: `Subject "${createSubjectCode.toUpperCase()}: ${createSubjectName}" created successfully!` });
        setIsCreateModalOpen(false);
        fetchInitialData();
      } else {
        setFeedback({ type: 'error', message: res.data?.message || 'Failed to create subject.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'An error occurred during subject creation.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Edit Modal
  const handleOpenEditModal = (subject: Subject) => {
    setEditingSubject(subject);
    setEditSubjectName(subject.name);
    setEditSubjectCode(subject.code);
    setEditSubjectType(subject.subjectType || 'Theory');
    setEditStatus(subject.status || (subject.isActive !== false ? 'Active' : 'Inactive'));
    setEditCredits(subject.credits || 4);
    setEditWeeklyHours(subject.lectureHoursPerWeek || 4);
    setEditOverview(subject.syllabusOverview || '');
    setIsEditModalOpen(true);
  };

  // Submit Edit Subject
  const handleUpdateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubject) return;

    setIsSubmitting(true);
    try {
      const res = await safeFetchJson(`/api/subjects/${editingSubject.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: editSubjectName.trim(),
          code: editSubjectCode.trim(),
          subjectType: editSubjectType,
          status: editStatus,
          credits: editCredits,
          lectureHoursPerWeek: editWeeklyHours,
          syllabusOverview: editOverview
        })
      });

      if (res.ok && res.data?.success) {
        setFeedback({ type: 'success', message: `Subject "${editSubjectCode.toUpperCase()}" updated successfully!` });
        setIsEditModalOpen(false);
        fetchInitialData();
      } else {
        setFeedback({ type: 'error', message: res.data?.message || 'Failed to update subject.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error updating subject.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle Active / Inactive Status
  const handleToggleStatus = async (subject: Subject) => {
    const currentStatus = subject.status || (subject.isActive !== false ? 'Active' : 'Inactive');
    const newStatus: SubjectStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';

    try {
      const res = await safeFetchJson(`/api/subjects/${subject.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok && res.data?.success) {
        setFeedback({ type: 'success', message: `Subject status changed to ${newStatus}.` });
        fetchInitialData();
      } else {
        setFeedback({ type: 'error', message: res.data?.message || 'Failed to update status.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error changing subject status.' });
    }
  };

  // Open Assign Teacher Modal
  const handleOpenAssignModal = (subject: Subject) => {
    setAssignSubject(subject);
    setSelectedTeacherId(subject.assignedTeacherId || '');
    setAssignedHours(subject.lectureHoursPerWeek || 4);
    setShowAllFaculty(false);
    setIsAssignModalOpen(true);
  };

  // Submit Teacher Assignment
  const handleSaveTeacherAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignSubject || !selectedTeacherId) {
      setFeedback({ type: 'error', message: 'Please select a teacher to assign.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await safeFetchJson(`/api/subjects/${assignSubject.id}/assign-teacher`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          teacherId: selectedTeacherId,
          classSectionId: assignSubject.classSectionId,
          assignedHours,
          academicYear: '2025-2026'
        })
      });

      if (res.ok && res.data?.success) {
        setFeedback({ type: 'success', message: res.data.message || 'Teacher assigned successfully!' });
        setIsAssignModalOpen(false);
        fetchInitialData();
      } else {
        setFeedback({ type: 'error', message: res.data?.message || 'Failed to assign teacher.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error assigning teacher.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Remove Teacher Assignment
  const handleRemoveTeacherAssignment = async (subject: Subject) => {
    if (!window.confirm(`Are you sure you want to remove the assigned teacher from "${subject.code}: ${subject.name}"?`)) {
      return;
    }

    try {
      const res = await safeFetchJson(`/api/subjects/${subject.id}/assign-teacher`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok && res.data?.success) {
        setFeedback({ type: 'success', message: 'Teacher assignment removed successfully.' });
        if (isAssignModalOpen) setIsAssignModalOpen(false);
        fetchInitialData();
      } else {
        setFeedback({ type: 'error', message: res.data?.message || 'Failed to remove assignment.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error removing teacher assignment.' });
    }
  };

  // Delete Subject
  const handleDeleteSubject = async (subject: Subject) => {
    if (!window.confirm(`Are you sure you want to permanently delete subject "${subject.code} - ${subject.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await safeFetchJson(`/api/subjects/${subject.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok && res.data?.success) {
        setFeedback({ type: 'success', message: `Subject "${subject.code}" deleted successfully.` });
        fetchInitialData();
      } else {
        setFeedback({ type: 'error', message: res.data?.message || 'Failed to delete subject.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error deleting subject.' });
    }
  };

  // Metrics
  const stats = useMemo(() => {
    const total = subjects.length;
    const theory = subjects.filter(s => (s.subjectType || 'Theory') === 'Theory').length;
    const practical = subjects.filter(s => s.subjectType === 'Practical').length;
    const active = subjects.filter(s => (s.status || (s.isActive !== false ? 'Active' : 'Inactive')) === 'Active').length;
    const unassigned = subjects.filter(s => !s.assignedTeacherId).length;
    return { total, theory, practical, active, unassigned };
  }, [subjects]);

  return (
    <div className="space-y-6">
      {/* Top Banner & Action Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/80 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Academic Curriculum & Faculty Allocation Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Subject Management & Creation
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              Create, configure, and manage institutional subjects across departments, classes, and sections. Assign eligible faculty instructors with real-time timetable synchronization.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={fetchInitialData}
              disabled={isLoading}
              className="p-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl transition-all shadow-xs"
              title="Refresh Subject Catalog"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>

            {['ADMIN', 'ACADEMIC_INCHARGE'].includes(user?.role || '') && (
              <button
                onClick={handleOpenCreateModal}
                className="px-5 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold text-xs sm:text-sm rounded-2xl shadow-lg shadow-indigo-500/25 transition-all flex items-center space-x-2.5 active:scale-95"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Create Subject</span>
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
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Total Subjects</span>
            <BookOpen className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.total}</div>
          <div className="text-[10px] text-slate-400 font-medium mt-1">Across all programs</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Theory Courses</span>
            <Building2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.theory}</div>
          <div className="text-[10px] text-blue-500 font-medium mt-1">Lecture based</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Practical Labs</span>
            <Award className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.practical}</div>
          <div className="text-[10px] text-teal-500 font-medium mt-1">Lab / Hands-on</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Active Status</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{stats.active}</div>
          <div className="text-[10px] text-emerald-500 font-medium mt-1">Ready for scheduling</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Unassigned Faculty</span>
            <UserMinus className="w-4 h-4 text-amber-600" />
          </div>
          <div className={`text-2xl font-black ${stats.unassigned > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-white'}`}>
            {stats.unassigned}
          </div>
          <div className="text-[10px] text-amber-500 font-medium mt-1">Requires teacher allocation</div>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Live Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by subject code, subject name, faculty name, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2 text-xs font-bold text-slate-500 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
            <span>Filters ({filteredSubjects.length} of {subjects.length} results)</span>
          </div>
        </div>

        {/* Cascading Filter Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          {/* Department Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Department</label>
            <select
              value={selectedDeptFilter}
              onChange={(e) => {
                setSelectedDeptFilter(e.target.value);
                setSelectedClassFilter('ALL');
                setSelectedSectionFilter('ALL');
              }}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-200 font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
              ))}
            </select>
          </div>

          {/* Class Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Class / Program</label>
            <select
              value={selectedClassFilter}
              onChange={(e) => {
                setSelectedClassFilter(e.target.value);
                setSelectedSectionFilter('ALL');
              }}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-200 font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Classes</option>
              {availableClassesForFilter.map((c) => (
                <option key={c.id} value={c.id}>{c.className}</option>
              ))}
            </select>
          </div>

          {/* Section Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Class Section</label>
            <select
              value={selectedSectionFilter}
              onChange={(e) => setSelectedSectionFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-200 font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Sections</option>
              {availableSectionsForFilter.map((sec) => (
                <option key={sec} value={sec}>Section {sec}</option>
              ))}
            </select>
          </div>

          {/* Subject Type Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Subject Type</label>
            <select
              value={selectedTypeFilter}
              onChange={(e) => setSelectedTypeFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-200 font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Types</option>
              <option value="Theory">Theory</option>
              <option value="Practical">Practical</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Status</label>
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-200 font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Subjects Table View */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Course Catalog & Section Allocations
              </h3>
              <p className="text-[11px] text-slate-400">
                Displaying {filteredSubjects.length} subject configurations
              </p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-semibold text-slate-500">Loading subjects and section allocations...</p>
          </div>
        ) : filteredSubjects.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">No subjects found matching your query</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Try adjusting your search filters or click "Create Subject" to register a new course for a class section.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-4 pl-6">Subject Code</th>
                  <th className="p-4">Subject Name</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Class & Section</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Assigned Teacher</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-200">
                {filteredSubjects.map((s) => {
                  const subjectType = s.subjectType || 'Theory';
                  const status = s.status || (s.isActive !== false ? 'Active' : 'Inactive');
                  const isActive = status === 'Active';

                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      {/* Subject Code */}
                      <td className="p-4 pl-6 font-mono font-extrabold text-indigo-600 dark:text-indigo-400">
                        <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/70 rounded-lg border border-indigo-100 dark:border-indigo-900">
                          {s.code}
                        </span>
                      </td>

                      {/* Subject Name */}
                      <td className="p-4">
                        <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                          {s.name}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center space-x-2 mt-0.5">
                          <span>{s.credits} Credits</span>
                          <span>•</span>
                          <span>{s.lectureHoursPerWeek} hrs/week</span>
                        </div>
                      </td>

                      {/* Department */}
                      <td className="p-4 text-slate-600 dark:text-slate-300">
                        <span className="font-semibold">{s.departmentName || 'General Dept'}</span>
                      </td>

                      {/* Class & Section */}
                      <td className="p-4">
                        {s.className ? (
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">{s.className}</span>
                            {s.section && (
                              <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-[10px] font-bold text-slate-600 dark:text-slate-300">
                                Sec {s.section}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic text-sm">All Classes</span>
                        )}
                        {s.programName && (
                          <div className="text-[11px] text-slate-500 mt-1">{s.programName}</div>
                        )}
                      </td>

                      {/* Subject Type */}
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide border ${
                            subjectType === 'Practical'
                              ? 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/80 dark:text-teal-300 dark:border-teal-800'
                              : subjectType === 'Other'
                              ? 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-800'
                              : 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-800'
                          }`}
                        >
                          {subjectType}
                        </span>
                      </td>

                      {/* Assigned Teacher */}
                      <td className="p-4">
                        {s.assignedTeacherName ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                              {s.assignedTeacherName.charAt(0)}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white leading-tight">
                                {s.assignedTeacherName}
                              </div>
                              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center space-x-1">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Assigned</span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="inline-flex items-center space-x-1 px-2.5 py-1 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded-lg text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                            <AlertCircle className="w-3 h-3" />
                            <span>Unassigned</span>
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <button
                          onClick={() => handleToggleStatus(s)}
                          title={`Click to ${isActive ? 'Deactivate' : 'Activate'}`}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase transition-all flex items-center space-x-1 cursor-pointer border ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800'
                              : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                          <span>{status}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleOpenAssignModal(s)}
                            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:hover:bg-indigo-900 dark:text-indigo-300 rounded-xl font-bold text-[11px] transition-all flex items-center space-x-1 border border-indigo-200 dark:border-indigo-800 shadow-2xs"
                            title="Assign or change teacher"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>{s.assignedTeacherId ? 'Change Faculty' : 'Assign Faculty'}</span>
                          </button>

                          <button
                            onClick={() => handleOpenEditModal(s)}
                            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                            title="Edit Subject"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          {['ADMIN', 'ACADEMIC_INCHARGE'].includes(user?.role || '') && (
                            <button
                              onClick={() => handleDeleteSubject(s)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-all"
                              title="Delete Subject"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE SUBJECT MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-xl p-6 sm:p-8 space-y-6 my-8 animate-scaleIn">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Create New Subject</h3>
                  <p className="text-[11px] text-slate-400 font-medium">Add curriculum subject to department class section</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubject} className="space-y-4">
              {/* Department Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Department <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={createDeptId}
                  onChange={(e) => {
                    const newDept = e.target.value;
                    setCreateDeptId(newDept);
                    const matchingClass = classes.find(c => c.departmentId === newDept);
                    setCreateClassId(matchingClass?.id || '');
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="" disabled>Select Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                  ))}
                </select>
              </div>

              {/* Class & Section Cascading Dropdown */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Class & Section <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <select
                  value={createClassId}
                  onChange={(e) => setCreateClassId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select Class Section (Optional)</option>
                  {availableClassesForCreate.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.className} (Section {c.section})
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-400 mt-1">
                  Master data class sections for this department. Subjects can exist independently for Section A, Section B, etc.
                </p>
              </div>

              {/* Subject Code & Name */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Subject Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CS-405"
                    value={createSubjectCode}
                    onChange={(e) => setCreateSubjectCode(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-mono font-bold uppercase focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Subject Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cloud Computing Architecture"
                    value={createSubjectName}
                    onChange={(e) => setCreateSubjectName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Type, Status, Credits, Hours */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Subject Type</label>
                  <select
                    value={createSubjectType}
                    onChange={(e) => setCreateSubjectType(e.target.value as SubjectType)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-semibold"
                  >
                    <option value="Theory">Theory</option>
                    <option value="Practical">Practical</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Status</label>
                  <select
                    value={createStatus}
                    onChange={(e) => setCreateStatus(e.target.value as SubjectStatus)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-semibold"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Credits</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={createCredits}
                    onChange={(e) => setCreateCredits(parseInt(e.target.value) || 4)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Weekly Hours</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={createWeeklyHours}
                    onChange={(e) => setCreateWeeklyHours(parseInt(e.target.value) || 4)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold"
                  />
                </div>
              </div>

              {/* Optional Teacher Assignment on Creation */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Assign Teacher (Optional)
                </label>
                <select
                  value={createTeacherId}
                  onChange={(e) => setCreateTeacherId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Assign Later --</option>
                  {eligibleTeachersForCreate.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.employeeId || 'Faculty'}) - {t.departmentName || 'General'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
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
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Saving to Database...</span>
                    </>
                  ) : (
                    <span>Create Subject</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT SUBJECT MODAL */}
      {isEditModalOpen && editingSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-lg p-6 sm:p-8 space-y-6 animate-scaleIn">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-2xl bg-indigo-600 text-white flex items-center justify-center">
                  <Edit className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Edit Subject Details</h3>
                  <p className="text-[11px] text-slate-400">{editingSubject.className || 'Class Section'}</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubject} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Subject Code</label>
                <input
                  type="text"
                  required
                  value={editSubjectCode}
                  onChange={(e) => setEditSubjectCode(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Subject Name</label>
                <input
                  type="text"
                  required
                  value={editSubjectName}
                  onChange={(e) => setEditSubjectName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Subject Type</label>
                  <select
                    value={editSubjectType}
                    onChange={(e) => setEditSubjectType(e.target.value as SubjectType)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-semibold"
                  >
                    <option value="Theory">Theory</option>
                    <option value="Practical">Practical</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as SubjectStatus)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-semibold"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Credits</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={editCredits}
                    onChange={(e) => setEditCredits(parseInt(e.target.value) || 4)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Weekly Hours</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={editWeeklyHours}
                    onChange={(e) => setEditWeeklyHours(parseInt(e.target.value) || 4)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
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
                  {isSubmitting ? 'Saving...' : 'Update Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ASSIGN / CHANGE TEACHER MODAL */}
      {isAssignModalOpen && assignSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-lg p-6 sm:p-8 space-y-6 animate-scaleIn">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-md shadow-teal-600/20">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    {assignSubject.assignedTeacherId ? 'Change Faculty Assignment' : 'Assign Faculty Instructor'}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-medium">Department → Class → Section → Subject → Teacher</p>
                </div>
              </div>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Subject Context Info Box */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950 rounded">
                  {assignSubject.code}
                </span>
                <span className="font-bold text-slate-500">
                  Section {assignSubject.section || 'A'}
                </span>
              </div>
              <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                {assignSubject.name}
              </div>
              <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                Department: <span className="font-bold text-slate-700 dark:text-slate-300">{assignSubject.departmentName}</span> • Class: <span className="font-bold text-slate-700 dark:text-slate-300">{assignSubject.className}</span>
              </div>

              {assignSubject.assignedTeacherName && (
                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Current Instructor:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    {assignSubject.assignedTeacherName}
                  </span>
                </div>
              )}
            </div>

            <form onSubmit={handleSaveTeacherAssignment} className="space-y-4">
              {/* Teacher Selector */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Select Faculty Instructor <span className="text-rose-500">*</span>
                  </label>
                  <label className="flex items-center space-x-1 text-[10px] text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showAllFaculty}
                      onChange={(e) => setShowAllFaculty(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-0"
                    />
                    <span>Show all departments</span>
                  </label>
                </div>

                <select
                  required
                  value={selectedTeacherId}
                  onChange={(e) => setSelectedTeacherId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="" disabled>-- Select Faculty Member --</option>
                  {eligibleTeachersForAssignment.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.employeeId || 'Faculty'}) - Dept: {t.departmentName || 'General'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Weekly Assigned Hours */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Weekly Allocated Hours
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={assignedHours}
                  onChange={(e) => setAssignedHours(parseInt(e.target.value) || 4)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                {assignSubject.assignedTeacherId ? (
                  <button
                    type="button"
                    onClick={() => handleRemoveTeacherAssignment(assignSubject)}
                    className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:hover:bg-rose-900 dark:text-rose-300 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 border border-rose-200 dark:border-rose-800"
                  >
                    <UserMinus className="w-3.5 h-3.5" />
                    <span>Remove Assignment</span>
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsAssignModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/30 transition-all flex items-center space-x-2 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span>Saving...</span>
                    ) : (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Confirm Assignment</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
