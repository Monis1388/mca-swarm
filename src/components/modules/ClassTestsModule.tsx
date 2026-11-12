import React, { useState, useEffect } from 'react';
import { OnlineTest, TestAttempt, Subject, ClassSection, TestQuestion } from '../../types/academic';
import { useAuth } from '../../context/AuthContext';
import { ClipboardList, Plus, Award, CheckCircle2, Settings, Edit, Trash, Eye, Send, Play } from 'lucide-react';
import { safeFetchJson } from '../../utils/api';
import { OnlineTestTaker } from './OnlineTestTaker';

export const ClassTestsModule: React.FC = () => {
  const { token, user } = useAuth();
  const [tests, setTests] = useState<OnlineTest[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // UI States
  const [activeTest, setActiveTest] = useState<OnlineTest | null>(null);
  const [view, setView] = useState<'LIST' | 'CREATE' | 'MANAGE_QUESTIONS' | 'PREVIEW' | 'RESULTS' | 'TAKE_TEST'>('LIST');

  // Create Form State
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [classSectionId, setClassSectionId] = useState('');
  const [testDate, setTestDate] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [maxMarks, setMaxMarks] = useState(0);
  const [negativeMarks, setNegativeMarks] = useState(0);

  // Question Management State
  const [questions, setQuestions] = useState<TestQuestion[]>([]);
  const [editingQuestion, setEditingQuestion] = useState<TestQuestion | null>(null);

  // Results State
  const [testResults, setTestResults] = useState<TestAttempt[]>([]);

  useEffect(() => {
    if (view === 'LIST') {
      fetchData();
    }
  }, [token, view]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      if (user?.role === 'TEACHER' || user?.role === 'CLASS_TEACHER') {
        const [tRes, aRes] = await Promise.all([
          safeFetchJson('/api/class-tests', { headers }),
          safeFetchJson('/api/subjects/allocations', { headers })
        ]);

        if (tRes.ok && tRes.data?.success) setTests(tRes.data.classTests || []);
        
        if (aRes.ok && aRes.data?.success) {
          const allocations = aRes.data.allocations || [];
          
          // Extract unique subjects
          const uniqueSubjects = Array.from(new Map(allocations.map((a: any) => [a.subjectId, { id: a.subjectId, name: a.subjectName }])).values());
          setSubjects(uniqueSubjects as Subject[]);
          
          // Extract unique classes
          const uniqueClasses = Array.from(new Map(allocations.map((a: any) => [a.classSectionId, { id: a.classSectionId, className: a.className }])).values());
          setClasses(uniqueClasses as ClassSection[]);
        }
      } else {
        const [tRes, sRes, cRes] = await Promise.all([
          safeFetchJson('/api/class-tests', { headers }),
          safeFetchJson('/api/subjects', { headers }),
          safeFetchJson('/api/classes', { headers })
        ]);

        if (tRes.ok && tRes.data?.success) {
          setTests(tRes.data.classTests || []);
          if (user?.role === 'STUDENT') {
            setAttempts(tRes.data.results || []);
          }
        }
        if (sRes.ok && sRes.data?.success) setSubjects(sRes.data.subjects || []);
        if (cRes.ok && cRes.data?.success) setClasses(cRes.data.classSections || []);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await safeFetchJson('/api/class-tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title, subjectId, classSectionId, testDate, durationMinutes, maxMarks, negativeMarks, questions: []
        })
      });

      if (res.ok && res.data?.success) {
        setActiveTest(res.data.classTest);
        setQuestions([]);
        setView('MANAGE_QUESTIONS');
      } else {
        alert(res.data?.message || 'Error creating test');
      }
    } catch (err) {
      console.error('Create error:', err);
      alert('Network or server error');
    }
  };

  const handleUpdateQuestions = async (updatedQuestions: TestQuestion[]) => {
    if (!activeTest) return;
    try {
      // Recalculate maxMarks based on questions
      const newMaxMarks = updatedQuestions.reduce((acc, q) => acc + (q.marks || 1), 0);
      
      const res = await safeFetchJson(`/api/class-tests/${activeTest.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ questions: updatedQuestions, maxMarks: newMaxMarks })
      });

      if (res.ok && res.data?.success) {
        setQuestions(updatedQuestions);
        setActiveTest(res.data.classTest);
      }
    } catch (err) {
      console.error('Update questions error:', err);
    }
  };

  const saveQuestion = () => {
    if (!editingQuestion) return;
    let updated;
    if (editingQuestion.id.startsWith('new_')) {
      updated = [...questions, { ...editingQuestion, id: `q_${Date.now()}` }];
    } else {
      updated = questions.map(q => q.id === editingQuestion.id ? editingQuestion : q);
    }
    handleUpdateQuestions(updated);
    setEditingQuestion(null);
  };

  const handlePublish = async (testId: string) => {
    try {
      const res = await safeFetchJson(`/api/class-tests/${testId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isPublished: true })
      });
      if (res.ok) {
        fetchData();
        setView('LIST');
      }
    } catch (err) {
      console.error('Publish error', err);
    }
  };

  const loadResults = async (testId: string) => {
    try {
      const res = await safeFetchJson(`/api/class-tests/${testId}/results`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok && res.data?.success) {
        setTestResults(res.data.results);
      }
    } catch (err) {
      console.error('Results error', err);
    }
  };

  if (view === 'TAKE_TEST' && activeTest) {
    return <OnlineTestTaker test={activeTest} onBack={() => { setView('LIST'); fetchData(); }} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <ClipboardList className="w-5 h-5 text-indigo-600" />
            <span>Online MCQ Tests</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {user?.role === 'STUDENT' ? 'Take online tests assigned to you.' : 'Create and manage online MCQ tests and view results.'}
          </p>
        </div>

        {view !== 'LIST' ? (
          <button onClick={() => setView('LIST')} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold text-xs rounded-xl transition-all">
            Back to Tests
          </button>
        ) : (
          ['TEACHER', 'CLASS_TEACHER', 'ADMIN'].includes(user?.role || '') && (
            <button
              onClick={() => {
                setTitle(''); setSubjectId(''); setClassSectionId(''); setTestDate('');
                setDurationMinutes(60); setMaxMarks(0); setNegativeMarks(0);
                setView('CREATE');
              }}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Test</span>
            </button>
          )
        )}
      </div>

      {view === 'LIST' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="col-span-3 py-12 text-center text-slate-400">Loading tests...</div>
          ) : tests.length === 0 ? (
            <div className="col-span-3 py-12 text-center text-slate-400">
              No online tests available. 
              {user?.role === 'STUDENT' && <span className="block mt-2 text-xs opacity-75">Tests are filtered for your section ({user.className || 'Unknown'}). Ask your teacher to publish tests for your section.</span>}
            </div>
          ) : (
            tests.map((test) => {
              const myAttempt = attempts.find(a => a.testId === test.id);
              return (
                <div key={test.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 rounded-md text-xs font-black font-mono">
                        {test.className}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-slate-500 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-md">
                        {test.isPublished ? 'PUBLISHED' : 'DRAFT'}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">{test.title}</h4>
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-3">{test.subjectName}</p>

                    <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
                      <div className="p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                        <span className="text-slate-400 block text-[10px]">Date</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{test.testDate}</span>
                      </div>
                      <div className="p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                        <span className="text-slate-400 block text-[10px]">Duration</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{test.durationMinutes} mins</span>
                      </div>
                      <div className="p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                        <span className="text-slate-400 block text-[10px]">Max Marks</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{test.maxMarks}</span>
                      </div>
                      <div className="p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                        <span className="text-slate-400 block text-[10px]">Questions</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{test.questions?.length || 0}</span>
                      </div>
                    </div>
                  </div>

                  {user?.role === 'STUDENT' ? (
                    <div className="mt-2">
                      {myAttempt ? (
                        <div className="w-full py-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-bold text-center text-xs rounded-xl">
                          Score: {myAttempt.marksObtained} / {myAttempt.totalMarks}
                        </div>
                      ) : (
                        <button
                          onClick={() => { setActiveTest(test); setView('TAKE_TEST'); }}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex justify-center items-center space-x-2"
                        >
                          <Play className="w-4 h-4" /> <span>Start Test</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="flex gap-2 mt-2">
                      {!test.isPublished && (
                        <>
                          <button onClick={() => { setActiveTest(test); setQuestions(test.questions || []); setView('MANAGE_QUESTIONS'); }} className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[10px] sm:text-xs rounded-xl transition-all">
                            Manage
                          </button>
                          {(test.questions?.length || 0) > 0 && (
                            <button onClick={() => handlePublish(test.id)} className="flex-1 py-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 font-bold text-[10px] sm:text-xs rounded-xl transition-all">
                              Publish
                            </button>
                          )}
                        </>
                      )}
                      <button onClick={() => { setActiveTest(test); loadResults(test.id); setView('RESULTS'); }} className="flex-1 py-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-bold text-[10px] sm:text-xs rounded-xl transition-all">
                        Results
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {view === 'CREATE' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs max-w-2xl mx-auto">
          <h3 className="font-bold text-slate-900 dark:text-white mb-4">Create Online Test</h3>
          <form onSubmit={handleCreateTest} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Test Title</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Subject</label>
                <select required value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm">
                  <option value="">Select Subject</option>
                  {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Class Section</label>
                <select required value={classSectionId} onChange={(e) => setClassSectionId(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm">
                  <option value="">Select Class</option>
                  {classes.map((c) => <option key={c.id} value={c.id}>{c.className}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Test Date</label>
                <input type="date" required value={testDate} onChange={(e) => setTestDate(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Duration (Minutes)</label>
                <input type="number" required min={5} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Negative Marks (per wrong answer)</label>
                <input type="number" step="0.25" min={0} value={negativeMarks} onChange={(e) => setNegativeMarks(Number(e.target.value))} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm" />
              </div>
            </div>
            <div className="pt-4 flex justify-end">
              <button type="submit" className="px-6 py-2.5 bg-indigo-600 text-white font-bold text-sm rounded-xl">Save & Add Questions</button>
            </div>
          </form>
        </div>
      )}

      {view === 'MANAGE_QUESTIONS' && activeTest && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="font-bold text-lg">{activeTest.title} - Questions</h3>
              <p className="text-xs text-slate-500">Total Questions: {questions.length} | Max Marks: {questions.reduce((a, b) => a + (b.marks || 1), 0)}</p>
            </div>
            <div className="flex space-x-2">
              <button onClick={() => setEditingQuestion({ id: `new_${Date.now()}`, text: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 'A', marks: 1 })} className="px-4 py-2 bg-indigo-50 text-indigo-700 font-bold text-xs rounded-lg flex items-center space-x-2">
                <Plus className="w-4 h-4" /> <span>Add MCQ</span>
              </button>
              
              {!activeTest.isPublished && questions.length > 0 && (
                <button 
                  onClick={() => {
                    handlePublish(activeTest.id);
                  }} 
                  className="px-4 py-2 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-lg flex items-center space-x-2 hover:bg-emerald-100"
                >
                  <span>Publish Test</span>
                </button>
              )}

              <button onClick={() => { setView('LIST'); fetchData(); }} className="px-4 py-2 bg-slate-100 text-slate-600 font-bold text-xs rounded-lg">
                Done
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {questions.map((q, idx) => (
              <div key={q.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 relative">
                <div className="absolute top-4 right-4 flex space-x-2">
                  <button onClick={() => setEditingQuestion(q)} className="p-1.5 text-slate-400 hover:text-indigo-600"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => handleUpdateQuestions(questions.filter(x => x.id !== q.id))} className="p-1.5 text-slate-400 hover:text-red-600"><Trash className="w-4 h-4" /></button>
                </div>
                <h4 className="font-semibold text-sm mb-3">Q{idx + 1}. {q.text} <span className="text-[10px] text-slate-400 ml-2">({q.marks} marks)</span></h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className={`p-2 rounded border ${q.correctOption === 'A' ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800' : 'bg-slate-50 border-slate-200 dark:bg-slate-800 dark:border-slate-700'}`}>A) {q.optionA}</div>
                  <div className={`p-2 rounded border ${q.correctOption === 'B' ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800' : 'bg-slate-50 border-slate-200 dark:bg-slate-800 dark:border-slate-700'}`}>B) {q.optionB}</div>
                  <div className={`p-2 rounded border ${q.correctOption === 'C' ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800' : 'bg-slate-50 border-slate-200 dark:bg-slate-800 dark:border-slate-700'}`}>C) {q.optionC}</div>
                  <div className={`p-2 rounded border ${q.correctOption === 'D' ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800' : 'bg-slate-50 border-slate-200 dark:bg-slate-800 dark:border-slate-700'}`}>D) {q.optionD}</div>
                </div>
              </div>
            ))}
          </div>

          {editingQuestion && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-xl">
                <h3 className="font-bold mb-4">{editingQuestion.id.startsWith('new_') ? 'Add Question' : 'Edit Question'}</h3>
                <div className="space-y-3">
                  <textarea placeholder="Question Text" value={editingQuestion.text} onChange={e => setEditingQuestion({...editingQuestion, text: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm h-24" />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" placeholder="Option A" value={editingQuestion.optionA} onChange={e => setEditingQuestion({...editingQuestion, optionA: e.target.value})} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm" />
                    <input type="text" placeholder="Option B" value={editingQuestion.optionB} onChange={e => setEditingQuestion({...editingQuestion, optionB: e.target.value})} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm" />
                    <input type="text" placeholder="Option C" value={editingQuestion.optionC} onChange={e => setEditingQuestion({...editingQuestion, optionC: e.target.value})} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm" />
                    <input type="text" placeholder="Option D" value={editingQuestion.optionD} onChange={e => setEditingQuestion({...editingQuestion, optionD: e.target.value})} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm" />
                  </div>
                  <div className="flex gap-4 items-center">
                    <div className="flex-1">
                      <label className="text-xs text-slate-500 block mb-1">Correct Option</label>
                      <select value={editingQuestion.correctOption} onChange={e => setEditingQuestion({...editingQuestion, correctOption: e.target.value as any})} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm">
                        <option value="A">Option A</option>
                        <option value="B">Option B</option>
                        <option value="C">Option C</option>
                        <option value="D">Option D</option>
                      </select>
                    </div>
                    <div className="w-32">
                      <label className="text-xs text-slate-500 block mb-1">Marks</label>
                      <input type="number" value={editingQuestion.marks} onChange={e => setEditingQuestion({...editingQuestion, marks: Number(e.target.value)})} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm" />
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                  <button onClick={() => setEditingQuestion(null)} className="px-4 py-2 text-slate-500 font-bold text-xs">Cancel</button>
                  <button onClick={saveQuestion} disabled={!editingQuestion.text || !editingQuestion.optionA} className="px-4 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl disabled:opacity-50">Save Question</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'RESULTS' && activeTest && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold">Results: {activeTest.title}</h3>
            
            {testResults.length > 0 && (
              <div className="mt-6 grid grid-cols-3 gap-4">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl text-center">
                  <span className="text-xs text-slate-500 block">Highest Marks</span>
                  <span className="text-xl font-bold text-indigo-600">{Math.max(...testResults.map(r => r.marksObtained))}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl text-center">
                  <span className="text-xs text-slate-500 block">Average Marks</span>
                  <span className="text-xl font-bold text-amber-600">{(testResults.reduce((a, b) => a + b.marksObtained, 0) / testResults.length).toFixed(1)}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl text-center">
                  <span className="text-xs text-slate-500 block">Lowest Marks</span>
                  <span className="text-xl font-bold text-rose-600">{Math.min(...testResults.map(r => r.marksObtained))}</span>
                </div>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-xs font-semibold">
                <tr>
                  <th className="p-4">Student</th>
                  <th className="p-4 text-center">Score</th>
                  <th className="p-4 text-center">Percentage</th>
                  <th className="p-4 text-center">Correct</th>
                  <th className="p-4 text-center">Wrong</th>
                  <th className="p-4 text-center">Unanswered</th>
                  <th className="p-4 text-right">Submitted At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {testResults.length === 0 ? (
                  <tr><td colSpan={7} className="p-8 text-center text-slate-400">No attempts yet.</td></tr>
                ) : testResults.map(res => {
                  const perc = ((res.marksObtained / res.totalMarks) * 100).toFixed(1);
                  return (
                    <tr key={res.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="p-4">
                        <div className="font-bold text-slate-900 dark:text-white">{res.studentName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{res.studentRollNo}</div>
                      </td>
                      <td className="p-4 text-center font-bold text-indigo-600 dark:text-indigo-400">{res.marksObtained} / {res.totalMarks}</td>
                      <td className="p-4 text-center font-bold">{perc}%</td>
                      <td className="p-4 text-center text-emerald-600">{res.correctCount}</td>
                      <td className="p-4 text-center text-rose-600">{res.wrongCount}</td>
                      <td className="p-4 text-center text-slate-500">{res.unansweredCount}</td>
                      <td className="p-4 text-right text-xs text-slate-400">{new Date(res.endTime || res.startTime).toLocaleString()}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
