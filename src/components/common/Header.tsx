import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AppNotification } from '../../types/academic';
import {
  Shield,
  LogOut,
  UserCheck,
  Bell,
  Search,
  Building2,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  X,
  ExternalLink,
  Menu
} from 'lucide-react';

interface HeaderProps {
  activeTabTitle?: string;
  activeTab?: string;
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTabTitle, activeTab, onToggleMobileMenu }) => {
  const { user, token, logout, stopImpersonating } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const getTitle = () => {
    if (activeTabTitle) return activeTabTitle;
    switch (activeTab) {
      case 'dashboard': return 'Dashboard Overview';
      case 'subject_management': return 'Subject Management & Allocation';
      case 'subjects': return 'Course Subjects & Allocations';
      case 'allocations': return 'Subject Allocations';
      case 'teacher_management': return 'Teacher Management';
      case 'teachers': return 'Faculty Directory';
      case 'departments':
      case 'department': return 'Department Operations';
      case 'programs': return 'Programs & Academic Years';
      case 'classes': return 'Classes & Sections';
      case 'timetable': return 'Master Academic Timetable';
      case 'calendar': return 'Academic Calendar';
      case 'activities': return 'Academic Activities';
      case 'tasks':
      case 'my_tasks': return 'Tasks & Compliance';
      case 'appraisal': return 'Performance Appraisal';
      case 'teacher_performance': return 'Teacher Performance Review';
      case 'attendance': return 'Attendance Records';
      case 'assignments': return 'Assignments & Evaluations';
      case 'syllabus_teacher': return 'Syllabus Management';
      case 'syllabus_student': return 'My Syllabus';
      case 'materials': return 'Study Materials & Notes';
      case 'notices': return 'Notices & Circulars';
      case 'class_tests': return 'Class Tests & Examination';
      case 'reports': return 'Institutional Reports';
      case 'feedback': return 'Student Feedback';
      case 'profile': return 'User Profile';
      case 'settings': return 'System Settings';
      case 'audit_logs': return 'Audit Trail';
      default: return 'SARWMS Academic Portal';
    }
  };

  useEffect(() => {
    if (token) {
      fetchNotifs();
    }
  }, [token]);

  const fetchNotifs = async () => {
    try {
      const res = await fetch('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      const res = await fetch('/api/notifications/read-all', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      }
    } catch (err) {
      console.error('Mark read error:', err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (!user) return null;

  const roleBadgeColors: Record<string, string> = {
    ADMIN: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/80 dark:text-rose-300 dark:border-rose-800',
    HOD: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800',
    ACADEMIC_INCHARGE: 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-800',
    CLASS_TEACHER: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800',
    TEACHER: 'bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/80 dark:text-teal-300 dark:border-teal-800',
    STUDENT: 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/80 dark:text-sky-300 dark:border-sky-800'
  };

  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-3.5 sm:px-6 py-2.5 sm:py-3.5 flex items-center justify-between transition-colors">
      {/* Active Section Title & Impersonation Banner */}
      <div className="flex items-center space-x-2.5 sm:space-x-4 min-w-0">
        {/* Mobile Hamburger Menu Toggle Button */}
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="md:hidden p-2 -ml-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <h2 className="text-base sm:text-lg md:text-xl font-bold text-slate-900 dark:text-white tracking-tight truncate max-w-[140px] xs:max-w-[200px] sm:max-w-none">
          {getTitle()}
        </h2>

        {user.isImpersonating && (
          <div className="hidden md:flex items-center space-x-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 rounded-lg text-xs font-semibold animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Demo / Impersonation Mode Active</span>
            <button
              onClick={stopImpersonating}
              className="ml-2 underline hover:text-amber-700 dark:hover:text-amber-200 font-bold"
            >
              Exit
            </button>
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-2 sm:space-x-4 shrink-0">
        {/* Department Badge if applicable */}
        {user.departmentName && (
          <div className="hidden lg:flex items-center space-x-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            <span>{user.departmentName}</span>
          </div>
        )}

        {/* Assigned Teacher Custom Roles */}
        {user.teacherRoles && user.teacherRoles.length > 0 && (
          <div className="hidden md:flex items-center gap-1.5">
            {user.teacherRoles.map((r) => (
              <span
                key={r}
                className="px-2.5 py-1 text-[11px] font-black rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1 shadow-xs"
              >
                <Sparkles className="w-3 h-3 text-amber-400" />
                {r}
              </span>
            ))}
          </div>
        )}

        {/* User Role Badge */}
        <span
          className={`px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-extrabold uppercase tracking-wide rounded-md border ${
            roleBadgeColors[user.role] || roleBadgeColors.TEACHER
          }`}
        >
          {user.role.replace('_', ' ')}
        </span>

        {/* Notifications Icon & Popover */}
        <div className="relative">
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 px-1 py-0.2 text-[9px] font-black bg-rose-500 text-white rounded-full min-w-[14px] text-center">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-[calc(100vw-1.5rem)] max-w-sm sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <div className="flex items-center space-x-2">
                  <Bell className="w-4 h-4 text-indigo-600" />
                  <span className="font-bold text-xs text-slate-900 dark:text-white">In-App Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-extrabold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 rounded-md">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {notifications.length === 0 ? (
                  <p className="text-xs text-center text-slate-400 py-6">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3 rounded-xl border text-xs space-y-1 transition-all ${
                        n.isRead
                          ? 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                          : 'bg-indigo-50/40 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800 text-slate-900 dark:text-white font-medium'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[11px] text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                          {n.type}
                        </span>
                        <span className="text-[10px] text-slate-400">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="font-bold text-xs">{n.title}</p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Info */}
        <div className="flex items-center space-x-3 pl-2 border-l border-slate-200 dark:border-slate-800">
          <img
            src={
              user.avatarUrl ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
            }
            alt={user.fullName}
            className="w-8 h-8 rounded-full object-cover border border-slate-300 dark:border-slate-700"
          />
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
              {user.fullName}
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
              {user.email}
            </p>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-all"
          title="Sign Out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
