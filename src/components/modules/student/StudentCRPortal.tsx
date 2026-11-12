import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import {
  Award,
  Megaphone,
  AlertTriangle,
  Users,
  Send,
  CheckCircle2,
  Clock,
  MessageSquare,
  ShieldCheck,
  Plus,
  Info,
  Calendar
} from 'lucide-react';

export const StudentCRPortal: React.FC = () => {
  const { user, token } = useAuth();

  const [broadcasts, setBroadcasts] = useState<any[]>([]);
  const [escalations, setEscalations] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'broadcasts' | 'escalate' | 'roster'>('broadcasts');

  // Broadcast Form
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastPriority, setBroadcastPriority] = useState<'NORMAL' | 'IMPORTANT' | 'URGENT'>('NORMAL');
  const [broadcastCategory, setBroadcastCategory] = useState<string>('ANNOUNCEMENT');

  // Escalation Form
  const [escType, setEscType] = useState<string>('ATTENDANCE_DISCREPANCY');
  const [escTitle, setEscTitle] = useState('');
  const [escDescription, setEscDescription] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [token]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [bcRes, escRes] = await Promise.all([
        fetch('/api/student-roles/cr/broadcasts', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/student-roles/cr/escalations', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      const bcData = await bcRes.json();
      const escData = await escRes.json();

      if (bcRes.ok && bcData.success) setBroadcasts(bcData.broadcasts || []);
      if (escRes.ok && escData.success) setEscalations(escData.escalations || []);
    } catch (err) {
      console.error('Error loading CR data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePostBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) return;

    try {
      const res = await fetch('/api/student-roles/cr/broadcast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: broadcastTitle,
          message: broadcastMessage,
          priority: broadcastPriority,
          category: broadcastCategory
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Class announcement broadcasted to classmates!');
        setBroadcastTitle('');
        setBroadcastMessage('');
        fetchData();
      } else {
        showToast(data.message || 'Failed to post broadcast');
      }
    } catch (err) {
      showToast('Error posting broadcast');
    }
  };

  const handleCreateEscalation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!escTitle.trim() || !escDescription.trim()) return;

    try {
      const res = await fetch('/api/student-roles/cr/escalate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          issueType: escType,
          title: escTitle,
          description: escDescription
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Issue escalated to Class Teacher for review!');
        setEscTitle('');
        setEscDescription('');
        fetchData();
      } else {
        showToast(data.message || 'Failed to submit escalation');
      }
    } catch (err) {
      showToast('Error submitting escalation');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 px-4 py-3 bg-emerald-600 text-white rounded-2xl shadow-xl text-xs font-bold flex items-center space-x-2 animate-slide-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-2.5 bg-white/20 backdrop-blur-xs rounded-xl">
              <Award className="w-6 h-6 text-amber-300" />
            </span>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-black">Class Representative (CR) Portal</h2>
                <span className="px-2 py-0.5 bg-amber-400 text-slate-950 rounded-lg text-[10px] font-black uppercase">
                  Active CR
                </span>
              </div>
              <p className="text-xs text-blue-100">
                Official leadership workspace for {user?.className || 'Your Class Section'} • Manage class notices & escalate attendance/course issues.
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center bg-black/20 p-1 rounded-xl text-xs font-bold shrink-0">
          <button
            onClick={() => setActiveTab('broadcasts')}
            className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all ${
              activeTab === 'broadcasts' ? 'bg-white text-indigo-900 shadow-xs' : 'text-blue-100 hover:text-white'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Class Broadcasts</span>
          </button>
          <button
            onClick={() => setActiveTab('escalate')}
            className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all ${
              activeTab === 'escalate' ? 'bg-white text-indigo-900 shadow-xs' : 'text-blue-100 hover:text-white'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Teacher Escalations ({escalations.length})</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. BROADCASTS TAB */}
      {/* ========================================================================= */}
      {activeTab === 'broadcasts' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Post Broadcast Form */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Megaphone className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Post Class Announcement</h3>
            </div>

            <form onSubmit={handlePostBroadcast} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lab Session Room Shifted to Lab 3"
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={broadcastCategory}
                    onChange={(e) => setBroadcastCategory(e.target.value)}
                    className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                  >
                    <option value="ANNOUNCEMENT">Announcement</option>
                    <option value="EXAM_REMINDER">Exam Reminder</option>
                    <option value="ASSIGNMENT_REMINDER">Assignment</option>
                    <option value="CLASS_CHANGE">Class/Venue Change</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Priority</label>
                  <select
                    value={broadcastPriority}
                    onChange={(e) => setBroadcastPriority(e.target.value as any)}
                    className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none font-bold text-indigo-600"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="IMPORTANT">Important</option>
                    <option value="URGENT">Urgent (Red Alert)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Message / Notes *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Detailed instructions for classmates..."
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-xs transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Broadcast to Class</span>
              </button>
            </form>
          </div>

          {/* Broadcasts List */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center justify-between">
              <span>Recent Class Broadcasts ({broadcasts.length})</span>
              <span className="text-[11px] text-slate-500 font-normal">Visible to all classmates in this section</span>
            </h3>

            {broadcasts.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-xs">
                No class announcements posted yet. Use the composer on the left to broadcast to your class.
              </div>
            ) : (
              broadcasts.map((bc) => (
                <div
                  key={bc.id}
                  className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 shadow-xs space-y-2 text-xs transition-all ${
                    bc.priority === 'URGENT'
                      ? 'border-rose-300 dark:border-rose-800 bg-rose-50/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                          bc.priority === 'URGENT'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                            : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                        }`}
                      >
                        {bc.category.replace('_', ' ')}
                      </span>
                      <h4 className="font-bold text-slate-900 dark:text-white">{bc.title}</h4>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(bc.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">{bc.message}</p>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                    <span>
                      Posted by <strong>{bc.authorName}</strong> (CR • {bc.authorRollNo})
                    </span>
                    <span>{bc.className}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. ESCALATE TAB */}
      {/* ========================================================================= */}
      {activeTab === 'escalate' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Escalate Issue to Class Teacher</h3>
            </div>

            <form onSubmit={handleCreateEscalation} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Issue Category *</label>
                <select
                  value={escType}
                  onChange={(e) => setEscType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none font-bold"
                >
                  <option value="ATTENDANCE_DISCREPANCY">Attendance Discrepancy / Portal Sync Issue</option>
                  <option value="TIMETABLE_CLASH">Timetable Clash / Overlapping Sessions</option>
                  <option value="LAB_EQUIPMENT">Lab Equipment / Software Requirement</option>
                  <option value="STUDY_MATERIAL">Study Material / Course Content Access</option>
                  <option value="OTHER">Other Academic Concern</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Issue Summary *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 5 students attendance missing for 25th Aug Java lecture"
                  value={escTitle}
                  onChange={(e) => setEscTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Detailed Explanation *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe student roll numbers affected and specific circumstances..."
                  value={escDescription}
                  onChange={(e) => setEscDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-xs transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit to Class Teacher</span>
              </button>
            </form>
          </div>

          {/* Escalations List */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center justify-between">
              <span>Submitted Escalation Records ({escalations.length})</span>
              <span className="text-[11px] text-slate-500 font-normal">Real-time status from Class Teacher</span>
            </h3>

            {escalations.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-xs">
                No open issues or escalations. Report any attendance or scheduling issues using the form.
              </div>
            ) : (
              escalations.map((esc) => (
                <div
                  key={esc.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                          esc.status === 'RESOLVED'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            : esc.status === 'ACKNOWLEDGED'
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {esc.status}
                      </span>
                      <h4 className="font-bold text-slate-900 dark:text-white">{esc.title}</h4>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(esc.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-slate-600 dark:text-slate-300">{esc.description}</p>

                  {esc.teacherRemarks && (
                    <div className="mt-2 p-3 bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl space-y-1">
                      <p className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Class Teacher Response:</span>
                      </p>
                      <p className="text-xs text-emerald-950 dark:text-emerald-200">{esc.teacherRemarks}</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
