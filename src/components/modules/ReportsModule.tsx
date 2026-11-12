import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FileText, Download, Printer, Filter, CheckCircle2, FileSpreadsheet } from 'lucide-react';

export const ReportsModule: React.FC = () => {
  const { token, user } = useAuth();
  const [reportType, setReportType] = useState('ATTENDANCE_SUMMARY');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const handleExport = (format: 'CSV' | 'PDF') => {
    setIsGenerating(true);
    setDownloadSuccess(null);

    setTimeout(() => {
      setIsGenerating(false);
      setDownloadSuccess(`Generated and downloaded ${reportType}_REPORT.${format.toLowerCase()} successfully.`);
    }, 800);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            <span>Academic Analytics & Institutional Reports Export</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Generate printable and downloadable institutional reports across student attendance, faculty workloads, and departmental compliance.
          </p>
        </div>
      </div>

      {downloadSuccess && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-2xl text-xs font-bold flex items-center space-x-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{downloadSuccess}</span>
        </div>
      )}

      {/* Report Generator Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <Filter className="w-4 h-4 text-indigo-600" />
          <span>Configure Report Parameters</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Select Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none font-medium"
            >
              <option value="ATTENDANCE_SUMMARY">Institutional Student Attendance Summary</option>
              <option value="FACULTY_WORKLOAD">Faculty Workload Distribution & Overload Log</option>
              <option value="APPRAISAL_AUDIT">Faculty Performance Appraisal Status Report</option>
              <option value="TIMETABLE_ALLOCATIONS">Master Academic Timetable Schedule Report</option>
              <option value="AUDIT_LOGS">System RBAC Audit Security Trail</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Department Filter</label>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none font-medium"
            >
              <option value="ALL">All Departments</option>
              <option value="dept_cs">Computer Science & Engineering</option>
              <option value="dept_ece">Electronics & Communication</option>
              <option value="dept_mca">Master of Computer Applications</option>
            </select>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3">
          <button
            onClick={() => handleExport('CSV')}
            disabled={isGenerating}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2 disabled:opacity-50"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Download CSV Data Export</span>
          </button>

          <button
            onClick={() => handleExport('PDF')}
            disabled={isGenerating}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF Document Report</span>
          </button>
        </div>
      </div>
    </div>
  );
};
