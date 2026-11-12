import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Building2,
  GraduationCap,
  CalendarDays,
  BookOpen,
  CalendarCheck,
  CheckSquare,
  FileCheck,
  ClipboardList,
  ClipboardCheck,
  FileSpreadsheet,
  Award,
  History,
  Settings,
  Shield,
  Layers,
  UserCheck,
  UserCheck2,
  Clock,
  Sparkles,
  BarChart3,
  HelpCircle,
  FileText,
  BookmarkPlus,
  Megaphone,
  Activity,
  UserPlus,
  X
} from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

interface SidebarProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, isOpenMobile = false, onCloseMobile }) => {
  const { user } = useAuth();

  if (!user) return null;

  // Role-specific nav items according to requirement #12
  const getNavItems = (): NavItem[] => {
    switch (user.role) {
      case 'ADMIN':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'users', label: 'Users & RBAC', icon: <Users className="w-4 h-4" /> },
          { id: 'teacher_roles', label: 'Teacher Assign Role', icon: <UserCheck2 className="w-4 h-4 text-indigo-400" /> },
          { id: 'student_roles', label: 'Student Role Assignment', icon: <UserCheck className="w-4 h-4" /> },
          { id: 'departments', label: 'Departments', icon: <Building2 className="w-4 h-4" /> },
          { id: 'programs', label: 'Programs & AY', icon: <GraduationCap className="w-4 h-4" /> },
          { id: 'classes', label: 'Classes & Section', icon: <Layers className="w-4 h-4" /> },
          { id: 'subjects', label: 'Subjects & Allocations', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'timetable', label: 'Master Timetable', icon: <CalendarDays className="w-4 h-4" /> },
          { id: 'calendar', label: 'Academic Calendar', icon: <CalendarCheck className="w-4 h-4" /> },
          { id: 'notices', label: 'Notices & Circulars', icon: <Megaphone className="w-4 h-4" /> },
          { id: 'teaching_plan', label: 'Teaching Plan', icon: <CalendarDays className="w-4 h-4" /> },
          { id: 'activities', label: 'Academic Activities', icon: <Sparkles className="w-4 h-4" /> },
          { id: 'tasks', label: 'Teacher Tasks', icon: <CheckSquare className="w-4 h-4" /> },
          { id: 'teacher_reqs', label: 'Faculty Staffing Reqs', icon: <UserCheck2 className="w-4 h-4" /> },
          { id: 'audit_logs', label: 'Audit Trail', icon: <History className="w-4 h-4" /> },
          { id: 'settings', label: 'System Settings', icon: <Settings className="w-4 h-4" /> }
        ];

      case 'HOD':
        return [
          { id: 'dashboard', label: 'HOD Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'department', label: 'My Department', icon: <Building2 className="w-4 h-4" /> },
          { id: 'teacher_roles', label: 'Teacher Assign Role', icon: <UserCheck2 className="w-4 h-4 text-indigo-400" /> },
          { id: 'student_roles', label: 'Student Role Assignment', icon: <UserCheck className="w-4 h-4" /> },
          { id: 'workload', label: 'Faculty Workload', icon: <BarChart3 className="w-4 h-4" /> },
          { id: 'timetable', label: 'Dept Timetable', icon: <CalendarDays className="w-4 h-4" /> },
          { id: 'calendar', label: 'Academic Calendar', icon: <CalendarCheck className="w-4 h-4" /> },
          { id: 'teaching_plan', label: 'Teaching Plans', icon: <CalendarDays className="w-4 h-4" /> },
          { id: 'notices', label: 'Dept Notices', icon: <Megaphone className="w-4 h-4" /> },
          { id: 'tasks', label: 'Assign Tasks', icon: <CheckSquare className="w-4 h-4" /> },
          { id: 'teacher_reqs', label: 'Staff Requirements', icon: <BookmarkPlus className="w-4 h-4" /> },
          { id: 'reports', label: 'Dept Reports', icon: <FileSpreadsheet className="w-4 h-4" /> }
        ];

      case 'ACADEMIC_INCHARGE':
        return [
          { id: 'dashboard', label: 'Coordinator Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'teacher_roles', label: 'Teacher Assign Role', icon: <UserCheck2 className="w-4 h-4 text-indigo-400" /> },
          { id: 'student_roles', label: 'Student Role Assignment', icon: <UserCheck className="w-4 h-4" /> },
          { id: 'subject_management', label: 'Subject Management', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'teacher_management', label: 'Teacher Management', icon: <Users className="w-4 h-4" /> },
          { id: 'notices', label: 'Notices & Circulars', icon: <Megaphone className="w-4 h-4" /> },
          { id: 'timetable', label: 'Master Timetable', icon: <CalendarDays className="w-4 h-4" /> },
          { id: 'calendar', label: 'Academic Calendar', icon: <CalendarCheck className="w-4 h-4" /> },
          { id: 'teaching_plan', label: 'Teaching Plans', icon: <CalendarDays className="w-4 h-4" /> },
          { id: 'activities', label: 'Academic Activities', icon: <Sparkles className="w-4 h-4" /> },
          { id: 'allocations', label: 'Subject Allocations', icon: <Layers className="w-4 h-4" /> },
          { id: 'tasks', label: 'Teacher Tasks', icon: <CheckSquare className="w-4 h-4" /> },
          { id: 'reports', label: 'Academic Reports', icon: <FileSpreadsheet className="w-4 h-4" /> },
          { id: 'audit_logs', label: 'Audit Trail', icon: <History className="w-4 h-4" /> }
        ];

      case 'TEACHER':
      case 'CLASS_TEACHER':
        const teacherItems = [
          { id: 'dashboard', label: user.role === 'CLASS_TEACHER' ? 'Class Teacher Dashboard' : 'Teacher Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'timetable', label: 'My Timetable', icon: <CalendarDays className="w-4 h-4" /> },
          { id: 'calendar', label: 'Academic Calendar', icon: <CalendarCheck className="w-4 h-4" /> },
          { id: 'attendance', label: 'Record Attendance', icon: <ClipboardList className="w-4 h-4" /> },
          { id: 'assignments', label: 'Assignments & Grade', icon: <FileCheck className="w-4 h-4" /> },
          { id: 'syllabus_teacher', label: 'Syllabus Management', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'teaching_plan', label: 'Teaching Plan', icon: <CalendarDays className="w-4 h-4" /> },
          { id: 'materials', label: 'Study Materials', icon: <BookmarkPlus className="w-4 h-4" /> },
          { id: 'notices', label: 'Notices & Circulars', icon: <Megaphone className="w-4 h-4" /> },
          { id: 'class_tests', label: 'Class Tests', icon: <FileText className="w-4 h-4" /> },
          { id: 'marks', label: 'Manual Marks', icon: <ClipboardCheck className="w-4 h-4" /> },
          { id: 'add_students', label: 'Add Students', icon: <UserPlus className="w-4 h-4" /> },
          { id: 'my_tasks', label: 'My Tasks', icon: <CheckSquare className="w-4 h-4" /> },
          { id: 'appraisal', label: 'Performance Appraisal', icon: <Award className="w-4 h-4" /> },
          { id: 'profile', label: 'My Profile', icon: <Users className="w-4 h-4" /> }
        ];
        if (user.role === 'CLASS_TEACHER') {
          teacherItems.splice(1, 0, { id: 'student_roles', label: 'Student Role Assignment', icon: <UserCheck className="w-4 h-4" /> });
          teacherItems.splice(2, 0, { id: 'subactivities', label: 'Subactivities', icon: <Activity className="w-4 h-4" /> });
          teacherItems.splice(teacherItems.length - 2, 0, { id: 'teacher_performance', label: 'Teacher Performance', icon: <ClipboardCheck className="w-4 h-4" /> });
        }
        return teacherItems;

      case 'STUDENT':
        const studentItems: NavItem[] = [
          { id: 'dashboard', label: 'Student Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> }
        ];

        // Dynamically append special student leadership portals based on assigned roles
        const roles = user.studentRoles || [];
        if (roles.includes('CR')) {
          studentItems.push({
            id: 'cr_portal',
            label: 'Class Representative (CR)',
            icon: <Award className="w-4 h-4 text-blue-400" />,
            badge: 'CR'
          });
        }
        if (roles.includes('ACTIVITY_INCHARGE')) {
          studentItems.push({
            id: 'activity_incharge_portal',
            label: 'Activity Incharge',
            icon: <Sparkles className="w-4 h-4 text-purple-400" />,
            badge: 'LEAD'
          });
        }
        if (roles.includes('PROGRAM_COORDINATOR')) {
          studentItems.push({
            id: 'program_coordinator_portal',
            label: 'Program Coordinator',
            icon: <GraduationCap className="w-4 h-4 text-emerald-400" />,
            badge: 'COORD'
          });
        }

        studentItems.push(
          { id: 'timetable', label: 'My Class Timetable', icon: <CalendarDays className="w-4 h-4" /> },
          { id: 'attendance', label: 'My Attendance Logs', icon: <ClipboardList className="w-4 h-4" /> },
          { id: 'class_tests', label: 'Online/Class Tests', icon: <FileText className="w-4 h-4" /> },
          { id: 'assignments', label: 'My Assignments', icon: <FileCheck className="w-4 h-4" /> },
          { id: 'syllabus_student', label: 'My Syllabus', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'materials', label: 'Study Materials & Notes', icon: <BookmarkPlus className="w-4 h-4" /> },
          { id: 'notices', label: 'Notices & Circulars', icon: <Megaphone className="w-4 h-4" /> },
          { id: 'feedback', label: 'Teacher Feedback', icon: <HelpCircle className="w-4 h-4" /> },
          { id: 'activities', label: 'Student Activities', icon: <Sparkles className="w-4 h-4" /> },
          { id: 'profile', label: 'My Academic Profile', icon: <Users className="w-4 h-4" /> }
        );
        return studentItems;

      default:
        return [{ id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> }];
    }
  };

  const navItems = getNavItems();

  const renderSidebarContent = (isMobileView: boolean) => (
    <>
      {/* Brand Section */}
      <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="font-extrabold text-lg text-white tracking-tight truncate">SARWMS</h1>
            <p className="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase truncate">
              {user.role.replace('_', ' ')} PORTAL
            </p>
          </div>
        </div>
        {isMobileView && onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                if (isMobileView && onCloseMobile) {
                  onCloseMobile();
                }
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 active:bg-slate-800'
              }`}
            >
              <div className="flex items-center space-x-3 truncate">
                <span className={`shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`}>{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && (
                <span className="px-2 py-0.5 text-[10px] bg-slate-800 text-slate-300 rounded-full font-bold shrink-0 ml-1">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800 text-[11px] text-slate-500 flex flex-col space-y-2 shrink-0">
        {user.teacherRoles && user.teacherRoles.length > 0 && (
          <div className="space-y-1">
            <div className="flex items-center space-x-1 text-[10px] text-amber-400 font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              <span>Assigned Responsibilities</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {user.teacherRoles.map((r) => (
                <span
                  key={r}
                  className="px-2 py-0.5 text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-md"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        )}
        <div className="flex items-center justify-between pt-1">
          <span>Logged in as:</span>
          <span className="font-mono text-slate-300 font-semibold truncate max-w-[120px]">{user.username.split('@')[0]}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Permissions:</span>
          <span className="text-emerald-400 font-bold">{user.permissions.length} Active</span>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-xs md:hidden transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      {/* Mobile Sliding Drawer Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out md:hidden shadow-2xl ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderSidebarContent(true)}
      </aside>

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-900 text-slate-300 border-r border-slate-800 flex-col shrink-0 h-screen sticky top-0">
        {renderSidebarContent(false)}
      </aside>
    </>
  );
};
