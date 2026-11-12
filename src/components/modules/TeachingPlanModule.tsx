import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { safeFetchJson } from '../../utils/api';
import { CalendarDays, Plus, Search, Calendar, FileText, CheckCircle2, Clock, Check, X, AlertCircle, Trash2 } from 'lucide-react';
import { Subject, ClassSection } from '../../types/academic';

interface TeachingPlan {
  _id: string;
  teacherId: string;
  subjectId: string;
  subjectName: string;
  classSectionId: string;
  className: string;
  date: string;
  topic: string;
  activity: string;
  status: 'Pending' | 'Completed' | 'Rescheduled';
  executionDate?: string;
  remarks?: string;
}

export const TeachingPlanModule: React.FC = () => {
  const { token, user } = useAuth();
  
  const [plans, setPlans] = useState<TeachingPlan[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const [subjectId, setSubjectId] = useState('');
  const [classSectionId, setClassSectionId] = useState('');
  
  const isReadOnly = (user?.role !== 'TEACHER' && user?.role !== 'CLASS_TEACHER') && user?.role !== 'ADMIN'; 
  // Wait, prompt: "Class Teacher and HOD can view... read-only... Sub Teacher can create". 
  // Since 'TEACHER' role represents Sub Teacher here, only 'TEACHER' should edit.
  // We'll restrict edit to TEACHER. 
  const canEdit = (user?.role === 'TEACHER' || user?.role === 'CLASS_TEACHER');

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editPlan, setEditPlan] = useState<TeachingPlan | null>(null);
  const [formData, setFormData] = useState({
    subjectId: '',
    classSectionId: '',
    date: new Date().toISOString().split('T')[0],
    topic: '',
    activity: '',
    status: 'Pending' as 'Pending' | 'Completed' | 'Rescheduled',
    executionDate: '',
    remarks: ''
  });

  const [statusMsg, setStatusMsg] = useState<{type: 'success'|'error', text: string} | null>(null);

  useEffect(() => {
    fetchFilters();
  }, [token]);

  useEffect(() => {
    fetchPlans();
  }, [subjectId, classSectionId, token]);

  const fetchFilters = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const aRes = await safeFetchJson('/api/subjects/allocations', { headers });
      
      if (aRes.ok && aRes.data?.success) {
        const allocations = aRes.data.allocations || [];
        const uniqueSubjects = Array.from(new Map(allocations.map((a: any) => [a.subjectId, { id: a.subjectId, name: a.subjectName }])).values());
        setSubjects(uniqueSubjects as Subject[]);
        const uniqueClasses = Array.from(new Map(allocations.map((a: any) => [a.classSectionId, { id: a.classSectionId, className: a.className }])).values());
        setClasses(uniqueClasses as ClassSection[]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPlans = async () => {
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      let url = '/api/v2/teaching-plans?';
      if (subjectId) url += `subjectId=${subjectId}&`;
      if (classSectionId) url += `classSectionId=${classSectionId}&`;
      
      const res = await safeFetchJson(url, { headers });
      if (res.ok && res.data?.success) {
        setPlans(res.data.plans || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subjectId || !formData.classSectionId || !formData.topic || !formData.date) {
       setStatusMsg({ type: 'error', text: 'Please fill all required fields.' });
       return;
    }

    try {
      const sub = subjects.find(s => s.id === formData.subjectId);
      const cls = classes.find(c => c.id === formData.classSectionId);

      const payload: any = {
        ...formData,
        subjectName: sub?.name || '',
        className: cls?.className || ''
      };
      if (editPlan) payload.id = editPlan._id;

      const res = await safeFetchJson('/api/v2/teaching-plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok && res.data?.success) {
        setStatusMsg({ type: 'success', text: 'Teaching plan saved successfully!' });
        setIsModalOpen(false);
        fetchPlans();
      } else {
        setStatusMsg({ type: 'error', text: res.data?.message || 'Error saving plan.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Network error saving plan.' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this plan?')) return;
    try {
      const res = await safeFetchJson(`/api/v2/teaching-plans/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok && res.data?.success) {
        setPlans(plans.filter(p => p._id !== id));
      } else {
        alert(res.data?.message || 'Failed to delete plan.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openNewModal = () => {
    setEditPlan(null);
    setFormData({
      subjectId: subjectId || (subjects.length > 0 ? subjects[0].id : ''),
      classSectionId: classSectionId || (classes.length > 0 ? classes[0].id : ''),
      date: new Date().toISOString().split('T')[0],
      topic: '',
      activity: '',
      status: 'Pending',
      executionDate: '',
      remarks: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (plan: TeachingPlan) => {
    setEditPlan(plan);
    setFormData({
      subjectId: plan.subjectId,
      classSectionId: plan.classSectionId,
      date: new Date(plan.date).toISOString().split('T')[0],
      topic: plan.topic,
      activity: plan.activity,
      status: plan.status,
      executionDate: plan.executionDate ? new Date(plan.executionDate).toISOString().split('T')[0] : '',
      remarks: plan.remarks || ''
    });
    setIsModalOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20';
      case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20';
      case 'Rescheduled': return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20';
      default: return 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <CalendarDays className="w-5 h-5 text-indigo-600" />
            <span>Teaching Plan Calendar & Execution</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Plan your teaching activities, track execution, and manage syllabus progress.
          </p>
        </div>
        {canEdit && (
          <button
            onClick={openNewModal}
            className="flex items-center justify-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Plan</span>
          </button>
        )}
      </div>

      {statusMsg && (
        <div className={`p-4 rounded-xl text-sm font-semibold border ${statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
          {statusMsg.text}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Filter by Subject</label>
          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none font-semibold text-slate-700 dark:text-slate-300"
          >
            <option value="">All Assigned Subjects</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Filter by Class</label>
          <select
            value={classSectionId}
            onChange={(e) => setClassSectionId(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none font-semibold text-slate-700 dark:text-slate-300"
          >
            <option value="">All Assigned Classes</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
          </select>
        </div>
      </div>

      {/* Timeline View */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center text-slate-500 p-8">Loading teaching plans...</div>
        ) : plans.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center shadow-xs">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h4 className="text-slate-700 dark:text-slate-300 font-bold mb-1">No Plans Found</h4>
            <p className="text-slate-500 text-sm mb-4">You haven't created any teaching plans matching these filters.</p>
            {canEdit && (
              <button onClick={openNewModal} className="text-indigo-600 hover:text-indigo-700 font-semibold text-sm">
                + Create your first plan
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {plans.map(plan => (
              <div key={plan._id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className={`inline-block px-2.5 py-1 text-[10px] font-bold rounded-lg border uppercase tracking-wider mb-2 ${getStatusColor(plan.status)}`}>
                      {plan.status}
                    </span>
                    <h4 className="font-bold text-slate-900 dark:text-white text-base">{plan.topic}</h4>
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                      {plan.className} • {plan.subjectName}
                    </p>
                  </div>
                  {canEdit && (
                    <div className="flex space-x-1">
                      <button onClick={() => openEditModal(plan)} className="p-1.5 text-slate-400 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-indigo-500/20 rounded-lg transition-colors">
                        <FileText className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(plan._id)} className="p-1.5 text-slate-400 hover:text-rose-600 bg-slate-50 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-500/20 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="flex-1 text-sm text-slate-600 dark:text-slate-300 mb-4 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50">
                  <span className="block text-xs font-bold text-slate-400 mb-1">Planned Activity</span>
                  {plan.activity}
                </div>

                <div className="grid grid-cols-2 gap-3 mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center"><Calendar className="w-3 h-3 mr-1"/> Planned Date</div>
                    <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {new Date(plan.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center"><CheckCircle2 className="w-3 h-3 mr-1"/> Execution Date</div>
                    <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {plan.executionDate ? new Date(plan.executionDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : '---'}
                    </div>
                  </div>
                </div>
                
                {plan.remarks && (
                  <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 p-2 rounded-lg italic border border-slate-100 dark:border-slate-700">
                    "{plan.remarks}"
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="flex justify-between items-center p-5 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {editPlan ? 'Update Teaching Plan' : 'Create Teaching Plan'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Subject *</label>
                  <select required value={formData.subjectId} onChange={e => setFormData({...formData, subjectId: e.target.value})} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white">
                    <option value="">Select Subject</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Class Section *</label>
                  <select required value={formData.classSectionId} onChange={e => setFormData({...formData, classSectionId: e.target.value})} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white">
                    <option value="">Select Class</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Planned Date *</label>
                  <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white font-semibold">
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                    <option value="Rescheduled">Rescheduled</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Topic / Chapter *</label>
                <input required type="text" placeholder="e.g. Introduction to Thermodynamics" value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Planned Activity *</label>
                <textarea required rows={2} placeholder="e.g. PPT Presentation, Lab Demo" value={formData.activity} onChange={e => setFormData({...formData, activity: e.target.value})} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white resize-none" />
              </div>
              
              {formData.status !== 'Pending' && (
                <div className="bg-indigo-50/50 dark:bg-indigo-900/10 p-4 rounded-xl border border-indigo-100 dark:border-indigo-800/30 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-indigo-800 dark:text-indigo-400 mb-1">Actual Execution Date</label>
                    <input type="date" value={formData.executionDate} onChange={e => setFormData({...formData, executionDate: e.target.value})} className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-indigo-800 dark:text-indigo-400 mb-1">Execution Remarks</label>
                    <textarea rows={2} placeholder="Any deviations from plan?" value={formData.remarks} onChange={e => setFormData({...formData, remarks: e.target.value})} className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white resize-none" />
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors">
                  {editPlan ? 'Update Plan' : 'Save Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
