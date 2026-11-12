import React, { useState, useEffect } from 'react';
import { Notice, Department, ClassSection } from '../../types/academic';
import { useAuth } from '../../context/AuthContext';
import { Bell, Plus, Trash2, Search, AlertCircle, Pin, Paperclip, Send, Megaphone, User, Building, Layers } from 'lucide-react';

export const NoticesModule: React.FC = () => {
  const { token, user } = useAuth();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<Notice['category']>('GENERAL');
  const [targetRole, setTargetRole] = useState<Notice['targetRole']>('ALL');
  const [departmentId, setDepartmentId] = useState('');
  const [classSectionId, setClassSectionId] = useState('');
  const [isImportant, setIsImportant] = useState(false);
  const [attachmentName, setAttachmentName] = useState('');

  const canCreate = user?.role === 'ADMIN' || user?.role === 'HOD' || user?.role === 'ACADEMIC_INCHARGE' || (user?.role === 'TEACHER' || user?.role === 'CLASS_TEACHER');

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [nRes, dRes, cRes] = await Promise.all([
        fetch('/api/notices', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/departments', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/classes', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      const [nData, dData, cData] = await Promise.all([nRes.json(), dRes.json(), cRes.json()]);

      if (nRes.ok && nData.success) setNotices(nData.notices);
      if (dRes.ok && dData.success) setDepartments(dData.departments);
      if (cRes.ok && cData.success) setClasses(cData.classSections);
    } catch (err) {
      console.error('Error fetching notices:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    try {
      const res = await fetch('/api/notices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          content,
          category,
          targetRole,
          departmentId: departmentId || undefined,
          classSectionId: classSectionId || undefined,
          isImportant,
          attachmentName: attachmentName || undefined,
          attachmentUrl: attachmentName ? `/attachments/${attachmentName}` : undefined
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setNotices([data.notice, ...notices]);
        setIsCreateOpen(false);
        setTitle('');
        setContent('');
        setAttachmentName('');
        setIsImportant(false);
      } else {
        alert(data.message || 'Failed to publish notice.');
      }
    } catch (err) {
      console.error('Create notice error:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this notice?')) return;
    try {
      const res = await fetch(`/api/notices/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setNotices(notices.filter(n => n.id !== id));
      }
    } catch (err) {
      console.error('Delete notice error:', err);
    }
  };

  const filteredNotices = notices.filter(n => {
    const matchesSearch =
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.authorName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || n.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categoryBadgeColors = {
    ACADEMIC: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300',
    ASSIGNMENT: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
    EXAMINATION: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
    TIMETABLE: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    DEPARTMENT: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
    ACTIVITY: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
    GENERAL: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Megaphone className="w-5 h-5 text-indigo-600" />
            <span>Official Notices & Academic Announcements</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Institutional, departmental, and class-specific circulars broadcasted in real time.
          </p>
        </div>

        {canCreate && (
          <button
            onClick={() => setIsCreateOpen(true)}
            className="w-full sm:w-auto justify-center px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Publish New Notice</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search notice title or content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Notice Categories</option>
            <option value="ACADEMIC">Academic</option>
            <option value="EXAMINATION">Examination</option>
            <option value="TIMETABLE">Timetable</option>
            <option value="DEPARTMENT">Departmental</option>
            <option value="ASSIGNMENT">Assignments</option>
            <option value="ACTIVITY">Activities</option>
            <option value="GENERAL">General Circular</option>
          </select>
        </div>
      </div>

      {/* Notices Cards List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading notices...</div>
        ) : filteredNotices.length === 0 ? (
          <div className="py-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8">
            <Megaphone className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No notices broadcasted</p>
            <p className="text-xs text-slate-400 mt-1">There are no notices matching your search criteria.</p>
          </div>
        ) : (
          filteredNotices.map((n) => (
            <div
              key={n.id}
              className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 sm:p-6 shadow-xs transition-all ${
                n.isImportant
                  ? 'border-amber-400 dark:border-amber-500/50 bg-amber-50/20 dark:bg-amber-950/10'
                  : 'border-slate-200 dark:border-slate-800 hover:border-indigo-500/50'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  {n.isImportant && (
                    <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-amber-500 text-slate-950 rounded-md flex items-center space-x-1 animate-pulse">
                      <Pin className="w-3 h-3" />
                      <span>HIGH PRIORITY</span>
                    </span>
                  )}
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-extrabold rounded-md uppercase tracking-wide ${
                      categoryBadgeColors[n.category] || categoryBadgeColors.GENERAL
                    }`}
                  >
                    {n.category}
                  </span>
                  {n.targetRole && n.targetRole !== 'ALL' && (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md">
                      For: {n.targetRole.replace('_', ' ')}
                    </span>
                  )}
                  {n.departmentName && (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-md">
                      Dept: {n.departmentName}
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-3 text-xs text-slate-400">
                  <span>Published {new Date(n.createdAt).toLocaleString()}</span>
                  {(user?.role === 'ADMIN' || user?.role === 'ACADEMIC_INCHARGE' || n.authorId === user?.id) && (
                    <button
                      onClick={() => handleDelete(n.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                      title="Delete Notice"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <h4 className="text-base font-bold text-slate-900 dark:text-white">{n.title}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {n.content}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center space-x-2">
                  <User className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{n.authorName}</span>
                  <span className="text-[10px] text-slate-400">({n.authorRole.replace('_', ' ')})</span>
                </div>

                {n.attachmentName && (
                  <a
                    href={n.attachmentUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center space-x-1 text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>{n.attachmentName}</span>
                  </a>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Publish Notice Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col p-5 sm:p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 shrink-0">
              <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center space-x-2">
                <Send className="w-5 h-5 text-indigo-600" />
                <span>Publish Academic Notice</span>
              </h3>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Notice Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Mid-Term Examination Schedule Announcement"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="GENERAL">General</option>
                    <option value="ACADEMIC">Academic</option>
                    <option value="EXAMINATION">Examination</option>
                    <option value="TIMETABLE">Timetable</option>
                    <option value="DEPARTMENT">Department</option>
                    <option value="ASSIGNMENT">Assignment</option>
                    <option value="ACTIVITY">Activity</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Audience
                  </label>
                  <select
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="ALL">Everyone (All Roles)</option>
                    <option value="STUDENT">Students Only</option>
                    <option value="TEACHER">Teachers Only</option>
                    <option value="HOD">HODs Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Full Notice Content *
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Write full circular instructions and details here..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="important-check"
                  checked={isImportant}
                  onChange={(e) => setIsImportant(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="important-check" className="text-xs font-bold text-amber-600 dark:text-amber-400">
                  Mark as High Priority / Urgent Notice (Broadcast Alert)
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Attachment File Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g., Exam_Schedule_2026.pdf"
                  value={attachmentName}
                  onChange={(e) => setAttachmentName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="pt-3 flex justify-end space-x-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!title || !content}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-xs"
                >
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
