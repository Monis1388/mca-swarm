import fs from 'fs';

let content = fs.readFileSync('server.ts', 'utf8');

// 1. Remove duplicate GET /api/assignments (lines 822-845 roughly)
// It starts with "  // Assignments & Submissions\n  app.get('/api/assignments', authMiddleware, (req: AuthenticatedRequest, res) => {"
// and ends with "    return res.json({ success: true, assignments: result });\n  });"
content = content.replace(
  /\/\/ Assignments & Submissions\s+app\.get\('\/api\/assignments'.*?return res\.json\(\{ success: true, assignments: result \}\);\s+\}\);/s,
  '// Assignments & Submissions (Moved to new endpoint)'
);

// 2. Update the second GET /api/assignments
// We will replace `app.get('/api/assignments', authMiddleware, (req: AuthenticatedRequest, res) => {` and the lines inside.
// We'll use a regex to match from the app.get to its closing brace.
content = content.replace(
  /app\.get\('\/api\/assignments', authMiddleware, \(req: AuthenticatedRequest, res\) => \{(.*?return res\.json\(\{ success: true, assignments: result \}\);\s+\}\);)/s,
  `app.get('/api/assignments', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const dbAssignments = await AssignmentModel.find({});
      const parsedAssignments = dbAssignments.map(a => a.toObject());
      
      let assignments = [...db.assignments, ...parsedAssignments];

      if (req.user!.role === 'STUDENT') {
        assignments = assignments.filter(a => a.classSectionId === req.user!.classSectionId);
      } else if (req.user!.role === 'TEACHER') {
        assignments = assignments.filter(a => a.teacherId === req.user!.id);
      }

      const submissions = db.assignmentSubmissions;

      const result = assignments.map(a => {
        const sub = req.user!.role === 'STUDENT' ? submissions.find(s => s.assignmentId === a.id && s.studentId === req.user!.id) : undefined;
        const subCount = submissions.filter(s => s.assignmentId === a.id).length;
        const evaluatedCount = submissions.filter(s => s.assignmentId === a.id && s.status === 'GRADED').length;
        return {
          ...a,
          mySubmission: sub,
          submissionCount: subCount,
          evaluatedCount,
          pendingCount: subCount - evaluatedCount
        };
      });

      return res.json({ success: true, assignments: result });
    } catch (error) {
      console.error('Error fetching assignments:', error);
      return res.status(500).json({ success: false, message: 'Server error fetching assignments.' });
    }
  });`
);

// 3. Update POST /api/assignments
content = content.replace(
  /app\.post\('\/api\/assignments', authMiddleware, requireRole\('TEACHER', 'ADMIN'\), \(req: AuthenticatedRequest, res\) => \{/s,
  `app.post('/api/assignments', authMiddleware, requireRole('TEACHER', 'ADMIN'), async (req: AuthenticatedRequest, res) => {`
);

// In the POST route, replace db.assignments.unshift(asg); with Mongoose save
content = content.replace(
  /db\.assignments\.unshift\(asg\);/s,
  `const newAssignment = new AssignmentModel(asg);
    try {
      await newAssignment.save();
    } catch (err) {
      console.error('Save error', err);
      return res.status(500).json({ success: false, message: 'Could not save to db' });
    }`
);

// 4. Update POST /api/assignments/:id/submit
content = content.replace(
  /app\.post\('\/api\/assignments\/:id\/submit', authMiddleware, requireRole\('STUDENT'\), \(req: AuthenticatedRequest, res\) => \{.*?const assignment = db\.assignments\.find\(a => a\.id === req\.params\.id\);/s,
  `app.post('/api/assignments/:id/submit', authMiddleware, requireRole('STUDENT'), async (req: AuthenticatedRequest, res) => {
    let assignment = db.assignments.find(a => a.id === req.params.id);
    if (!assignment) {
      const asgDoc = await AssignmentModel.findOne({ id: req.params.id });
      if (asgDoc) assignment = asgDoc.toObject();
    }`
);

// 5. Update POST /api/assignments/submissions/:subId/grade
content = content.replace(
  /app\.post\('\/api\/assignments\/submissions\/:subId\/grade', authMiddleware, requireRole\('TEACHER', 'ADMIN'\), \(req: AuthenticatedRequest, res\) => \{/s,
  `app.post('/api/assignments/submissions/:subId/grade', authMiddleware, requireRole('TEACHER', 'ADMIN'), async (req: AuthenticatedRequest, res) => {`
);

content = content.replace(
  /const assignment = db\.assignments\.find\(a => a\.id === sub\.assignmentId\);/s,
  `let assignment = db.assignments.find(a => a.id === sub.assignmentId);
    if (!assignment) {
      const asgDoc = await AssignmentModel.findOne({ id: sub.assignmentId });
      if (asgDoc) assignment = asgDoc.toObject();
    }`
);

fs.writeFileSync('server.ts', content, 'utf8');
console.log('File updated successfully.');
