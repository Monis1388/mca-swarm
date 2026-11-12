import React, { useState, useEffect } from 'react';
import { SubjectTeacherAssignment } from '../../types/academic';
import { User } from '../../types/auth';
import { useAuth } from '../../context/AuthContext';
import { Clock, AlertTriangle, CheckCircle2, TrendingUp, ShieldAlert, BarChart3 } from 'lucide-react';

export const WorkloadModule: React.FC = () => {
  const { token, user } = useAuth();
  const [allocations, setAllocations] = useState<SubjectTeacherAssignment[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Maximum weekly teaching threshold according to institutional policy
  const TARGET_MAX_HOURS = 16;

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [aRes, uRes] = await Promise.all([
        fetch('/api/subjects/allocations', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/users', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      const [aData, uData] = await Promise.all([aRes.json(), uRes.json()]);

      if (aRes.ok && aData.success) setAllocations(aData.allocations);
      if (uRes.ok && uData.success) {
        setTeachers(uData.users.filter((u: User) => (u.role === 'TEACHER' || u.role === 'CLASS_TEACHER') || u.role === 'CLASS_TEACHER' || u.role === 'HOD'));
      }
    } catch (err) {
      console.error('Workload fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Compute workload breakdown per teacher
  const teacherWorkloads = teachers.map((teacher) => {
    const assigned = allocations.filter(a => a.teacherId === teacher.id);
    const totalHours = assigned.reduce((sum, a) => sum + (a.assignedHours || 4), 0);
    const isOverloaded = totalHours > TARGET_MAX_HOURS;

    return {
      teacher,
      assigned,
      totalHours,
      isOverloaded,
      percentage: Math.min(100, Math.round((totalHours / TARGET_MAX_HOURS) * 100))
    };
  });

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            <span>Faculty Workload Analytics & Overload Safeguards</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time monitoring of weekly teaching hours per faculty against the institutional threshold of max {TARGET_MAX_HOURS} hours/week.
          </p>
        </div>
      </div>

      {/* Summary Alert Banner */}
      <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-2xl p-4 sm:p-5 shadow-xs flex items-start space-x-3 text-amber-900 dark:text-amber-200">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <span className="font-bold">Workload Distribution Policy Notice:</span>
          <p className="leading-relaxed text-amber-800 dark:text-amber-300">
            Faculty members exceeding {TARGET_MAX_HOURS} lecture hours per week are automatically flagged for overload review. HODs must optimize subject allocation to prevent teacher burn-out.
          </p>
        </div>
      </div>

      {/* Teacher Workload Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-3 py-12 text-center text-slate-400">Computing faculty workload metrics...</div>
        ) : (
          teacherWorkloads.map(({ teacher, assigned, totalHours, isOverloaded, percentage }) => (
            <div
              key={teacher.id}
              className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 sm:p-6 shadow-xs space-y-4 transition-all ${
                isOverloaded
                  ? 'border-rose-300 dark:border-rose-900/80'
                  : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">{teacher.fullName}</h4>
                  <p className="text-xs text-slate-500">{teacher.departmentName || 'Faculty'}</p>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-lg text-xs font-black font-mono ${
                    isOverloaded
                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}
                >
                  {totalHours} / {TARGET_MAX_HOURS} hrs
                </span>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  <span>Capacity Utilization</span>
                  <span>{percentage}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-full transition-all rounded-full ${
                      isOverloaded ? 'bg-rose-600' : percentage > 80 ? 'bg-amber-500' : 'bg-indigo-600'
                    }`}
                    style={{ width: `${Math.min(100, percentage)}%` }}
                  />
                </div>
              </div>

              {/* Subject List */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-2 border border-slate-100 dark:border-slate-800 text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Assigned Course Papers ({assigned.length}):
                </span>
                {assigned.length === 0 ? (
                  <span className="text-slate-400 text-[11px]">No active paper assigned.</span>
                ) : (
                  assigned.map((a) => (
                    <div key={a.id} className="flex justify-between text-[11px]">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{a.subjectCode} ({a.className})</span>
                      <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{a.assignedHours} hrs/wk</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
