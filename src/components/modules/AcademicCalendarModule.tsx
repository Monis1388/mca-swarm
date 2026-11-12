import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AcademicCalendarEvent, AcademicEventType } from '../../types/academic';
import {
  Calendar as CalendarIcon,
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  Building2,
  GraduationCap,
  Layers,
  ChevronLeft,
  ChevronRight,
  Download,
  RefreshCw,
  Sparkles,
  Award,
  BookOpen,
  Tag,
  AlertCircle,
  CalendarCheck,
  CalendarDays,
  FileText,
  X,
  Send,
  Lock,
  Compass,
  ListFilter,
  Grid
} from 'lucide-react';

const EVENT_TYPES: AcademicEventType[] = [
  'Semester',
  'Class Commencement',
  'MCQ Test / Unit Test',
  'Logical Question Test',
  'Project Demo',
  'Practical Submission',
  'Practical Examination',
  'End Semester Examination',
  'Workshop / FDP',
  'Industrial Visit',
  'Holiday',
  'Sports / Cultural Program',
  'Fresher / Farewell',
  'Conference',
  'Hackathon / Coding Competition',
  'Internship',
  'Preparation Leave',
  'Vacation',
  'Other'
];

export const AcademicCalendarModule: React.FC = () => {
  const { user, token } = useAuth();
  const isAcademicIncharge = user?.role === 'ACADEMIC_INCHARGE';

  // Events & Loading state
  const [events, setEvents] = useState<AcademicCalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'calendar' | 'list' | 'upcoming'>('calendar');

  // Filters
  const [academicYear, setAcademicYear] = useState<string>('2026-2027');
  const [selectedEventType, setSelectedEventType] = useState<string>('ALL');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('ALL');
  const [selectedProgram, setSelectedProgram] = useState<string>('ALL');
  const [selectedSemester, setSelectedSemester] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Calendar month navigation state
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 7, 1)); // Start on Aug 2026

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [selectedEventForView, setSelectedEventForView] = useState<AcademicCalendarEvent | null>(null);
  const [editingEvent, setEditingEvent] = useState<AcademicCalendarEvent | null>(null);

  // Dynamic Metadata from Database
  const [departments, setDepartments] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);

  // Form fields state
  const [formData, setFormData] = useState({
    title: '',
    eventType: 'Class Commencement' as AcademicEventType,
    startDate: '',
    endDate: '',
    description: '',
    academicYear: '2026-2027',
    programId: undefined as string | undefined,
    programName: 'All Programs',
    semester: 'All',
    departmentId: undefined as string | undefined,
    departmentName: 'All Departments',
    className: 'All Classes',
    status: 'Published' as 'Draft' | 'Published'
  });

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    fetchEvents();
    fetchMetadata();
  }, [academicYear, token]);

  const fetchMetadata = async () => {
    try {
      const [deptRes, progRes] = await Promise.all([
        fetch('/api/departments', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/programs', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      const deptData = await deptRes.json();
      const progData = await progRes.json();

      if (deptRes.ok && deptData.success) {
        setDepartments(deptData.departments || []);
      }
      if (progRes.ok && progData.success) {
        setPrograms(progData.programs || []);
      }
    } catch (err) {
      console.error('Error fetching calendar metadata:', err);
    }
  };

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (academicYear !== 'ALL') queryParams.append('academicYear', academicYear);

      const res = await fetch(`/api/academic-calendar?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEvents(data.events || []);
      } else {
        showToast(data.message || 'Could not load calendar events', 'error');
      }
    } catch (err) {
      console.error('Fetch calendar events error:', err);
      showToast('Error connecting to calendar service', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Helper for Event Type styles
  const getEventTypeStyle = (type: string) => {
    switch (type) {
      case 'End Semester Examination':
      case 'Practical Examination':
      case 'MCQ Test / Unit Test':
      case 'Logical Question Test':
        return {
          bg: 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-300 dark:border-rose-800',
          dot: 'bg-rose-500',
          badge: 'bg-rose-500 text-white'
        };
      case 'Holiday':
        return {
          bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-800',
          dot: 'bg-amber-500',
          badge: 'bg-amber-500 text-white'
        };
      case 'Class Commencement':
      case 'Semester':
        return {
          bg: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800',
          dot: 'bg-indigo-500',
          badge: 'bg-indigo-600 text-white'
        };
      case 'Hackathon / Coding Competition':
        return {
          bg: 'bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border-purple-300 dark:border-purple-800',
          dot: 'bg-purple-500',
          badge: 'bg-purple-600 text-white'
        };
      case 'Workshop / FDP':
      case 'Conference':
        return {
          bg: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/80 dark:text-cyan-300 border-cyan-300 dark:border-cyan-800',
          dot: 'bg-cyan-500',
          badge: 'bg-cyan-600 text-white'
        };
      case 'Project Demo':
      case 'Practical Submission':
        return {
          bg: 'bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300 border-teal-300 dark:border-teal-800',
          dot: 'bg-teal-500',
          badge: 'bg-teal-600 text-white'
        };
      case 'Sports / Cultural Program':
      case 'Fresher / Farewell':
        return {
          bg: 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950/80 dark:text-fuchsia-300 border-fuchsia-300 dark:border-fuchsia-800',
          dot: 'bg-fuchsia-500',
          badge: 'bg-fuchsia-600 text-white'
        };
      case 'Vacation':
      case 'Preparation Leave':
        return {
          bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
          dot: 'bg-emerald-500',
          badge: 'bg-emerald-600 text-white'
        };
      default:
        return {
          bg: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700',
          dot: 'bg-slate-500',
          badge: 'bg-slate-600 text-white'
        };
    }
  };

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchesType = selectedEventType === 'ALL' || ev.eventType === selectedEventType;
      const matchesDept =
        selectedDepartment === 'ALL' ||
        ev.departmentName === selectedDepartment ||
        ev.departmentName === 'All Departments';
      const matchesProgram =
        selectedProgram === 'ALL' ||
        ev.programName === selectedProgram ||
        ev.programName === 'All Programs';
      const matchesSemester =
        selectedSemester === 'ALL' ||
        ev.semester === selectedSemester ||
        ev.semester === 'All';
      const matchesSearch =
        ev.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ev.description && ev.description.toLowerCase().includes(searchTerm.toLowerCase()));

      return matchesType && matchesDept && matchesProgram && matchesSemester && matchesSearch;
    });
  }, [events, selectedEventType, selectedDepartment, selectedProgram, selectedSemester, searchTerm]);

  // Form submission: Create
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.title.trim() || !formData.startDate) {
      setFormError('Event title and start date are required.');
      return;
    }

    if (formData.endDate && new Date(formData.startDate) > new Date(formData.endDate)) {
      setFormError('Start date cannot be after end date.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/academic-calendar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Academic Calendar event published permanently to MongoDB!');
        setIsCreateModalOpen(false);
        resetForm();
        fetchEvents();
      } else {
        setFormError(data.message || 'Failed to create calendar event.');
      }
    } catch (err) {
      setFormError('Network error while saving event.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Form submission: Edit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;
    setFormError(null);

    if (!formData.title.trim() || !formData.startDate) {
      setFormError('Event title and start date are required.');
      return;
    }

    if (formData.endDate && new Date(formData.startDate) > new Date(formData.endDate)) {
      setFormError('Start date cannot be after end date.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/academic-calendar/${editingEvent.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Academic Calendar event updated permanently in MongoDB!');
        setIsEditModalOpen(false);
        setEditingEvent(null);
        resetForm();
        fetchEvents();
      } else {
        setFormError(data.message || 'Failed to update calendar event.');
      }
    } catch (err) {
      setFormError('Network error while updating event.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete event
  const handleDeleteEvent = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete event '${title}' from MongoDB?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/academic-calendar/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Event deleted permanently from MongoDB.');
        if (selectedEventForView?.id === id) setSelectedEventForView(null);
        fetchEvents();
      } else {
        showToast(data.message || 'Failed to delete event', 'error');
      }
    } catch (err) {
      showToast('Error deleting event', 'error');
    }
  };

  // Re-seed 2026-2027 Calendar
  const handleResetSeedCalendar = async () => {
    if (
      !window.confirm(
        'Re-import all standard Academic Calendar 2026–2027 events into MongoDB? This will refresh all scheduled milestones.'
      )
    ) {
      return;
    }

    try {
      const res = await fetch('/api/academic-calendar/seed-2026-2027', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message);
        fetchEvents();
      } else {
        showToast(data.message || 'Failed to re-import calendar', 'error');
      }
    } catch (err) {
      showToast('Error connecting to import service', 'error');
    }
  };

  const openCreateModal = () => {
    resetForm();
    setIsCreateModalOpen(true);
  };

  const openEditModal = (ev: AcademicCalendarEvent) => {
    setEditingEvent(ev);
    setFormData({
      title: ev.title,
      eventType: ev.eventType as AcademicEventType,
      startDate: ev.startDate,
      endDate: ev.endDate || ev.startDate,
      description: ev.description || '',
      academicYear: ev.academicYear || '2026-2027',
      programId: ev.programId,
      programName: ev.programName || 'All Programs',
      semester: ev.semester || 'All',
      departmentId: ev.departmentId,
      departmentName: ev.departmentName || 'All Departments',
      className: ev.className || 'All Classes',
      status: (ev.status as any) || 'Published'
    });
    setIsEditModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      eventType: 'Class Commencement',
      startDate: '',
      endDate: '',
      description: '',
      academicYear: academicYear === 'ALL' ? '2026-2027' : academicYear,
      programId: undefined,
      programName: 'All Programs',
      semester: 'All',
      departmentId: undefined,
      departmentName: 'All Departments',
      className: 'All Classes',
      status: 'Published'
    });
    setFormError(null);
  };

  // Month Navigation helpers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date(2026, 7, 1)); // Default to August 2026 academic start
  };

  // Calendar Grid Generator
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 is Sunday
  // Adjust so Monday is 0
  const adjustedFirstDay = (firstDayOfMonth + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const calendarCells = useMemo(() => {
    const cells = [];

    // Previous month padding days
    for (let i = adjustedFirstDay - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      cells.push({ day: dayNum, dateStr, isCurrentMonth: false });
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({ day, dateStr, isCurrentMonth: true });
    }

    // Next month padding days to complete grid (42 cells total)
    const remaining = 42 - cells.length;
    for (let day = 1; day <= remaining; day++) {
      const dateStr = `${year}-${String(month + 2).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({ day, dateStr, isCurrentMonth: false });
    }

    return cells;
  }, [year, month, adjustedFirstDay, daysInMonth, daysInPrevMonth]);

  // Map events to dateStr
  const getEventsForDate = (dateStr: string) => {
    return filteredEvents.filter((ev) => {
      const start = ev.startDate;
      const end = ev.endDate || ev.startDate;
      return dateStr >= start && dateStr <= end;
    });
  };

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

      {/* Top Banner & Mode Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-2.5 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl text-indigo-600 dark:text-indigo-400">
              <CalendarIcon className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Academic Calendar 2026–2027
                </h2>
                {isAcademicIncharge ? (
                  <span className="px-2.5 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 rounded-lg text-[10px] font-black uppercase">
                    Coordinator Management Access
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] font-bold uppercase flex items-center space-x-1">
                    <Lock className="w-3 h-3 text-indigo-500" />
                    <span>View-Only Published Access</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Official institutional schedule of term dates, examination weeks, testing cycles, hackathons, holidays, and milestones.
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-2 w-full lg:w-auto">
          {/* Academic Incharge Management Buttons */}
          {isAcademicIncharge && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleResetSeedCalendar}
                className="justify-center px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center space-x-1.5 border border-slate-200 dark:border-slate-700 shadow-xs transition-all"
                title="Reset/Re-seed official 2026-2027 milestones into MongoDB"
              >
                <RefreshCw className="w-3.5 h-3.5 text-indigo-600" />
                <span>Import 2026-27 Milestones</span>
              </button>

              <button
                onClick={openCreateModal}
                className="justify-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Event</span>
              </button>
            </div>
          )}

          {/* View Switcher */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 w-full sm:w-auto">
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex-1 sm:flex-initial justify-center px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all ${
                viewMode === 'calendar'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Monthly Grid</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex-1 sm:flex-initial justify-center px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ListFilter className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
            <button
              onClick={() => setViewMode('upcoming')}
              className={`flex-1 sm:flex-initial justify-center px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all ${
                viewMode === 'upcoming'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Milestones</span>
            </button>
          </div>
        </div>
      </div>

      {/* Comprehensive Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5">
            <Filter className="w-3.5 h-3.5 text-indigo-600" />
            <span>Academic Calendar Filters</span>
          </span>
          <span className="text-[11px] text-slate-500 font-semibold">
            Showing {filteredEvents.length} of {events.length} events
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3 text-xs">
          {/* Search */}
          <div className="relative col-span-1 sm:col-span-2 lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search event title or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-xs"
            />
          </div>

          {/* Academic Year */}
          <div>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-indigo-600 dark:text-indigo-400 outline-none"
            >
              <option value="2026-2027">AY 2026-2027</option>
              <option value="2025-2026">AY 2025-2026</option>
              <option value="2024-2025">AY 2024-2025</option>
              <option value="ALL">All Academic Years</option>
            </select>
          </div>

          {/* Event Type Filter */}
          <div>
            <select
              value={selectedEventType}
              onChange={(e) => setSelectedEventType(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium outline-none"
            >
              <option value="ALL">All Event Types</option>
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Department Filter */}
          <div>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium outline-none"
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d.id || d._id} value={d.name}>
                  {d.name} {d.code ? `(${d.code})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Program Filter */}
          <div>
            <select
              value={selectedProgram}
              onChange={(e) => setSelectedProgram(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium outline-none"
            >
              <option value="ALL">All Programs</option>
              {programs.map((p) => (
                <option key={p.id || p._id} value={p.name}>
                  {p.name} {p.code ? `(${p.code})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Semester Filter */}
          <div>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium outline-none"
            >
              <option value="ALL">All Semesters</option>
              <option value="Odd Semesters">Odd Semesters (1,3,5,7)</option>
              <option value="Even Semesters">Even Semesters (2,4,6,8)</option>
              <option value="Sem 1">Semester 1</option>
              <option value="Sem 3">Semester 3</option>
              <option value="Sem 4">Semester 4</option>
              <option value="Sem 5">Semester 5</option>
              <option value="Sem 6">Semester 6</option>
            </select>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. MONTHLY CALENDAR GRID VIEW */}
      {/* ========================================================================= */}
      {viewMode === 'calendar' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
          {/* Calendar Month Header Bar */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-800/50">
            <div className="flex items-center space-x-3">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {monthName}
              </h3>
              <button
                onClick={handleToday}
                className="px-2.5 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
              >
                Go to Academic Start
              </button>
            </div>

            <div className="flex items-center space-x-1 self-end sm:self-auto">
              <button
                onClick={handlePrevMonth}
                className="p-2 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-all shadow-2xs"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-2 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-all shadow-2xs"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Horizontally scrollable calendar container on mobile to keep days legible */}
          <div className="overflow-x-auto">
            <div className="min-w-[640px] sm:min-w-0">
              {/* Days of Week Header */}
              <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 text-center text-xs font-bold text-slate-500 bg-slate-50/40 dark:bg-slate-800/30">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                  <div key={day} className="py-2.5 border-r last:border-r-0 border-slate-200 dark:border-slate-800">
                    {day}
                  </div>
                ))}
              </div>

              {/* 6x7 Month Grid */}
              <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800 min-h-[560px]">
            {calendarCells.map((cell, idx) => {
              const dayEvents = getEventsForDate(cell.dateStr);
              return (
                <div
                  key={idx}
                  className={`p-1.5 min-h-[90px] flex flex-col justify-between transition-colors ${
                    cell.isCurrentMonth
                      ? 'bg-white dark:bg-slate-900'
                      : 'bg-slate-50/50 dark:bg-slate-950/40 text-slate-400'
                  }`}
                >
                  {/* Date Header */}
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full ${
                        cell.isCurrentMonth ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {dayEvents.length > 0 && (
                      <span className="text-[9px] font-extrabold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/80 px-1 rounded">
                        {dayEvents.length}
                      </span>
                    )}
                  </div>

                  {/* Day Event Pills */}
                  <div className="space-y-1 mt-1 flex-1 overflow-y-auto max-h-[80px]">
                    {dayEvents.slice(0, 3).map((ev) => {
                      const style = getEventTypeStyle(ev.eventType);
                      return (
                        <div
                          key={ev.id}
                          onClick={() => setSelectedEventForView(ev)}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold truncate cursor-pointer hover:opacity-90 border transition-all ${style.bg}`}
                          title={`${ev.title} (${ev.eventType}) - Click for details`}
                        >
                          <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1 ${style.dot}`} />
                          <span>{ev.title}</span>
                        </div>
                      );
                    })}

                    {dayEvents.length > 3 && (
                      <button
                        onClick={() => setSelectedEventForView(dayEvents[0])}
                        className="text-[9px] text-slate-500 font-bold hover:underline pl-1"
                      >
                        +{dayEvents.length - 3} more
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. LIST / TABLE VIEW */}
      {/* ========================================================================= */}
      {viewMode === 'list' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
              <CalendarDays className="w-4 h-4 text-indigo-600" />
              <span>Academic Events Schedule ({filteredEvents.length})</span>
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-bold border-b border-slate-100 dark:border-slate-800">
                  <th className="p-3.5">Date Span</th>
                  <th className="p-3.5">Event Title & Details</th>
                  <th className="p-3.5">Event Type</th>
                  <th className="p-3.5">Scope (Dept / Sem / Program)</th>
                  <th className="p-3.5 text-center">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-slate-400">
                      Loading calendar events from MongoDB...
                    </td>
                  </tr>
                ) : filteredEvents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-slate-400">
                      No academic calendar events match the current criteria.
                    </td>
                  </tr>
                ) : (
                  filteredEvents.map((ev) => {
                    const style = getEventTypeStyle(ev.eventType);
                    return (
                      <tr
                        key={ev.id}
                        className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="p-3.5 font-mono font-bold text-slate-700 dark:text-slate-300 shrink-0">
                          <div>{ev.startDate}</div>
                          {ev.endDate && ev.endDate !== ev.startDate && (
                            <div className="text-[10px] text-slate-400">to {ev.endDate}</div>
                          )}
                        </td>

                        <td className="p-3.5 font-bold text-slate-900 dark:text-white max-w-sm">
                          <p className="text-xs">{ev.title}</p>
                          <p className="text-[11px] font-normal text-slate-500 truncate">{ev.description}</p>
                        </td>

                        <td className="p-3.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${style.bg}`}
                          >
                            {ev.eventType}
                          </span>
                        </td>

                        <td className="p-3.5 text-[11px] text-slate-600 dark:text-slate-300">
                          <div>
                            <span className="font-semibold">{ev.departmentName}</span> • {ev.programName}
                          </div>
                          <div className="text-slate-400">Sem: {ev.semester}</div>
                        </td>

                        <td className="p-3.5 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              ev.status === 'Published'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            }`}
                          >
                            {ev.status || 'Published'}
                          </span>
                        </td>

                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            <button
                              onClick={() => setSelectedEventForView(ev)}
                              className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 rounded-lg"
                              title="View Event Details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            {isAcademicIncharge && (
                              <>
                                <button
                                  onClick={() => openEditModal(ev)}
                                  className="p-1.5 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-600 dark:text-indigo-400 rounded-lg"
                                  title="Edit Event"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteEvent(ev.id, ev.title)}
                                  className="p-1.5 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-600 dark:text-rose-400 rounded-lg"
                                  title="Delete Event"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. UPCOMING MILESTONES VIEW */}
      {/* ========================================================================= */}
      {viewMode === 'upcoming' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEvents.map((ev) => {
            const style = getEventTypeStyle(ev.eventType);
            return (
              <div
                key={ev.id}
                onClick={() => setSelectedEventForView(ev)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-700 rounded-2xl p-5 shadow-xs space-y-3 cursor-pointer transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${style.bg}`}
                    >
                      {ev.eventType}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500">
                      {ev.startDate}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {ev.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                    {ev.description || 'No description provided.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{ev.programName} • {ev.semester}</span>
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">View Details →</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: VIEW EVENT DETAILS */}
      {/* ========================================================================= */}
      {selectedEventForView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-extrabold uppercase border ${
                  getEventTypeStyle(selectedEventForView.eventType).bg
                }`}
              >
                {selectedEventForView.eventType}
              </span>
              <button
                onClick={() => setSelectedEventForView(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                {selectedEventForView.title}
              </h3>

              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                <div>
                  <span className="text-slate-400 font-medium block text-[10px] uppercase">Date Span</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                    {selectedEventForView.startDate}
                    {selectedEventForView.endDate && selectedEventForView.endDate !== selectedEventForView.startDate
                      ? ` to ${selectedEventForView.endDate}`
                      : ''}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block text-[10px] uppercase">Academic Year</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {selectedEventForView.academicYear || '2026-2027'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block text-[10px] uppercase">Scope / Department</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {selectedEventForView.departmentName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block text-[10px] uppercase">Program & Semester</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {selectedEventForView.programName} ({selectedEventForView.semester})
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase mb-1">Description & Guidelines</h4>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                  {selectedEventForView.description || 'No detailed notes provided for this academic event.'}
                </p>
              </div>

              <div className="text-[11px] text-slate-400 flex items-center justify-between pt-2">
                <span>Created by: {selectedEventForView.createdBy}</span>
                <span>Status: {selectedEventForView.status || 'Published'}</span>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              {isAcademicIncharge && (
                <>
                  <button
                    onClick={() => {
                      const ev = selectedEventForView;
                      setSelectedEventForView(null);
                      openEditModal(ev);
                    }}
                    className="px-4 py-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 font-bold rounded-xl text-xs hover:bg-indigo-100"
                  >
                    Edit Event
                  </button>
                  <button
                    onClick={() => handleDeleteEvent(selectedEventForView.id, selectedEventForView.title)}
                    className="px-4 py-2 bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-300 font-bold rounded-xl text-xs hover:bg-rose-100"
                  >
                    Delete
                  </button>
                </>
              )}
              <button
                onClick={() => setSelectedEventForView(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CREATE / EDIT CALENDAR EVENT */}
      {/* ========================================================================= */}
      {(isCreateModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-xl p-6 space-y-4 my-8 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center space-x-2">
                <CalendarIcon className="w-5 h-5 text-indigo-600" />
                <span>{isEditModalOpen ? 'Edit Academic Calendar Event' : 'Publish Academic Calendar Event'}</span>
              </h3>
              <button
                onClick={() => {
                  setIsCreateModalOpen(false);
                  setIsEditModalOpen(false);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 rounded-xl border border-rose-200 dark:border-rose-800 font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={isEditModalOpen ? handleEditSubmit : handleCreateSubmit} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Odd End-Semester Final University Examinations"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Event Type *
                  </label>
                  <select
                    value={formData.eventType}
                    onChange={(e) => setFormData({ ...formData, eventType: e.target.value as AcademicEventType })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs outline-none"
                  >
                    {EVENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Academic Year *
                  </label>
                  <select
                    value={formData.academicYear}
                    onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-indigo-600 text-xs outline-none"
                  >
                    <option value="2026-2027">2026-2027</option>
                    <option value="2025-2026">2025-2026</option>
                    <option value="2024-2025">2024-2025</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    End Date (Leave empty if single day)
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Department Scope
                  </label>
                  <select
                    value={formData.departmentName}
                    onChange={(e) => {
                      const selectedName = e.target.value;
                      const dept = departments.find((d) => d.name === selectedName);
                      setFormData({
                        ...formData,
                        departmentName: selectedName,
                        departmentId: dept ? (dept.id || dept._id) : undefined
                      });
                    }}
                    className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  >
                    <option value="All Departments">All Departments</option>
                    {departments.map((d) => (
                      <option key={d.id || d._id} value={d.name}>
                        {d.name} {d.code ? `(${d.code})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Program Scope
                  </label>
                  <select
                    value={formData.programName}
                    onChange={(e) => {
                      const selectedName = e.target.value;
                      const prog = programs.find((p) => p.name === selectedName);
                      setFormData({
                        ...formData,
                        programName: selectedName,
                        programId: prog ? (prog.id || prog._id) : undefined
                      });
                    }}
                    className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  >
                    <option value="All Programs">All Programs</option>
                    {programs.map((p) => (
                      <option key={p.id || p._id} value={p.name}>
                        {p.name} {p.code ? `(${p.code})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Semester
                  </label>
                  <select
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  >
                    <option value="All">All Semesters</option>
                    <option value="Odd Semesters">Odd Semesters</option>
                    <option value="Even Semesters">Even Semesters</option>
                    <option value="Sem 1">Sem 1</option>
                    <option value="Sem 3">Sem 3</option>
                    <option value="Sem 4">Sem 4</option>
                    <option value="Sem 5">Sem 5</option>
                    <option value="Sem 6">Sem 6</option>
                    <option value="Sem 7">Sem 7</option>
                    <option value="Sem 8">Sem 8</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description / Instructions
                </label>
                <textarea
                  rows={3}
                  placeholder="Additional milestone instructions, exam timings, or event details..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Publication Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs outline-none"
                >
                  <option value="Published">Published (Visible across all faculty & admin portals)</option>
                  <option value="Draft">Draft (Only visible to Academic Incharge)</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setIsEditModalOpen(false);
                  }}
                  className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-xs text-xs flex items-center space-x-1.5 disabled:opacity-50"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>{isSubmitting ? 'Saving...' : isEditModalOpen ? 'Save Changes' : 'Publish to MongoDB'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
