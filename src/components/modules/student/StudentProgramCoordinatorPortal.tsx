import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import {
  BookOpen,
  Users,
  Calendar,
  Send,
  CheckCircle2,
  Plus,
  Clock,
  GraduationCap,
  MessageSquareQuote,
  Layers,
  Sparkles
} from 'lucide-react';

export const StudentProgramCoordinatorPortal: React.FC = () => {
  const { user, token } = useAuth();

  const [studyGroups, setStudyGroups] = useState<any[]>([]);
  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [groupTitle, setGroupTitle] = useState('');
  const [meetingSchedule, setMeetingSchedule] = useState('');
  const [peerTutorName, setPeerTutorName] = useState('');
  const [membersCount, setMembersCount] = useState<number>(6);
  const [objective, setObjective] = useState('');
  const [semester, setSemester] = useState('Sem 4');

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchStudyGroups();
  }, [token]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchStudyGroups = async () => {
    try {
      const res = await fetch('/api/student-roles/program-coordinator/study-groups', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStudyGroups(data.studyGroups || []);
      }
    } catch (err) {
      console.error('Error fetching study groups:', err);
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectName.trim() || !groupTitle.trim() || !meetingSchedule.trim() || !peerTutorName.trim()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/student-roles/program-coordinator/study-groups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          subjectName,
          subjectCode,
          groupTitle,
          meetingSchedule,
          peerTutorName,
          membersCount,
          objective,
          semester,
          programName: user?.departmentName || 'Computer Science & IT'
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Peer Study Group created and published to students!');
        setSubjectName('');
        setSubjectCode('');
        setGroupTitle('');
        setMeetingSchedule('');
        setPeerTutorName('');
        setObjective('');
        fetchStudyGroups();
      } else {
        showToast(data.message || 'Failed to create study circle');
      }
    } catch (err) {
      showToast('Error creating study circle');
    } finally {
      setIsSubmitting(false);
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
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-2.5 bg-white/20 backdrop-blur-xs rounded-xl">
              <GraduationCap className="w-6 h-6 text-amber-300" />
            </span>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-black">Program Coordinator Workspace</h2>
                <span className="px-2 py-0.5 bg-amber-400 text-slate-950 rounded-lg text-[10px] font-black uppercase">
                  Active Program Coordinator
                </span>
              </div>
              <p className="text-xs text-emerald-100">
                Departmental student leadership • Coordinate peer tutoring circles, curriculum milestones, and academic feedback.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Study Group Form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <BookOpen className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Form Peer Study Circle</h3>
          </div>

          <form onSubmit={handleCreateGroup} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Group Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Advanced Java & Spring Boot Mastery Circle"
                value={groupTitle}
                onChange={(e) => setGroupTitle(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Subject Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Data Structures"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Subject Code</label>
                <input
                  type="text"
                  placeholder="e.g. CS401"
                  value={subjectCode}
                  onChange={(e) => setSubjectCode(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Lead Peer Tutor *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={peerTutorName}
                  onChange={(e) => setPeerTutorName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Target Semester</label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none font-semibold text-emerald-600"
                >
                  <option value="Sem 1">Semester 1</option>
                  <option value="Sem 2">Semester 2</option>
                  <option value="Sem 3">Semester 3</option>
                  <option value="Sem 4">Semester 4</option>
                  <option value="Sem 5">Semester 5</option>
                  <option value="Sem 6">Semester 6</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Meeting Schedule *</label>
              <input
                type="text"
                required
                placeholder="e.g. Tuesdays & Thursdays 4:30 PM - 5:30 PM (Library Room 2)"
                value={meetingSchedule}
                onChange={(e) => setMeetingSchedule(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Circle Goals / Topics</label>
              <textarea
                rows={3}
                placeholder="Target learning outcomes, practice problem solving, exam prep..."
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-xs transition-all disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Publishing...' : 'Launch Study Circle'}</span>
            </button>
          </form>
        </div>

        {/* Study Groups List */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center justify-between">
            <span>Departmental Peer Study Circles ({studyGroups.length})</span>
            <span className="text-[11px] text-slate-500 font-normal">Active collaborative study circles</span>
          </h3>

          {studyGroups.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-xs">
              No study circles launched yet. Form the first peer circle using the form on the left.
            </div>
          ) : (
            studyGroups.map((sg) => (
              <div
                key={sg.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {sg.semester} • {sg.subjectCode || 'General'}
                    </span>
                    <h4 className="font-bold text-slate-900 dark:text-white">{sg.groupTitle}</h4>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 font-mono">
                    {new Date(sg.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-slate-600 dark:text-slate-300">{sg.objective || 'Focused peer learning and group problem solving.'}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{sg.meetingSchedule}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      Tutor: <strong>{sg.peerTutorName}</strong> • {sg.membersCount} Max Seats
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
