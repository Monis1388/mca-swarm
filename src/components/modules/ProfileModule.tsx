import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Shield, Building2, Mail, BadgeCheck, Lock, Hash, Award, Sparkles, Clock } from 'lucide-react';
import { safeFetchJson } from '../../utils/api';

export const ProfileModule: React.FC = () => {
  const { user, token } = useAuth();
  const [assignedRoles, setAssignedRoles] = useState<any[]>([]);

  useEffect(() => {
    if (token && (user?.role === 'TEACHER' || user?.role === 'CLASS_TEACHER')) {
      safeFetchJson('/api/teacher-roles/my-roles', {
        headers: { Authorization: `Bearer ${token}` }
      }).then((res) => {
        if (res.ok && res.data?.assignments) {
          setAssignedRoles(res.data.assignments);
        }
      });
    }
  }, [token, user]);

  if (!user) return null;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Profile Banner Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6">
        <div className="w-20 h-20 rounded-2xl bg-indigo-600 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
          {user.fullName.charAt(0)}
        </div>

        <div className="space-y-2 text-center sm:text-left flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start space-x-2">
                <span>{user.fullName}</span>
                <BadgeCheck className="w-5 h-5 text-indigo-600" />
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">{user.email}</p>
            </div>

            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 rounded-lg text-xs font-black uppercase font-mono border border-indigo-200 dark:border-indigo-900 self-center sm:self-start">
              {user.role.replace('_', ' ')}
            </span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
            Smart Academic Role Workflow Management System (SARWMS) Authenticated Account
          </p>
        </div>
      </div>

      {/* Additional Assigned Roles (Teacher / Class Teacher) */}
      {(user.role === 'TEACHER' || user.role === 'CLASS_TEACHER') && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Assigned Custom Responsibilities & Roles</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              {assignedRoles.length} Active
            </span>
          </div>

          {assignedRoles.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No additional responsibilities currently assigned.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {assignedRoles.map((roleObj: any) => (
                <div
                  key={roleObj.id || roleObj.roleName}
                  className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 dark:bg-amber-950/20 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-amber-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      {roleObj.roleName}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-500/10 text-emerald-400 uppercase">
                      {roleObj.status || 'ACTIVE'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 space-y-0.5">
                    <p>Department: <span className="text-slate-200 font-semibold">{roleObj.departmentName}</span></p>
                    <p>Assigned By: <span className="text-slate-200 font-semibold">{roleObj.assignedByName} ({roleObj.assignedByRole?.replace('_', ' ')})</span></p>
                    {roleObj.notes && <p className="italic text-slate-300">Note: "{roleObj.notes}"</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Account Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-indigo-600" />
            <span>Academic Department Details</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500">Department:</span>
              <span className="font-bold text-slate-900 dark:text-white">{user.departmentName || 'Central Administration'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500">Employee / Roll No:</span>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{user.employeeId || user.studentRollNo || 'ADM-001'}</span>
            </div>
            {user.className && (
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Class Section:</span>
                <span className="font-bold text-slate-900 dark:text-white">{user.className}</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
            <Shield className="w-4 h-4 text-indigo-600" />
            <span>Assigned Security Permissions</span>
          </h3>

          <div className="flex flex-wrap gap-1.5">
            {user.permissions.map((perm) => (
              <span key={perm} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md text-[10px] font-mono font-bold">
                {perm}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
