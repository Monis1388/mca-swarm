import React from 'react';
import { PerformanceAppraisalRecord } from '../../../types/academic';
import { Printer, X, Download, Award, CheckCircle2, ShieldAlert, FileText, Building2, User, Calendar } from 'lucide-react';

interface PBASReportModalProps {
  appraisal: PerformanceAppraisalRecord;
  onClose: () => void;
}

export const PBASReportModal: React.FC<PBASReportModalProps> = ({ appraisal, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'border-emerald-500 text-emerald-700 bg-emerald-50';
      case 'REJECTED':
        return 'border-rose-500 text-rose-700 bg-rose-50';
      case 'CHANGES_REQUESTED':
        return 'border-amber-500 text-amber-700 bg-amber-50';
      case 'SUBMITTED':
        return 'border-blue-500 text-blue-700 bg-blue-50';
      default:
        return 'border-slate-400 text-slate-700 bg-slate-50';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto print:p-0 print:bg-white print:static">
      {/* Container */}
      <div className="bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl my-8 overflow-hidden flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:border-none print:my-0 print:rounded-none">
        {/* Top Modal Controls (Hidden in Print) */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between print:hidden">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-sm">Annual Performance Appraisal Report (PBAS / API)</h3>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Download PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Content */}
        <div className="p-8 overflow-y-auto space-y-6 print:p-6 print:overflow-visible text-xs leading-relaxed" id="pbas-printable-report">
          {/* Institutional Header */}
          <div className="border-b-2 border-slate-900 pb-4 text-center space-y-1">
            <div className="flex items-center justify-center space-x-2 text-indigo-900 font-extrabold text-xl tracking-tight uppercase">
              <span>SARWMS UNIVERSITY ACADEMIC SYSTEM</span>
            </div>
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-widest">
              Performance Based Appraisal System (PBAS) - Annual Self-Assessment Report
            </p>
            <div className="inline-block mt-2 px-3 py-1 bg-slate-100 rounded-md font-bold text-slate-800 text-xs border border-slate-300">
              Academic Session / Year: <span className="text-indigo-700 font-extrabold">{appraisal.academicYear}</span>
            </div>
          </div>

          {/* Part A: General Information & Credentials */}
          <div className="space-y-3">
            <div className="bg-slate-100 px-3 py-1.5 font-bold uppercase text-slate-800 border-l-4 border-indigo-600 flex justify-between items-center">
              <span>PART A: GENERAL INFORMATION & FACULTY CREDENTIALS</span>
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-black border uppercase ${getStatusBadge(appraisal.status)}`}>
                STATUS: {appraisal.status.replace('_', ' ')}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-500 font-medium block">1. Faculty Name:</span>
                <span className="font-bold text-slate-900 text-sm">{appraisal.teacherName}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium block">2. Designation:</span>
                <span className="font-bold text-slate-900">{appraisal.designation || 'Assistant Professor'}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium block">3. Department:</span>
                <span className="font-bold text-slate-900">{appraisal.departmentName}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium block">4. Email Address:</span>
                <span className="font-mono text-slate-800">{appraisal.teacherEmail || 'faculty@sarwms.edu'}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium block">5. Assessment Period:</span>
                <span className="font-bold text-indigo-700">{appraisal.academicYear}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium block">6. Submission Timestamp:</span>
                <span className="font-medium text-slate-800">
                  {appraisal.submittedAt ? new Date(appraisal.submittedAt).toLocaleDateString() : 'Draft / In Progress'}
                </span>
              </div>
            </div>
          </div>

          {/* PBAS Executive Score Summary */}
          <div className="space-y-3">
            <div className="bg-slate-100 px-3 py-1.5 font-bold uppercase text-slate-800 border-l-4 border-indigo-600">
              EXECUTIVE API SCORE SUMMARY CARD
            </div>

            <div className="grid grid-cols-4 gap-3 text-center">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl">
                <span className="text-[11px] font-bold text-blue-900 uppercase block">Category I (Teaching)</span>
                <span className="text-xl font-extrabold text-blue-700">{appraisal.categoryIScore || 0}</span>
                <span className="text-[10px] text-blue-600 block mt-0.5">Points Claimed</span>
              </div>

              <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl">
                <span className="text-[11px] font-bold text-purple-900 uppercase block">Category II (Co-Curricular)</span>
                <span className="text-xl font-extrabold text-purple-700">{appraisal.categoryIIScore || 0}</span>
                <span className="text-[10px] text-purple-600 block mt-0.5">Max Capped (50)</span>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                <span className="text-[11px] font-bold text-emerald-900 uppercase block">Category III (Research)</span>
                <span className="text-xl font-extrabold text-emerald-700">{appraisal.categoryIIIScore || 0}</span>
                <span className="text-[10px] text-emerald-600 block mt-0.5">Publications & Projects</span>
              </div>

              <div className="p-3 bg-indigo-900 text-white rounded-xl shadow-xs">
                <span className="text-[11px] font-bold text-indigo-200 uppercase block">TOTAL API SCORE</span>
                <span className="text-2xl font-black text-white">{appraisal.totalApiScore || 0}</span>
                <span className="text-[10px] text-indigo-300 block mt-0.5">Grand Total Score</span>
              </div>
            </div>
          </div>

          {/* PART B: CATEGORY I */}
          <div className="space-y-3">
            <div className="bg-slate-100 px-3 py-1.5 font-bold uppercase text-slate-800 border-l-4 border-blue-600 flex justify-between items-center">
              <span>CATEGORY I: TEACHING, LEARNING & EVALUATION ACTIVITIES</span>
              <span className="font-extrabold text-blue-700">Category Score: {appraisal.categoryIScore || 0} pts</span>
            </div>

            {/* Courses Table */}
            <div className="border border-slate-300 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="bg-slate-200/80 text-slate-800 font-bold border-b border-slate-300">
                    <th className="p-2 border-r border-slate-300">Course / Subject</th>
                    <th className="p-2 border-r border-slate-300">Class & Sec</th>
                    <th className="p-2 border-r border-slate-300 text-center">L/P/T Hours</th>
                    <th className="p-2 border-r border-slate-300 text-center">Classes (Cond/Sched)</th>
                    <th className="p-2 border-r border-slate-300 text-center">% Conducted</th>
                    <th className="p-2 border-r border-slate-300">Resources & Innovative Methods</th>
                    <th className="p-2 text-right">API Score</th>
                  </tr>
                </thead>
                <tbody>
                  {(appraisal.categoryICourses || []).length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-3 text-center text-slate-400">No course data entered.</td>
                    </tr>
                  ) : (
                    appraisal.categoryICourses.map((c, idx) => (
                      <tr key={c.id || idx} className="border-b border-slate-200 even:bg-slate-50/50">
                        <td className="p-2 border-r border-slate-200 font-bold">
                          {c.subjectName} ({c.subjectCode})
                        </td>
                        <td className="p-2 border-r border-slate-200">{c.className} (Sec {c.section})</td>
                        <td className="p-2 border-r border-slate-200 text-center">
                          {c.lectureHours || 0}L / {c.practicalHours || 0}P / {c.tutorialHours || 0}T
                        </td>
                        <td className="p-2 border-r border-slate-200 text-center font-mono">
                          {c.totalClassesConducted} / {c.totalClassesScheduled}
                        </td>
                        <td className="p-2 border-r border-slate-200 text-center font-bold text-blue-700">
                          {c.percentageConducted}%
                        </td>
                        <td className="p-2 border-r border-slate-200 space-y-0.5">
                          <p><span className="font-semibold text-slate-700">Materials:</span> {c.teachingMaterialsUsed || 'Standard'}</p>
                          {c.innovativeTeachingMethods && (
                            <p><span className="font-semibold text-slate-700">Methods:</span> {c.innovativeTeachingMethods}</p>
                          )}
                        </td>
                        <td className="p-2 text-right font-bold text-slate-900">{c.apiScore || 50} pts</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Exam Duties Card */}
            {appraisal.categoryIExamDuties && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="flex justify-between items-center font-bold text-slate-800 border-b border-slate-200 pb-1">
                  <span>Examination, Valuation & Paper Setting Duties:</span>
                  <span className="text-blue-700 font-extrabold">{appraisal.categoryIExamDuties.apiScore || 30} pts</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="font-semibold text-slate-600">Invigilation Duties:</span>{' '}
                    <span>{appraisal.categoryIExamDuties.examinationDuties || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600">Valuation Duties:</span>{' '}
                    <span>{appraisal.categoryIExamDuties.valuationDuties || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600">Internal/External Examiner:</span>{' '}
                    <span>
                      {appraisal.categoryIExamDuties.internalExaminerDuties || appraisal.categoryIExamDuties.externalExaminerDuties || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600">Paper Setting Duties:</span>{' '}
                    <span>{appraisal.categoryIExamDuties.paperSettingDuties || 'N/A'}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* PART C: CATEGORY II */}
          <div className="space-y-3">
            <div className="bg-slate-100 px-3 py-1.5 font-bold uppercase text-slate-800 border-l-4 border-purple-600 flex justify-between items-center">
              <span>CATEGORY II: CO-CURRICULAR, EXTENSION & PROFESSIONAL ACTIVITIES</span>
              <span className="font-extrabold text-purple-700">Category Score: {appraisal.categoryIIScore || 0} pts</span>
            </div>

            <div className="border border-slate-300 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="bg-slate-200/80 text-slate-800 font-bold border-b border-slate-300">
                    <th className="p-2 border-r border-slate-300 w-10 text-center">#</th>
                    <th className="p-2 border-r border-slate-300">Activity Type</th>
                    <th className="p-2 border-r border-slate-300">Title & Nature of Responsibility</th>
                    <th className="p-2 border-r border-slate-300">Organization / Body</th>
                    <th className="p-2 border-r border-slate-300 text-center">Date / Duration</th>
                    <th className="p-2 text-right">API Score</th>
                  </tr>
                </thead>
                <tbody>
                  {(appraisal.categoryIIActivities || []).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-3 text-center text-slate-400">No Category II activities added.</td>
                    </tr>
                  ) : (
                    appraisal.categoryIIActivities.map((act, idx) => (
                      <tr key={act.id || idx} className="border-b border-slate-200 even:bg-slate-50/50">
                        <td className="p-2 border-r border-slate-200 text-center font-bold text-slate-500">{idx + 1}</td>
                        <td className="p-2 border-r border-slate-200 font-semibold text-purple-800 uppercase text-[10px]">
                          {act.activityType.replace('_', ' ')}
                        </td>
                        <td className="p-2 border-r border-slate-200">
                          <p className="font-bold text-slate-900">{act.title}</p>
                          {act.description && <p className="text-slate-600 text-[10px]">{act.description}</p>}
                        </td>
                        <td className="p-2 border-r border-slate-200">{act.organizationOrBody || 'Institutional'}</td>
                        <td className="p-2 border-r border-slate-200 text-center">{act.durationOrDate || 'Annual'}</td>
                        <td className="p-2 text-right font-bold text-slate-900">{act.apiScore || 15} pts</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* PART D: CATEGORY III */}
          <div className="space-y-3">
            <div className="bg-slate-100 px-3 py-1.5 font-bold uppercase text-slate-800 border-l-4 border-emerald-600 flex justify-between items-center">
              <span>CATEGORY III: RESEARCH, PUBLICATIONS & ACADEMIC CONTRIBUTIONS</span>
              <span className="font-extrabold text-emerald-700">Category Score: {appraisal.categoryIIIScore || 0} pts</span>
            </div>

            <div className="border border-slate-300 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="bg-slate-200/80 text-slate-800 font-bold border-b border-slate-300">
                    <th className="p-2 border-r border-slate-300 w-10 text-center">#</th>
                    <th className="p-2 border-r border-slate-300">Output Type</th>
                    <th className="p-2 border-r border-slate-300">Title / Project / Guidance Details</th>
                    <th className="p-2 border-r border-slate-300">Journal / Publisher / Funding</th>
                    <th className="p-2 border-r border-slate-300 text-center">Indexing / Authorship</th>
                    <th className="p-2 text-right">API Score</th>
                  </tr>
                </thead>
                <tbody>
                  {(appraisal.categoryIIIActivities || []).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-3 text-center text-slate-400">No Category III activities added.</td>
                    </tr>
                  ) : (
                    appraisal.categoryIIIActivities.map((act, idx) => (
                      <tr key={act.id || idx} className="border-b border-slate-200 even:bg-slate-50/50">
                        <td className="p-2 border-r border-slate-200 text-center font-bold text-slate-500">{idx + 1}</td>
                        <td className="p-2 border-r border-slate-200 font-semibold text-emerald-800 uppercase text-[10px]">
                          {act.activityType.replace('_', ' ')}
                        </td>
                        <td className="p-2 border-r border-slate-200">
                          <p className="font-bold text-slate-900">{act.title}</p>
                          <p className="text-slate-600 text-[10px]">{act.details}</p>
                        </td>
                        <td className="p-2 border-r border-slate-200">
                          {act.issnIsbn && <span className="block font-mono">ISBN/ISSN: {act.issnIsbn}</span>}
                          {act.impactFactorOrFunding && <span>Funding/IF: {act.impactFactorOrFunding}</span>}
                        </td>
                        <td className="p-2 border-r border-slate-200 text-center text-[10px]">
                          <span className="font-bold block">{act.indexing || 'UGC CARE / Scopus'}</span>
                          <span className="text-slate-500">{act.authorshipOrRole || 'Principal Author'}</span>
                        </td>
                        <td className="p-2 text-right font-bold text-slate-900">{act.apiScore || 25} pts</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Supporting Evidence Attached */}
          <div className="space-y-2">
            <div className="bg-slate-100 px-3 py-1.5 font-bold uppercase text-slate-800 border-l-4 border-slate-700">
              EVIDENCE & SUPPORTING DOCUMENTS ATTACHED
            </div>
            {(appraisal.evidenceDocuments || []).length === 0 ? (
              <p className="text-slate-500 italic p-2">No electronic evidence documents attached.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {appraisal.evidenceDocuments.map((doc, idx) => (
                  <div key={doc.id || idx} className="p-2 bg-slate-50 border border-slate-200 rounded flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                    <div className="truncate text-[10px]">
                      <p className="font-bold truncate">{doc.fileName}</p>
                      <p className="text-slate-500">{doc.category} - {doc.fileSize || 'Attached'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Verification & Official Sign-off */}
          <div className="mt-8 pt-6 border-t-2 border-slate-300 space-y-6">
            <div className="grid grid-cols-2 gap-8">
              {/* Faculty Self Declaration */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                <h5 className="font-bold text-slate-900 uppercase text-xs">Faculty Self-Declaration:</h5>
                <p className="text-[10px] text-slate-600 italic">
                  "I hereby certify that all performance details, teaching hours, exam duties, co-curricular records, research publications and evidence documents submitted above are true, accurate and complete to the best of my knowledge."
                </p>
                <div className="pt-6 border-t border-slate-200 flex justify-between items-end text-[11px]">
                  <div>
                    <span className="font-bold block">{appraisal.teacherName}</span>
                    <span className="text-slate-500">{appraisal.designation || 'Assistant Professor'}</span>
                  </div>
                  <div className="text-right text-slate-500">
                    <span>Signature / Date: ____________</span>
                  </div>
                </div>
              </div>

              {/* Class Teacher Verification & Decision */}
              <div className="p-4 bg-indigo-50/50 border border-indigo-200 rounded-xl space-y-4">
                <div className="flex justify-between items-center">
                  <h5 className="font-bold text-indigo-950 uppercase text-xs">Class Teacher Verification:</h5>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase border ${getStatusBadge(appraisal.verification?.status || appraisal.status)}`}>
                    {appraisal.verification?.status || appraisal.status}
                  </span>
                </div>

                <div className="text-[11px] space-y-1">
                  <span className="font-bold text-slate-700 block">Verification Remarks:</span>
                  <p className="p-2 bg-white rounded border border-indigo-100 text-slate-800 text-[10px] min-h-[40px]">
                    {appraisal.verification?.remarks || 'Verified based on department timetable, attendance logs, and submitted publication proofs.'}
                  </p>
                </div>

                <div className="pt-4 border-t border-indigo-200 flex justify-between items-end text-[11px]">
                  <div>
                    <span className="font-bold block text-slate-900">
                      {appraisal.verification?.verifiedByName || 'Class Teacher / Verifier'}
                    </span>
                    <span className="text-indigo-600 text-[10px] font-semibold">
                      {appraisal.verification?.verifiedByRole || 'Class Teacher Authority'}
                    </span>
                  </div>
                  <div className="text-right text-slate-500">
                    <span>
                      {appraisal.verification?.verifiedAt
                        ? new Date(appraisal.verification.verifiedAt).toLocaleDateString()
                        : 'Date: ____________'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="text-center text-[10px] text-slate-400 pt-4 border-t border-slate-200">
            SARWMS Academic ERP • Generated automatically • Confidential Performance Record
          </div>
        </div>
      </div>
    </div>
  );
};
