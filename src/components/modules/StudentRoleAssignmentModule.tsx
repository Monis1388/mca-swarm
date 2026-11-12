import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { StudentRoleAssignment, StudentSpecialRole } from '../../types/auth';
import {
  Users,
  Award,
  ShieldCheck,
  UserCheck,
  Plus,
  Trash2,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  Layers,
  Building2,
  GraduationCap,
  X,
  AlertCircle,
  Clock,
  Sparkles,
  BookOpen,
  Send,
  Flag,
  UserPlus
} from 'lucide-react';

export const StudentRoleAssignmentModule: React.FC = () => {
  const { user, token } = useAuth();

  const [assignments, setAssignments] = useState<StudentRoleAssignment[]>([]);
  const [eligibleStudents, setEligibleStudents] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filters
  const [academicYear, setAcademicYear] = useState<string>('2026-2027');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('ALL');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('ALL');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modal Cascading Selection State (Department -> Class -> Section -> Student)
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [selectedDeptId, setSelectedDeptId] = useState<string>('');
  const [selectedClassKey, setSelectedClassKey] = useState<string>('');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<StudentSpecialRole>('CR');
  const [assignmentNotes, setAssignmentNotes] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Determine allowed roles to assign based on caller role:
  // - Class Teacher: CR, Activity Incharge
  // - Academic Incharge: CR
  // - HOD: Activity Incharge, Program Coordinator
  // - Admin: All
  const allowedRoles: { role: StudentSpecialRole; label: string; description: string }[] = useMemo(() => {
    if (user?.role === 'CLASS_TEACHER') {
      return [
        { role: 'CR', label: 'Class Representative (CR)', description: 'Manages class announcements, reports attendance concerns, and coordinates with Class Teacher.' },
        { role: 'ACTIVITY_INCHARGE', label: 'Activity Incharge', description: 'Coordinates sports, workshops, and extracurricular student participation.' }
      ];
    } else if (user?.role === 'ACADEMIC_INCHARGE') {
      return [
        { role: 'CR', label: 'Class Representative (CR)', description: 'Authorized to appoint Class Representatives across departments and classes.' }
      ];
    } else if (user?.role === 'HOD') {
      return [
        { role: 'ACTIVITY_INCHARGE', label: 'Activity Incharge', description: 'Leads departmental activity organizing teams and student volunteers.' },
        { role: 'PROGRAM_COORDINATOR', label: 'Program Coordinator', description: 'Coordinates departmental student study circles, curriculum milestones, and academic feedback.' }
      ];
    } else {
      return [
        { role: 'CR', label: 'Class Representative (CR)', description: 'Class leader for academic coordination.' },
        { role: 'ACTIVITY_INCHARGE', label: 'Activity Incharge', description: 'Event and activity coordination.' },
        { role: 'PROGRAM_COORDINATOR', label: 'Program Coordinator', description: 'Departmental curriculum and study circle coordinator.' }
      ];
    }
  }, [user?.role]);

  useEffect(() => {
    if (allowedRoles.length > 0) {
      setSelectedRole(allowedRoles[0].role);
    }
  }, [allowedRoles]);

  useEffect(() => {
    fetchAssignments();
    fetchEligibleStudents();
    fetchMetadata();
  }, [academicYear, selectedDeptFilter, selectedClassFilter, token]);

  // When opening modal, initialize default scope based on role
  const openAssignModal = () => {
    setFormError(null);
    setSelectedStudentId('');
    setAssignmentNotes('');

    if (user?.role === 'CLASS_TEACHER') {
      const myClass = classes.find((c) => c.classTeacherId === user.id);
      if (myClass) {
        setSelectedDeptId(myClass.departmentId || '');
        const classKey = myClass.programName && myClass.semesterNumber ? `${myClass.programName} Sem ${myClass.semesterNumber}` : myClass.className;
        setSelectedClassKey(classKey);
        setSelectedSectionId(myClass.id);
      }
    } else if (user?.role === 'HOD') {
      // Resolve HOD department by ID, code, or name
      const matchedDept = departments.find(
        (d) =>
          (user.departmentId && (d.id === user.departmentId || String(d._id) === user.departmentId || d.code === user.departmentId)) ||
          (user.departmentName && d.name && d.name.trim().toLowerCase() === user.departmentName.trim().toLowerCase())
      ) || departments[0];

      const initialDeptId = matchedDept ? (matchedDept.id || String(matchedDept._id)) : (user.departmentId || '');
      setSelectedDeptId(initialDeptId);
      setSelectedClassKey('');
      setSelectedSectionId('');
      if (initialDeptId) {
        fetchEligibleStudents(initialDeptId, '');
      }
    } else {
      setSelectedDeptId('');
      setSelectedClassKey('');
      setSelectedSectionId('');
    }

    setIsAssignModalOpen(true);
  };

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchAssignments = async () => {
    setIsLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (academicYear !== 'ALL') queryParams.append('academicYear', academicYear);
      if (selectedDeptFilter !== 'ALL') queryParams.append('departmentId', selectedDeptFilter);
      if (selectedClassFilter !== 'ALL') queryParams.append('classSectionId', selectedClassFilter);

      const res = await fetch(`/api/student-roles/assignments?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAssignments(data.assignments || []);
      }
    } catch (err) {
      console.error('Error fetching assignments:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEligibleStudents = async (deptId?: string, secId?: string) => {
    try {
      const queryParams = new URLSearchParams();
      if (deptId && deptId !== 'ALL') queryParams.append('departmentId', deptId);
      else if (selectedDeptFilter !== 'ALL') queryParams.append('departmentId', selectedDeptFilter);

      if (secId && secId !== 'ALL') queryParams.append('classSectionId', secId);
      else if (selectedClassFilter !== 'ALL') queryParams.append('classSectionId', selectedClassFilter);

      const res = await fetch(`/api/student-roles/eligible-students?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEligibleStudents(data.students || []);
      }
    } catch (err) {
      console.error('Error fetching eligible students:', err);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [deptRes, classRes] = await Promise.all([
        fetch('/api/departments', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/classes', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      const deptData = await deptRes.json();
      const classData = await classRes.json();

      if (deptRes.ok && deptData.success) setDepartments(deptData.departments || []);
      if (classRes.ok && classData.success) setClasses(classData.classSections || classData.classes || []);
    } catch (err) {
      console.error('Error fetching metadata:', err);
    }
  };

  // Cascading Helpers
  // 1. Available Classes for selected Department
  const availableClassesInDept = useMemo(() => {
    if (!selectedDeptId) return [];
    const selectedDeptObj = departments.find(
      (d) => (d.id && d.id === selectedDeptId) || (d._id && String(d._id) === selectedDeptId)
    );

    const deptClasses = classes.filter((c) => {
      if (c.departmentId === selectedDeptId) return true;
      if (selectedDeptObj) {
        if (c.departmentId === selectedDeptObj.id || c.departmentId === selectedDeptObj.code) return true;
        if (
          selectedDeptObj.code &&
          c.programName &&
          c.programName.trim().toLowerCase() === selectedDeptObj.code.trim().toLowerCase()
        ) {
          return true;
        }
        if (
          c.departmentName &&
          selectedDeptObj.name &&
          c.departmentName.trim().toLowerCase() === selectedDeptObj.name.trim().toLowerCase()
        ) {
          return true;
        }
        if (
          selectedDeptObj.code &&
          c.className &&
          c.className.toLowerCase().includes(selectedDeptObj.code.trim().toLowerCase())
        ) {
          return true;
        }
      }
      return false;
    });

    const uniqueKeys = new Map<string, { key: string; label: string }>();

    deptClasses.forEach((c) => {
      const key =
        c.programName && c.semesterNumber
          ? `${c.programName} Sem ${c.semesterNumber}`
          : c.className
          ? c.className.replace(/\s*Sec\s+[A-Z0-9]+/i, '').trim()
          : c.id;
      const label =
        c.programName && c.semesterNumber
          ? `${c.programName} - Semester ${c.semesterNumber}`
          : c.className
          ? c.className.replace(/\s*Sec\s+[A-Z0-9]+/i, '').trim()
          : key;

      if (!uniqueKeys.has(key)) {
        uniqueKeys.set(key, { key, label });
      }
    });

    return Array.from(uniqueKeys.values());
  }, [classes, selectedDeptId, departments]);

  // 2. Available Sections for selected Class
  const availableSectionsInClass = useMemo(() => {
    if (!selectedDeptId || !selectedClassKey) return [];
    const selectedDeptObj = departments.find(
      (d) => (d.id && d.id === selectedDeptId) || (d._id && String(d._id) === selectedDeptId)
    );

    return classes.filter((c) => {
      const matchDept =
        c.departmentId === selectedDeptId ||
        (selectedDeptObj &&
          (c.departmentId === selectedDeptObj.id ||
            c.departmentId === selectedDeptObj.code ||
            (selectedDeptObj.code &&
              c.programName &&
              c.programName.trim().toLowerCase() === selectedDeptObj.code.trim().toLowerCase()) ||
            (c.departmentName &&
              selectedDeptObj.name &&
              c.departmentName.trim().toLowerCase() === selectedDeptObj.name.trim().toLowerCase()) ||
            (selectedDeptObj.code &&
              c.className &&
              c.className.toLowerCase().includes(selectedDeptObj.code.trim().toLowerCase()))));
      const key =
        c.programName && c.semesterNumber
          ? `${c.programName} Sem ${c.semesterNumber}`
          : c.className
          ? c.className.replace(/\s*Sec\s+[A-Z0-9]+/i, '').trim()
          : c.id;
      return matchDept && key === selectedClassKey;
    });
  }, [classes, selectedDeptId, selectedClassKey, departments]);

  // 3. Available Students for selected Department + Class + Section
  const availableStudentsForModal = useMemo(() => {
    if (user?.role === 'CLASS_TEACHER') {
      return eligibleStudents;
    }
    if (!selectedSectionId) {
      return [];
    }
    return eligibleStudents.filter((s) => s.classSectionId === selectedSectionId);
  }, [eligibleStudents, selectedSectionId, user?.role]);

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (user?.role === 'ACADEMIC_INCHARGE' || user?.role === 'ADMIN') {
      if (!selectedDeptId) {
        setFormError('Please select a Department first.');
        return;
      }
      if (!selectedClassKey) {
        setFormError('Please select a Class.');
        return;
      }
      if (!selectedSectionId) {
        setFormError('Please select a Section.');
        return;
      }
    }

    if (!selectedStudentId) {
      setFormError('Please select an eligible student.');
      return;
    }

    const selectedSecObj = classes.find((c) => c.id === selectedSectionId);

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/student-roles/assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          studentId: selectedStudentId,
          role: selectedRole,
          academicYear,
          departmentId: selectedDeptId || selectedSecObj?.departmentId,
          classSectionId: selectedSectionId,
          section: selectedSecObj?.section,
          notes: assignmentNotes
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message);
        setIsAssignModalOpen(false);
        setSelectedStudentId('');
        setAssignmentNotes('');
        fetchAssignments();
        fetchEligibleStudents();
      } else {
        setFormError(data.message || 'Failed to assign role.');
      }
    } catch (err) {
      setFormError('Network error while assigning student role.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevokeRole = async (assignmentId: string, studentName: string, roleName: string) => {
    if (!window.confirm(`Are you sure you want to revoke the ${roleName} role from ${studentName}?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/student-roles/${assignmentId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message);
        fetchAssignments();
        fetchEligibleStudents();
      } else {
        showToast(data.message || 'Failed to revoke role', 'error');
      }
    } catch (err) {
      showToast('Error revoking student role', 'error');
    }
  };

  // Filtered List
  const filteredAssignments = useMemo(() => {
    return assignments.filter((a) => {
      const matchesRole = selectedRoleFilter === 'ALL' || a.role === selectedRoleFilter;
      const matchesSearch =
        a.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.studentRollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (a.className && a.className.toLowerCase().includes(searchTerm.toLowerCase()));

      return matchesRole && matchesSearch;
    });
  }, [assignments, selectedRoleFilter, searchTerm]);

  // Role Badge Styling
  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'CR':
        return {
          label: 'Class Representative (CR)',
          bg: 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border-blue-300 dark:border-blue-800',
          dot: 'bg-blue-500'
        };
      case 'ACTIVITY_INCHARGE':
        return {
          label: 'Activity Incharge',
          bg: 'bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border-purple-300 dark:border-purple-800',
          dot: 'bg-purple-500'
        };
      case 'PROGRAM_COORDINATOR':
        return {
          label: 'Program Coordinator',
          bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
          dot: 'bg-emerald-500'
        };
      default:
        return {
          label: role,
          bg: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300',
          dot: 'bg-slate-500'
        };
    }
  };

  // Metrics
  const crCount = assignments.filter((a) => a.role === 'CR').length;
  const activityCount = assignments.filter((a) => a.role === 'ACTIVITY_INCHARGE').length;
  const progCoordCount = assignments.filter((a) => a.role === 'PROGRAM_COORDINATOR').length;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold flex items-center space-x-2 animate-slide-in ${
            toastMessage.type === 'success'
              ? 'bg-emerald-500 text-white border-emerald-400'
              : 'bg-rose-500 text-white border-rose-400'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Top Banner & Scope Information */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-2.5 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl text-indigo-600 dark:text-indigo-400">
              <UserCheck className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Student Role Assignment System
                </h2>
                <span className="px-2.5 py-0.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-lg text-[10px] font-black uppercase">
                  {user?.role === 'CLASS_TEACHER'
                    ? 'Class Teacher Scope'
                    : user?.role === 'HOD'
                    ? 'HOD Department Scope'
                    : user?.role === 'ACADEMIC_INCHARGE'
                    ? 'Coordinator Scope'
                    : 'Admin Scope'}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user?.role === 'CLASS_TEACHER'
                  ? 'Assign Class Representatives (CR) and Activity Incharges strictly for your assigned class section.'
                  : user?.role === 'HOD'
                  ? 'Assign Activity Incharges and Program Coordinators for students of your department.'
                  : user?.role === 'ACADEMIC_INCHARGE'
                  ? 'Assign Class Representatives (CR) across institutional departments and classes.'
                  : 'Manage and oversee all student leadership appointments.'}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
            <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">AY:</span>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-indigo-600 dark:text-indigo-400 outline-none cursor-pointer"
            >
              <option value="2026-2027">2026-2027</option>
              <option value="2025-2026">2025-2026</option>
              <option value="ALL">All Years</option>
            </select>
          </div>

          <button
            onClick={openAssignModal}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-all shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Assign Student Role</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Total Role Assignments</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{assignments.length}</p>
            <p className="text-[11px] text-slate-500">Active student leaders</p>
          </div>
          <div className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-blue-600 uppercase">Class Representatives (CR)</p>
            <p className="text-2xl font-black text-blue-600 mt-1">{crCount}</p>
            <p className="text-[11px] text-slate-500">Classroom coordinators</p>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-950 text-blue-600 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-purple-600 uppercase">Activity Incharges</p>
            <p className="text-2xl font-black text-purple-600 mt-1">{activityCount}</p>
            <p className="text-[11px] text-slate-500">Event & sports leads</p>
          </div>
          <div className="p-3 bg-purple-50 dark:bg-purple-950 text-purple-600 rounded-xl">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-emerald-600 uppercase">Program Coordinators</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">{progCoordCount}</p>
            <p className="text-[11px] text-slate-500">Study circle & feedback leads</p>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-xl">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search student name, roll number, or class..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center space-x-1.5">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="font-semibold text-slate-500">Role:</span>
            <select
              value={selectedRoleFilter}
              onChange={(e) => setSelectedRoleFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold outline-none"
            >
              <option value="ALL">All Roles</option>
              <option value="CR">Class Representative (CR)</option>
              <option value="ACTIVITY_INCHARGE">Activity Incharge</option>
              <option value="PROGRAM_COORDINATOR">Program Coordinator</option>
            </select>
          </div>

          {/* Department filter (for Incharge / Admin) */}
          {['ADMIN', 'ACADEMIC_INCHARGE'].includes(user?.role || '') && (
            <select
              value={selectedDeptFilter}
              onChange={(e) => setSelectedDeptFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium outline-none"
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d.id || d._id} value={d.id || d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Active Assignments Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span>Active Student Role Appointments ({filteredAssignments.length})</span>
          </h3>
          <span className="text-xs text-slate-500">Automatically unlocked in student portals</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-bold border-b border-slate-100 dark:border-slate-800">
                <th className="p-3.5">Student Details</th>
                <th className="p-3.5">Assigned Role</th>
                <th className="p-3.5">Class & Section</th>
                <th className="p-3.5">Department</th>
                <th className="p-3.5">Assigned By</th>
                <th className="p-3.5">Academic Year</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-400">
                    Loading student role assignments...
                  </td>
                </tr>
              ) : filteredAssignments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-400">
                    No active student role assignments found.
                  </td>
                </tr>
              ) : (
                filteredAssignments.map((a) => {
                  const badge = getRoleBadge(a.role);
                  return (
                    <tr key={a.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="p-3.5 font-bold text-slate-900 dark:text-white">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-xs">
                            {a.studentName.charAt(0)}
                          </div>
                          <div>
                            <p className="text-xs">{a.studentName}</p>
                            <p className="text-[10px] text-slate-500 font-mono">{a.studentRollNo}</p>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5">
                        <span className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold uppercase border ${badge.bg}`}>
                          {badge.label}
                        </span>
                        {a.notes && (
                          <p className="text-[10px] text-slate-400 italic mt-0.5 truncate max-w-xs">{a.notes}</p>
                        )}
                      </td>

                      <td className="p-3.5 text-slate-700 dark:text-slate-300 font-semibold">
                        {a.className || 'N/A'} {a.section ? `(Sec ${a.section})` : ''}
                      </td>

                      <td className="p-3.5 text-slate-600 dark:text-slate-400">
                        {a.departmentName}
                      </td>

                      <td className="p-3.5 text-[11px] text-slate-600 dark:text-slate-400">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">{a.assignedByName}</p>
                        <span className="text-[10px] text-indigo-600 font-bold">{a.assignedByRole.replace('_', ' ')}</span>
                      </td>

                      <td className="p-3.5 font-mono text-indigo-600 font-bold">
                        {a.academicYear}
                      </td>

                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleRevokeRole(a.id, a.studentName, badge.label)}
                          className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-600 dark:text-rose-400 rounded-lg text-xs font-bold flex items-center space-x-1 ml-auto transition-all"
                          title="Revoke and unassign role"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Revoke</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: ASSIGN STUDENT ROLE WITH SELECTION FLOW: DEPT -> CLASS -> SECTION -> STUDENT */}
      {/* ========================================================================= */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4 my-8 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center space-x-2">
                  <UserPlus className="w-5 h-5 text-indigo-600" />
                  <span>Assign Student Special Role</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  {user?.role === 'ACADEMIC_INCHARGE'
                    ? 'Selection Flow: Department → Class → Section → Student'
                    : 'Assign authorized leadership role'}
                </p>
              </div>
              <button onClick={() => setIsAssignModalOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 rounded-xl border border-rose-200 dark:border-rose-800 font-semibold flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAssignSubmit} className="space-y-4">
              {/* ================================================================= */}
              {/* 1. SELECTION FLOW: Department -> Class -> Section */}
              {/* ================================================================= */}

              {/* Class Teacher has fixed assigned Class & Section */}
              {user?.role === 'CLASS_TEACHER' ? (
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl space-y-1">
                  <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Your Assigned Class Scope</p>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {classes.find((c) => c.classTeacherId === user.id)?.className || 'Your Class Section'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Department: {classes.find((c) => c.classTeacherId === user.id)?.departmentName || user.departmentName || 'Computer Science & IT'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3 p-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl">
                  {/* Step 1: Department Selection */}
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center space-x-1.5">
                      <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Step 1: Select Department *</span>
                    </label>
                    <select
                      required
                      value={selectedDeptId}
                      onChange={(e) => {
                        const newDeptId = e.target.value;
                        setSelectedDeptId(newDeptId);
                        setSelectedClassKey('');
                        setSelectedSectionId('');
                        setSelectedStudentId('');
                        fetchEligibleStudents(newDeptId, '');
                      }}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs outline-none"
                    >
                      <option value="">-- Choose Department --</option>
                      {departments.map((d) => (
                        <option key={d.id || d._id} value={d.id || d._id}>
                          {d.name} {d.code ? `(${d.code})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Step 2: Class Selection */}
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                      <span className="flex items-center space-x-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Step 2: Select Class *</span>
                      </span>
                      {!selectedDeptId && (
                        <span className="text-[10px] text-amber-600 font-semibold">(Select Department First)</span>
                      )}
                    </label>
                    <select
                      required
                      disabled={!selectedDeptId}
                      value={selectedClassKey}
                      onChange={(e) => {
                        const newClassKey = e.target.value;
                        setSelectedClassKey(newClassKey);
                        setSelectedSectionId('');
                        setSelectedStudentId('');
                      }}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">
                        {!selectedDeptId ? '-- Select Department First --' : '-- Choose Class --'}
                      </option>
                      {availableClassesInDept.map((cls) => (
                        <option key={cls.key} value={cls.key}>
                          {cls.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Step 3: Section Selection */}
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                      <span className="flex items-center space-x-1.5">
                        <Layers className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Step 3: Select Section *</span>
                      </span>
                      {!selectedClassKey && (
                        <span className="text-[10px] text-amber-600 font-semibold">(Select Class First)</span>
                      )}
                    </label>
                    <select
                      required
                      disabled={!selectedClassKey}
                      value={selectedSectionId}
                      onChange={(e) => {
                        const newSecId = e.target.value;
                        setSelectedSectionId(newSecId);
                        setSelectedStudentId('');
                        fetchEligibleStudents(selectedDeptId, newSecId);
                      }}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">
                        {!selectedClassKey ? '-- Select Class First --' : '-- Choose Section --'}
                      </option>
                      {availableSectionsInClass.map((sec) => (
                        <option key={sec.id} value={sec.id}>
                          Section {sec.section} ({sec.className})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* ================================================================= */}
              {/* 2. Step 4: Student Selection (Disabled until Department, Class & Section selected) */}
              {/* ================================================================= */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                  <span className="flex items-center space-x-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Step 4: Select Student *</span>
                  </span>
                  {user?.role !== 'CLASS_TEACHER' && (!selectedDeptId || !selectedClassKey || !selectedSectionId) && (
                    <span className="text-[10px] text-rose-500 font-semibold">(Disabled until Section selected)</span>
                  )}
                </label>
                <select
                  required
                  disabled={
                    user?.role !== 'CLASS_TEACHER' &&
                    (!selectedDeptId || !selectedClassKey || !selectedSectionId)
                  }
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">
                    {user?.role !== 'CLASS_TEACHER' && (!selectedDeptId || !selectedClassKey || !selectedSectionId)
                      ? '-- Select Department, Class & Section First --'
                      : availableStudentsForModal.length === 0
                      ? '-- No students registered in this Section --'
                      : `-- Choose Student (${availableStudentsForModal.length} available) --`}
                  </option>
                  {availableStudentsForModal.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} (Roll No: {s.studentRollNo || s.email})
                      {s.assignedRoles?.length > 0 ? ` [Has: ${s.assignedRoles.join(', ')}]` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Role */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Special Role to Assign *
                </label>
                <div className="space-y-2">
                  {allowedRoles.map((r) => (
                    <label
                      key={r.role}
                      className={`p-3 rounded-xl border flex items-start space-x-3 cursor-pointer transition-all ${
                        selectedRole === r.role
                          ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-200'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100'
                      }`}
                    >
                      <input
                        type="radio"
                        name="studentSpecialRole"
                        value={r.role}
                        checked={selectedRole === r.role}
                        onChange={() => setSelectedRole(r.role)}
                        className="mt-0.5 text-indigo-600"
                      />
                      <div>
                        <p className="font-bold text-xs">{r.label}</p>
                        <p className="text-[11px] text-slate-500 leading-tight mt-0.5">{r.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Academic Year */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Academic Year *
                </label>
                <select
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-indigo-600 text-xs outline-none"
                >
                  <option value="2026-2027">2026-2027</option>
                  <option value="2025-2026">2025-2026</option>
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Assignment Notes / Responsibilities (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Appointed as lead for Sem 4 Section A morning session communications..."
                  value={assignmentNotes}
                  onChange={(e) => setAssignmentNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-xs text-xs flex items-center space-x-1.5 disabled:opacity-50"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>{isSubmitting ? 'Saving...' : 'Confirm Assignment'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
