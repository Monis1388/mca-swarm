import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { TeacherRoleAssignment, TeacherType } from '../../types/auth';
import { Department } from '../../types/academic';
import {
  Users,
  Award,
  ShieldCheck,
  UserCheck,
  UserCheck2,
  Plus,
  Trash2,
  Edit,
  Search,
  Filter,
  CheckCircle2,
  Building2,
  GraduationCap,
  X,
  AlertCircle,
  Clock,
  Sparkles,
  BookOpen,
  Briefcase,
  Layers,
  HelpCircle,
  Tag,
  Calendar
} from 'lucide-react';
import { safeFetchJson } from '../../utils/api';

const COMMON_ROLE_SUGGESTIONS = [
  'Paper Incharge',
  'Hackathon Incharge',
  'Exam Incharge',
  'Cultural Activity Incharge',
  'Sports Incharge',
  'Lab Incharge',
  'Placement Coordinator',
  'Discipline Incharge',
  'Student Welfare Coordinator',
  'Alumni Relations Incharge',
  'Industry Collaboration Incharge',
  'Project Exhibition Coordinator'
];

export const TeacherRoleAssignmentModule: React.FC = () => {
  const { user, token } = useAuth();

  // Data state
  const [assignments, setAssignments] = useState<TeacherRoleAssignment[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [eligibleTeachers, setEligibleTeachers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isTeachersLoading, setIsTeachersLoading] = useState<boolean>(false);

  // Table Filters & Search
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('ALL');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('ALL');
  const [academicYearFilter, setAcademicYearFilter] = useState<string>('2026-2027');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Assign Role Modal State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [modalDeptId, setModalDeptId] = useState<string>('');
  const [modalTeacherType, setModalTeacherType] = useState<TeacherType>('Subject Teacher');
  const [modalTeacherId, setModalTeacherId] = useState<string>('');
  const [modalRoleName, setModalRoleName] = useState<string>('');
  const [modalAcademicYear, setModalAcademicYear] = useState<string>('2026-2027');
  const [modalNotes, setModalNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Edit Role Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [editingAssignment, setEditingAssignment] = useState<TeacherRoleAssignment | null>(null);
  const [editRoleName, setEditRoleName] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');
  const [editStatus, setEditStatus] = useState<'ACTIVE' | 'REVOKED'>('ACTIVE');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Delete Confirmation Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [deletingAssignment, setDeletingAssignment] = useState<TeacherRoleAssignment | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Determine user's assigned department ID for HOD
  const userHodDeptId = useMemo(() => {
    if (user?.role === 'HOD') {
      const match = departments.find(
        d =>
          (user.departmentId && (d.id === user.departmentId || String((d as any)._id) === user.departmentId)) ||
          (user.departmentName && d.name && d.name.trim().toLowerCase() === user.departmentName.trim().toLowerCase())
      );
      return match ? match.id : user.departmentId || '';
    }
    return '';
  }, [user, departments]);

  // Initial Data Fetching
  useEffect(() => {
    fetchDepartments();
  }, [token]);

  useEffect(() => {
    fetchAssignments();
  }, [selectedDeptFilter, selectedTypeFilter, academicYearFilter, token]);

  // Load eligible teachers whenever modal department or teacher type changes
  useEffect(() => {
    if (isAssignModalOpen && modalDeptId) {
      fetchEligibleTeachers(modalDeptId, modalTeacherType);
    }
  }, [modalDeptId, modalTeacherType, isAssignModalOpen]);

  const fetchDepartments = async () => {
    try {
      const res = await safeFetchJson('/api/departments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok && res.data?.departments) {
        setDepartments(res.data.departments);
        // If HOD, default the table filter to their department
        if (user?.role === 'HOD') {
          const dept = res.data.departments.find(
            (d: any) =>
              (user.departmentId && (d.id === user.departmentId || String(d._id) === user.departmentId)) ||
              (user.departmentName && d.name && d.name.trim().toLowerCase() === user.departmentName.trim().toLowerCase())
          );
          if (dept) {
            setSelectedDeptFilter(dept.id);
          }
        }
      }
    } catch (err) {
      console.error('Error fetching departments:', err);
    }
  };

  const fetchAssignments = async () => {
    setIsLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (selectedDeptFilter !== 'ALL') queryParams.append('departmentId', selectedDeptFilter);
      if (selectedTypeFilter !== 'ALL') queryParams.append('teacherType', selectedTypeFilter);
      if (academicYearFilter !== 'ALL') queryParams.append('academicYear', academicYearFilter);

      const res = await safeFetchJson(`/api/teacher-roles/assignments?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok && res.data?.success) {
        setAssignments(res.data.assignments || []);
      } else {
        console.error('Failed to fetch assignments:', res.data?.message);
      }
    } catch (err) {
      console.error('Fetch assignments error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEligibleTeachers = async (deptId: string, type: TeacherType) => {
    if (!deptId) return;
    setIsTeachersLoading(true);
    setEligibleTeachers([]);
    try {
      const res = await safeFetchJson(
        `/api/teacher-roles/eligible-teachers?departmentId=${encodeURIComponent(deptId)}&teacherType=${encodeURIComponent(type)}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (res.ok && res.data?.success) {
        setEligibleTeachers(res.data.teachers || []);
      } else {
        setEligibleTeachers([]);
      }
    } catch (err) {
      console.error('Fetch eligible teachers error:', err);
      setEligibleTeachers([]);
    } finally {
      setIsTeachersLoading(false);
    }
  };

  // Open Assign Modal with preselected department based on user permissions
  const openAssignModal = () => {
    setFormError(null);
    setModalRoleName('');
    setModalTeacherId('');
    setModalNotes('');
    setModalTeacherType('Subject Teacher');
    setModalAcademicYear('2026-2027');

    if (user?.role === 'HOD') {
      const hodDept = departments.find(
        d =>
          (user.departmentId && (d.id === user.departmentId || String((d as any)._id) === user.departmentId)) ||
          (user.departmentName && d.name && d.name.trim().toLowerCase() === user.departmentName.trim().toLowerCase())
      );
      const targetDeptId = hodDept ? hodDept.id : user.departmentId || '';
      setModalDeptId(targetDeptId);
      if (targetDeptId) {
        fetchEligibleTeachers(targetDeptId, 'Subject Teacher');
      }
    } else {
      // Default to first available department or selected filter
      const defaultDept = selectedDeptFilter !== 'ALL' ? selectedDeptFilter : departments[0]?.id || '';
      setModalDeptId(defaultDept);
      if (defaultDept) {
        fetchEligibleTeachers(defaultDept, 'Subject Teacher');
      }
    }

    setIsAssignModalOpen(true);
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!modalDeptId) {
      setFormError('Please select a department.');
      return;
    }
    if (!modalTeacherId) {
      setFormError('Please select a teacher from the list.');
      return;
    }
    if (!modalRoleName.trim()) {
      setFormError('Please enter a custom role / responsibility name.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await safeFetchJson('/api/teacher-roles/assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          teacherId: modalTeacherId,
          teacherType: modalTeacherType,
          departmentId: modalDeptId,
          roleName: modalRoleName.trim(),
          academicYear: modalAcademicYear,
          notes: modalNotes.trim()
        })
      });

      if (res.ok && res.data?.success) {
        showToast(res.data.message || 'Teacher role assigned successfully!', 'success');
        setIsAssignModalOpen(false);
        fetchAssignments();
      } else {
        setFormError(res.data?.message || 'Failed to assign role to teacher.');
      }
    } catch (err: any) {
      setFormError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Edit Modal
  const openEditModal = (assignment: TeacherRoleAssignment) => {
    setEditingAssignment(assignment);
    setEditRoleName(assignment.roleName);
    setEditNotes(assignment.notes || '');
    setEditStatus(assignment.status || 'ACTIVE');
    setEditError(null);
    setIsEditModalOpen(true);
  };

  const handleUpdateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAssignment) return;
    setEditError(null);

    if (!editRoleName.trim()) {
      setEditError('Role name cannot be empty.');
      return;
    }

    setIsUpdating(true);
    try {
      const res = await safeFetchJson(`/api/teacher-roles/${editingAssignment.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          roleName: editRoleName.trim(),
          notes: editNotes.trim(),
          status: editStatus
        })
      });

      if (res.ok && res.data?.success) {
        showToast('Teacher role assignment updated successfully!', 'success');
        setIsEditModalOpen(false);
        fetchAssignments();
      } else {
        setEditError(res.data?.message || 'Failed to update role assignment.');
      }
    } catch (err: any) {
      setEditError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Open Delete Modal
  const openDeleteModal = (assignment: TeacherRoleAssignment) => {
    setDeletingAssignment(assignment);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteAssignment = async () => {
    if (!deletingAssignment) return;
    setIsDeleting(true);
    try {
      const res = await safeFetchJson(`/api/teacher-roles/${deletingAssignment.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.ok && res.data?.success) {
        showToast(res.data.message || 'Role assignment removed successfully.', 'success');
        setIsDeleteModalOpen(false);
        fetchAssignments();
      } else {
        showToast(res.data?.message || 'Failed to remove role assignment.', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error deleting role assignment.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered assignments for display based on search input
  const filteredAssignments = useMemo(() => {
    return assignments.filter((item) => {
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      return (
        item.teacherName?.toLowerCase().includes(term) ||
        item.roleName?.toLowerCase().includes(term) ||
        item.departmentName?.toLowerCase().includes(term) ||
        item.teacherType?.toLowerCase().includes(term) ||
        item.assignedByName?.toLowerCase().includes(term)
      );
    });
  }, [assignments, searchTerm]);

  // Statistics calculation
  const stats = useMemo(() => {
    const totalRoles = assignments.length;
    const subjectTeacherRoles = assignments.filter((a) => a.teacherType === 'Subject Teacher').length;
    const classTeacherRoles = assignments.filter((a) => a.teacherType === 'Class Teacher').length;
    const uniqueDepts = new Set(assignments.map((a) => a.departmentId)).size;

    return { totalRoles, subjectTeacherRoles, classTeacherRoles, uniqueDepts };
  }, [assignments]);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center space-x-3 px-5 py-3 rounded-xl shadow-2xl text-sm font-medium border transition-all animate-bounce ${
            toastMessage.type === 'success'
              ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500/30'
              : 'bg-rose-950/90 text-rose-200 border-rose-500/30'
          }`}
        >
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/20 p-6 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                FACULTY RESPONSIBILITY DELEGATION
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                AY 2026-2027
              </span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <UserCheck2 className="w-7 h-7 text-indigo-400" />
              Teacher Assign Role
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl">
              Assign additional, custom responsibilities (such as Paper Incharge, Hackathon Incharge, Exam Incharge, Cultural Activity Incharge, Sports Incharge) to existing Subject Teachers and Class Teachers without altering their core teaching workload.
            </p>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <button
              onClick={openAssignModal}
              className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 transition-all cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Assign New Role</span>
            </button>
          </div>
        </div>
      </div>

      {/* Key Metric Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex items-center space-x-4 shadow-sm backdrop-blur-sm">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Total Assigned Roles</p>
            <p className="text-2xl font-black text-white">{stats.totalRoles}</p>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex items-center space-x-4 shadow-sm backdrop-blur-sm">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Subject Teacher Roles</p>
            <p className="text-2xl font-black text-white">{stats.subjectTeacherRoles}</p>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex items-center space-x-4 shadow-sm backdrop-blur-sm">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Class Teacher Roles</p>
            <p className="text-2xl font-black text-white">{stats.classTeacherRoles}</p>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex items-center space-x-4 shadow-sm backdrop-blur-sm">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Active Departments</p>
            <p className="text-2xl font-black text-white">{stats.uniqueDepts}</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Department Filter (Admin & Academic Incharge can select; HOD locked to their dept) */}
          <div className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-slate-400" />
            <select
              value={selectedDeptFilter}
              onChange={(e) => setSelectedDeptFilter(e.target.value)}
              disabled={user?.role === 'HOD'}
              className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {user?.role !== 'HOD' && <option value="ALL">All Departments</option>}
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name} ({dept.code})
                </option>
              ))}
            </select>
          </div>

          {/* Teacher Type Filter */}
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-slate-400" />
            <select
              value={selectedTypeFilter}
              onChange={(e) => setSelectedTypeFilter(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="ALL">All Teacher Types</option>
              <option value="Subject Teacher">Subject Teacher</option>
              <option value="Class Teacher">Class Teacher</option>
            </select>
          </div>

          {/* Academic Year Filter */}
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <select
              value={academicYearFilter}
              onChange={(e) => setAcademicYearFilter(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="2026-2027">AY 2026-2027</option>
              <option value="2025-2026">AY 2025-2026</option>
              <option value="ALL">All Academic Years</option>
            </select>
          </div>
        </div>

        {/* Search input */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search teacher, role, dept..."
            className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Role Management Data Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Briefcase className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-bold text-white tracking-tight">Active Faculty Role Assignments</h2>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-800 text-slate-400 border border-slate-700">
              {filteredAssignments.length} Records
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-semibold tracking-wider uppercase text-[10px]">
                <th className="py-3 px-4">Teacher Name</th>
                <th className="py-3 px-4">Teacher Type</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4">Assigned By</th>
                <th className="py-3 px-4">Assigned Date</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                      <p className="text-xs font-semibold">Loading teacher role assignments...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredAssignments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-3 max-w-sm mx-auto">
                      <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-500">
                        <Award className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-bold text-slate-300">No Teacher Role Assignments Found</p>
                      <p className="text-xs text-slate-500">
                        {searchTerm
                          ? 'No assignments match your search query. Try clearing filters.'
                          : 'No custom responsibilities have been assigned yet. Click "Assign New Role" to appoint teachers.'}
                      </p>
                      <button
                        onClick={openAssignModal}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                      >
                        Assign Role Now
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredAssignments.map((assignment) => (
                  <tr key={assignment.id} className="hover:bg-slate-800/40 transition-colors group">
                    {/* Teacher Name */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                          {assignment.teacherName ? assignment.teacherName.charAt(0).toUpperCase() : 'T'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-100">{assignment.teacherName}</p>
                          {assignment.teacherEmail && (
                            <p className="text-[11px] text-slate-400">{assignment.teacherEmail}</p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Teacher Type */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          assignment.teacherType === 'Class Teacher'
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                            : 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                        }`}
                      >
                        {assignment.teacherType === 'Class Teacher' ? (
                          <GraduationCap className="w-3 h-3" />
                        ) : (
                          <BookOpen className="w-3 h-3" />
                        )}
                        {assignment.teacherType}
                      </span>
                    </td>

                    {/* Department */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-1.5 text-slate-300 font-medium">
                        <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="truncate max-w-[180px]">{assignment.departmentName}</span>
                      </div>
                    </td>

                    {/* Assigned Role */}
                    <td className="py-3.5 px-4">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/30 font-extrabold text-xs shadow-sm">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{assignment.roleName}</span>
                      </div>
                      {assignment.notes && (
                        <p className="text-[10px] text-slate-400 mt-1 italic line-clamp-1 max-w-[200px]" title={assignment.notes}>
                          Note: {assignment.notes}
                        </p>
                      )}
                    </td>

                    {/* Assigned By */}
                    <td className="py-3.5 px-4">
                      <div className="text-slate-300">
                        <p className="font-semibold text-slate-200">{assignment.assignedByName}</p>
                        <span className="text-[10px] text-indigo-400 font-bold tracking-wider uppercase">
                          {assignment.assignedByRole?.replace('_', ' ')}
                        </span>
                      </div>
                    </td>

                    {/* Assigned Date */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-1 text-slate-400 text-[11px]">
                        <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>{assignment.assignedAt ? new Date(assignment.assignedAt).toLocaleDateString() : 'N/A'}</span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide uppercase border ${
                          assignment.status === 'ACTIVE'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}
                      >
                        {assignment.status || 'ACTIVE'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => openEditModal(assignment)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                          title="Edit Role"
                        >
                          <Edit className="w-3.5 h-3.5 text-indigo-400" />
                        </button>
                        <button
                          onClick={() => openDeleteModal(assignment)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                          title="Delete / Remove Role"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* -------------------------------------------------------------------------
          MODAL: ASSIGN ROLE TO TEACHER
      ------------------------------------------------------------------------- */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <UserCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Assign Role to Teacher</h3>
                  <p className="text-xs text-slate-400">Delegate custom additional responsibilities</p>
                </div>
              </div>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateAssignment} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              {formError && (
                <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 flex items-start space-x-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                  <span className="font-semibold">{formError}</span>
                </div>
              )}

              {/* Step 1: Department Selection */}
              <div>
                <label className="block text-slate-300 font-bold mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                    1. Select Department <span className="text-rose-400">*</span>
                  </span>
                  {user?.role === 'HOD' && (
                    <span className="text-[10px] text-amber-400 font-bold">Locked to your department</span>
                  )}
                </label>
                <select
                  value={modalDeptId}
                  onChange={(e) => {
                    setModalDeptId(e.target.value);
                    setModalTeacherId('');
                  }}
                  disabled={user?.role === 'HOD'}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-200 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none disabled:opacity-60"
                  required
                >
                  <option value="">-- Choose Department --</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 2: Teacher Type Selection */}
              <div>
                <label className="block text-slate-300 font-bold mb-1.5 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-indigo-400" />
                  2. Select Teacher Type <span className="text-rose-400">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setModalTeacherType('Subject Teacher');
                      setModalTeacherId('');
                    }}
                    className={`flex items-center justify-center space-x-2 p-3 rounded-xl border font-bold transition-all cursor-pointer ${
                      modalTeacherType === 'Subject Teacher'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300 shadow-md'
                        : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Subject Teacher</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setModalTeacherType('Class Teacher');
                      setModalTeacherId('');
                    }}
                    className={`flex items-center justify-center space-x-2 p-3 rounded-xl border font-bold transition-all cursor-pointer ${
                      modalTeacherType === 'Class Teacher'
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 shadow-md'
                        : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>Class Teacher</span>
                  </button>
                </div>
              </div>

              {/* Step 3: Teacher Selection */}
              <div>
                <label className="block text-slate-300 font-bold mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                    3. Select Teacher <span className="text-rose-400">*</span>
                  </span>
                  {isTeachersLoading && (
                    <span className="text-[10px] text-indigo-400 flex items-center gap-1 font-semibold">
                      <div className="w-2.5 h-2.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                      Loading teachers...
                    </span>
                  )}
                </label>
                <select
                  value={modalTeacherId}
                  onChange={(e) => setModalTeacherId(e.target.value)}
                  disabled={!modalDeptId || isTeachersLoading}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-200 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none disabled:opacity-50"
                  required
                >
                  <option value="">
                    {!modalDeptId
                      ? '-- First Select a Department --'
                      : eligibleTeachers.length === 0
                      ? `-- No ${modalTeacherType}s found in this department --`
                      : `-- Choose ${modalTeacherType} (${eligibleTeachers.length} available) --`}
                  </option>
                  {eligibleTeachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.email || t.employeeId || 'Faculty'}){' '}
                      {t.assignedCustomRoles?.length > 0
                        ? `[Active Roles: ${t.assignedCustomRoles.join(', ')}]`
                        : ''}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Only teachers belonging strictly to the selected department are shown.
                </p>
              </div>

              {/* Step 4: Custom Role / Responsibility (MANUAL TEXT ENTRY) */}
              <div>
                <label className="block text-slate-300 font-bold mb-1.5 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-indigo-400" />
                  4. Custom Role / Responsibility Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={modalRoleName}
                  onChange={(e) => setModalRoleName(e.target.value)}
                  placeholder="e.g. Paper Incharge, Hackathon Incharge, Exam Incharge..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 font-bold text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  required
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Manual text entry allowed: Type any custom responsibility title.
                </p>

                {/* Quick Suggestion Chips */}
                <div className="mt-2.5">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
                    Quick Suggestions (Click to fill):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {COMMON_ROLE_SUGGESTIONS.map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => setModalRoleName(sug)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                          modalRoleName.toLowerCase() === sug.toLowerCase()
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'
                        }`}
                      >
                        + {sug}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Academic Year & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Academic Year
                  </label>
                  <input
                    type="text"
                    value={modalAcademicYear}
                    onChange={(e) => setModalAcademicYear(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1.5 flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                    Notes / Remarks (Optional)
                  </label>
                  <input
                    type="text"
                    value={modalNotes}
                    onChange={(e) => setModalNotes(e.target.value)}
                    placeholder="e.g. For Odd Semester 2026"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="p-4 border-t border-slate-800 flex items-center justify-end space-x-3 bg-slate-950/40 -mx-6 -mb-6 mt-4">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center space-x-2 px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Assigning...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm Role Assignment</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------------------
          MODAL: EDIT ASSIGNED ROLE
      ------------------------------------------------------------------------- */}
      {isEditModalOpen && editingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Edit className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Edit Role Assignment</h3>
                  <p className="text-xs text-slate-400">{editingAssignment.teacherName}</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateAssignment} className="p-5 space-y-4 text-xs">
              {editError && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{editError}</span>
                </div>
              )}

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Teacher:</span>
                  <span className="font-bold text-slate-200">{editingAssignment.teacherName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Type:</span>
                  <span className="font-bold text-slate-200">{editingAssignment.teacherType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Department:</span>
                  <span className="font-bold text-slate-200">{editingAssignment.departmentName}</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Custom Role / Responsibility Name</label>
                <input
                  type="text"
                  value={editRoleName}
                  onChange={(e) => setEditRoleName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-100 font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as 'ACTIVE' | 'REVOKED')}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-200 font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="REVOKED">REVOKED</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Notes / Remarks</label>
                <textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
                />
              </div>

              <div className="p-4 border-t border-slate-800 flex items-center justify-end space-x-3 -mx-5 -mb-5 bg-slate-950/40">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------------------
          MODAL: CONFIRM ROLE REMOVAL / DELETION
      ------------------------------------------------------------------------- */}
      {isDeleteModalOpen && deletingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-white">Remove Role Assignment?</h3>
              <p className="text-xs text-slate-400">
                Are you sure you want to remove the responsibility{' '}
                <span className="font-bold text-amber-300">"{deletingAssignment.roleName}"</span> from{' '}
                <span className="font-bold text-white">{deletingAssignment.teacherName}</span>?
              </p>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>Teacher:</span>
                <span className="font-semibold text-slate-200">{deletingAssignment.teacherName}</span>
              </div>
              <div className="flex justify-between">
                <span>Department:</span>
                <span className="font-semibold text-slate-200">{deletingAssignment.departmentName}</span>
              </div>
              <div className="flex justify-between">
                <span>Role:</span>
                <span className="font-semibold text-amber-300">{deletingAssignment.roleName}</span>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAssignment}
                disabled={isDeleting}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 transition-all cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? 'Removing...' : 'Yes, Remove Role'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
