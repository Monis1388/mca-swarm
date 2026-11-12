import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { SubjectTeacherAssignment } from '../../types/academic';
import { User } from '../../types/auth';
import { safeFetchJson } from '../../utils/api';
import {
  UserPlus,
  Users,
  Search,
  BookOpen,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  Check,
  Building2,
  Layers,
  GraduationCap,
  Sparkles,
  FileSpreadsheet
} from 'lucide-react';

interface StudentFormEntry {
  fullName: string;
  studentRollNo: string;
}

export const AddStudentsModule: React.FC = () => {
  const { token, user } = useAuth();

  // Allocations & Filter Selection
  const [allocations, setAllocations] = useState<SubjectTeacherAssignment[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedClassSectionId, setSelectedClassSectionId] = useState('');

  // Student State
  const [students, setStudents] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Single Student Form State
  const [singleFullName, setSingleFullName] = useState('');
  const [singleRollNo, setSingleRollNo] = useState('');
  const [isSubmittingSingle, setIsSubmittingSingle] = useState(false);

  // Bulk Student Form State
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [bulkEntries, setBulkEntries] = useState<StudentFormEntry[]>([
    { fullName: '', studentRollNo: '' },
    { fullName: '', studentRollNo: '' },
    { fullName: '', studentRollNo: '' }
  ]);
  const [isSubmittingBulk, setIsSubmittingBulk] = useState(false);

  // Edit Modal State
  const [editingStudent, setEditingStudent] = useState<User | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editRollNo, setEditRollNo] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Delete Confirmation State
  const [deletingStudent, setDeletingStudent] = useState<User | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // 1. Fetch Teacher Allocations
  useEffect(() => {
    fetchAllocations();
  }, [token]);

  const fetchAllocations = async () => {
    setIsLoading(true);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await safeFetchJson('/api/subjects/allocations', { headers });
      if (res.ok && res.data?.allocations) {
        const allocList: SubjectTeacherAssignment[] = res.data.allocations;
        setAllocations(allocList);
        if (allocList.length > 0) {
          setSelectedSubjectId(allocList[0].subjectId);
          setSelectedClassSectionId(allocList[0].classSectionId || '');
        }
      }
    } catch (err) {
      console.error('Error fetching allocations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Derive unique subjects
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

  // Derive unique classes for selected subject
  const availableClasses = useMemo(() => {
    if (!selectedSubjectId) return [];
    const classes = allocations
      .filter(a => a.subjectId === selectedSubjectId && a.classSectionId)
      .map(a => ({
        id: a.classSectionId!,
        className: a.className || a.classSectionId!
      }));
    const uniqueMap = new Map<string, { id: string; className: string }>();
    classes.forEach(c => uniqueMap.set(c.id, c));
    return Array.from(uniqueMap.values());
  }, [allocations, selectedSubjectId]);

  // Handle subject dropdown change
  const handleSubjectChange = (newSubjectId: string) => {
    setSelectedSubjectId(newSubjectId);
    const match = allocations.find(a => a.subjectId === newSubjectId);
    if (match && match.classSectionId) {
      setSelectedClassSectionId(match.classSectionId);
    } else {
      setSelectedClassSectionId('');
    }
  };

  // 2. Fetch Students when Class Section changes
  useEffect(() => {
    if (selectedClassSectionId) {
      fetchStudents();
    } else {
      setStudents([]);
    }
  }, [selectedClassSectionId]);

  const fetchStudents = async () => {
    if (!selectedClassSectionId) return;
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await safeFetchJson(`/api/teacher/students?classSectionId=${selectedClassSectionId}`, { headers });
      if (res.ok && res.data?.students) {
        setStudents(res.data.students);
      } else {
        // Fallback to marks students endpoint
        const fallbackRes = await safeFetchJson(`/api/marks/students?classSectionId=${selectedClassSectionId}`, { headers });
        if (fallbackRes.ok && fallbackRes.data?.students) {
          setStudents(fallbackRes.data.students);
        }
      }
    } catch (err) {
      console.error('Error fetching students:', err);
    }
  };

  // Check if roll number already exists in current class
  const isDuplicateRoll = (roll: string, excludeStudentId?: string) => {
    const normalized = roll.trim().toLowerCase();
    if (!normalized) return false;
    return students.some(s => s.id !== excludeStudentId && (s.studentRollNo || '').trim().toLowerCase() === normalized);
  };

  // Handle Single Student Addition
  const handleAddSingleStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassSectionId) {
      setMessage({ type: 'error', text: 'Please select an assigned Subject and Class Section.' });
      return;
    }

    const trimmedName = singleFullName.trim();
    const trimmedRoll = singleRollNo.trim();

    if (!trimmedName || !trimmedRoll) {
      setMessage({ type: 'error', text: 'Please provide both Student Name and Roll Number.' });
      return;
    }

    if (isDuplicateRoll(trimmedRoll)) {
      setMessage({ type: 'error', text: `A student with Roll Number "${trimmedRoll}" already exists in this class.` });
      return;
    }

    setIsSubmittingSingle(true);
    setMessage(null);

    try {
      const currentAlloc = allocations.find(a => a.subjectId === selectedSubjectId && a.classSectionId === selectedClassSectionId);
      const res = await safeFetchJson('/api/teacher/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          classSectionId: selectedClassSectionId,
          departmentId: currentAlloc?.departmentId || user?.departmentId || '',
          fullName: trimmedName,
          studentRollNo: trimmedRoll
        })
      });

      if (res.ok && res.data?.success) {
        setMessage({ type: 'success', text: `Student "${trimmedName}" (${trimmedRoll}) added successfully to MongoDB.` });
        setSingleFullName('');
        setSingleRollNo('');
        fetchStudents();
      } else {
        setMessage({ type: 'error', text: res.data?.message || res.error || 'Failed to add student.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Server communication error.' });
    } finally {
      setIsSubmittingSingle(false);
    }
  };

  // Handle Bulk Student Form Changes
  const handleBulkEntryChange = (index: number, field: 'fullName' | 'studentRollNo', value: string) => {
    setBulkEntries(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const addBulkRow = () => {
    setBulkEntries(prev => [...prev, { fullName: '', studentRollNo: '' }]);
  };

  const removeBulkRow = (index: number) => {
    if (bulkEntries.length <= 1) return;
    setBulkEntries(prev => prev.filter((_, i) => i !== index));
  };

  // Handle Bulk Students Submission
  const handleAddBulkStudents = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassSectionId) {
      setMessage({ type: 'error', text: 'Please select an assigned Subject and Class Section.' });
      return;
    }

    const validEntries = bulkEntries.filter(b => b.fullName.trim() && b.studentRollNo.trim());
    if (validEntries.length === 0) {
      setMessage({ type: 'error', text: 'Please fill in at least one student row with Name and Roll Number.' });
      return;
    }

    // Check duplicates within bulk submission itself
    const seenRolls = new Set<string>();
    for (const b of validEntries) {
      const roll = b.studentRollNo.trim().toLowerCase();
      if (seenRolls.has(roll)) {
        setMessage({ type: 'error', text: `Duplicate Roll Number "${b.studentRollNo.trim()}" found in your bulk rows.` });
        return;
      }
      if (isDuplicateRoll(b.studentRollNo.trim())) {
        setMessage({ type: 'error', text: `Roll Number "${b.studentRollNo.trim()}" is already registered in this class.` });
        return;
      }
      seenRolls.add(roll);
    }

    setIsSubmittingBulk(true);
    setMessage(null);

    try {
      const currentAlloc = allocations.find(a => a.subjectId === selectedSubjectId && a.classSectionId === selectedClassSectionId);
      const res = await safeFetchJson('/api/teacher/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          classSectionId: selectedClassSectionId,
          departmentId: currentAlloc?.departmentId || user?.departmentId || '',
          students: validEntries.map(b => ({
            fullName: b.fullName.trim(),
            studentRollNo: b.studentRollNo.trim()
          }))
        })
      });

      if (res.ok && res.data?.success) {
        setMessage({ type: 'success', text: `Successfully added ${res.data.count} students to MongoDB.` });
        setBulkEntries([
          { fullName: '', studentRollNo: '' },
          { fullName: '', studentRollNo: '' },
          { fullName: '', studentRollNo: '' }
        ]);
        setIsBulkMode(false);
        fetchStudents();
      } else {
        setMessage({ type: 'error', text: res.data?.message || res.error || 'Failed to add bulk students.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Server communication error.' });
    } finally {
      setIsSubmittingBulk(false);
    }
  };

  // Open Edit Modal
  const openEditModal = (student: User) => {
    setEditingStudent(student);
    setEditFullName(student.fullName || '');
    setEditRollNo(student.studentRollNo || '');
  };

  // Save Edit Student
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    const trimmedName = editFullName.trim();
    const trimmedRoll = editRollNo.trim();

    if (!trimmedName || !trimmedRoll) {
      setMessage({ type: 'error', text: 'Name and Roll Number cannot be blank.' });
      return;
    }

    if (isDuplicateRoll(trimmedRoll, editingStudent.id)) {
      setMessage({ type: 'error', text: `Roll Number "${trimmedRoll}" is already assigned to another student in this class.` });
      return;
    }

    setIsSavingEdit(true);

    try {
      const res = await safeFetchJson(`/api/teacher/students/${editingStudent.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          fullName: trimmedName,
          studentRollNo: trimmedRoll
        })
      });

      if (res.ok && res.data?.success) {
        setMessage({ type: 'success', text: `Student "${trimmedName}" updated successfully.` });
        setEditingStudent(null);
        fetchStudents();
      } else {
        setMessage({ type: 'error', text: res.data?.message || res.error || 'Failed to update student.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Server communication error.' });
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Delete Student
  const handleConfirmDelete = async () => {
    if (!deletingStudent) return;
    setIsDeleting(true);

    try {
      const res = await safeFetchJson(`/api/teacher/students/${deletingStudent.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok && res.data?.success) {
        setMessage({ type: 'success', text: `Student "${deletingStudent.fullName}" deleted successfully.` });
        setDeletingStudent(null);
        fetchStudents();
      } else {
        setMessage({ type: 'error', text: res.data?.message || res.error || 'Failed to delete student.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Server communication error.' });
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered Students by search query
  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const q = searchQuery.toLowerCase().trim();
    return students.filter(s =>
      s.fullName.toLowerCase().includes(q) ||
      (s.studentRollNo && s.studentRollNo.toLowerCase().includes(q))
    );
  }, [students, searchQuery]);

  const selectedClass = availableClasses.find(c => c.id === selectedClassSectionId);
  const selectedSubject = availableSubjects.find(s => s.id === selectedSubjectId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <UserPlus className="w-6 h-6" />
            </div>
            <span>Manage & Add Students</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-xs">
            Add and manage student rosters for your assigned Department, Class, and Section. Records automatically sync to Attendance and Manual Marks.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsBulkMode(!isBulkMode)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center space-x-2 border ${
              isBulkMode
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
            <span>{isBulkMode ? 'Switch to Single Entry' : 'Bulk Add Multiple Students'}</span>
          </button>
        </div>
      </div>

      {/* Filter Card: Assigned Subject & Class */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 flex items-center space-x-2">
          <BookOpen className="w-4 h-4 text-indigo-600" />
          <span>Assigned Subject & Class Section</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Class Section <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedClassSectionId}
              onChange={(e) => setSelectedClassSectionId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {availableClasses.length === 0 ? (
                <option value="">No Classes Found</option>
              ) : (
                availableClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.className}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>
      </div>

      {/* Alert Notification */}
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
           <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Add Student Entry Forms */}
      {selectedClassSectionId && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <UserPlus className="w-4 h-4 text-indigo-600" />
              <span>{isBulkMode ? 'Bulk Student Enrollment' : 'Add New Student Entry'}</span>
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              Target: <span className="font-bold text-slate-800 dark:text-slate-200">{selectedClass?.className}</span>
            </span>
          </div>

          {!isBulkMode ? (
            /* Single Student Form */
            <form onSubmit={handleAddSingleStudent} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Student Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={singleFullName}
                  onChange={(e) => setSingleFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Roll Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS202401"
                  value={singleRollNo}
                  onChange={(e) => setSingleRollNo(e.target.value)}
                  className={`w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 ${
                    isDuplicateRoll(singleRollNo)
                      ? 'border-rose-400 focus:ring-rose-500'
                      : 'border-slate-200 dark:border-slate-700 focus:ring-indigo-500'
                  }`}
                />
                {isDuplicateRoll(singleRollNo) && (
                  <p className="text-[10px] text-rose-600 font-bold mt-1">Roll number already exists in class</p>
                )}
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isSubmittingSingle || !singleFullName.trim() || !singleRollNo.trim() || isDuplicateRoll(singleRollNo)}
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2"
                >
                  {isSubmittingSingle ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Adding to MongoDB...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Add Student</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* Bulk Students Form */
            <form onSubmit={handleAddBulkStudents} className="space-y-4 pt-2">
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {bulkEntries.map((entry, idx) => (
                  <div key={idx} className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-mono font-bold text-slate-400 w-6 text-center">
                      #{idx + 1}
                    </span>
                    <input
                      type="text"
                      placeholder="Student Full Name"
                      value={entry.fullName}
                      onChange={(e) => handleBulkEntryChange(idx, 'fullName', e.target.value)}
                      className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <input
                      type="text"
                      placeholder="Roll Number"
                      value={entry.studentRollNo}
                      onChange={(e) => handleBulkEntryChange(idx, 'studentRollNo', e.target.value)}
                      className="w-44 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {bulkEntries.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeBulkRow(idx)}
                        className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={addBulkRow}
                  className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-all flex items-center space-x-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Another Row</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmittingBulk}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/30 transition-all flex items-center space-x-2"
                >
                  {isSubmittingBulk ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Saving All to MongoDB...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Save All Students</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Enrolled Students Table */}
      {selectedClassSectionId && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <Users className="w-5 h-5 text-indigo-600" />
                <span>Class Roster ({students.length} Enrolled)</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Active students enrolled in <strong>{selectedClass?.className}</strong>.
              </p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search student by name / roll..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 w-64"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Roll No</th>
                  <th className="py-3.5 px-4">Student Name</th>
                  <th className="py-3.5 px-4">Class & Section</th>
                  <th className="py-3.5 px-4">Department</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 font-medium">
                      {students.length === 0 ? 'No students enrolled in this class yet. Use the form above to add students.' : 'No students matching search filter.'}
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {s.studentRollNo || 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                        {s.fullName}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-medium">
                        {s.className || selectedClass?.className}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {s.departmentName || user?.departmentId || 'Department'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(s)}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-indigo-600 rounded-lg transition-colors"
                            title="Edit Student"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingStudent(s)}
                            className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                            title="Delete Student"
                          >
                            <Trash2 className="w-4 h-4" />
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
      )}

      {/* Edit Student Modal */}
      {editingStudent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <Edit2 className="w-4 h-4 text-indigo-600" />
                <span>Edit Student Details</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Roll Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editRollNo}
                  onChange={(e) => setEditRollNo(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit || !editFullName.trim() || !editRollNo.trim()}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/30 transition-all flex items-center space-x-1.5"
                >
                  {isSavingEdit ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingStudent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Delete Student?</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Are you sure you want to remove <strong>{deletingStudent.fullName}</strong> ({deletingStudent.studentRollNo}) from this class?
              </p>
            </div>
            <div className="flex items-center justify-center space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingStudent(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/30 transition-all flex items-center space-x-1.5"
              >
                {isDeleting ? 'Deleting...' : 'Delete Student'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
