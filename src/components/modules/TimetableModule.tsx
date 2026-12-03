import React, { useState, useEffect } from 'react';
import { TimetableEntry, ClassSection, Subject, Department, SubjectTeacherAssignment } from '../../types/academic';
import { User } from '../../types/auth';
import { useAuth } from '../../context/AuthContext';
import { CalendarDays, Plus, AlertOctagon, CheckCircle2, ShieldAlert, Clock, Building, UserCheck, Filter, Building2, Edit, Trash2 } from 'lucide-react';
import { safeFetchJson } from '../../utils/api';

export const TimetableModule: React.FC = () => {
  const { token, user } = useAuth();
  const [timetables, setTimetables] = useState<TimetableEntry[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [assignments, setAssignments] = useState<SubjectTeacherAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters for timetable view
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('ALL');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Modal Form State
  const [day, setDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday'>('Monday');
  const [timeSlot, setTimeSlot] = useState('11:00 AM - 12:00 PM');
  const [modalDeptId, setModalDeptId] = useState('');
  const [classSectionId, setClassSectionId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [roomNo, setRoomNo] = useState('Room 301');

  // Conflict state
  const [conflictMsg, setConflictMsg] = useState<string | null>(null);
  const [overrideReason, setOverrideReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
  const SLOTS = [
    '11:00 AM - 12:00 PM',
    '12:00 PM - 01:00 PM',
    '01:00 PM - 02:00 PM',
    '02:00 PM - 03:00 PM',
    '03:00 PM - 04:00 PM',
    '04:00 PM - 05:00 PM'
  ];

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [tRes, dRes, cRes, sRes, uRes, aRes] = await Promise.all([
        safeFetchJson('/api/timetables', { headers }),
        safeFetchJson('/api/departments', { headers }),
        safeFetchJson('/api/classes', { headers }),
        safeFetchJson('/api/subjects', { headers }),
        safeFetchJson('/api/users', { headers }),
        safeFetchJson('/api/subjects/allocations', { headers })
      ]);

      if (tRes.ok && tRes.data?.success) setTimetables(tRes.data.timetables || []);
      if (dRes.ok && dRes.data?.success) setDepartments(dRes.data.departments || []);
      if (cRes.ok && cRes.data?.success) setClasses(cRes.data.classSections || []);
      if (sRes.ok && sRes.data?.success) setSubjects(sRes.data.subjects || []);
      if (aRes.ok && aRes.data?.success) setAssignments(aRes.data.allocations || aRes.data.assignments || []);
      if (uRes.ok && uRes.data?.success) {
        setTeachers((uRes.data.users || []).filter((u: User) => (u.role === 'TEACHER' || u.role === 'CLASS_TEACHER') || u.role === 'CLASS_TEACHER' || u.role === 'HOD'));
      }
    } catch (err) {
      console.error('Timetable fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateOrUpdateTimetableSlot = async (allowOverride: boolean = false) => {
    setError(null);
    try {
      const isEdit = !!editingId;
      const url = isEdit ? `/api/timetables/${editingId}` : '/api/timetables';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await safeFetchJson(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          day,
          timeSlot,
          classSectionId,
          subjectId,
          teacherId,
          roomNo,
          allowOverride,
          overrideReason: allowOverride ? overrideReason : undefined
        })
      });

      const data = res.data;

      if (res.status === 409 && data?.hasConflict) {
        setConflictMsg(data.message);
        return;
      }

      if (res.ok && data?.success) {
        if (isEdit) {
          setTimetables(timetables.map(t => t.id === editingId ? data.timetable : t));
        } else {
          setTimetables([...timetables, data.timetable]);
        }
        setIsAddModalOpen(false);
        setEditingId(null);
        setConflictMsg(null);
        setOverrideReason('');
      } else {
        setError(data?.message || 'Failed to save timetable slot.');
      }
    } catch (err) {
      setError('Server communication failed.');
    }
  };

  const handleDeleteTimetableSlot = async (id: string) => {
    if (!confirm('Are you sure you want to delete this lecture?')) return;
    try {
      const res = await safeFetchJson(`/api/timetables/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok && res.data?.success) {
        setTimetables(timetables.filter(t => t.id !== id));
      } else {
        alert(res.data?.message || 'Failed to delete');
      }
    } catch (error) {
      alert('Server communication failed');
    }
  };

  const openEditModal = (entry: TimetableEntry) => {
    setEditingId(entry.id);
    setModalDeptId(entry.departmentId);
    setDay(entry.day);
    setTimeSlot(entry.timeSlot);
    setClassSectionId(entry.classSectionId);
    setSubjectId(entry.subjectId);
    setTeacherId(entry.teacherId);
    setRoomNo(entry.roomNo);
    setConflictMsg(null);
    setError(null);
    setIsAddModalOpen(true);
  };

  const canManageTimetable = user?.role === 'ACADEMIC_INCHARGE';

  // Available classes for main view filter
  const filteredClassOptions = selectedDeptFilter === 'ALL'
    ? classes
    : classes.filter(c => c.departmentId === selectedDeptFilter);

  // Filtered timetable entries based on Department and Class Section
  const filteredTimetables = timetables.filter((t) => {
    const matchDept = selectedDeptFilter === 'ALL' || t.departmentId === selectedDeptFilter;
    const matchClass = selectedClassFilter === 'ALL' || t.classSectionId === selectedClassFilter;
    return matchDept && matchClass;
  });

  // Modal options based on chosen modal department
  const modalClassOptions = modalDeptId
    ? classes.filter(c => c.departmentId === modalDeptId)
    : classes;

  const modalSubjectOptions = modalDeptId
    ? subjects.filter(s => s.departmentId === modalDeptId)
    : subjects;

  const modalTeacherOptions = (() => {
    let opts = teachers;
    if (modalDeptId) {
      opts = opts.filter(t => !t.departmentId || t.departmentId === modalDeptId);
    }
    if (subjectId && classSectionId) {
      // Filter by assignment
      const assignedTeacherIds = assignments
        .filter(a => a.subjectId === subjectId && a.classSectionId === classSectionId)
        .map(a => a.teacherId);
      opts = opts.filter(t => assignedTeacherIds.includes(t.id));
    }
    return opts;
  })();

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <CalendarDays className="w-5 h-5 text-indigo-600" />
            <span>
              {user?.role === 'STUDENT'
                ? 'My Class Lecture Schedule'
                : (user?.role === 'TEACHER' || user?.role === 'CLASS_TEACHER')
                ? 'My Personal Teaching Schedule'
                : user?.role === 'ACADEMIC_INCHARGE'
                ? 'Department & Class Academic Timetable (11 AM - 5 PM)'
                : user?.role === 'HOD'
                ? `Department Schedule (${user.departmentName || 'CS'})`
                : 'Master Academic Timetable'}
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Official academic schedule running from 11:00 AM to 05:00 PM with department-wise & class-wise controls.
          </p>
        </div>

        {canManageTimetable && (
          <button
            onClick={() => {
              setEditingId(null);
              setIsAddModalOpen(true);
              setConflictMsg(null);
              setError(null);
              if (user?.departmentId) setModalDeptId(user.departmentId);
            }}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Lecture Slot</span>
          </button>
        )}
      </div>

      {/* Filter Bar: Department-wise and Class-wise */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            Timetable Filters:
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          {/* Department Filter */}
          <div className="flex items-center space-x-1.5 w-full sm:w-auto">
            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedDeptFilter}
              onChange={(e) => {
                setSelectedDeptFilter(e.target.value);
                setSelectedClassFilter('ALL');
              }}
              className="w-full sm:w-auto px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          {/* Class Section Filter */}
          <div className="flex items-center space-x-1.5 w-full sm:w-auto">
            <CalendarDays className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedClassFilter}
              onChange={(e) => setSelectedClassFilter(e.target.value)}
              className="w-full sm:w-auto px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              <option value="ALL">All Class Sections</option>
              {filteredClassOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.className}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Timetable Matrix View */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 sm:p-6 shadow-xs overflow-x-auto">
        <div className="min-w-[800px]">
          <div className="grid grid-cols-6 gap-3 mb-3 text-center text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-3">
            {DAYS.map((d) => (
              <div key={d} className="p-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                {d}
              </div>
            ))}
          </div>

          <div className="space-y-4">
            {SLOTS.map((slot) => (
              <div key={slot} className="space-y-1.5">
                <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center space-x-1.5 pl-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{slot}</span>
                </div>

                <div className="grid grid-cols-6 gap-3">
                  {DAYS.map((d) => {
                    const entry = filteredTimetables.find((t) => t.day === d && t.timeSlot === slot);
                    return (
                      <div
                        key={`${d}-${slot}`}
                        className={`min-h-[90px] p-3 rounded-2xl border text-xs flex flex-col justify-between transition-all ${
                          entry
                            ? 'bg-indigo-50/60 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900/60 text-slate-900 dark:text-slate-100'
                            : 'bg-slate-50/30 dark:bg-slate-900/40 border-dashed border-slate-200 dark:border-slate-800 text-slate-400 items-center justify-center'
                        }`}
                      >
                        {entry ? (
                          <>
                            <div>
                              <div className="font-extrabold text-indigo-950 dark:text-indigo-200 text-xs leading-tight mb-1">
                                {entry.subjectName} ({entry.subjectCode})
                              </div>
                              <div className="text-[10px] text-slate-600 dark:text-slate-400 font-semibold">
                                {entry.className}
                              </div>
                            </div>
                            <div className="pt-2 border-t border-indigo-100 dark:border-indigo-900/40 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                              <span className="font-semibold">{entry.teacherName}</span>
                              <span className="bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 font-mono font-bold">
                                {entry.roomNo}
                              </span>
                            </div>
                            {canManageTimetable && (
                              <div className="mt-2 flex space-x-2 items-center justify-end border-t border-indigo-50 dark:border-indigo-900/20 pt-1">
                                <button onClick={() => openEditModal(entry)} className="p-1 hover:text-indigo-600 transition-colors">
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button onClick={() => handleDeleteTimetableSlot(entry.id)} className="p-1 hover:text-red-600 transition-colors">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </>
                        ) : (
                          <span className="text-[10px] font-medium text-slate-400">Free Slot</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Schedule Lecture Slot Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in my-8">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center space-x-2">
                <CalendarDays className="w-5 h-5 text-indigo-600" />
                <span>{editingId ? 'Edit Lecture Slot' : 'Schedule Department & Class Slot'}</span>
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              {error && (
                <div className="p-3 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-xs font-medium">
                  {error}
                </div>
              )}

              {/* Conflict Warning Box */}
              {conflictMsg && (
                <div className="p-4 bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 rounded-xl text-xs text-amber-900 dark:text-amber-200 space-y-3">
                  <div className="flex items-start space-x-2 font-bold">
                    <AlertOctagon className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <span>{conflictMsg}</span>
                  </div>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300">
                    You have override privileges. Enter an authorization reason to proceed with override.
                  </p>
                  <textarea
                    rows={2}
                    placeholder="Enter explicit conflict override reason (recorded in Audit Log)..."
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    className="w-full p-2 bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 rounded-lg text-xs text-slate-900 dark:text-white outline-none"
                  />
                  <div className="flex justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => setConflictMsg(null)}
                      className="px-3 py-1.5 text-xs text-slate-600 font-medium hover:text-slate-900"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCreateOrUpdateTimetableSlot(true)}
                      className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-xs text-xs"
                    >
                      Authorize Conflict Override
                    </button>
                  </div>
                </div>
              )}

              {!conflictMsg && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleCreateOrUpdateTimetableSlot(false);
                  }}
                  className="space-y-3"
                >
                  {/* Department Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Department</label>
                    <select
                      value={modalDeptId}
                      onChange={(e) => {
                        setModalDeptId(e.target.value);
                        setClassSectionId('');
                        setSubjectId('');
                        setTeacherId('');
                      }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none font-medium"
                    >
                      <option value="">All / Select Department</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Day</label>
                      <select
                        value={day}
                        onChange={(e) => setDay(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                      >
                        {DAYS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Time Slot (11 AM - 5 PM)</label>
                      <select
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none font-semibold text-indigo-600 dark:text-indigo-400"
                      >
                        {SLOTS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Class Section</label>
                    <select
                      required
                      value={classSectionId}
                      onChange={(e) => setClassSectionId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                    >
                      <option value="">Select Class Section</option>
                      {modalClassOptions.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.className}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Subject</label>
                    <select
                      required
                      value={subjectId}
                      onChange={(e) => setSubjectId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                    >
                      <option value="">Select Subject</option>
                      {modalSubjectOptions.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} - {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Teacher</label>
                      <select
                        required
                        value={teacherId}
                        onChange={(e) => setTeacherId(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                      >
                        <option value="">Select Teacher</option>
                        {modalTeacherOptions.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.fullName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Room / Lab No.</label>
                      <input
                        type="text"
                        required
                        value={roomNo}
                        onChange={(e) => setRoomNo(e.target.value)}
                        placeholder="e.g. Room 304 or Lab 2"
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="pt-3 flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(false)}
                      className="px-4 py-2 text-xs font-medium text-slate-500 hover:text-slate-900"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-xl shadow-xs"
                    >
                      {editingId ? 'Update Slot' : 'Schedule Slot'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

