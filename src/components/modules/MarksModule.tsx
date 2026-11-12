import React, { useState, useEffect } from 'react';
import { Subject, ClassSection } from '../../types/academic';
import { useAuth } from '../../context/AuthContext';
import { ClipboardCheck, Search, Save, UserCircle, PlusCircle, Trash2, Clock, X } from 'lucide-react';
import { safeFetchJson } from '../../utils/api';

interface Student {
  id: string;
  fullName: string;
  studentRollNo: string;
}

interface MarkEntry {
  _id?: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  internalMarks: number;
  totalMarks?: number;
  isNew?: boolean;
  history?: {
    internalMarks: number;
    totalMarks?: number;
    updatedAt: string;
    updatedBy: string;
  }[];
}

export const MarksModule: React.FC = () => {
  const { token, user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Filters
  const [subjectId, setSubjectId] = useState('');
  const [classSectionId, setClassSectionId] = useState('');
  const [search, setSearch] = useState('');

  // Data
  const [students, setStudents] = useState<Student[]>([]);
  const [marksData, setMarksData] = useState<Record<string, MarkEntry>>({});
  
  // New Manual Row State
  const [newRow, setNewRow] = useState({ studentName: '', rollNumber: '', internalMarks: 0 });
  
  // History Modal State
  const [historyModalStudent, setHistoryModalStudent] = useState<MarkEntry | null>(null);
  
  // Status
  const [statusMsg, setStatusMsg] = useState<{type: 'success' | 'error', text: string} | null>(null);

  // Max config
  const MAX_INTERNAL = 20;

  const [allAllocations, setAllAllocations] = useState<any[]>([]);

  useEffect(() => {
    fetchFilters();
  }, [token]);

  useEffect(() => {
    if (subjectId && allAllocations.length > 0) {
      const filteredClasses = allAllocations
        .filter(a => a.subjectId === subjectId)
        .map(a => ({ id: a.classSectionId, className: a.className } as unknown as ClassSection));
      const uniqueCls = Array.from(new Map(filteredClasses.map(c => [c.id, c])).values()) as ClassSection[];
      setClasses(uniqueCls);

      // If current classSectionId is not in uniqueCls, switch or select first
      if (uniqueCls.length > 0 && !uniqueCls.some(c => c.id === classSectionId)) {
        setClassSectionId(uniqueCls[0].id);
      }
    }
  }, [subjectId, allAllocations]);

  useEffect(() => {
    if (subjectId && classSectionId) {
      loadStudentsAndMarks();
    } else {
      setStudents([]);
      setMarksData({});
    }
  }, [subjectId, classSectionId]);

  const fetchFilters = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const aRes = await safeFetchJson('/api/subjects/allocations', { headers });
      
      if (aRes.ok && aRes.data?.success) {
        const allocations = aRes.data.allocations || [];
        setAllAllocations(allocations);

        const uniqueSubjects = Array.from(
          new Map(allocations.map((a: any) => [a.subjectId, { id: a.subjectId, name: a.subjectName } as unknown as Subject])).values()
        ) as Subject[];
        setSubjects(uniqueSubjects);

        const uniqueClasses = Array.from(
          new Map(allocations.map((a: any) => [a.classSectionId, { id: a.classSectionId, className: a.className } as unknown as ClassSection])).values()
        ) as ClassSection[];
        setClasses(uniqueClasses);

        // Auto select first subject if none selected
        if (uniqueSubjects.length > 0 && !subjectId) {
          setSubjectId(uniqueSubjects[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching subject filters:', err);
    }
  };

  const loadStudentsAndMarks = async () => {
    setIsLoading(true);
    setStatusMsg(null);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const [stuRes, marksRes] = await Promise.all([
        safeFetchJson(`/api/marks/students?classSectionId=${classSectionId}`, { headers }),
        safeFetchJson(`/api/marks?subjectId=${subjectId}&classSectionId=${classSectionId}`, { headers })
      ]);

      let stList: Student[] = [];
      let mList: MarkEntry[] = [];
      
      if (stuRes.ok && stuRes.data?.success) stList = stuRes.data.students || [];
      if (marksRes.ok && marksRes.data?.success) mList = marksRes.data.marks || [];

      setStudents(stList);

      const mData: Record<string, MarkEntry> = {};
      
      stList.forEach(st => {
        mData[st.id] = {
          studentId: st.id,
          studentName: st.fullName,
          rollNumber: st.studentRollNo || 'N/A',
          internalMarks: 0,
          totalMarks: 0
        };
      });

      // Override with saved marks from MongoDB
      mList.forEach(m => {
        let targetId = m.studentId;
        if (m.studentId && m.studentId.startsWith('manual_')) {
          const matchedStudent = stList.find(s => s.studentRollNo === m.rollNumber);
          if (matchedStudent) {
            targetId = matchedStudent.id;
          }
        }
        const internal = typeof m.internalMarks === 'number' ? m.internalMarks : 0;
        mData[targetId] = {
          studentId: targetId,
          studentName: m.studentName || mData[targetId]?.studentName || 'Student',
          rollNumber: m.rollNumber || mData[targetId]?.rollNumber || 'N/A',
          internalMarks: internal,
          totalMarks: typeof m.totalMarks === 'number' ? m.totalMarks : internal,
          _id: m._id,
          history: m.history || []
        };
      });

      setMarksData(mData);
    } catch (err) {
      console.error('Error loading marks data:', err);
      setStatusMsg({ type: 'error', text: 'Failed to load marks from database.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkChange = (studentId: string, field: keyof MarkEntry, value: string) => {
    let numVal = parseInt(value, 10);
    if (isNaN(numVal)) numVal = 0;
    
    if (field === 'internalMarks' && numVal > MAX_INTERNAL) numVal = MAX_INTERNAL;
    if (numVal < 0) numVal = 0;

    setMarksData(prev => {
      const entry = { ...prev[studentId], [field]: numVal };
      entry.totalMarks = entry.internalMarks || 0;
      return { ...prev, [studentId]: entry };
    });
  };

  const handleNewRowChange = (field: keyof typeof newRow, value: string) => {
    if (field === 'studentName' || field === 'rollNumber') {
      setNewRow(prev => ({ ...prev, [field]: value }));
      return;
    }
    
    let numVal = parseInt(value, 10);
    if (isNaN(numVal)) numVal = 0;
    
    if (field === 'internalMarks' && numVal > MAX_INTERNAL) numVal = MAX_INTERNAL;
    if (numVal < 0) numVal = 0;

    setNewRow(prev => ({ ...prev, [field]: numVal }));
  };

  const saveManualRow = async () => {
    if (!newRow.studentName || !newRow.rollNumber) {
      setStatusMsg({ type: 'error', text: 'Name and Roll Number are required.' });
      return;
    }
    
    const fakeId = `manual_${Date.now()}`;
    const newEntry: MarkEntry = {
      studentId: fakeId,
      studentName: newRow.studentName,
      rollNumber: newRow.rollNumber,
      internalMarks: newRow.internalMarks,
      totalMarks: newRow.internalMarks,
      isNew: true
    };
    
    // Add to local state
    setMarksData(prev => ({ ...prev, [fakeId]: newEntry }));
    
    // Attempt save
    const success = await saveMarks(fakeId, newEntry);
    if (success) {
      // Reset row
      setNewRow({ studentName: '', rollNumber: '', internalMarks: 0 });
    }
  };

  const saveMarks = async (studentId: string, customEntry?: MarkEntry): Promise<boolean> => {
    const entry = customEntry || marksData[studentId];
    if (!entry) return false;

    const sub = subjects.find(s => s.id === subjectId);
    const cls = classes.find(c => c.id === classSectionId);

    try {
      const res = await safeFetchJson('/api/marks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          studentId: entry.studentId,
          studentName: entry.studentName,
          rollNumber: entry.rollNumber,
          subjectId,
          subjectName: sub?.name || '',
          classSectionId,
          className: cls?.className || '',
          internalMarks: entry.internalMarks,
          totalMarks: entry.internalMarks
        })
      });

      if (res.ok && res.data?.success) {
        setStatusMsg({ type: 'success', text: `Saved marks for ${entry.studentName}` });
        
        const savedData = res.data.marks;
        setMarksData(prev => ({
          ...prev,
          [studentId]: { 
            ...prev[studentId], 
            isNew: false, 
            _id: savedData._id, 
            history: savedData.history || prev[studentId]?.history 
          }
        }));
        
        setTimeout(() => setStatusMsg(null), 3000);
        return true;
      } else {
        setStatusMsg({ type: 'error', text: res.data?.message || 'Error saving marks' });
        return false;
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Network error saving marks.' });
      return false;
    }
  };
  
  const saveAllMarks = async () => {
    const entries: MarkEntry[] = Object.values(marksData);
    if (entries.length === 0) {
      setStatusMsg({ type: 'error', text: 'No marks available to save.' });
      return;
    }

    setStatusMsg({ type: 'success', text: 'Saving all marks to MongoDB...' });
    const sub = subjects.find(s => s.id === subjectId);
    const cls = classes.find(c => c.id === classSectionId);

    const payload = entries.map(entry => ({
      studentId: entry.studentId,
      studentName: entry.studentName,
      rollNumber: entry.rollNumber,
      subjectId,
      subjectName: sub?.name || '',
      classSectionId,
      className: cls?.className || '',
      internalMarks: entry.internalMarks || 0,
      totalMarks: entry.internalMarks || 0
    }));

    try {
      const res = await safeFetchJson('/api/marks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ marks: payload })
      });

      if (res.ok && res.data?.success) {
        const savedList: any[] = Array.isArray(res.data.marks) ? res.data.marks : [res.data.marks];
        setMarksData(prev => {
          const next = { ...prev };
          savedList.forEach(saved => {
            if (next[saved.studentId]) {
              next[saved.studentId] = {
                ...next[saved.studentId],
                _id: saved._id,
                isNew: false,
                history: saved.history || next[saved.studentId].history
              };
            }
          });
          return next;
        });

        setStatusMsg({ type: 'success', text: `Successfully saved marks for ${savedList.length} students in MongoDB.` });
        setTimeout(() => setStatusMsg(null), 3000);
      } else {
        setStatusMsg({ type: 'error', text: res.data?.message || 'Error saving marks to MongoDB.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Network error saving marks to MongoDB.' });
    }
  };

  const deleteMarks = async (studentId: string) => {
    const entry = marksData[studentId];
    if (!entry) return;

    if (!window.confirm(`Are you sure you want to delete marks for ${entry.studentName}?`)) return;

    // If it's a new manual row that hasn't been saved yet
    if (entry.isNew) {
      setMarksData(prev => {
        const newData = { ...prev };
        delete newData[studentId];
        return newData;
      });
      return;
    }

    try {
      const res = await safeFetchJson(`/api/marks?studentId=${studentId}&subjectId=${subjectId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok && res.data?.success) {
        setStatusMsg({ type: 'success', text: `Deleted marks for ${entry.studentName}` });
        
        setMarksData(prev => {
          const newData = { ...prev };
          delete newData[studentId];
          return newData;
        });

        setTimeout(() => setStatusMsg(null), 3000);
      } else {
        setStatusMsg({ type: 'error', text: res.data?.message || 'Error deleting marks' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Network error deleting marks.' });
    }
  };

  const entriesList: MarkEntry[] = Object.values(marksData);
  const filteredData = entriesList.filter(m => 
    m.studentName.toLowerCase().includes(search.toLowerCase()) || 
    m.rollNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <ClipboardCheck className="w-5 h-5 text-indigo-600" />
            <span>Manual Marks Entry</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Enter internal marks (Max 20) for students in your assigned subjects.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Select Subject</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none font-bold"
            >
              <option value="">-- Choose Subject --</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Select Class / Section</label>
            <select
              value={classSectionId}
              onChange={(e) => setClassSectionId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none font-bold text-indigo-600"
            >
              <option value="">-- Choose Class --</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
            </select>
          </div>
        </div>

        {subjectId && classSectionId && (
          <>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search student by name or roll..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex space-x-2 w-full sm:w-auto">
                <button
                  onClick={saveAllMarks}
                  className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2"
                >
                  <Save className="w-4 h-4" /> <span>Save All Marks</span>
                </button>
              </div>
            </div>
            
            {statusMsg && (
              <div className={`p-3 mb-4 rounded-xl text-xs font-semibold border ${statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                {statusMsg.text}
              </div>
            )}

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 text-[11px] uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="p-3.5 pl-4">Roll No</th>
                    <th className="p-3.5">Student Name</th>
                    <th className="p-3.5 text-center w-36">Internal<br/>(Max {MAX_INTERNAL})</th>
                    <th className="p-3.5 text-center w-28">Total</th>
                    <th className="p-3.5 pr-4 text-right w-36">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {isLoading ? (
                    <tr><td colSpan={5} className="p-8 text-center text-slate-400">Loading students...</td></tr>
                  ) : filteredData.length === 0 && search !== '' ? (
                    <tr><td colSpan={5} className="p-8 text-center text-slate-400">No students found matching your search.</td></tr>
                  ) : (
                    <>
                      {filteredData.map(m => (
                        <tr key={m.studentId} className={`hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors ${m.isNew ? 'bg-amber-50/50 dark:bg-amber-900/10' : ''}`}>
                          <td className="p-3.5 pl-4 font-mono font-bold text-slate-600 dark:text-slate-300 text-xs">{m.rollNumber}</td>
                          <td className="p-3.5 font-bold flex items-center space-x-2 text-slate-900 dark:text-white">
                            <UserCircle className="w-5 h-5 text-slate-400" />
                            <span>{m.studentName}</span>
                          </td>
                          <td className="p-3.5 text-center">
                            <div className="flex items-center justify-center space-x-2">
                              <input 
                                type="number" 
                                min="0" max={MAX_INTERNAL}
                                value={m.internalMarks === undefined || m.internalMarks === null ? '' : m.internalMarks} 
                                onChange={(e) => handleMarkChange(m.studentId, 'internalMarks', e.target.value)}
                                className="w-20 px-2 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-center text-sm font-bold text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                              />
                              {m.history && m.history.length > 0 && (
                                <button onClick={() => setHistoryModalStudent(m)} title="View History" className="text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300">
                                  <Clock className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="p-3.5 text-center font-black text-indigo-600 dark:text-indigo-400 text-base">
                            {m.internalMarks ?? 0}
                          </td>
                          <td className="p-3.5 pr-4 text-right">
                            <div className="flex justify-end space-x-2">
                              <button
                                onClick={() => saveMarks(m.studentId)}
                                className="text-[10px] uppercase font-bold tracking-wider px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-400 rounded-lg transition-colors border border-slate-200 dark:border-slate-700 shadow-sm"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => deleteMarks(m.studentId)}
                                title="Delete marks"
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-900/20 dark:hover:bg-rose-900/40 dark:text-rose-400 rounded-lg transition-colors border border-rose-200 dark:border-rose-800/50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      
                      {/* Blank Row for Manual Entry */}
                      {!search && (
                        <tr className="bg-indigo-50/30 dark:bg-indigo-900/10 border-t-2 border-indigo-100 dark:border-indigo-900/50">
                          <td className="p-3.5 pl-4">
                            <input
                              type="text"
                              placeholder="New Roll No"
                              value={newRow.rollNumber}
                              onChange={(e) => handleNewRowChange('rollNumber', e.target.value)}
                              className="w-full px-2 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                            />
                          </td>
                          <td className="p-3.5">
                            <input
                              type="text"
                              placeholder="New Student Name"
                              value={newRow.studentName}
                              onChange={(e) => handleNewRowChange('studentName', e.target.value)}
                              className="w-full px-2 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                            />
                          </td>
                          <td className="p-3.5 text-center">
                            <input
                              type="number"
                              min="0" max={MAX_INTERNAL}
                              value={newRow.internalMarks === undefined || newRow.internalMarks === null ? '' : newRow.internalMarks}
                              onChange={(e) => handleNewRowChange('internalMarks', e.target.value)}
                              className="w-20 px-2 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-center text-sm font-bold text-indigo-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none mx-auto"
                            />
                          </td>
                          <td className="p-3.5 text-center font-black text-indigo-600 dark:text-indigo-400 text-base">
                            {newRow.internalMarks || 0}
                          </td>
                          <td className="p-3.5 pr-4 text-right">
                            <button
                              onClick={saveManualRow}
                              disabled={!newRow.studentName || !newRow.rollNumber}
                              className={`text-[10px] uppercase font-bold tracking-wider px-3 py-1.5 rounded-lg transition-colors border shadow-sm flex items-center justify-center space-x-1 ml-auto ${
                                !newRow.studentName || !newRow.rollNumber 
                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed dark:bg-slate-800 dark:border-slate-700' 
                                : 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
                              }`}
                            >
                              <PlusCircle className="w-3 h-3" />
                              <span>Add</span>
                            </button>
                          </td>
                        </tr>
                      )}
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* History Modal */}
      {historyModalStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="flex justify-between items-center p-5 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center space-x-2">
                <Clock className="w-5 h-5 text-indigo-500" />
                <span>Internal Marks History</span>
              </h3>
              <button onClick={() => setHistoryModalStudent(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                History for <strong className="text-slate-900 dark:text-white">{historyModalStudent.studentName}</strong> ({historyModalStudent.rollNumber})
              </p>
              
              <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                {historyModalStudent.history?.map((h, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                    <div>
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Internal Score</div>
                      <div className="text-xl font-black text-indigo-600 dark:text-indigo-400">{h.internalMarks}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                        {new Date(h.updatedAt).toLocaleString()}
                      </div>
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        By: {h.updatedBy}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
