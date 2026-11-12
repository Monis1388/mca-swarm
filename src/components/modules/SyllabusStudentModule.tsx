import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Download, Search, ExternalLink } from 'lucide-react';
import { Syllabus } from '../../types/academic';
import { safeFetchJson } from '../../utils/api';

export const SyllabusStudentModule: React.FC = () => {
  const { token } = useAuth();
  const [syllabi, setSyllabi] = useState<Syllabus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await safeFetchJson('/api/syllabus/student', { headers });

      if (res.ok && res.data?.success) {
        setSyllabi(res.data.syllabi || []);
      }
    } catch (err) {
      console.error('Error fetching student syllabus data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSyllabi = syllabi.filter(s => 
    s.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.subjectName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-indigo-500" />
          My Syllabus
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          View and download syllabus for your enrolled subjects
        </p>
      </div>

      {/* Filters */}
      <div className="relative">
        <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search syllabus by title or subject..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-md pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-slate-500">Loading your syllabus...</p>
        </div>
      ) : filteredSyllabi.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSyllabi.map(syllabus => (
            <div key={syllabus.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:shadow-lg transition-all group">
              <div className="p-5">
                <div className="px-2.5 py-1 inline-block rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400 uppercase tracking-wider mb-4">
                  {syllabus.course} | Sem {syllabus.semester}
                </div>
                
                <h3 className="font-bold text-slate-800 dark:text-white mb-1 line-clamp-1">{syllabus.title}</h3>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">{syllabus.subjectName}</p>
                
                {syllabus.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 line-clamp-2">
                    {syllabus.description}
                  </p>
                )}
                
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <span>Teacher: {syllabus.uploadedBy}</span>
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
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">No Syllabus Available</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            No syllabus has been uploaded for your class yet. Please check back later.
          </p>
        </div>
      )}
    </div>
  );
};
