import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import {
  Sparkles,
  Calendar,
  Users,
  MapPin,
  CheckCircle2,
  Send,
  Clock,
  Plus,
  Trash2,
  Award,
  FileText
} from 'lucide-react';

export const StudentActivityInchargePortal: React.FC = () => {
  const { user, token } = useAuth();

  const [proposals, setProposals] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [activityType, setActivityType] = useState<string>('TECHNICAL');
  const [tentativeDate, setTentativeDate] = useState('');
  const [venue, setVenue] = useState('');
  const [expectedParticipants, setExpectedParticipants] = useState<number>(50);
  const [description, setDescription] = useState('');

  // Volunteers State
  const [volunteers, setVolunteers] = useState<{ studentName: string; rollNo: string; role: string }[]>([
    { studentName: '', rollNo: '', role: 'Event Volunteer' }
  ]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchProposals();
  }, [token]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchProposals = async () => {
    try {
      const res = await fetch('/api/student-roles/activity-incharge/proposals', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProposals(data.proposals || []);
      }
    } catch (err) {
      console.error('Error loading proposals:', err);
    }
  };

  const handleAddVolunteerRow = () => {
    setVolunteers([...volunteers, { studentName: '', rollNo: '', role: 'Event Volunteer' }]);
  };

  const handleRemoveVolunteerRow = (index: number) => {
    setVolunteers(volunteers.filter((_, i) => i !== index));
  };

  const handleVolunteerChange = (index: number, field: string, value: string) => {
    const updated = [...volunteers];
    (updated[index] as any)[field] = value;
    setVolunteers(updated);
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !tentativeDate || !venue.trim()) return;

    setIsSubmitting(true);
    try {
      const validVolunteers = volunteers.filter((v) => v.studentName.trim() !== '');

      const res = await fetch('/api/student-roles/activity-incharge/proposals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          activityType,
          tentativeDate,
          venue,
          expectedParticipants,
          description,
          volunteers: validVolunteers
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Activity proposal submitted to HOD successfully!');
        setTitle('');
        setVenue('');
        setDescription('');
        setVolunteers([{ studentName: '', rollNo: '', role: 'Event Volunteer' }]);
        fetchProposals();
      } else {
        showToast(data.message || 'Failed to submit proposal');
      }
    } catch (err) {
      showToast('Error submitting proposal');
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
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-2.5 bg-white/20 backdrop-blur-xs rounded-xl">
              <Sparkles className="w-6 h-6 text-amber-300" />
            </span>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-black">Activity Incharge Workspace</h2>
                <span className="px-2 py-0.5 bg-amber-400 text-slate-950 rounded-lg text-[10px] font-black uppercase">
                  Active Activity Incharge
                </span>
              </div>
              <p className="text-xs text-purple-100">
                Organize competitions, hackathons, sports, workshops, and manage volunteer teams.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Proposal Form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <FileText className="w-4 h-4 text-purple-600" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Propose College Event / Activity</h3>
          </div>

          <form onSubmit={handleSubmitProposal} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Event Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. CodeSprint 2026 - Inter-Class Hackathon"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Activity Type</label>
                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                  className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none font-semibold text-purple-600"
                >
                  <option value="TECHNICAL">Technical / Hackathon</option>
                  <option value="WORKSHOP">Workshop / Seminar</option>
                  <option value="SPORTS">Sports Tournament</option>
                  <option value="CULTURAL">Cultural Event</option>
                  <option value="COMPETITION">Quiz / Debate</option>
                  <option value="COMMUNITY">Social / CSR</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tentative Date *</label>
                <input
                  type="date"
                  required
                  value={tentativeDate}
                  onChange={(e) => setTentativeDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Venue *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Seminar Hall A"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Est. Participants</label>
                <input
                  type="number"
                  min="5"
                  value={expectedParticipants}
                  onChange={(e) => setExpectedParticipants(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Description & Agenda</label>
              <textarea
                rows={3}
                placeholder="Objectives, target student audience, and requirements..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              />
            </div>

            {/* Volunteer Roster */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1">
                  <Users className="w-3.5 h-3.5 text-purple-600" />
                  <span>Student Volunteers Team</span>
                </label>
                <button
                  type="button"
                  onClick={handleAddVolunteerRow}
                  className="text-[11px] text-purple-600 font-bold hover:underline flex items-center space-x-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Volunteer</span>
                </button>
              </div>

              {volunteers.map((v, i) => (
                <div key={i} className="flex items-center space-x-1.5">
                  <input
                    type="text"
                    placeholder="Name"
                    value={v.studentName}
                    onChange={(e) => handleVolunteerChange(i, 'studentName', e.target.value)}
                    className="flex-1 px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Roll No"
                    value={v.rollNo}
                    onChange={(e) => handleVolunteerChange(i, 'rollNo', e.target.value)}
                    className="w-20 px-2 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                  />
                  {volunteers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveVolunteerRow(i)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-xs transition-all disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Event Proposal'}</span>
            </button>
          </form>
        </div>

        {/* Proposals List */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center justify-between">
            <span>Submitted Event Proposals ({proposals.length})</span>
            <span className="text-[11px] text-slate-500 font-normal">Track approval status from HOD</span>
          </h3>

          {proposals.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-xs">
              No event proposals submitted yet. Use the proposal form on the left to initiate activities.
            </div>
          ) : (
            proposals.map((p) => (
              <div
                key={p.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300">
                      {p.activityType}
                    </span>
                    <h4 className="font-bold text-slate-900 dark:text-white">{p.title}</h4>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                      p.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950'
                        : p.status === 'REJECTED'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>

                <p className="text-slate-600 dark:text-slate-300">{p.description}</p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5 text-purple-600" />
                    <span>{new Date(p.tentativeDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-purple-600" />
                    <span>{p.venue}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Users className="w-3.5 h-3.5 text-purple-600" />
                    <span>{p.expectedParticipants} Participants</span>
                  </div>
                </div>

                {p.volunteers?.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[10px] font-bold text-slate-500 mb-1">Volunteers ({p.volunteers.length}):</p>
                    <div className="flex flex-wrap gap-1.5">
                      {p.volunteers.map((v: any, idx: number) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-md text-[10px] text-slate-700 dark:text-slate-300"
                        >
                          {v.studentName} ({v.rollNo})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
