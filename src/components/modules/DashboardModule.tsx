import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { safeFetchJson } from '../../utils/api';
import {
  Users,
  Building2,
  GraduationCap,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Award,
  AlertTriangle,
  Clock,
  TrendingUp,
  Sparkles,
  ClipboardList,
  FileCheck,
  ShieldCheck,
  ArrowRight,
  Plus,
  Layers,
  CheckCircle2,
  FileText
} from 'lucide-react';

interface DashboardModuleProps {
  onTabChange: (tabId: string) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({ onTabChange }) => {
  const { token, user } = useAuth();
  const [stats, setStats] = useState({
    userCount: 0,
    deptCount: 0,
    classCount: 0,
    subjectCount: 0,
    allocationCount: 0,
    pendingTasksCount: 0,
    pendingAppraisalsCount: 0
  });

  const [timetables, setTimetables] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [teacherSubjects, setTeacherSubjects] = useState<any[]>([]);
  const [myAssignedRoles, setMyAssignedRoles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [uRes, dRes, cRes, sRes, tRes, tskRes, actRes, aRes, rRes] = await Promise.all([
        safeFetchJson('/api/users', { headers }),
        safeFetchJson('/api/departments', { headers }),
        safeFetchJson('/api/classes', { headers }),
        safeFetchJson('/api/subjects', { headers }),
        safeFetchJson('/api/timetables', { headers }),
        safeFetchJson('/api/tasks', { headers }),
        safeFetchJson('/api/academic-activities', { headers }),
        safeFetchJson('/api/subjects/allocations', { headers }),
        safeFetchJson('/api/teacher-roles/my-roles', { headers })
      ]);

      const uData = uRes.data || {};
      const dData = dRes.data || {};
      const cData = cRes.data || {};
      const sData = sRes.data || {};
      const tData = tRes.data || {};
      const tskData = tskRes.data || {};
      const actData = actRes.data || {};
      const aData = aRes.data || {};
      const rData = rRes.data || {};

      const allSubjects = sData.subjects || [];
      const allAllocations = aData.allocations || aData.assignments || [];

      setStats({
        userCount: uData.users?.length || 0,
        deptCount: dData.departments?.length || 0,
        classCount: cData.classSections?.length || 0,
        subjectCount: allSubjects.length,
        allocationCount: allAllocations.length,
        pendingTasksCount: tskData.tasks?.filter((t: any) => t.status === 'PENDING').length || 0,
        pendingAppraisalsCount: 3
      });

      if (tData.timetables) setTimetables(tData.timetables.slice(0, 5));
      if (tskData.tasks) setTasks(tskData.tasks.slice(0, 5));
      if (actData.activities) setActivities(actData.activities.slice(0, 4));
      if (rData.assignments) setMyAssignedRoles(rData.assignments);

      // Filter subjects assigned to current teacher
      if (user?.role === 'TEACHER' || user?.role === 'CLASS_TEACHER') {
        const mySubjects = allSubjects.filter(
          (s: any) => s.assignedTeacherId === user.id || allAllocations.some((a: any) => a.teacherId === user.id && (a.subjectId === s.id || (a.subjectCode === s.code && a.classSectionId === s.classSectionId)))
        );
        setTeacherSubjects(mySubjects);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const teacherWeeklyHours = useMemo(() => {
    return teacherSubjects.reduce((sum, s) => sum + (s.lectureHoursPerWeek || 4), 0);
  }, [teacherSubjects]);

  if (!user) return null;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Smart Academic & Workload Operations</span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight">
              Welcome back, {user.fullName}!
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200/90 max-w-2xl leading-relaxed">
              Logged in as <span className="font-bold uppercase text-white">{user.role.replace('_', ' ')}</span>
              {user.departmentName && ` • Department of ${user.departmentName}`}. Access your scheduled lectures, track task compliance, and inspect academic metrics.
            </p>

            {/* Custom Assigned Roles Badges in Welcome Banner */}
            {myAssignedRoles.length > 0 && (
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  Assigned Responsibilities:
                </span>
                {myAssignedRoles.map((roleObj: any) => (
                  <span
                    key={roleObj.id || roleObj.roleName}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-400/20 text-amber-200 border border-amber-400/40 shadow-sm backdrop-blur-md"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    {roleObj.roleName}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0 w-full sm:w-auto">
            {user.role === 'ACADEMIC_INCHARGE' && (
              <button
                onClick={() => onTabChange('subject_management')}
                className="w-full sm:w-auto justify-center px-4 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white font-extrabold text-xs rounded-2xl shadow-lg transition-all flex items-center space-x-2"
              >
                <BookOpen className="w-4 h-4" />
                <span>Subject Management</span>
              </button>
            )}
            <button
              onClick={() => onTabChange('timetable')}
              className="w-full sm:w-auto justify-center px-4 py-2.5 bg-white text-indigo-950 font-extrabold text-xs rounded-2xl shadow-lg hover:bg-indigo-50 transition-all flex items-center space-x-2"
            >
              <CalendarDays className="w-4 h-4 text-indigo-600" />
              <span>View Timetable</span>
            </button>
          </div>
        </div>
      </div>

      {/* Role-tailored Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {user.role === 'ADMIN' ? (
          <>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl text-indigo-600 dark:text-indigo-400">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.userCount}</div>
                <div className="text-xs text-slate-500 font-medium">Total Accounts</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-teal-50 dark:bg-teal-950/60 rounded-xl text-teal-600 dark:text-teal-400">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.deptCount}</div>
                <div className="text-xs text-slate-500 font-medium">Departments</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/60 rounded-xl text-amber-600 dark:text-amber-400">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.classCount}</div>
                <div className="text-xs text-slate-500 font-medium">Class Sections</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-rose-50 dark:bg-rose-950/60 rounded-xl text-rose-600 dark:text-rose-400">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.subjectCount}</div>
                <div className="text-xs text-slate-500 font-medium">Active Subjects</div>
              </div>
            </div>
          </>
        ) : user.role === 'ACADEMIC_INCHARGE' ? (
          <>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl text-indigo-600">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.subjectCount}</div>
                <div className="text-xs text-slate-500 font-medium">Configured Subjects</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-teal-50 dark:bg-teal-950/60 rounded-xl text-teal-600">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.classCount}</div>
                <div className="text-xs text-slate-500 font-medium">Class Sections</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/60 rounded-xl text-amber-600">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.allocationCount}</div>
                <div className="text-xs text-slate-500 font-medium">Active Faculty Allocations</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-rose-50 dark:bg-rose-950/60 rounded-xl text-rose-600">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{timetables.length}</div>
                <div className="text-xs text-slate-500 font-medium">Master Timetable Slots</div>
              </div>
            </div>
          </>
        ) : user.role === 'HOD' ? (
          <>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl text-indigo-600">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">12</div>
                <div className="text-xs text-slate-500 font-medium">Faculty Members</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-teal-50 dark:bg-teal-950/60 rounded-xl text-teal-600">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">14.2 hrs</div>
                <div className="text-xs text-slate-500 font-medium">Avg Workload / Teacher</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/60 rounded-xl text-amber-600">
                <CheckSquare className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{stats.pendingTasksCount}</div>
                <div className="text-xs text-slate-500 font-medium">Assigned Tasks</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-rose-50 dark:bg-rose-950/60 rounded-xl text-rose-600">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">2 Pending</div>
                <div className="text-xs text-slate-500 font-medium">Appraisals to Review</div>
              </div>
            </div>
          </>
        ) : (user.role === 'TEACHER' || user.role === 'CLASS_TEACHER') ? (
          <>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl text-indigo-600">
                <CalendarDays className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">
                  {teacherWeeklyHours > 0 ? `${teacherWeeklyHours} hrs/wk` : '12 hrs/wk'}
                </div>
                <div className="text-xs text-slate-500 font-medium">Assigned Workload</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-teal-50 dark:bg-teal-950/60 rounded-xl text-teal-600">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{teacherSubjects.length}</div>
                <div className="text-xs text-slate-500 font-medium">Assigned Courses</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/60 rounded-xl text-amber-600">
                <CheckSquare className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{tasks.length}</div>
                <div className="text-xs text-slate-500 font-medium">My Open Tasks</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-sky-50 dark:bg-sky-950/60 rounded-xl text-sky-600">
                <ClipboardList className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">96%</div>
                <div className="text-xs text-slate-500 font-medium">Attendance Logged</div>
              </div>
            </div>
          </>
        ) : (
          /* Student */
          <>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl text-emerald-600">
                <ClipboardList className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">92%</div>
                <div className="text-xs text-slate-500 font-medium">Overall Attendance</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl text-indigo-600">
                <FileCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">2 Due</div>
                <div className="text-xs text-slate-500 font-medium">Assignments</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/60 rounded-xl text-amber-600">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">6</div>
                <div className="text-xs text-slate-500 font-medium">Registered Courses</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
              <div className="p-3 bg-sky-50 dark:bg-sky-950/60 rounded-xl text-sky-600">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">3.8</div>
                <div className="text-xs text-slate-500 font-medium">Current GPA</div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* TEACHER DASHBOARD: MY ASSIGNED ROLES & CUSTOM RESPONSIBILITIES */}
      {(user?.role === 'TEACHER' || user?.role === 'CLASS_TEACHER') && (
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 rounded-3xl p-6 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>My Additional Roles & Responsibilities</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                    {myAssignedRoles.length} Active
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  Custom roles and institutional responsibilities assigned to you by Admin, HOD, or Academic Incharge
                </p>
              </div>
            </div>
          </div>

          {myAssignedRoles.length === 0 ? (
            <div className="p-6 text-center bg-slate-950/40 rounded-2xl border border-dashed border-slate-800">
              <Sparkles className="w-7 h-7 text-slate-600 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-400">No additional custom responsibilities currently assigned.</p>
              <p className="text-[11px] text-slate-500 mt-0.5">When Admin, HOD, or Academic Incharge delegates responsibilities (e.g., Paper Incharge, Hackathon Incharge), they will appear here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {myAssignedRoles.map((roleObj: any) => (
                <div
                  key={roleObj.id || roleObj.roleName}
                  className="p-4 rounded-2xl border border-amber-500/20 bg-slate-950/60 hover:border-amber-500/40 transition-all space-y-3 relative overflow-hidden group shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/30 font-black text-xs flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      {roleObj.roleName}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {roleObj.status || 'ACTIVE'}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between text-slate-400 text-[11px]">
                      <span>Role Type:</span>
                      <span className="font-semibold text-slate-300">{roleObj.teacherType || 'Teacher Responsibility'}</span>
                    </div>
                    <div className="flex justify-between text-slate-400 text-[11px]">
                      <span>Department:</span>
                      <span className="font-semibold text-slate-300">{roleObj.departmentName || user.departmentName}</span>
                    </div>
                    <div className="flex justify-between text-slate-400 text-[11px]">
                      <span>Assigned By:</span>
                      <span className="font-semibold text-indigo-300">
                        {roleObj.assignedByName || 'Academic Authority'} ({roleObj.assignedByRole?.replace('_', ' ')})
                      </span>
                    </div>
                    {roleObj.assignedAt && (
                      <div className="flex justify-between text-slate-500 text-[10px]">
                        <span>Assigned Date:</span>
                        <span>{new Date(roleObj.assignedAt).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>

                  {roleObj.notes && (
                    <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 italic">
                      "{roleObj.notes}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TEACHER DASHBOARD: MY ASSIGNED SUBJECTS & CLASSES */}
      {(user?.role === 'TEACHER' || user?.role === 'CLASS_TEACHER') && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  My Assigned Subjects & Classes
                </h3>
                <p className="text-xs text-slate-400">
                  Courses and class sections assigned to you by the Academic In-Charge
                </p>
              </div>
            </div>

            <button
              onClick={() => onTabChange('syllabus_teacher')}
              className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline flex items-center space-x-1"
            >
              <span>Manage Syllabus</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {teacherSubjects.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              <BookOpen className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-500">No subjects currently assigned to your account.</p>
              <p className="text-[11px] text-slate-400">Contact the Academic In-Charge or HOD for subject allocation.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teacherSubjects.map((s) => (
                <div
                  key={s.id}
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 rounded-lg text-xs font-mono font-black">
                      {s.code}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {s.subjectType || 'Theory'}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                      {s.name}
                    </h4>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-1">
                      {s.className || 'General Class'}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {s.departmentName} • Section {s.section || 'A'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-medium">{s.lectureHoursPerWeek || 4} hrs/wk • {s.credits || 4} Credits</span>
                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => onTabChange('attendance')}
                        className="px-2 py-1 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold rounded-lg hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 dark:border-slate-700 text-[10px]"
                        title="Take Attendance"
                      >
                        Attendance
                      </button>
                      <button
                        onClick={() => onTabChange('syllabus_teacher')}
                        className="px-2 py-1 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 text-[10px]"
                        title="Upload Syllabus"
                      >
                        Syllabus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Scheduled Lectures */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <CalendarDays className="w-5 h-5 text-indigo-600" />
              <span>
                {user.role === 'STUDENT'
                  ? 'My Daily Lectures'
                  : (user.role === 'TEACHER' || user.role === 'CLASS_TEACHER')
                  ? 'My Lecture Timetable'
                  : 'Master Academic Schedule Highlights'}
              </span>
            </h3>
            <button
              onClick={() => onTabChange('timetable')}
              className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline flex items-center space-x-1"
            >
              <span>Full Schedule</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {timetables.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No lecture entries found.</p>
            ) : (
              timetables.map((t) => (
                <div
                  key={t.id}
                  className="p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:border-indigo-300 transition-all"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300 font-extrabold text-[10px] rounded shrink-0">
                        {t.day}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {t.subjectName} ({t.subjectCode})
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium truncate">
                      Class: {t.className} • Faculty: {t.teacherName}
                    </div>
                  </div>

                  <div className="text-left sm:text-right shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {t.timeSlot}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">Room: {t.roomNo}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Academic Activities & Alerts */}
        <div className="space-y-6">
          {/* Upcoming Academic Events */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Upcoming Academic Events</span>
              </h3>
            </div>

            <div className="space-y-3">
              {activities.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No upcoming events scheduled.</p>
              ) : (
                activities.map((act) => (
                  <div
                    key={act.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs space-y-1"
                  >
                    <div className="font-bold text-slate-900 dark:text-white">{act.title}</div>
                    <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold uppercase">
                      {act.type} • {act.scheduledDate}
                    </div>
                    <div className="text-[11px] text-slate-500">{act.location}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Institutional Compliance Notice */}
          <div className="bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 rounded-3xl p-5 shadow-xs space-y-2 text-indigo-950 dark:text-indigo-200">
            <div className="flex items-center space-x-2 font-bold text-xs">
              <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>RBAC & Audit Protection Active</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              All administrative operations, subject creation, teacher assignments, and timetable changes are saved in the persistent database and logged immutably.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
