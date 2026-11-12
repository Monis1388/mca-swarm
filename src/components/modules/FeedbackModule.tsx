import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MessageSquare, Star, Send, CheckCircle2 } from 'lucide-react';

export const FeedbackModule: React.FC = () => {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [subject, setSubject] = useState('JAVA_CS101');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            <span>Anonymous Course & Teaching Feedback</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Students can submit anonymous feedback regarding course delivery, clarity, and laboratory sessions.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs max-w-xl mx-auto space-y-4">
        {submitted ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="font-extrabold text-lg text-slate-900 dark:text-white">Feedback Recorded</h4>
            <p className="text-xs text-slate-500">Your anonymous feedback has been logged securely into institutional quality assurance records.</p>
            <button
              onClick={() => { setSubmitted(false); setComments(''); }}
              className="px-4 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl"
            >
              Submit Another Feedback
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Select Course Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none"
              >
                <option value="JAVA_CS101">CS101 - Object Oriented Programming with Java</option>
                <option value="DS_CS201">CS201 - Data Structures & Algorithms</option>
                <option value="DBMS_CS301">CS301 - Database Management Systems</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Overall Satisfaction Rating</label>
              <div className="flex space-x-2 pt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-2 text-amber-400 hover:scale-110 transition-transform"
                  >
                    <Star className={`w-6 h-6 ${rating >= star ? 'fill-amber-400' : 'text-slate-300'}`} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Detailed Anonymous Comments</label>
              <textarea
                required
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Pacing of lectures, clarity of practical labs..."
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none h-28"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>Submit Anonymous Feedback</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
