import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Plus, Download, Trash2, Search, Filter, Upload, ExternalLink } from 'lucide-react';
import { Syllabus, Subject, ClassSection, SubjectTeacherAssignment } from '../../types/academic';
import { safeFetchJson } from '../../utils/api';

export const SyllabusTeacherModule: React.FC = () => {
  const { token, user } = useAuth();
  const [syllabi, setSyllabi] = useState<Syllabus[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [assignments, setAssignments] = useState<SubjectTeacherAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Upload Modal State
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [classSectionId, setClassSectionId] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [sylRes, subRes, clsRes, aRes] = await Promise.all([
        safeFetchJson('/api/syllabus', { headers }),
        safeFetchJson('/api/subjects', { headers }),
        safeFetchJson('/api/classes', { headers }),
        safeFetchJson('/api/subjects/allocations', { headers })
      ]);

      if (sylRes.ok && sylRes.data?.success) setSyllabi(sylRes.data.syllabi || []);
      if (subRes.ok && subRes.data?.success) setSubjects(subRes.data.subjects || []);
      if (clsRes.ok && clsRes.data?.success) setClasses(clsRes.data.classSections || []);
      if (aRes.ok && aRes.data?.success) setAssignments(aRes.data.allocations || aRes.data.assignments || []);
    } catch (err) {
      console.error('Error fetching syllabus data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError('');
    setUploadSuccess('');
    
    if (!title || !subjectId || !classSectionId) {
      setUploadError('Please select course, semester, section and subject.');
      return;
    }

    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setUploadError('Please select a PDF file.');
      return;
    }
    
    if (file.type !== 'application/pdf') {
      setUploadError('Only PDF files are supported.');
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size exceeds 10MB limit.');
      return;
    }

    const selectedClass = classes.find(c => c.id === classSectionId);
    const selectedSubject = subjects.find(s => s.id === subjectId);
    
    if (!selectedClass || !selectedSubject) {
      setUploadError('Invalid class or subject selection.');
      return;
    }

    setIsUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('course', selectedClass.programName);
      formData.append('semester', selectedClass.semesterNumber.toString());
      formData.append('section', selectedClass.section);
      formData.append('subjectId', selectedSubject.id);
      formData.append('subjectName', selectedSubject.name);
      formData.append('file', file);

      const res = await fetch('/api/syllabus', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      
      const data = await res.json();
      
      if (res.ok && data.success) {
        setUploadSuccess('Syllabus uploaded successfully.');
        fetchData();
        setTimeout(() => {
          setIsUploadOpen(false);
          resetForm();
        }, 1500);
      } else {
        setUploadError(data.message || 'Failed to upload syllabus.');
      }
    } catch (error) {
      setUploadError('An error occurred during upload.');
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setSubjectId('');
    setClassSectionId('');
    setUploadError('');
    setUploadSuccess('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this syllabus?')) return;
    
    try {
      const res = await fetch(`/api/syllabus/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSyllabi(prev => prev.filter(s => s.id !== id));
      } else {
        alert(data.message || 'Failed to delete syllabus');
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('An error occurred while deleting.');
    }
  };

  const filteredSyllabi = syllabi.filter(s => 
    s.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.subjectName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-500" />
            Syllabus Management
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Upload and manage course syllabus files
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsUploadOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Upload Syllabus
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title or subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
          />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-slate-500">Loading syllabus data...</p>
        </div>
      ) : filteredSyllabi.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSyllabi.map(syllabus => (
            <div key={syllabus.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:shadow-lg transition-all group">
              <div className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400 uppercase tracking-wider">
                    {syllabus.course} | Sem {syllabus.semester} | Sec {syllabus.section}
                  </div>
                  <button 
                    onClick={() => handleDelete(syllabus.id)}
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                    title="Delete Syllabus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <h3 className="font-bold text-slate-800 dark:text-white mb-1 line-clamp-1">{syllabus.title}</h3>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">{syllabus.subjectName}</p>
                
                {syllabus.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 line-clamp-2">
                    {syllabus.description}
                  </p>
                )}
                
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <span>By: {syllabus.uploadedBy}</span>
                  <span>{new Date(syllabus.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              
              <div className="bg-slate-50 dark:bg-slate-800/50 p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                <a 
                  href={syllabus.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  View
                </a>
                <a
                  href={syllabus.fileUrl}
                  download
                  className="flex-1 flex items-center justify-center gap-2 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-lg text-sm font-medium hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">No Syllabus Uploaded</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            You haven't uploaded any syllabus files yet. Click the upload button to add your first syllabus.
          </p>
        </div>
      )}

      {/* Upload Modal */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 my-auto">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold flex items-center gap-2 text-slate-800 dark:text-white">
                <Upload className="w-5 h-5 text-indigo-500" />
                Upload New Syllabus
              </h3>
              <button 
                onClick={() => setIsUploadOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4">
              {uploadError && (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                  {uploadError}
                </div>
              )}
              {uploadSuccess && (
                <div className="p-3 bg-emerald-50 text-emerald-600 text-sm rounded-lg border border-emerald-100">
                  {uploadSuccess}
                </div>
              )}
              
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
                  placeholder="e.g. BCA 4th Sem Computer Networks"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm resize-none h-20"
                  placeholder="Optional description..."
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Class Section *</label>
                  <select
                    required
                    value={classSectionId}
                    onChange={e => setClassSectionId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
                  >
                    <option value="">Select Class</option>
                    {classes.filter(c => (user?.role !== 'TEACHER' && user?.role !== 'CLASS_TEACHER') || assignments.some(a => a.classSectionId === c.id)).map(c => (
                      <option key={c.id} value={c.id}>{c.className}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Subject *</label>
                  <select
                    required
                    value={subjectId}
                    onChange={e => setSubjectId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
                  >
                    <option value="">Select Subject</option>
                    {subjects.filter(s => (user?.role !== 'TEACHER' && user?.role !== 'CLASS_TEACHER') || assignments.some(a => a.subjectId === s.id && (!classSectionId || a.classSectionId === classSectionId))).map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">PDF File *</label>
                <input
                  type="file"
                  required
                  accept=".pdf"
                  ref={fileInputRef}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors"
                  disabled={isUploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-70 flex justify-center items-center gap-2"
                >
                  {isUploading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Uploading...
                    </>
                  ) : (
                    'Upload Syllabus'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
