import React, { useState, useEffect } from 'react';
import { StudyMaterial, Subject, ClassSection } from '../../types/academic';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Plus, Download, Trash2, Search, Filter, FileText, Upload, CheckCircle, ExternalLink } from 'lucide-react';
import { safeFetchJson } from '../../utils/api';

export const StudyMaterialsModule: React.FC = () => {
  const { token, user } = useAuth();
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedClassId, setSelectedClassId] = useState<string>('ALL');

  // Upload Modal State
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [classSectionId, setClassSectionId] = useState('');
  const [materialType, setMaterialType] = useState<StudyMaterial['materialType']>('LECTURE_NOTES');
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileSize, setFileSize] = useState('2.4 MB');

  const canUpload = (user?.role === 'TEACHER' || user?.role === 'CLASS_TEACHER') || user?.role === 'ADMIN' || user?.role === 'HOD';

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [mRes, sRes, cRes] = await Promise.all([
        safeFetchJson('/api/materials', { headers }),
        safeFetchJson('/api/subjects', { headers }),
        safeFetchJson('/api/classes', { headers })
      ]);

      if (mRes.ok && mRes.data?.success) setMaterials(mRes.data.materials || []);
      if (sRes.ok && sRes.data?.success) setSubjects(sRes.data.subjects || []);
      if (cRes.ok && cRes.data?.success) setClasses(cRes.data.classSections || []);
    } catch (err) {
      console.error('Error fetching materials:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUploadSim = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setFileSize(`${(file.size / (1024 * 1024)).toFixed(1)} MB`);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ fileName: file.name, fileType: file.type })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFileUrl(data.fileUrl);
      }
    } catch (err) {
      console.error('Upload error:', err);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !subjectId || !fileName) return;

    try {
      const res = await fetch('/api/materials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          subjectId,
          classSectionId: classSectionId || undefined,
          materialType,
          fileName,
          fileUrl: fileUrl || `/uploads/${fileName}`,
          fileSize
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMaterials([data.material, ...materials]);
        setIsUploadOpen(false);
        setTitle('');
        setDescription('');
        setFileName('');
        setFileUrl('');
      } else {
        alert(data.message || 'Failed to upload study material.');
      }
    } catch (err) {
      console.error('Submit material error:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this study material?')) return;
    try {
      const res = await fetch(`/api/materials/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setMaterials(materials.filter(m => m.id !== id));
      }
    } catch (err) {
      console.error('Delete material error:', err);
    }
  };

  const filteredMaterials = materials.filter(m => {
    const matchesSearch =
      m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.subjectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.teacherName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'ALL' || m.materialType === selectedType;
    const matchesClass = selectedClassId === 'ALL' || !m.classSectionId || m.classSectionId === selectedClassId;
    return matchesSearch && matchesType && matchesClass;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <span>Classroom Study Materials & Notes</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Access lecture slides, downloadable notes, worksheets, reference papers, and syllabus guides.
          </p>
        </div>

        {canUpload && (
          <button
            onClick={() => setIsUploadOpen(true)}
            className="w-full sm:w-auto justify-center px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Study Material</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search material, subject or teacher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Class Sections</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.className}
              </option>
            ))}
          </select>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Material Types</option>
            <option value="LECTURE_NOTES">Lecture Notes</option>
            <option value="PDF">PDF Reference</option>
            <option value="WORKSHEET">Worksheet</option>
            <option value="QUESTION_PAPER">Question Paper</option>
            <option value="REFERENCE_MATERIAL">Reference Material</option>
          </select>
        </div>
      </div>

      {/* Materials List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-12 text-center text-xs text-slate-400">
            Loading study materials...
          </div>
        ) : filteredMaterials.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No study materials found</p>
            <p className="text-xs text-slate-400 mt-1">Check back later or change your filter options.</p>
          </div>
        ) : (
          filteredMaterials.map((mat) => (
            <div
              key={mat.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-indigo-500/50 transition-all group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2.5 py-1 text-[10px] font-extrabold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 rounded-lg uppercase tracking-wide">
                    {mat.materialType.replace('_', ' ')}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">
                    {new Date(mat.uploadedAt).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {mat.title}
                  </h4>
                  {mat.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {mat.description}
                    </p>
                  )}
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600 dark:text-slate-300 font-medium">
                    <span>Subject:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{mat.subjectName}</span>
                  </div>
                  {mat.className && (
                    <div className="flex justify-between text-slate-600 dark:text-slate-300 font-medium">
                      <span>Class Section:</span>
                      <span className="font-semibold">{mat.className}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-500 dark:text-slate-400 text-[11px]">
                    <span>Teacher:</span>
                    <span>{mat.teacherName}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-400 flex items-center space-x-1">
                  <FileText className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="truncate max-w-[120px]">{mat.fileName}</span>
                  <span className="text-slate-500">({mat.fileSize})</span>
                </span>

                <div className="flex items-center space-x-2">
                  <a
                    href={mat.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:hover:bg-indigo-900 dark:text-indigo-300 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-all"
                    title="Download / View File"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Get</span>
                  </a>

                  {(user?.role === 'ADMIN' || mat.teacherId === user?.id) && (
                    <button
                      onClick={() => handleDelete(mat.id)}
                      className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:hover:bg-rose-900 dark:text-rose-400 rounded-lg text-xs transition-all"
                      title="Delete Material"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upload Modal */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col p-5 sm:p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 shrink-0">
              <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center space-x-2">
                <Upload className="w-5 h-5 text-indigo-600" />
                <span>Upload New Study Material</span>
              </h3>
              <button
                onClick={() => setIsUploadOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Material Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Module 3 Data Structures Lecture Notes"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Subject *
                  </label>
                  <select
                    required
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} - {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Class Section (Optional)
                  </label>
                  <select
                    value={classSectionId}
                    onChange={(e) => setClassSectionId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">All Sections</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.className}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Material Type
                </label>
                <select
                  value={materialType}
                  onChange={(e) => setMaterialType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="LECTURE_NOTES">Lecture Notes</option>
                  <option value="PDF">PDF Reference Document</option>
                  <option value="WORKSHEET">Worksheet / Exercise Sheet</option>
                  <option value="QUESTION_PAPER">Question Paper / Bank</option>
                  <option value="PRACTICAL_SHEET">Practical Manual</option>
                  <option value="REFERENCE_MATERIAL">Reference Material</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Description / Topics Covered
                </label>
                <textarea
                  rows={2}
                  placeholder="Short outline of what this material contains..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Attach Document / File *
                </label>
                <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 text-center hover:border-indigo-500 transition-colors">
                  <input
                    type="file"
                    id="material-file-input"
                    onChange={handleFileUploadSim}
                    className="hidden"
                  />
                  <label
                    htmlFor="material-file-input"
                    className="cursor-pointer flex flex-col items-center justify-center space-y-1"
                  >
                    <Upload className="w-6 h-6 text-indigo-500" />
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      Click to choose or drag document file
                    </span>
                    <span className="text-[10px] text-slate-400">PDF, DOCX, PPTX, ZIP (Max 50MB)</span>
                  </label>
                </div>
                {fileName && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-semibold flex items-center space-x-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Attached: {fileName} ({fileSize})</span>
                  </p>
                )}
              </div>

              <div className="pt-3 flex justify-end space-x-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!title || !subjectId || !fileName}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-xs"
                >
                  Publish Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
