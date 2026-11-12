import React, { useState, useEffect } from 'react';
import { OnlineTest, TestQuestion } from '../../types/academic';
import { useAuth } from '../../context/AuthContext';
import { safeFetchJson } from '../../utils/api';
import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface OnlineTestTakerProps {
  test: OnlineTest;
  onBack: () => void;
}

export const OnlineTestTaker: React.FC<OnlineTestTakerProps> = ({ test, onBack }) => {
  const { token } = useAuth();
  
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [timeLeft, setTimeLeft] = useState<number>(test.durationMinutes * 60);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    let timer: any;
    if (started && !submitted && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (started && !submitted && timeLeft <= 0) {
      handleSubmit();
    }
    return () => clearInterval(timer);
  }, [started, submitted, timeLeft]);

  const handleStart = async () => {
    try {
      const res = await safeFetchJson(`/api/class-tests/${test.id}/start`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setStarted(true);
      } else {
        alert(res.data?.message || 'Could not start test.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting || submitted) return;
    setIsSubmitting(true);

    const submissionData = {
      answers: Object.entries(answers).map(([questionId, selectedOption]) => ({
        questionId, selectedOption
      }))
    };

    try {
      const res = await safeFetchJson(`/api/class-tests/${test.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(submissionData)
      });

      if (res.ok && res.data?.success) {
        setResult(res.data.attempt);
        setSubmitted(true);
      } else {
        alert('Failed to submit test.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleOption = (qId: string, option: 'A' | 'B' | 'C' | 'D') => {
    setAnswers(prev => ({ ...prev, [qId]: option }));
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!started && !submitted) {
    return (
      <div className="max-w-2xl mx-auto mt-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-2xl text-center space-y-6">
        <h2 className="text-2xl font-bold">{test.title}</h2>
        <div className="flex justify-center gap-6 text-sm text-slate-500">
          <div className="flex items-center gap-2"><Clock className="w-4 h-4" /> {test.durationMinutes} Minutes</div>
          <div>{test.questions?.length || 0} Questions</div>
          <div>Max Marks: {test.maxMarks}</div>
        </div>
        
        {test.negativeMarks ? (
          <div className="bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 p-4 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold">
            <AlertTriangle className="w-4 h-4" />
            <span>Negative Marking is enabled: -{test.negativeMarks} marks per wrong answer.</span>
          </div>
        ) : null}

        <div className="pt-6">
          <button onClick={handleStart} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg transition-all text-lg w-full max-w-sm">
            Begin Test
          </button>
        </div>
        <button onClick={onBack} className="text-xs text-slate-500 underline mt-4">Cancel and go back</button>
      </div>
    );
  }

  if (submitted && result) {
    const perc = ((result.marksObtained / result.totalMarks) * 100).toFixed(1);
    return (
      <div className="max-w-2xl mx-auto mt-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-2xl text-center space-y-6">
        <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto" />
        <h2 className="text-2xl font-bold">Test Submitted Successfully!</h2>
        
        <div className="grid grid-cols-2 gap-4 mt-8">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl">
            <span className="text-slate-500 text-xs block uppercase font-bold">Score</span>
            <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">{result.marksObtained} <span className="text-lg text-slate-400">/ {result.totalMarks}</span></span>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl">
            <span className="text-slate-500 text-xs block uppercase font-bold">Percentage</span>
            <span className="text-3xl font-black text-slate-700 dark:text-slate-200">{perc}%</span>
          </div>
        </div>

        <div className="flex justify-center gap-8 mt-6">
          <div><span className="block font-bold text-emerald-600 text-xl">{result.correctCount}</span><span className="text-xs text-slate-500">Correct</span></div>
          <div><span className="block font-bold text-rose-600 text-xl">{result.wrongCount}</span><span className="text-xs text-slate-500">Wrong</span></div>
          <div><span className="block font-bold text-slate-500 text-xl">{result.unansweredCount}</span><span className="text-xs text-slate-500">Skipped</span></div>
        </div>

        <div className="pt-8">
          <button onClick={onBack} className="px-6 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm rounded-xl transition-all">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
      {/* Test Header */}
      <div className="bg-white dark:bg-slate-900 p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <div>
          <h2 className="font-bold text-lg">{test.title}</h2>
          <p className="text-xs text-slate-500">{Object.keys(answers).length} of {test.questions.length} Answered</p>
        </div>
        <div className="flex items-center gap-4">
          <div className={`px-4 py-1.5 rounded-lg font-mono font-bold text-lg flex items-center gap-2 ${timeLeft < 300 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
            <Clock className="w-4 h-4" />
            {formatTime(timeLeft)}
          </div>
          <button onClick={handleSubmit} disabled={isSubmitting} className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl disabled:opacity-50 transition-all shadow-xs">
            {isSubmitting ? 'Submitting...' : 'Submit Test'}
          </button>
        </div>
      </div>

      {/* Questions Scroll Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        <div className="max-w-3xl mx-auto space-y-6">
          {test.questions.map((q, index) => (
            <div key={q.id} id={`q_${index}`} className="bg-white dark:bg-slate-800/50 p-6 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-700">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
                <span className="text-indigo-600 dark:text-indigo-400 mr-2">{index + 1}.</span> 
                {q.text}
              </h3>
              
              <div className="space-y-3 pl-6">
                {(['A', 'B', 'C', 'D'] as const).map(opt => (
                  <label key={opt} className={`flex items-start p-3 rounded-xl cursor-pointer border-2 transition-all ${answers[q.id] === opt ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20' : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}>
                    <div className="flex items-center h-5">
                      <input 
                        type="radio" 
                        name={q.id} 
                        value={opt} 
                        checked={answers[q.id] === opt} 
                        onChange={() => toggleOption(q.id, opt)} 
                        className="w-4 h-4 text-indigo-600 border-slate-300 focus:ring-indigo-600"
                      />
                    </div>
                    <div className="ml-3 text-sm text-slate-700 dark:text-slate-300">
                      <span className="font-bold mr-2 text-slate-400">{opt})</span>
                      {q[`option${opt}`]}
                    </div>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
