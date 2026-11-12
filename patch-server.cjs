const fs = require('fs');

let content = fs.readFileSync('server.ts', 'utf8');

const newEndpoints = `  // --- Online Class Tests ---
  app.get('/api/class-tests', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      let tests;
      if (req.user!.role === 'TEACHER' || req.user!.role === 'ADMIN') {
        tests = await OnlineTestModel.find(req.user!.role === 'TEACHER' ? { teacherId: req.user!.id } : {});
      } else if (req.user!.role === 'STUDENT') {
        tests = await OnlineTestModel.find({ classSectionId: req.user!.classSectionId, isPublished: true });
      } else {
        return res.json({ success: true, classTests: [] });
      }

      let results = [];
      if (req.user!.role === 'STUDENT') {
        results = await TestAttemptModel.find({ studentId: req.user!.id });
      }

      return res.json({ success: true, classTests: tests, results });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Error fetching tests' });
    }
  });

  app.post('/api/class-tests', authMiddleware, requireRole('TEACHER', 'ADMIN'), async (req: AuthenticatedRequest, res) => {
    try {
      const { title, subjectId, classSectionId, testDate, durationMinutes, maxMarks, negativeMarks, questions } = req.body;
      const subject = db.subjects.find(s => s.id === subjectId);
      const cls = db.classSections.find(c => c.id === classSectionId);

      if (!title || !subject || !cls || !testDate || !maxMarks) {
        return res.status(400).json({ success: false, message: 'Missing required fields.' });
      }

      const testId = \`test_\${Date.now()}\`;
      const test = new OnlineTestModel({
        id: testId,
        title,
        subjectId: subject.id,
        subjectName: subject.name,
        classSectionId: cls.id,
        className: cls.className,
        teacherId: req.user!.id,
        teacherName: req.user!.fullName,
        testDate,
        durationMinutes: durationMinutes || 60,
        maxMarks,
        negativeMarks: negativeMarks || 0,
        isPublished: false,
        questions: questions || [],
        createdAt: new Date().toISOString()
      });

      await test.save();
      addAuditLog(req.user!, 'ONLINE_TEST_CREATED', 'ONLINE_TEST', test.id, undefined, \`\${test.title} for \${cls.className}\`);
      return res.json({ success: true, classTest: test });
    } catch (err) {
      console.error('Create test error:', err);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  app.get('/api/class-tests/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const test = await OnlineTestModel.findOne({ id: req.params.id });
      if (!test) return res.status(404).json({ success: false, message: 'Test not found' });

      // Strip correctOption for students
      if (req.user!.role === 'STUDENT') {
        const safeTest = test.toObject();
        safeTest.questions.forEach((q: any) => delete q.correctOption);
        return res.json({ success: true, classTest: safeTest });
      }

      return res.json({ success: true, classTest: test });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  app.put('/api/class-tests/:id', authMiddleware, requireRole('TEACHER', 'ADMIN'), async (req: AuthenticatedRequest, res) => {
    try {
      const { title, testDate, durationMinutes, maxMarks, negativeMarks, questions, isPublished } = req.body;
      const test = await OnlineTestModel.findOne({ id: req.params.id });
      
      if (!test) return res.status(404).json({ success: false, message: 'Test not found' });
      if (test.teacherId !== req.user!.id && req.user!.role !== 'ADMIN') {
        return res.status(403).json({ success: false, message: 'Forbidden' });
      }

      if (title) test.title = title;
      if (testDate) test.testDate = testDate;
      if (durationMinutes !== undefined) test.durationMinutes = durationMinutes;
      if (maxMarks !== undefined) test.maxMarks = maxMarks;
      if (negativeMarks !== undefined) test.negativeMarks = negativeMarks;
      if (questions) test.questions = questions;
      if (isPublished !== undefined) test.isPublished = isPublished;

      await test.save();
      return res.json({ success: true, classTest: test });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  app.post('/api/class-tests/:id/start', authMiddleware, requireRole('STUDENT'), async (req: AuthenticatedRequest, res) => {
    try {
      const test = await OnlineTestModel.findOne({ id: req.params.id });
      if (!test || !test.isPublished) return res.status(404).json({ success: false, message: 'Test not available' });

      // Check if already attempted
      const existing = await TestAttemptModel.findOne({ testId: test.id, studentId: req.user!.id });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Test already attempted', attempt: existing });
      }

      const attempt = new TestAttemptModel({
        id: \`att_\${Date.now()}_\${req.user!.id}\`,
        testId: test.id,
        studentId: req.user!.id,
        studentName: req.user!.fullName,
        studentRollNo: req.user!.studentRollNo || 'N/A',
        startTime: new Date().toISOString(),
        status: 'IN_PROGRESS',
        answers: []
      });

      await attempt.save();
      return res.json({ success: true, attempt });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  app.post('/api/class-tests/:id/submit', authMiddleware, requireRole('STUDENT'), async (req: AuthenticatedRequest, res) => {
    try {
      const { answers } = req.body; // Array of { questionId, selectedOption }
      const test = await OnlineTestModel.findOne({ id: req.params.id });
      const attempt = await TestAttemptModel.findOne({ testId: req.params.id, studentId: req.user!.id });

      if (!test || !attempt) return res.status(404).json({ success: false, message: 'Test or Attempt not found' });
      if (attempt.status === 'SUBMITTED') return res.status(400).json({ success: false, message: 'Already submitted' });

      // Calculate score
      let marksObtained = 0;
      let correctCount = 0;
      let wrongCount = 0;
      let unansweredCount = 0;
      const totalMarks = test.maxMarks;
      const negMarks = test.negativeMarks || 0;

      test.questions.forEach(q => {
        const studentAns = answers.find((a: any) => a.questionId === q.id);
        if (!studentAns || !studentAns.selectedOption) {
          unansweredCount++;
        } else if (studentAns.selectedOption === q.correctOption) {
          correctCount++;
          marksObtained += (q.marks || 1);
        } else {
          wrongCount++;
          marksObtained -= negMarks;
        }
      });

      attempt.endTime = new Date().toISOString();
      attempt.status = 'SUBMITTED';
      attempt.answers = answers;
      attempt.marksObtained = Number(marksObtained.toFixed(2));
      attempt.totalMarks = totalMarks;
      attempt.correctCount = correctCount;
      attempt.wrongCount = wrongCount;
      attempt.unansweredCount = unansweredCount;

      await attempt.save();
      return res.json({ success: true, attempt });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  app.get('/api/class-tests/:id/results', authMiddleware, requireRole('TEACHER', 'ADMIN'), async (req: AuthenticatedRequest, res) => {
    try {
      const test = await OnlineTestModel.findOne({ id: req.params.id });
      if (!test) return res.status(404).json({ success: false, message: 'Test not found' });
      
      if (test.teacherId !== req.user!.id && req.user!.role !== 'ADMIN') {
        return res.status(403).json({ success: false, message: 'Forbidden' });
      }

      const results = await TestAttemptModel.find({ testId: req.params.id });
      return res.json({ success: true, results });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  });`;

// Replace everything between `// Class Tests` and `// Academic Calendar`
const startIndex = content.indexOf('  // Class Tests');
const endIndex = content.indexOf('  // Calendar & Activities');
if (startIndex !== -1 && endIndex !== -1) {
  content = content.substring(0, startIndex) + newEndpoints + '\n\n' + content.substring(endIndex);
  fs.writeFileSync('server.ts', content, 'utf8');
  console.log('Replaced using fallback boundaries');
} else {
  console.error('Failed to find replace bounds', startIndex, endIndex);
}
