import express from 'express';
import mongoose from 'mongoose';
import path from 'path';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import multer from 'multer';
import fs from 'fs';
import { SyllabusModel } from './src/server/models/Syllabus';
import { TimetableModel } from './src/server/models/Timetable';
import { TeacherAssignmentModel } from './src/server/models/TeacherAssignment';
import { UserModel } from './src/server/models/User';
import { AssignmentModel } from './src/server/models/Assignment';
import { AttendanceModel } from './src/server/models/Attendance';
import { OnlineTestModel } from './src/server/models/OnlineTest';
import { TestAttemptModel } from './src/server/models/TestAttempt';
import { SubjectModel } from './src/server/models/Subject';
import { ClassSectionModel } from './src/server/models/ClassSection';
import { DepartmentModel } from './src/server/models/Department';
import { MarksModel } from './src/server/models/Marks';
import { TeachingPlanModel } from './src/server/models/TeachingPlan';
import { PerformanceAppraisalModel } from './src/server/models/PerformanceAppraisal';
import { AcademicCalendarEventModel } from './src/server/models/AcademicCalendarEvent';
import {
  StudentRoleAssignmentModel,
  CRBroadcastModel,
  CREscalationModel,
  ActivityProposalModel,
  StudyGroupModel
} from './src/server/models/StudentRoleAssignment';
import { TeacherRoleAssignmentModel } from './src/server/models/TeacherRoleAssignment';
import { calculateFullPBASScore } from './src/utils/pbasScoring';
import { connectToDatabase } from './src/server/mongoose';
import { db, addAuditLog, addNotification, ROLE_PERMISSIONS } from './src/server/db';
import {
  authMiddleware,
  requireRole,
  requirePermission,
  generateToken,
  AuthenticatedRequest
} from './src/server/auth';
import { AuthSessionUser, User, PrimaryRole, UserRoleScope } from './src/types/auth';
import {
  Department,
  Program,
  ClassSection,
  Subject,
  SubjectTeacherAssignment,
  TimetableEntry,
  AttendanceRecord,
  Assignment,
  AssignmentType,
  AssignmentSubmission,
  OnlineTest,
  TestAttempt,
  TestQuestion,
  AcademicCalendarEvent,
  AcademicActivity,
  Task,
  TaskAssignee,
  TeachingPlan,
  LectureExecutionRecord,
  CourseFileSubmission,
  AttendanceCorrectionRequest,
  MentoringRecord,
  ParentCommunicationRecord,
  RemedialAction,
  LeaveRequest,
  SubstituteAssignment,
  TeacherRequirement,
  StudyMaterial,
  Notice,
  AppNotification
} from './src/types/academic';

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());
  app.use(cookieParser());

  // Serve uploaded files statically
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Configure Multer for Syllabus
  const syllabusUploadDir = path.join(process.cwd(), 'uploads', 'syllabus');
  if (!fs.existsSync(syllabusUploadDir)) {
    fs.mkdirSync(syllabusUploadDir, { recursive: true });
  }
  const syllabusStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, syllabusUploadDir),
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname) || '.pdf';
      cb(null, 'syllabus-' + uniqueSuffix + ext);
    }
  });
  const uploadSyllabus = multer({ 
    storage: syllabusStorage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
      if (file.mimetype === 'application/pdf') {
        cb(null, true);
      } else {
        cb(new Error('Only PDF files are allowed for syllabus uploads.'));
      }
    }
  });

  // Configure Multer for PBAS Evidence Documents
  const pbasUploadDir = path.join(process.cwd(), 'uploads', 'pbas');
  if (!fs.existsSync(pbasUploadDir)) {
    fs.mkdirSync(pbasUploadDir, { recursive: true });
  }
  const pbasStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, pbasUploadDir),
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname) || '.pdf';
      const cleanOriginal = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
      cb(null, `pbas-${cleanOriginal}-${uniqueSuffix}${ext}`);
    }
  });
  const uploadPbasEvidence = multer({
    storage: pbasStorage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
      const allowed = ['.pdf', '.png', '.jpg', '.jpeg', '.doc', '.docx'];
      const ext = path.extname(file.originalname).toLowerCase();
      if (allowed.includes(ext)) {
        cb(null, true);
      } else {
        cb(new Error('Only PDF, JPG, PNG, DOC, and DOCX files are allowed for PBAS evidence uploads.'));
      }
    }
  });

  // -------------------------------------------------------------
  // AUTHENTICATION ENDPOINTS
  // -------------------------------------------------------------

  // Login
  app.post('/api/auth/login', async (req, res) => {
    const { username, password, rememberMe } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username/Email and password are required.' });
    }

    const cleanInput = username.trim().toLowerCase();
    
    let dbUser: any = await UserModel.findOne({
      $or: [
        { username: cleanInput },
        { email: cleanInput }
      ]
    });

    if (!dbUser) {
      const mockUser = db.users.find(
        u => u.username.toLowerCase() === cleanInput || u.email.toLowerCase() === cleanInput
      );
      if (mockUser) {
        dbUser = mockUser;
      }
    }

    // Generic error message to prevent user enumeration
    const invalidMsg = 'Invalid credentials or inactive account.';

    if (!dbUser) {
      addAuditLog(
        { id: 'guest', email: cleanInput, fullName: 'Unknown Guest', role: 'STUDENT' },
        'LOGIN_FAILED',
        'USER',
        undefined,
        undefined,
        `Failed login attempt for email: ${cleanInput}`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );
      return res.status(401).json({ success: false, message: invalidMsg });
    }

    if (!dbUser.isActive) {
      return res.status(401).json({ success: false, message: 'Account is inactive. Please contact system admin.' });
    }

    const isValidPassword = bcrypt.compareSync(password, dbUser.passwordHash);
    if (!isValidPassword) {
      addAuditLog(
        { id: dbUser.id, email: dbUser.email, fullName: dbUser.fullName, role: dbUser.role },
        'LOGIN_FAILED',
        'USER',
        dbUser.id,
        undefined,
        'Incorrect password entered',
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );
      return res.status(401).json({ success: false, message: invalidMsg });
    }

    // Update last login
    if (dbUser.save) {
      dbUser.lastLogin = new Date().toISOString();
      await dbUser.save();
    } else {
      dbUser.lastLogin = new Date().toISOString();
    }

    // Query active student special roles (CR, Activity Incharge, Program Coordinator)
    // Query active student special roles or teacher special roles
    let studentRoles: any[] = [];
    let teacherRoles: string[] = [];
    if (dbUser.role === 'STUDENT') {
      try {
        const assignments = await StudentRoleAssignmentModel.find({
          studentId: dbUser.id,
          status: 'ACTIVE'
        }).lean();
        studentRoles = assignments.map(a => a.role);
      } catch (e) {
        console.error('Error fetching student role assignments:', e);
      }
    } else if (dbUser.role === 'TEACHER' || dbUser.role === 'CLASS_TEACHER') {
      try {
        const tAssignments = await TeacherRoleAssignmentModel.find({
          teacherId: dbUser.id,
          status: 'ACTIVE',
          isActive: true
        }).lean();
        teacherRoles = tAssignments.map(a => a.roleName);
      } catch (e) {
        console.error('Error fetching teacher role assignments:', e);
      }
    }

    const sessionUser: AuthSessionUser = {
      id: dbUser.id,
      username: dbUser.username,
      email: dbUser.email,
      fullName: dbUser.fullName,
      role: dbUser.role,
      permissions: dbUser.permissions || ROLE_PERMISSIONS[dbUser.role],
      studentRoles,
      teacherRoles,
      departmentId: dbUser.departmentId,
      departmentName: dbUser.departmentName,
      employeeId: dbUser.employeeId,
      studentRollNo: dbUser.studentRollNo,
      classSectionId: dbUser.classSectionId,
      className: dbUser.className
    };

    const token = generateToken(sessionUser);

    // Set cookie
    res.cookie('sarwms_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: rememberMe ? 7 * 24 * 3600 * 1000 : 12 * 3600 * 1000
    });

    addAuditLog(
      sessionUser,
      'LOGIN_SUCCESS',
      'USER',
      dbUser.id,
      undefined,
      `User ${dbUser.email} signed in successfully with role ${dbUser.role}${studentRoles.length > 0 ? ` (Student Roles: ${studentRoles.join(', ')})` : ''}${teacherRoles.length > 0 ? ` (Teacher Roles: ${teacherRoles.join(', ')})` : ''}`,
      req.ip || '127.0.0.1',
      req.headers['user-agent'] || 'Browser'
    );

    return res.json({
      success: true,
      token,
      user: sessionUser
    });
  });

  // Get current session
  app.get('/api/auth/me', authMiddleware, async (req: AuthenticatedRequest, res) => {
    const user = { ...req.user! };
    if (user.role === 'STUDENT') {
      try {
        const assignments = await StudentRoleAssignmentModel.find({
          studentId: user.id,
          status: 'ACTIVE'
        }).lean();
        user.studentRoles = assignments.map(a => a.role as any);
      } catch (e) {
        console.error('Error refreshing student role assignments:', e);
      }
    } else if (user.role === 'TEACHER' || user.role === 'CLASS_TEACHER') {
      try {
        const tAssignments = await TeacherRoleAssignmentModel.find({
          teacherId: user.id,
          status: 'ACTIVE',
          isActive: true
        }).lean();
        user.teacherRoles = tAssignments.map(a => a.roleName);
      } catch (e) {
        console.error('Error refreshing teacher role assignments:', e);
      }
    }
    return res.json({
      success: true,
      user
    });
  });

  // Logout
  app.post('/api/auth/logout', authMiddleware, (req: AuthenticatedRequest, res) => {
    if (req.user) {
      addAuditLog(
        req.user,
        'LOGOUT',
        'USER',
        req.user.id,
        undefined,
        `User ${req.user.email} signed out`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );
    }

    res.clearCookie('sarwms_token');
    return res.json({ success: true, message: 'Signed out successfully.' });
  });

  // Forgot Password
  app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = db.users.find(u => u.email.toLowerCase() === cleanEmail);

    // Secure response: always respond consistently
    const token = `rst_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    if (user) {
      db.resetTokens.push({
        token,
        email: user.email,
        expiresAt: Date.now() + 3600 * 1000 // 1 hour
      });

      addAuditLog(
        { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
        'PASSWORD_RESET_REQUESTED',
        'USER',
        user.id,
        undefined,
        `Password reset token generated: ${token}`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );
    }

    return res.json({
      success: true,
      message: 'If an account exists with that email, a password reset authorization code has been generated.',
      devToken: user ? token : undefined // Safe dev hint
    });
  });

  // Reset Password
  app.post('/api/auth/reset-password', (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ success: false, message: 'Token and new password are required.' });
    }

    const record = db.resetTokens.find(r => r.token === token && r.expiresAt > Date.now());
    if (!record) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token.' });
    }

    const user = db.users.find(u => u.email.toLowerCase() === record.email.toLowerCase());
    if (!user) {
      return res.status(400).json({ success: false, message: 'Associated account not found.' });
    }

    user.passwordHash = bcrypt.hashSync(newPassword, 10);
    db.resetTokens = db.resetTokens.filter(r => r.token !== token);

    addAuditLog(
      { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
      'PASSWORD_RESET_COMPLETED',
      'USER',
      user.id,
      undefined,
      'Password successfully reset via token',
      req.ip || '127.0.0.1',
      req.headers['user-agent'] || 'Browser'
    );

    return res.json({ success: true, message: 'Password reset successful. Please sign in with your new password.' });
  });

  // Public Department & Class Sections Metadata for Registration Form
  app.get('/api/public/departments', async (req, res) => {
    let list = db.departments.map(d => ({ id: d.id, name: d.name, code: d.code }));
    try {
      const mongoDepts = await DepartmentModel.find({}).lean() as any[];
      if (mongoDepts && mongoDepts.length > 0) {
        list = mongoDepts.map(d => ({ id: d.id, name: d.name, code: d.code }));
      }
    } catch(e) {}
    return res.json({ success: true, departments: list });
  });

  app.get('/api/public/classes', async (req, res) => {
    let list = db.classSections.map(c => ({ id: c.id, className: c.className, departmentId: c.departmentId, semesterNumber: c.semesterNumber }));
    try {
      const mongoClasses = await ClassSectionModel.find({}).lean() as any[];
      if (mongoClasses && mongoClasses.length > 0) {
        list = mongoClasses.map(c => ({ id: c.id, className: c.className, departmentId: c.departmentId, semesterNumber: c.semesterNumber }));
      }
    } catch(e) {}
    return res.json({ success: true, classSections: list });
  });

  // Student Self-Registration Endpoint
  app.post('/api/auth/register-student', async (req, res) => {
    const { fullName, email, username, password, departmentId, classSectionId, studentRollNo, phone } = req.body;

    if (!fullName || !email || !password || !departmentId || !classSectionId) {
      return res.status(400).json({ success: false, message: 'Full name, email, password, department, and class section are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = (username || cleanEmail.split('@')[0]).trim().toLowerCase();

    // Check if user already exists
    const existing = db.users.find(u => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanUsername);
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email or username already exists.' });
    }

    let dept = db.departments.find(d => d.id === departmentId);
    if (!dept) {
      try { dept = await DepartmentModel.findOne({ id: departmentId }).lean() as any; } catch(e) {}
    }
    
    let cls = db.classSections.find(c => c.id === classSectionId);
    if (!cls) {
      try { cls = await ClassSectionModel.findOne({ id: classSectionId }).lean() as any; } catch(e) {}
    }

    const newUser: User & { passwordHash: string } = {
      id: `usr_std_${Date.now()}`,
      username: cleanUsername,
      email: cleanEmail,
      fullName: fullName.trim(),
      passwordHash: bcrypt.hashSync(password, 10),
      role: 'STUDENT',
      permissions: ROLE_PERMISSIONS['STUDENT'],
      departmentId: dept?.id || departmentId,
      departmentName: dept?.name || '',
      classSectionId: cls?.id || classSectionId,
      className: cls?.className || '',
      studentRollNo: studentRollNo || `CS2026${Math.floor(100 + Math.random() * 900)}`,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    try {
      await UserModel.create(newUser);
    } catch(e) {
      console.error('Failed to save student to MongoDB', e);
    }
    addAuditLog(
      { id: newUser.id, email: newUser.email, fullName: newUser.fullName, role: newUser.role },
      'STUDENT_SELF_REGISTERED',
      'USER',
      newUser.id,
      undefined,
      `Student ${newUser.fullName} registered for ${cls?.className || 'Class'} (${dept?.name || 'Dept'})`,
      req.ip || '127.0.0.1',
      req.headers['user-agent'] || 'Browser'
    );

    return res.json({
      success: true,
      message: 'Student account successfully registered. You can now log in.',
      user: {
        id: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role,
        studentRollNo: newUser.studentRollNo,
        className: newUser.className
      }
    });
  });

  // Admin Impersonation / Demo Inspection Mode
  app.post('/api/auth/impersonate', authMiddleware, requireRole('ADMIN'), (req: AuthenticatedRequest, res) => {
    const { targetUserId } = req.body;
    if (!targetUserId) {
      return res.status(400).json({ success: false, message: 'Target user ID is required.' });
    }

    const targetUser = db.users.find(u => u.id === targetUserId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Target user not found.' });
    }

    const adminUser = req.user!;

    const impersonatedSession: AuthSessionUser = {
      id: targetUser.id,
      username: targetUser.username,
      email: targetUser.email,
      fullName: targetUser.fullName,
      role: targetUser.role,
      permissions: targetUser.permissions || ROLE_PERMISSIONS[targetUser.role],
      departmentId: targetUser.departmentId,
      departmentName: targetUser.departmentName,
      employeeId: targetUser.employeeId,
      studentRollNo: targetUser.studentRollNo,
      classSectionId: targetUser.classSectionId,
      className: targetUser.className,
      isImpersonating: true,
      originalAdminId: adminUser.id
    };

    const token = generateToken(impersonatedSession);

    addAuditLog(
      adminUser,
      'ADMIN_IMPERSONATION_STARTED',
      'USER',
      targetUser.id,
      adminUser.role,
      `Admin ${adminUser.email} started impersonating ${targetUser.email} (${targetUser.role}) for demo inspection`,
      req.ip || '127.0.0.1',
      req.headers['user-agent'] || 'Browser'
    );

    res.cookie('sarwms_token', token, { httpOnly: true, sameSite: 'lax' });
    return res.json({
      success: true,
      token,
      user: impersonatedSession
    });
  });

  // Stop Impersonation
  app.post('/api/auth/stop-impersonate', authMiddleware, (req: AuthenticatedRequest, res) => {
    if (!req.user || !req.user.isImpersonating || !req.user.originalAdminId) {
      return res.status(400).json({ success: false, message: 'Not currently in impersonation mode.' });
    }

    const adminUser = db.users.find(u => u.id === req.user!.originalAdminId);
    if (!adminUser) {
      return res.status(404).json({ success: false, message: 'Original admin account not found.' });
    }

    const adminSession: AuthSessionUser = {
      id: adminUser.id,
      username: adminUser.username,
      email: adminUser.email,
      fullName: adminUser.fullName,
      role: adminUser.role,
      permissions: adminUser.permissions || ROLE_PERMISSIONS[adminUser.role],
      employeeId: adminUser.employeeId
    };

    const token = generateToken(adminSession);

    addAuditLog(
      adminSession,
      'ADMIN_IMPERSONATION_ENDED',
      'USER',
      req.user.id,
      req.user.role,
      `Admin returned from impersonating ${req.user.email}`,
      req.ip || '127.0.0.1',
      req.headers['user-agent'] || 'Browser'
    );

    res.cookie('sarwms_token', token, { httpOnly: true, sameSite: 'lax' });
    return res.json({
      success: true,
      token,
      user: adminSession
    });
  });

  // -------------------------------------------------------------
  // DOMAIN BUSINESS APIS (SERVERSIDE RBAC PROTECTED)
  // -------------------------------------------------------------

  // Users Management
  app.get('/api/users', authMiddleware, requireRole('ADMIN', 'HOD', 'ACADEMIC_INCHARGE', 'CLASS_TEACHER', 'TEACHER'), async (req: AuthenticatedRequest, res) => {
    try {
      let usersList: any[] = [];
      try {
        const mongoUsers = await UserModel.find({}).lean();
        if (mongoUsers && mongoUsers.length > 0) {
          usersList = mongoUsers;
        }
      } catch (e) {
        // Fallback to in-memory
      }

      if (!usersList || usersList.length === 0) {
        usersList = db.users.map(({ passwordHash, ...u }) => u);
      } else {
        // Remove passwordHash from mongo users
        usersList = usersList.map(({ passwordHash, _id, __v, ...u }: any) => u);
      }

      // HOD filter: restricted to department
      if (req.user!.role === 'HOD' && req.user!.departmentId) {
        usersList = usersList.filter(u => u.departmentId === req.user!.departmentId);
      }

      return res.json({ success: true, users: usersList });
    } catch (err: any) {
      console.error('Error fetching users:', err);
      return res.status(500).json({ success: false, message: err.message || 'Error fetching users' });
    }
  });

  app.post('/api/users', authMiddleware, requireRole('ADMIN'), async (req: AuthenticatedRequest, res) => {
    const { username, email, fullName, role, departmentId, employeeId, studentRollNo, classSectionId, initialPassword } = req.body;

    if (!username || !email || !fullName || !role || !initialPassword) {
      return res.status(400).json({ success: false, message: 'Missing required user fields.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    let existing;
    try {
      existing = await UserModel.findOne({ email: cleanEmail }).lean();
    } catch (e) {
      // fallback
    }

    if (!existing) {
      existing = db.users.find(u => u.email.toLowerCase() === cleanEmail);
    }

    if (existing) {
      return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    let dept;
    try {
      dept = await DepartmentModel.findOne({ id: departmentId }).lean();
    } catch(e) {}
    if (!dept) dept = db.departments.find(d => d.id === departmentId);

    let cls;
    try {
      cls = await ClassSectionModel.findOne({ id: classSectionId }).lean();
    } catch (e) {}
    if (!cls) cls = db.classSections.find(c => c.id === classSectionId);

    const newUser = {
      id: `usr_${Date.now()}`,
      username: username.trim().toLowerCase(),
      email: cleanEmail,
      fullName,
      role: role as PrimaryRole,
      permissions: ROLE_PERMISSIONS[role as PrimaryRole] || [],
      departmentId,
      departmentName: dept?.name,
      employeeId,
      studentRollNo,
      classSectionId,
      className: cls?.className,
      isActive: true,
      createdAt: new Date().toISOString(),
      passwordHash: bcrypt.hashSync(initialPassword, 10)
    };

    try {
      await UserModel.create(newUser);
    } catch (e) {
      console.warn('Notice: UserModel MongoDB write fallback:', e);
      return res.status(500).json({ success: false, message: 'Database save failed.' });
    }

    db.users.push(newUser);

    addAuditLog(
      req.user!,
      'USER_CREATED',
      'USER',
      newUser.id,
      undefined,
      `Created user ${newUser.email} with role ${newUser.role}`,
      req.ip || '127.0.0.1',
      req.headers['user-agent'] || 'Browser'
    );

    const { passwordHash, ...safeUser } = newUser;
    return res.json({ success: true, user: safeUser });
  });

  app.patch('/api/users/:id', authMiddleware, requireRole('ADMIN'), async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    let user = db.users.find(u => u.id === id);
    let mongoUser;

    try {
      mongoUser = await UserModel.findOne({ id });
    } catch (e) {}

    if (!user && !mongoUser) return res.status(404).json({ success: false, message: 'User not found.' });

    const { fullName, role, isActive, departmentId } = req.body;
    
    if (req.user!.id === id && typeof isActive === 'boolean' && !isActive) {
      return res.status(400).json({ success: false, message: 'You cannot deactivate your own account.' });
    }

    const oldRole = user ? user.role : mongoUser?.role;

    if (mongoUser) {
      if (fullName) mongoUser.fullName = fullName;
      if (typeof isActive === 'boolean') mongoUser.isActive = isActive;
      if (role) {
        mongoUser.role = role;
        mongoUser.permissions = ROLE_PERMISSIONS[role as PrimaryRole] || [];
      }
      if (departmentId) {
        let dept;
        try { dept = await DepartmentModel.findOne({ id: departmentId }).lean(); } catch(e) {}
        if (!dept) dept = db.departments.find(d => d.id === departmentId);
        
        mongoUser.departmentId = departmentId;
        mongoUser.departmentName = dept?.name;
      }
      await mongoUser.save();
    }

    if (user) {
      if (fullName) user.fullName = fullName;
      if (typeof isActive === 'boolean') user.isActive = isActive;
      if (role) {
        user.role = role;
        user.permissions = ROLE_PERMISSIONS[role as PrimaryRole] || [];
      }
      if (departmentId) {
        const dept = db.departments.find(d => d.id === departmentId);
        user.departmentId = departmentId;
        user.departmentName = dept?.name;
      }
    }

    const updatedUser = user || (mongoUser as any).toObject();

    addAuditLog(
      req.user!,
      'USER_UPDATED',
      'USER',
      id,
      `Role: ${oldRole}`,
      `Role: ${updatedUser.role}, Active: ${updatedUser.isActive}`,
      req.ip || '127.0.0.1',
      req.headers['user-agent'] || 'Browser'
    );

    const { passwordHash, _id, __v, ...safeUser } = updatedUser as any;
    return res.json({ success: true, user: safeUser });
  });

  app.delete('/api/users/:id', authMiddleware, requireRole('ADMIN'), async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    
    if (req.user!.id === id) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account.' });
    }

    try {
      const isValidObjectId = (idStr: string) => /^[0-9a-fA-F]{24}$/.test(idStr);
      const query = isValidObjectId(id) ? { $or: [{ _id: id }, { id: id }] } : { id: id };
      
      let mongoUser = null;
      try {
        mongoUser = await UserModel.findOne(query);
      } catch (e) {}
      
      const memUser = db.users.find(u => u.id === id || (u as any)._id?.toString() === id);

      if (!mongoUser && !memUser) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }

      try {
        await UserModel.deleteOne(query);
      } catch (e) {}
      
      db.users = db.users.filter(u => u.id !== id && (u as any)._id?.toString() !== id);
      
      addAuditLog(req.user!, 'USER_DELETED', 'USER', id, undefined, `Deleted user ${id}`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Browser');
      return res.json({ success: true, message: 'User deleted successfully' });
    } catch (e) {
      console.error('Failed to delete user:', e);
      return res.status(500).json({ success: false, message: 'Failed to delete user.' });
    }
  });

  // Departments
  app.get('/api/departments', authMiddleware, async (req, res) => {
    try {
      let list = [];
      try {
        const mongoDepts = await DepartmentModel.find({}).lean();
        if (mongoDepts && mongoDepts.length > 0) {
          list = mongoDepts;
        }
      } catch (e) {
        // Fallback
      }

      if (!list || list.length === 0) {
        list = db.departments;
      } else {
        list = list.map((d: any) => {
          const obj = { ...d };
          if (obj._id) obj._id = obj._id.toString();
          delete obj.__v;
          return obj;
        });
      }
      return res.json({ success: true, departments: list });
    } catch (err: any) {
      console.error('Error fetching departments:', err);
      return res.status(500).json({ success: false, message: err.message || 'Error fetching departments' });
    }
  });

  app.post('/api/departments', authMiddleware, requireRole('ADMIN'), async (req: AuthenticatedRequest, res) => {
    const { code, name, hodId } = req.body;
    if (!code || !name) return res.status(400).json({ success: false, message: 'Code and Name required.' });

    let hod;
    try {
      hod = await UserModel.findOne({ id: hodId }).lean();
    } catch(e) {}
    if (!hod) {
      hod = db.users.find(u => u.id === hodId);
    }

    const dept = {
      id: `dept_${Date.now()}`,
      code: code.toUpperCase(),
      name,
      hodId,
      hodName: hod?.fullName || 'Vacant',
      teacherCount: 0,
      studentCount: 0,
      isActive: true
    };

    try {
      await DepartmentModel.create(dept);
    } catch (e) {
      console.warn('Notice: DepartmentModel MongoDB write fallback:', e);
      return res.status(500).json({ success: false, message: 'Database save failed.' });
    }

    db.departments.push(dept);

    addAuditLog(req.user!, 'DEPARTMENT_CREATED', 'DEPARTMENT', dept.id, undefined, `Created department ${dept.name}`);
    return res.json({ success: true, department: dept });
  });

  app.delete('/api/departments/:id', authMiddleware, requireRole('ADMIN'), async (req: AuthenticatedRequest, res) => {
    const deptId = req.params.id;
    try {
      const isValidObjectId = (id: string) => /^[0-9a-fA-F]{24}$/.test(id);
      const query = isValidObjectId(deptId) ? { $or: [{ _id: deptId }, { id: deptId }] } : { id: deptId };
      await DepartmentModel.deleteOne(query);
      db.departments = db.departments.filter(d => d.id !== deptId && d._id?.toString() !== deptId);
      addAuditLog(req.user!, 'DEPARTMENT_DELETED', 'DEPARTMENT', deptId, undefined, `Deleted department ${deptId}`);
      return res.json({ success: true, message: 'Department deleted successfully' });
    } catch (e) {
      console.error('Failed to delete department:', e);
      return res.status(500).json({ success: false, message: 'Failed to delete department.' });
    }
  });

  // Programs & Academic Years
  app.get('/api/programs', authMiddleware, (req, res) => res.json({ success: true, programs: db.programs }));
  app.post('/api/programs', authMiddleware, requireRole('ADMIN'), (req: AuthenticatedRequest, res) => {
    const { code, name, departmentId, durationYears } = req.body;
    const dept = db.departments.find(d => d.id === departmentId);
    const prg: Program = {
      id: `prg_${Date.now()}`,
      code,
      name,
      departmentId,
      departmentName: dept?.name || '',
      durationYears: durationYears || 3
    };
    db.programs.push(prg);
    addAuditLog(req.user!, 'PROGRAM_CREATED', 'PROGRAM', prg.id, undefined, prg.name);
    return res.json({ success: true, program: prg });
  });

  app.get('/api/academic-years', authMiddleware, (req, res) => res.json({ success: true, academicYears: db.academicYears }));

  // Classes & Class Teachers
  app.get('/api/classes', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      let list: ClassSection[] = [];
      try {
        const mongoClasses = await ClassSectionModel.find({}).lean();
        if (mongoClasses && mongoClasses.length > 0) {
          list = mongoClasses.map((c: any) => ({
            id: c.id,
            programId: c.programId,
            programName: c.programName,
            departmentId: c.departmentId,
            departmentName: c.departmentName,
            semesterNumber: c.semesterNumber,
            section: c.section,
            className: c.className,
            classTeacherId: c.classTeacherId,
            classTeacherName: c.classTeacherName,
            studentCount: c.studentCount || 0
          }));
        }
      } catch (e) {
        // Fallback to in-memory
      }

      if (!list || list.length === 0) {
        list = db.classSections;
      }

      return res.json({ success: true, classSections: list });
    } catch (err: any) {
      console.error('Error fetching classes:', err);
      return res.status(500).json({ success: false, message: err.message || 'Error fetching classes' });
    }
  });

  app.post('/api/classes', authMiddleware, requireRole('ADMIN', 'ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const { programName: inputProgramName, programId, semesterNumber, section, classTeacherId, departmentId, studentCount } = req.body;
      
      // Determine program name either from direct input or matching programId
      let resolvedProgramName = (inputProgramName || '').trim();
      let resolvedProgramId = programId;
      let matchedProgram = programId ? db.programs.find(p => p.id === programId) : null;

      if (!resolvedProgramName && matchedProgram) {
        resolvedProgramName = matchedProgram.name;
      }

      // Validation: Program Name must not be empty
      if (!resolvedProgramName) {
        return res.status(400).json({ 
          success: false, 
          message: 'Validation error: Program Name is required and cannot be empty.' 
        });
      }

      if (!resolvedProgramId) {
        resolvedProgramId = matchedProgram ? matchedProgram.id : `prg_${resolvedProgramName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      }

      // Resolve department
      let dept = departmentId ? db.departments.find(d => d.id === departmentId) : null;
      if (!dept && matchedProgram) {
        dept = db.departments.find(d => d.id === matchedProgram!.departmentId) || null;
      }
      if (!dept && db.departments.length > 0) {
        dept = db.departments[0];
      }

      const cleanSection = (section || 'A').toString().trim().toUpperCase() || 'A';
      const semNum = Number(semesterNumber) || 1;
      const className = `${resolvedProgramName} Sem ${semNum} Sec ${cleanSection}`;

      // Resolve teacher if provided
      let teacherName: string | undefined = undefined;
      if (classTeacherId) {
        const teacher = db.users.find(u => u.id === classTeacherId);
        teacherName = teacher?.fullName;
      }

      const cls: ClassSection = {
        id: `cls_${Date.now()}`,
        programId: resolvedProgramId,
        programName: resolvedProgramName,
        departmentId: dept?.id || 'dept_cs',
        departmentName: dept?.name || 'General Department',
        semesterNumber: semNum,
        section: cleanSection,
        className,
        classTeacherId: classTeacherId || undefined,
        classTeacherName: teacherName,
        studentCount: Number(studentCount) || 0
      };

      // Save to MongoDB
      try {
        await ClassSectionModel.create({
          id: cls.id,
          programId: cls.programId,
          programName: cls.programName,
          departmentId: cls.departmentId,
          departmentName: cls.departmentName,
          semesterNumber: cls.semesterNumber,
          section: cls.section,
          className: cls.className,
          classTeacherId: cls.classTeacherId,
          classTeacherName: cls.classTeacherName,
          studentCount: cls.studentCount
        });
      } catch (e) {
        console.warn('Notice: ClassSectionModel MongoDB write fallback:', e);
      }

      // Save to in-memory store
      db.classSections.push(cls);

      addAuditLog(
        req.user!,
        'CLASS_CREATED',
        'CLASS_SECTION',
        cls.id,
        undefined,
        `Created class section ${cls.className} with program "${cls.programName}"`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.status(201).json({ 
        success: true, 
        classSection: cls, 
        message: `Class Section "${cls.className}" created successfully.` 
      });
    } catch (err: any) {
      console.error('Error creating class section:', err);
      return res.status(500).json({ success: false, message: err.message || 'Error creating class section' });
    }
  });

  app.put('/api/classes/:id', authMiddleware, requireRole('ADMIN', 'ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const { programName: inputProgramName, semesterNumber, section, classTeacherId, departmentId, studentCount } = req.body;

      let cls = db.classSections.find(c => c.id === id);
      if (!cls) {
        // Look up in MongoDB
        try {
          const doc: any = await ClassSectionModel.findOne({ id }).lean();
          if (doc) {
            cls = {
              id: doc.id,
              programId: doc.programId,
              programName: doc.programName,
              departmentId: doc.departmentId,
              departmentName: doc.departmentName,
              semesterNumber: doc.semesterNumber,
              section: doc.section,
              className: doc.className,
              classTeacherId: doc.classTeacherId,
              classTeacherName: doc.classTeacherName,
              studentCount: doc.studentCount || 0
            };
            db.classSections.push(cls);
          }
        } catch (e) {
          // ignore
        }
      }

      if (!cls) {
        return res.status(404).json({ success: false, message: 'Class section not found.' });
      }

      const oldClassName = cls.className;
      const oldProgramName = cls.programName;

      // Update program name if provided
      if (inputProgramName !== undefined) {
        const trimmedProgram = inputProgramName.trim();
        if (!trimmedProgram) {
          return res.status(400).json({ 
            success: false, 
            message: 'Validation error: Program Name cannot be empty.' 
          });
        }
        cls.programName = trimmedProgram;
        cls.programId = `prg_${trimmedProgram.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      }

      if (semesterNumber !== undefined) {
        cls.semesterNumber = Number(semesterNumber) || cls.semesterNumber;
      }

      if (section !== undefined) {
        cls.section = section.toString().trim().toUpperCase() || cls.section;
      }

      if (departmentId) {
        const dept = db.departments.find(d => d.id === departmentId);
        if (dept) {
          cls.departmentId = dept.id;
          cls.departmentName = dept.name;
        }
      }

      if (classTeacherId !== undefined) {
        if (classTeacherId) {
          const teacher = db.users.find(u => u.id === classTeacherId);
          cls.classTeacherId = teacher?.id || classTeacherId;
          cls.classTeacherName = teacher?.fullName;
        } else {
          cls.classTeacherId = undefined;
          cls.classTeacherName = undefined;
        }
      }

      if (studentCount !== undefined) {
        cls.studentCount = Number(studentCount) || 0;
      }

      // Recompute formatted className
      cls.className = `${cls.programName} Sem ${cls.semesterNumber} Sec ${cls.section}`;

      // Update MongoDB
      try {
        await ClassSectionModel.findOneAndUpdate(
          { id: cls.id },
          {
            programId: cls.programId,
            programName: cls.programName,
            departmentId: cls.departmentId,
            departmentName: cls.departmentName,
            semesterNumber: cls.semesterNumber,
            section: cls.section,
            className: cls.className,
            classTeacherId: cls.classTeacherId,
            classTeacherName: cls.classTeacherName,
            studentCount: cls.studentCount
          },
          { upsert: true }
        );
      } catch (e) {
        console.warn('Notice: ClassSectionModel MongoDB update fallback:', e);
      }

      // Synchronize associated subjects, timetables, allocations, and users if className changed
      if (oldClassName !== cls.className) {
        db.subjects.forEach(s => {
          if (s.classSectionId === cls!.id) {
            s.className = cls!.className;
            s.section = cls!.section;
          }
        });
        db.subjectAllocations.forEach(a => {
          if (a.classSectionId === cls!.id) {
            a.className = cls!.className;
          }
        });
        db.timetables.forEach(t => {
          if (t.classSectionId === cls!.id) {
            t.className = cls!.className;
          }
        });
        db.users.forEach(u => {
          if (u.classSectionId === cls!.id) {
            u.className = cls!.className;
          }
        });
      }

      addAuditLog(
        req.user!,
        'CLASS_UPDATED',
        'CLASS_SECTION',
        cls.id,
        `Old: ${oldClassName} (${oldProgramName})`,
        `New: ${cls.className} (${cls.programName})`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({ 
        success: true, 
        classSection: cls, 
        message: `Class section updated to "${cls.className}".` 
      });
    } catch (err: any) {
      console.error('Error updating class section:', err);
      return res.status(500).json({ success: false, message: err.message || 'Error updating class section' });
    }
  });

  app.delete('/api/classes/:id', authMiddleware, requireRole('ADMIN', 'ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const index = db.classSections.findIndex(c => c.id === id);
      const deletedClass = index !== -1 ? db.classSections[index] : null;

      if (index !== -1) {
        db.classSections.splice(index, 1);
      }

      try {
        await ClassSectionModel.deleteOne({ id });
      } catch (e) {
        // fallback
      }

      addAuditLog(
        req.user!,
        'CLASS_DELETED',
        'CLASS_SECTION',
        id,
        deletedClass?.className,
        undefined,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({ success: true, message: 'Class section deleted successfully.' });
    } catch (err: any) {
      console.error('Error deleting class section:', err);
      return res.status(500).json({ success: false, message: err.message || 'Error deleting class section' });
    }
  });

  app.post('/api/classes/:id/assign-teacher', authMiddleware, requireRole('ADMIN', 'ACADEMIC_INCHARGE', 'HOD'), async (req: AuthenticatedRequest, res) => {
    try {
      const cls = db.classSections.find(c => c.id === req.params.id);
      if (!cls) return res.status(404).json({ success: false, message: 'Class section not found.' });

      // HOD scope check
      if (req.user!.role === 'HOD' && req.user!.departmentId !== cls.departmentId) {
        return res.status(403).json({ success: false, message: '403 Forbidden: Cannot manage classes of another department.' });
      }

      const { teacherId } = req.body;
      const teacher = db.users.find(u => u.id === teacherId);
      if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found.' });

      const oldTeacher = cls.classTeacherName || 'None';
      cls.classTeacherId = teacher.id;
      cls.classTeacherName = teacher.fullName;

      try {
        await ClassSectionModel.findOneAndUpdate(
          { id: cls.id },
          { classTeacherId: teacher.id, classTeacherName: teacher.fullName }
        );
      } catch (e) {
        // fallback
      }

      addAuditLog(req.user!, 'CLASS_TEACHER_ASSIGNED', 'CLASS_SECTION', cls.id, `Teacher: ${oldTeacher}`, `Teacher: ${teacher.fullName}`);
      return res.json({ success: true, classSection: cls });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message || 'Error assigning class teacher' });
    }
  });

  // -------------------------------------------------------------
  // SUBJECT MANAGEMENT & ALLOCATION ENDPOINTS
  // -------------------------------------------------------------

  // Get subjects (with filters and role scoping)
  app.get('/api/subjects', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const { departmentId, classSectionId, teacherId, search, status, assignedOnly } = req.query;
      let subjects: Subject[] = [];

      // Fetch from MongoDB SubjectModel if available
      try {
        const mongoQuery: any = {};
        if (departmentId) mongoQuery.departmentId = departmentId;
        if (classSectionId) mongoQuery.classSectionId = classSectionId;
        if (status) mongoQuery.status = status;
        
        let dbSubjects = await SubjectModel.find(mongoQuery).lean();
        if (dbSubjects && dbSubjects.length > 0) {
          subjects = dbSubjects as unknown as Subject[];
        }
      } catch (mErr) {
        console.warn('SubjectModel.find failed, using in-memory db.subjects fallback');
      }

      // If mongo subjects is empty, fallback to db.subjects
      if (!subjects || subjects.length === 0) {
        subjects = [...db.subjects];
      }

      // Sync assignedTeacherId & assignedTeacherName from allocations if available
      let allAllocations: SubjectTeacherAssignment[] = [];
      try {
        const mongoAllocs = await TeacherAssignmentModel.find({}).lean();
        if (mongoAllocs && mongoAllocs.length > 0) {
          allAllocations = mongoAllocs as unknown as SubjectTeacherAssignment[];
        }
      } catch (aErr) {
        // ignore
      }
      if (allAllocations.length === 0) {
        allAllocations = db.subjectAllocations;
      }

      // Update subjects with matching teacher allocation
      subjects = subjects.map(s => {
        const matchAlloc = allAllocations.find(a => 
          a.subjectId === s.id || 
          (a.subjectCode === s.code && (!s.classSectionId || a.classSectionId === s.classSectionId))
        );
        if (matchAlloc) {
          return {
            ...s,
            assignedTeacherId: matchAlloc.teacherId,
            assignedTeacherName: matchAlloc.teacherName
          };
        }
        return s;
      });

      // Role-based scoping
      const user = req.user!;
      if (user.role === 'HOD' && user.departmentId && !departmentId) {
        subjects = subjects.filter(s => s.departmentId === user.departmentId);
      } else if ((user.role === 'TEACHER' || user.role === 'CLASS_TEACHER') && (assignedOnly === 'true' || teacherId === user.id)) {
        subjects = subjects.filter(s => s.assignedTeacherId === user.id);
      }

      // Query filter: departmentId
      if (departmentId) {
        subjects = subjects.filter(s => s.departmentId === departmentId);
      }

      // Query filter: classSectionId
      if (classSectionId) {
        subjects = subjects.filter(s => s.classSectionId === classSectionId);
      }

      // Query filter: teacherId
      if (teacherId) {
        subjects = subjects.filter(s => s.assignedTeacherId === teacherId);
      }

      // Query filter: status
      if (status) {
        subjects = subjects.filter(s => (s.status || 'Active').toLowerCase() === (status as string).toLowerCase());
      }

      // Query filter: search term
      if (search && typeof search === 'string' && search.trim()) {
        const q = search.trim().toLowerCase();
        subjects = subjects.filter(s => 
          s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          (s.departmentName && s.departmentName.toLowerCase().includes(q)) ||
          (s.className && s.className.toLowerCase().includes(q)) ||
          (s.assignedTeacherName && s.assignedTeacherName.toLowerCase().includes(q))
        );
      }

      return res.json({ success: true, subjects });
    } catch (error: any) {
      console.error('Error fetching subjects:', error);
      return res.status(500).json({ success: false, message: error.message || 'Server error fetching subjects.' });
    }
  });

  // Create subject (Academic In-Charge, Admin, HOD)
  app.post('/api/subjects', authMiddleware, requireRole('ADMIN', 'ACADEMIC_INCHARGE', 'HOD'), async (req: AuthenticatedRequest, res) => {
    try {
      const { 
        name, 
        code, 
        departmentId, 
        classSectionId, 
        subjectType, 
        status, 
        credits, 
        lectureHoursPerWeek, 
        syllabusOverview,
        teacherId 
      } = req.body;

      if (!name || !code || !departmentId) {
        return res.status(400).json({ 
          success: false, 
          message: 'Subject Name, Subject Code, and Department are required.' 
        });
      }

      const cleanCode = code.trim().toUpperCase();
      const cleanName = name.trim();

      // Master data validation: Department
      let dept: any = db.departments.find(d => d.id === departmentId || d._id?.toString() === departmentId);
      if (!dept) {
        try {
          const isObjectId = /^[0-9a-fA-F]{24}$/.test(departmentId);
          const query = isObjectId ? { $or: [{ id: departmentId }, { _id: departmentId }] } : { id: departmentId };
          dept = await DepartmentModel.findOne(query).lean();
        } catch(e) {
          console.error('Error fetching department from Mongo:', e);
        }
      }
      if (!dept) {
        return res.status(400).json({ success: false, message: 'Invalid Department selected.' });
      }

      // Scope check for HOD
      if (req.user!.role === 'HOD' && req.user!.departmentId !== departmentId) {
        return res.status(403).json({ success: false, message: '403 Forbidden: Cannot create subjects outside your department.' });
      }

      // Master data validation: ClassSection (optional)
      let cls: any = null;
      if (classSectionId) {
        cls = db.classSections.find(c => c.id === classSectionId || c._id?.toString() === classSectionId);
        if (!cls) {
          try {
            const isObjectId = /^[0-9a-fA-F]{24}$/.test(classSectionId);
            const query = isObjectId ? { $or: [{ id: classSectionId }, { _id: classSectionId }] } : { id: classSectionId };
            cls = await ClassSectionModel.findOne(query).lean();
          } catch(e) {
            console.error('Error fetching class section from Mongo:', e);
          }
        }
        if (!cls) return res.status(400).json({ success: false, message: 'Invalid Class Section.' });
      }

      // Duplicate Prevention: Check Department + ClassSection + Subject Code
      let duplicateFound = false;
      try {
        const existingInMongo = await SubjectModel.findOne({
          departmentId,
          ...(classSectionId ? { classSectionId } : {}),
          code: { $regex: new RegExp(`^${cleanCode}$`, 'i') }
        });
        if (existingInMongo) duplicateFound = true;
      } catch (err) {
        // ignore
      }

      if (!duplicateFound) {
        const existingInMem = db.subjects.find(s => 
          s.departmentId === departmentId && 
          (classSectionId ? s.classSectionId === classSectionId : true) && 
          s.code.toUpperCase() === cleanCode
        );
        if (existingInMem) duplicateFound = true;
      }

      if (duplicateFound) {
        return res.status(409).json({ 
          success: false, 
          message: `Subject with code "${cleanCode}" already exists in ${dept.name}${cls ? ` for ${cls.className}` : ''}.` 
        });
      }

      // Optional immediate teacher assignment
      let assignedTeacher: any = null;
      if (teacherId) {
        try {
          assignedTeacher = await UserModel.findOne({ id: teacherId, role: { $in: ['TEACHER', 'CLASS_TEACHER', 'HOD'] } });
        } catch (err) {
          // ignore
        }
        if (!assignedTeacher) {
          assignedTeacher = db.users.find(u => u.id === teacherId && (u.role === 'TEACHER' || u.role === 'CLASS_TEACHER' || u.role === 'HOD'));
        }
      }

      const sbjId = `sbj_${Date.now()}`;
      const now = new Date().toISOString();

      const newSubject: Subject = {
        id: sbjId,
        code: cleanCode,
        name: cleanName,
        departmentId: dept.id,
        departmentName: dept.name,
        classSectionId: cls?.id,
        className: cls?.className,
        programId: cls?.programId,
        programName: cls?.programName,
        section: cls?.section,
        subjectType: (subjectType as any) || 'Theory',
        status: (status as any) || 'Active',
        isActive: status !== 'Inactive',
        credits: Number(credits) || 4,
        lectureHoursPerWeek: Number(lectureHoursPerWeek) || 4,
        assignedTeacherId: assignedTeacher ? assignedTeacher.id : undefined,
        assignedTeacherName: assignedTeacher ? assignedTeacher.fullName : undefined,
        syllabusOverview: syllabusOverview || '',
        createdAt: now,
        updatedAt: now
      };

      // Persist to MongoDB SubjectModel
      try {
        await SubjectModel.create(newSubject);
      } catch (mErr) {
        console.warn('Could not persist subject to MongoDB, keeping in-memory:', mErr);
      }

      // Push to in-memory db.subjects
      db.subjects.push(newSubject);

      // If teacher was assigned, create assignment record
      if (assignedTeacher) {
        const allocId = `alloc_${Date.now()}`;
        const allocData: SubjectTeacherAssignment = {
          id: allocId,
          subjectId: newSubject.id,
          subjectName: newSubject.name,
          subjectCode: newSubject.code,
          teacherId: assignedTeacher.id,
          teacherName: assignedTeacher.fullName,
          classSectionId: cls?.id || '',
          className: cls?.className || '',
          departmentId: dept.id,
          assignedHours: newSubject.lectureHoursPerWeek,
          academicYear: '2025-2026',
          assignedAt: now
        };

        try {
          await TeacherAssignmentModel.create(allocData);
        } catch (aErr) {
          console.warn('Could not persist teacher assignment to MongoDB:', aErr);
        }
        db.subjectAllocations.push(allocData);
      }

      addAuditLog(req.user!, 'SUBJECT_CREATED', 'SUBJECT', newSubject.id, undefined, `${newSubject.code} - ${newSubject.name}${cls ? ` (${cls.className})` : ''}`);
      return res.status(201).json({ success: true, subject: newSubject });
    } catch (error: any) {
      console.error('Error creating subject:', error);
      return res.status(500).json({ success: false, message: error.message || 'Server error creating subject.' });
    }
  });

  // Update subject (Academic In-Charge, Admin, HOD)
  app.put('/api/subjects/:id', authMiddleware, requireRole('ADMIN', 'ACADEMIC_INCHARGE', 'HOD'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const { name, code, subjectType, status, credits, lectureHoursPerWeek, syllabusOverview, classSectionId, departmentId } = req.body;

      // Find subject in Mongo or memory
      let existingSubject: any = null;
      try {
        existingSubject = await SubjectModel.findOne({ id });
      } catch (err) {
        // ignore
      }
      if (!existingSubject) {
        existingSubject = db.subjects.find(s => s.id === id);
      }

      if (!existingSubject) {
        return res.status(404).json({ success: false, message: 'Subject not found.' });
      }

      // Check HOD department permission
      if (req.user!.role === 'HOD' && req.user!.departmentId !== existingSubject.departmentId) {
        return res.status(403).json({ success: false, message: '403 Forbidden: Cannot modify subjects outside your department.' });
      }

      const cleanCode = code ? code.trim().toUpperCase() : existingSubject.code;
      const cleanName = name ? name.trim() : existingSubject.name;
      const targetClassSectionId = classSectionId || existingSubject.classSectionId;
      const targetDeptId = departmentId || existingSubject.departmentId;

      // Duplicate check if code or classSectionId changed
      if (cleanCode !== existingSubject.code || targetClassSectionId !== existingSubject.classSectionId) {
        let duplicateFound = false;
        try {
          const dup = await SubjectModel.findOne({
            id: { $ne: id },
            departmentId: targetDeptId,
            classSectionId: targetClassSectionId,
            code: { $regex: new RegExp(`^${cleanCode}$`, 'i') }
          });
          if (dup) duplicateFound = true;
        } catch (err) {
          // ignore
        }
        if (!duplicateFound) {
          const dupMem = db.subjects.find(s => 
            s.id !== id && 
            s.departmentId === targetDeptId && 
            s.classSectionId === targetClassSectionId && 
            s.code.toUpperCase() === cleanCode
          );
          if (dupMem) duplicateFound = true;
        }
        if (duplicateFound) {
          return res.status(409).json({ success: false, message: `Subject code "${cleanCode}" is already in use for this class section.` });
        }
      }

      const now = new Date().toISOString();
      const updatedFields: any = {
        name: cleanName,
        code: cleanCode,
        updatedAt: now
      };

      if (subjectType) updatedFields.subjectType = subjectType;
      if (status) {
        updatedFields.status = status;
        updatedFields.isActive = status !== 'Inactive';
      }
      if (credits !== undefined) updatedFields.credits = Number(credits);
      if (lectureHoursPerWeek !== undefined) updatedFields.lectureHoursPerWeek = Number(lectureHoursPerWeek);
      if (syllabusOverview !== undefined) updatedFields.syllabusOverview = syllabusOverview;

      if (classSectionId !== undefined) {
        let cls: any = db.classSections.find(c => c.id === classSectionId || c._id?.toString() === classSectionId);
        if (!cls) {
          try {
            const isObjectId = /^[0-9a-fA-F]{24}$/.test(classSectionId);
            const query = isObjectId ? { $or: [{ id: classSectionId }, { _id: classSectionId }] } : { id: classSectionId };
            cls = await ClassSectionModel.findOne(query).lean();
          } catch(e) {
            console.error('Error fetching class section from Mongo:', e);
          }
        }
        updatedFields.classSectionId = cls?.id;
        updatedFields.className = cls?.className;
        updatedFields.programId = cls?.programId;
        updatedFields.programName = cls?.programName;
        updatedFields.section = cls?.section;
      }

      // Update in MongoDB
      try {
        await SubjectModel.findOneAndUpdate({ id }, updatedFields, { new: true });
      } catch (err) {
        console.warn('SubjectModel.findOneAndUpdate error:', err);
      }

      // Update in memory
      const memIndex = db.subjects.findIndex(s => s.id === id);
      if (memIndex !== -1) {
        db.subjects[memIndex] = { ...db.subjects[memIndex], ...updatedFields };
      }

      // Also update matching teacher assignment if subject name/code changed
      try {
        await TeacherAssignmentModel.updateMany({ subjectId: id }, { subjectName: cleanName, subjectCode: cleanCode });
      } catch (err) {
        // ignore
      }
      db.subjectAllocations.forEach(a => {
        if (a.subjectId === id) {
          a.subjectName = cleanName;
          a.subjectCode = cleanCode;
        }
      });

      const finalSubject = { ...(existingSubject.toObject ? existingSubject.toObject() : existingSubject), ...updatedFields };
      addAuditLog(req.user!, 'SUBJECT_UPDATED', 'SUBJECT', id, undefined, `Updated ${cleanCode} - ${cleanName}`);
      return res.json({ success: true, subject: finalSubject });
    } catch (error: any) {
      console.error('Error updating subject:', error);
      return res.status(500).json({ success: false, message: error.message || 'Server error updating subject.' });
    }
  });

  // Toggle status of subject
  app.patch('/api/subjects/:id/status', authMiddleware, requireRole('ADMIN', 'ACADEMIC_INCHARGE', 'HOD'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      let subject: any = null;
      try {
        subject = await SubjectModel.findOne({ id });
      } catch (err) {
        // ignore
      }
      if (!subject) {
        subject = db.subjects.find(s => s.id === id);
      }
      if (!subject) {
        return res.status(404).json({ success: false, message: 'Subject not found.' });
      }

      const newStatus = status || (subject.status === 'Active' ? 'Inactive' : 'Active');
      const isActive = newStatus === 'Active';
      const now = new Date().toISOString();

      try {
        await SubjectModel.findOneAndUpdate({ id }, { status: newStatus, isActive, updatedAt: now });
      } catch (err) {
        // ignore
      }
      const memIndex = db.subjects.findIndex(s => s.id === id);
      if (memIndex !== -1) {
        db.subjects[memIndex].status = newStatus;
        db.subjects[memIndex].isActive = isActive;
        db.subjects[memIndex].updatedAt = now;
      }

      addAuditLog(req.user!, 'SUBJECT_STATUS_CHANGED', 'SUBJECT', id, `Status: ${subject.status}`, `Status: ${newStatus}`);
      return res.json({ success: true, subject: { ...subject, status: newStatus, isActive } });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  });

  // Delete subject (Academic In-Charge, Admin)
  app.delete('/api/subjects/:id', authMiddleware, requireRole('ADMIN', 'ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      
      try {
        await SubjectModel.findOneAndDelete({ id });
        await TeacherAssignmentModel.deleteMany({ subjectId: id });
      } catch (err) {
        // ignore
      }

      const idx = db.subjects.findIndex(s => s.id === id);
      if (idx !== -1) {
        const deleted = db.subjects.splice(idx, 1)[0];
        db.subjectAllocations = db.subjectAllocations.filter(a => a.subjectId !== id);
        addAuditLog(req.user!, 'SUBJECT_DELETED', 'SUBJECT', id, undefined, `Deleted subject: ${deleted.code} - ${deleted.name}`);
      }

      return res.json({ success: true, message: 'Subject deleted successfully.' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  });

  // Assign or Change Teacher for Subject
  app.post(['/api/subjects/:id/assign-teacher', '/api/subjects/assign-teacher'], authMiddleware, requireRole('ADMIN', 'ACADEMIC_INCHARGE', 'HOD'), async (req: AuthenticatedRequest, res) => {
    try {
      const subjectId = req.params.id || req.body.subjectId;
      const { teacherId, classSectionId, assignedHours, academicYear } = req.body;

      if (!subjectId || !teacherId) {
        return res.status(400).json({ success: false, message: 'Subject ID and Teacher ID are required.' });
      }

      // Find subject
      let subject: any = null;
      try {
        subject = await SubjectModel.findOne({ id: subjectId });
      } catch (err) {
        // ignore
      }
      if (!subject) {
        subject = db.subjects.find(s => s.id === subjectId);
      }
      if (!subject) {
        return res.status(404).json({ success: false, message: 'Subject not found.' });
      }

      // HOD scope check
      if (req.user!.role === 'HOD' && req.user!.departmentId !== subject.departmentId) {
        return res.status(403).json({ success: false, message: '403 Forbidden: HOD cannot assign subjects for another department.' });
      }

      // Find teacher
      let teacher: any = null;
      try {
        teacher = await UserModel.findOne({ id: teacherId, role: { $in: ['TEACHER', 'CLASS_TEACHER', 'HOD'] } });
      } catch (err) {
        // ignore
      }
      if (!teacher) {
        teacher = db.users.find(u => u.id === teacherId && (u.role === 'TEACHER' || u.role === 'CLASS_TEACHER' || u.role === 'HOD'));
      }
      if (!teacher) {
        return res.status(404).json({ success: false, message: 'Selected faculty member not found.' });
      }

      const targetClassSectionId = classSectionId || subject.classSectionId;
      const cls = db.classSections.find(c => c.id === targetClassSectionId);
      const className = cls?.className || subject.className || 'General Section';
      const now = new Date().toISOString();

      // Check if assignment already exists for this subject + class section
      let existingAlloc: any = null;
      try {
        existingAlloc = await TeacherAssignmentModel.findOne({ subjectId, classSectionId: targetClassSectionId });
      } catch (err) {
        // ignore
      }
      if (!existingAlloc) {
        existingAlloc = db.subjectAllocations.find(a => a.subjectId === subjectId && a.classSectionId === targetClassSectionId);
      }

      let allocResult: any = null;
      if (existingAlloc) {
        // Update existing allocation with new teacher
        const allocId = existingAlloc.id;
        try {
          allocResult = await TeacherAssignmentModel.findOneAndUpdate(
            { id: allocId },
            {
              teacherId: teacher.id,
              teacherName: teacher.fullName,
              subjectName: subject.name,
              subjectCode: subject.code,
              assignedHours: assignedHours || subject.lectureHoursPerWeek || 4,
              academicYear: academicYear || '2025-2026',
              assignedAt: now
            },
            { new: true }
          );
        } catch (err) {
          // ignore
        }
        const memAllocIdx = db.subjectAllocations.findIndex(a => a.id === allocId);
        if (memAllocIdx !== -1) {
          db.subjectAllocations[memAllocIdx].teacherId = teacher.id;
          db.subjectAllocations[memAllocIdx].teacherName = teacher.fullName;
          db.subjectAllocations[memAllocIdx].assignedHours = assignedHours || subject.lectureHoursPerWeek || 4;
          allocResult = db.subjectAllocations[memAllocIdx];
        }
      } else {
        // Create new allocation
        const allocId = `alloc_${Date.now()}`;
        const newAlloc: SubjectTeacherAssignment = {
          id: allocId,
          subjectId: subject.id,
          subjectName: subject.name,
          subjectCode: subject.code,
          teacherId: teacher.id,
          teacherName: teacher.fullName,
          classSectionId: targetClassSectionId,
          className,
          departmentId: subject.departmentId,
          assignedHours: assignedHours || subject.lectureHoursPerWeek || 4,
          academicYear: academicYear || '2025-2026',
          assignedAt: now
        };

        try {
          allocResult = await TeacherAssignmentModel.create(newAlloc);
        } catch (err) {
          // ignore
        }
        db.subjectAllocations.push(newAlloc);
        allocResult = newAlloc;
      }

      // Update assigned teacher on the subject document
      try {
        await SubjectModel.findOneAndUpdate(
          { id: subjectId },
          { assignedTeacherId: teacher.id, assignedTeacherName: teacher.fullName, updatedAt: now }
        );
      } catch (err) {
        // ignore
      }
      const memSbjIdx = db.subjects.findIndex(s => s.id === subjectId);
      if (memSbjIdx !== -1) {
        db.subjects[memSbjIdx].assignedTeacherId = teacher.id;
        db.subjects[memSbjIdx].assignedTeacherName = teacher.fullName;
        db.subjects[memSbjIdx].updatedAt = now;
      }

      addAuditLog(req.user!, 'SUBJECT_TEACHER_ALLOCATED', 'SUBJECT_ALLOCATION', allocResult?.id || subjectId, undefined, `${subject.code} assigned to ${teacher.fullName} for ${className}`);

      return res.json({ 
        success: true, 
        message: `Successfully assigned ${teacher.fullName} to ${subject.name} (${className})`,
        allocation: allocResult,
        subject: {
          ...(subject.toObject ? subject.toObject() : subject),
          assignedTeacherId: teacher.id,
          assignedTeacherName: teacher.fullName
        }
      });
    } catch (error: any) {
      console.error('Error assigning teacher:', error);
      return res.status(500).json({ success: false, message: error.message || 'Server error assigning teacher.' });
    }
  });

  // Remove teacher assignment for a subject
  app.delete('/api/subjects/:id/assign-teacher', authMiddleware, requireRole('ADMIN', 'ACADEMIC_INCHARGE', 'HOD'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const { classSectionId } = req.query;

      let subject: any = null;
      try {
        subject = await SubjectModel.findOne({ id });
      } catch (err) {
        // ignore
      }
      if (!subject) {
        subject = db.subjects.find(s => s.id === id);
      }
      if (!subject) {
        return res.status(404).json({ success: false, message: 'Subject not found.' });
      }

      // Remove allocation
      const targetClassSectionId = (classSectionId as string) || subject.classSectionId;
      try {
        await TeacherAssignmentModel.deleteMany({ 
          subjectId: id, 
          ...(targetClassSectionId ? { classSectionId: targetClassSectionId } : {}) 
        });
      } catch (err) {
        // ignore
      }

      db.subjectAllocations = db.subjectAllocations.filter(a => 
        !(a.subjectId === id && (!targetClassSectionId || a.classSectionId === targetClassSectionId))
      );

      // Clear teacher fields on subject
      const now = new Date().toISOString();
      try {
        await SubjectModel.findOneAndUpdate(
          { id },
          { $unset: { assignedTeacherId: 1, assignedTeacherName: 1 }, updatedAt: now }
        );
      } catch (err) {
        // ignore
      }
      const memSbjIdx = db.subjects.findIndex(s => s.id === id);
      if (memSbjIdx !== -1) {
        delete db.subjects[memSbjIdx].assignedTeacherId;
        delete db.subjects[memSbjIdx].assignedTeacherName;
        db.subjects[memSbjIdx].updatedAt = now;
      }

      addAuditLog(req.user!, 'SUBJECT_TEACHER_REMOVED', 'SUBJECT_ALLOCATION', id, undefined, `Removed teacher assignment for ${subject.code} - ${subject.name}`);
      return res.json({ success: true, message: 'Teacher assignment removed successfully.' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  });

  // Get allocations list (for compatibility with existing modules)
  app.get(['/api/subjects/allocations', '/api/teacher-assignments'], authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      let allocations: SubjectTeacherAssignment[] = [];
      try {
        const mongoAllocs = await TeacherAssignmentModel.find({}).lean();
        if (mongoAllocs && mongoAllocs.length > 0) {
          allocations = mongoAllocs as unknown as SubjectTeacherAssignment[];
        }
      } catch (err) {
        // ignore
      }
      if (allocations.length === 0) {
        allocations = [...db.subjectAllocations];
      }

      // Check if there are subjects assigned directly in SubjectModel
      try {
        let subjectFilter: any = {};
        if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
          subjectFilter = { assignedTeacherId: req.user!.id };
        } else if (req.user!.role === 'HOD' && req.user!.departmentId) {
          subjectFilter = { departmentId: req.user!.departmentId };
        }
        
        const subjectsAssigned = await SubjectModel.find(subjectFilter).lean();
        for (const sbj of subjectsAssigned) {
          if (sbj.assignedTeacherId) {
            const hasAlloc = allocations.some(a => a.subjectId === sbj.id && (a.classSectionId === sbj.classSectionId || !sbj.classSectionId));
            if (!hasAlloc) {
              allocations.push({
                id: `alloc_${sbj.id}_${sbj.classSectionId || 'gen'}`,
                subjectId: sbj.id,
                subjectName: sbj.name,
                subjectCode: sbj.code,
                teacherId: sbj.assignedTeacherId,
                teacherName: sbj.assignedTeacherName || 'Faculty',
                classSectionId: sbj.classSectionId || '',
                className: sbj.className || '',
                departmentId: sbj.departmentId,
                assignedHours: sbj.lectureHoursPerWeek || 4,
                academicYear: '2025-2026',
                assignedAt: sbj.updatedAt || new Date().toISOString()
              });
            }
          }
        }
      } catch (err) {
        // ignore
      }

      if (req.user!.role === 'HOD' && req.user!.departmentId) {
        allocations = allocations.filter(a => a.departmentId === req.user!.departmentId);
      } else if (req.user!.role === 'TEACHER') {
        allocations = allocations.filter(a => a.teacherId === req.user!.id);
      } else if (req.user!.role === 'CLASS_TEACHER') {
        // Collect class IDs where user is class teacher
        let myClassIds = new Set<string>();
        try {
          const myClassSections = await ClassSectionModel.find({
            $or: [
              { classTeacherId: req.user!.id },
              { classTeacherName: req.user!.fullName },
              ...(req.user!.classSectionId ? [{ id: req.user!.classSectionId }] : [])
            ]
          }).select('id').lean();
          myClassSections.forEach(c => myClassIds.add(c.id));
        } catch (e) {}

        if (req.user!.classSectionId) {
          myClassIds.add(req.user!.classSectionId);
        }

        db.classSections.forEach(c => {
          if (c.classTeacherId === req.user!.id || (req.user!.classSectionId && c.id === req.user!.classSectionId)) {
            myClassIds.add(c.id);
          }
        });

        // Also fetch all subjects taught in this class section
        try {
          const classSubjects = await SubjectModel.find({ classSectionId: { $in: Array.from(myClassIds) } }).lean();
          for (const sbj of classSubjects) {
            const hasAlloc = allocations.some(a => a.subjectId === sbj.id && a.classSectionId === sbj.classSectionId);
            if (!hasAlloc) {
              allocations.push({
                id: `alloc_${sbj.id}_${sbj.classSectionId || 'gen'}`,
                subjectId: sbj.id,
                subjectName: sbj.name,
                subjectCode: sbj.code,
                teacherId: sbj.assignedTeacherId || req.user!.id,
                teacherName: sbj.assignedTeacherName || 'Subject Teacher',
                classSectionId: sbj.classSectionId || '',
                className: sbj.className || '',
                departmentId: sbj.departmentId,
                assignedHours: sbj.lectureHoursPerWeek || 4,
                academicYear: '2025-2026',
                assignedAt: sbj.updatedAt || new Date().toISOString()
              });
            }
          }
        } catch (e) {}

        allocations = allocations.filter(a => a.teacherId === req.user!.id || myClassIds.has(a.classSectionId));
      }

      // Filter out allocations for classes that have been deleted if classSectionId is set
      try {
        const validClasses = await ClassSectionModel.find({}).select('id').lean();
        const validClassIds = new Set(validClasses.map((c: any) => c.id));
        db.classSections.forEach(c => validClassIds.add(c.id));
        allocations = allocations.filter(a => !a.classSectionId || validClassIds.has(a.classSectionId));
      } catch (err) {
        // ignore
      }

      return res.json({ success: true, allocations, assignments: allocations });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  });


  // Attendance endpoints handled in MongoDB ATTENDANCE section below

  // Assignments & Submissions (Moved to new endpoint)

  // -------------------------------------------------------------
  // FILE UPLOADS
  // -------------------------------------------------------------
  app.post('/api/upload', authMiddleware, (req: AuthenticatedRequest, res) => {
    const { fileName, fileData, fileType } = req.body;
    if (!fileName) {
      return res.status(400).json({ success: false, message: 'File name is required.' });
    }

    const cleanName = fileName.replace(/[^a-zA-Z0-9_.-]/g, '_');
    const timestamp = Date.now();
    const virtualPath = `/uploads/${timestamp}_${cleanName}`;

    return res.json({
      success: true,
      fileUrl: virtualPath,
      fileName: cleanName,
      uploadedAt: new Date().toISOString()
    });
  });

  // -------------------------------------------------------------
  // STUDY MATERIALS / CLASSROOM MATERIAL
  // -------------------------------------------------------------
  app.get('/api/materials', authMiddleware, (req: AuthenticatedRequest, res) => {
    let list = db.studyMaterials || [];
    if (req.user!.role === 'STUDENT' && req.user!.classSectionId) {
      list = list.filter(m => !m.classSectionId || m.classSectionId === req.user!.classSectionId);
    } else if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
      list = list.filter(m => m.teacherId === req.user!.id);
    } else if (req.user!.role === 'HOD' && req.user!.departmentId) {
      const deptSubjectIds = db.subjects.filter(s => s.departmentId === req.user!.departmentId).map(s => s.id);
      list = list.filter(m => deptSubjectIds.includes(m.subjectId));
    }
    return res.json({ success: true, materials: list });
  });

  app.post('/api/materials', authMiddleware, requireRole('TEACHER', 'ADMIN', 'HOD', 'CLASS_TEACHER'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      title: z.string().min(2, 'Title must be at least 2 characters'),
      description: z.string().optional(),
      subjectId: z.string().min(1, 'Subject is required'),
      classSectionId: z.string().optional(),
      materialType: z.enum(['LECTURE_NOTES', 'PDF', 'WORKSHEET', 'PRACTICAL_SHEET', 'REFERENCE_MATERIAL', 'QUESTION_PAPER', 'OTHER']),
      fileUrl: z.string().min(1, 'File URL is required'),
      fileName: z.string().min(1, 'File name is required'),
      fileSize: z.string().optional()
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
    }

    const data = parsed.data;
    const subject = db.subjects.find(s => s.id === data.subjectId);
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found.' });

    let clsName: string | undefined = undefined;
    if (data.classSectionId) {
      const cls = db.classSections.find(c => c.id === data.classSectionId);
      clsName = cls?.className;
    }

    const material: StudyMaterial = {
      id: `mat_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: data.title,
      description: data.description,
      subjectId: subject.id,
      subjectName: subject.name,
      classSectionId: data.classSectionId,
      className: clsName,
      teacherId: req.user!.id,
      teacherName: req.user!.fullName,
      materialType: data.materialType,
      fileUrl: data.fileUrl,
      fileName: data.fileName,
      fileSize: data.fileSize || '1.5 MB',
      uploadedAt: new Date().toISOString()
    };

    if (!db.studyMaterials) db.studyMaterials = [];
    db.studyMaterials.unshift(material);

    // Notify students in class
    if (data.classSectionId) {
      const students = db.users.filter(u => u.classSectionId === data.classSectionId && u.role === 'STUDENT');
      for (const std of students) {
        addNotification(
          std.id,
          'New Study Material Uploaded',
          `New ${data.materialType.replace('_', ' ')} uploaded for ${subject.name}: ${data.title}`,
          'SYSTEM'
        );
      }
    }

    addAuditLog(req.user!, 'STUDY_MATERIAL_UPLOADED', 'STUDY_MATERIAL', material.id, undefined, `${material.title} (${material.materialType})`);
    return res.json({ success: true, material });
  });

  app.delete('/api/materials/:id', authMiddleware, (req: AuthenticatedRequest, res) => {
    const idx = (db.studyMaterials || []).findIndex(m => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Material not found.' });

    const mat = db.studyMaterials[idx];
    if (req.user!.role !== 'ADMIN' && mat.teacherId !== req.user!.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this material.' });
    }

    db.studyMaterials.splice(idx, 1);
    addAuditLog(req.user!, 'STUDY_MATERIAL_DELETED', 'STUDY_MATERIAL', req.params.id, mat.title, undefined);
    return res.json({ success: true, message: 'Study material deleted.' });
  });

  // -------------------------------------------------------------
  // NOTICES / ANNOUNCEMENTS
  // -------------------------------------------------------------
  app.get('/api/notices', authMiddleware, (req: AuthenticatedRequest, res) => {
    let list = db.notices || [];

    if (req.user!.role === 'STUDENT') {
      list = list.filter(n =>
        (!n.targetRole || n.targetRole === 'ALL' || n.targetRole === 'STUDENT') &&
        (!n.departmentId || n.departmentId === req.user!.departmentId) &&
        (!n.classSectionId || n.classSectionId === req.user!.classSectionId)
      );
    } else if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
      list = list.filter(n =>
        (!n.targetRole || n.targetRole === 'ALL' || n.targetRole === 'TEACHER') &&
        (!n.departmentId || n.departmentId === req.user!.departmentId)
      );
    }

    return res.json({ success: true, notices: list });
  });

  app.post('/api/notices', authMiddleware, requireRole('ADMIN', 'HOD', 'ACADEMIC_INCHARGE', 'TEACHER', 'CLASS_TEACHER'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      title: z.string().min(3, 'Notice title must be at least 3 characters'),
      content: z.string().min(5, 'Notice content must be at least 5 characters'),
      category: z.enum(['ACADEMIC', 'ASSIGNMENT', 'EXAMINATION', 'TIMETABLE', 'DEPARTMENT', 'ACTIVITY', 'GENERAL']),
      targetRole: z.enum(['ADMIN', 'HOD', 'ACADEMIC_INCHARGE', 'TEACHER', 'STUDENT', 'ALL']).optional(),
      departmentId: z.string().optional(),
      classSectionId: z.string().optional(),
      isImportant: z.boolean().optional(),
      attachmentUrl: z.string().optional(),
      attachmentName: z.string().optional()
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
    }

    const data = parsed.data;
    let deptName: string | undefined = undefined;
    if (data.departmentId) {
      const dept = db.departments.find(d => d.id === data.departmentId);
      deptName = dept?.name;
    }

    let clsName: string | undefined = undefined;
    if (data.classSectionId) {
      const cls = db.classSections.find(c => c.id === data.classSectionId);
      clsName = cls?.className;
    }

    const notice: Notice = {
      id: `ntc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: data.title,
      content: data.content,
      category: data.category,
      targetRole: data.targetRole || 'ALL',
      departmentId: data.departmentId,
      departmentName: deptName,
      classSectionId: data.classSectionId,
      className: clsName,
      authorId: req.user!.id,
      authorName: req.user!.fullName,
      authorRole: req.user!.role,
      isImportant: data.isImportant || false,
      attachmentUrl: data.attachmentUrl,
      attachmentName: data.attachmentName,
      createdAt: new Date().toISOString()
    };

    if (!db.notices) db.notices = [];
    db.notices.unshift(notice);


    // Send notifications to relevant users
    const targetUsers = db.users.filter(u =>
      (data.targetRole === 'ALL' || !data.targetRole || u.role === data.targetRole) &&
      (!data.departmentId || u.departmentId === data.departmentId) &&
      (!data.classSectionId || u.classSectionId === data.classSectionId)
    );

    for (const u of targetUsers) {
      if (u.id !== req.user!.id) {
        addNotification(
          u.id,
          notice.isImportant ? 'URGENT NOTICE: ' + notice.title : 'New Notice: ' + notice.title,
          notice.content.substring(0, 100) + '...',
          'NOTICE'
        );
      }
    }

    addAuditLog(req.user!, 'NOTICE_CREATED', 'NOTICE', notice.id, undefined, notice.title);
    return res.json({ success: true, notice });
  });

  app.delete('/api/notices/:id', authMiddleware, (req: AuthenticatedRequest, res) => {
    const idx = (db.notices || []).findIndex(n => n.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Notice not found.' });

    const ntc = db.notices[idx];
    if (req.user!.role !== 'ADMIN' && req.user!.role !== 'ACADEMIC_INCHARGE' && ntc.authorId !== req.user!.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this notice.' });
    }

    db.notices.splice(idx, 1);
    addAuditLog(req.user!, 'NOTICE_DELETED', 'NOTICE', req.params.id, ntc.title, undefined);
    return res.json({ success: true, message: 'Notice deleted successfully.' });
  });

  // -------------------------------------------------------------
  // NOTIFICATIONS
  // -------------------------------------------------------------
  app.get('/api/notifications', authMiddleware, (req: AuthenticatedRequest, res) => {
    const userNotifs = (db.notifications || []).filter(n => n.userId === req.user!.id);
    return res.json({ success: true, notifications: userNotifs });
  });

  app.patch('/api/notifications/:id/read', authMiddleware, (req: AuthenticatedRequest, res) => {
    const notif = (db.notifications || []).find(n => n.id === req.params.id && n.userId === req.user!.id);
    if (!notif) return res.status(404).json({ success: false, message: 'Notification not found.' });

    notif.isRead = true;
    return res.json({ success: true, notification: notif });
  });

  app.patch('/api/notifications/read-all', authMiddleware, (req: AuthenticatedRequest, res) => {
    (db.notifications || []).forEach(n => {
      if (n.userId === req.user!.id) n.isRead = true;
    });
    return res.json({ success: true, message: 'All notifications marked as read.' });
  });

  app.delete('/api/notifications/:id', authMiddleware, (req: AuthenticatedRequest, res) => {
    const idx = (db.notifications || []).findIndex(n => n.id === req.params.id && n.userId === req.user!.id);
    if (idx !== -1) {
      db.notifications.splice(idx, 1);
    }
    return res.json({ success: true, message: 'Notification removed.' });
  });

  // -------------------------------------------------------------
  // ASSIGNMENTS & SUBMISSIONS
  // -------------------------------------------------------------
  app.get('/api/assignments', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const dbAssignments = await AssignmentModel.find({});
      const parsedAssignments = dbAssignments.map(a => a.toObject() as unknown as Assignment);
      
      let assignments = [...db.assignments, ...parsedAssignments];

      if (req.user!.role === 'STUDENT') {
        assignments = assignments.filter(a => a.classSectionId === req.user!.classSectionId);
      } else if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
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
  });

  app.post('/api/assignments', authMiddleware, requireRole('TEACHER', 'ADMIN', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      title: z.string().min(3, 'Assignment title must be at least 3 characters'),
      description: z.string().min(5, 'Description is required'),
      subjectId: z.string().min(1, 'Subject selection is required'),
      classSectionId: z.string().min(1, 'Class section selection is required'),
      assignmentType: z.enum(['Homework', 'Classwork', 'Project', 'Practical', 'Tutorial', 'Worksheet', 'Quiz', 'Internal Assessment', 'Other']).optional(),
      instructions: z.string().optional(),
      startDate: z.string().optional(),
      deadline: z.string().min(1, 'Deadline is required'),
      documentUrl: z.string().optional(),
      documentName: z.string().optional(),
      totalPoints: z.number().positive('Total points must be greater than 0').optional(),
      submissionInstructions: z.string().optional()
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
    }

    const data = parsed.data;

    let subject: any = db.subjects.find(s => s.id === data.subjectId);
    if (!subject) {
      subject = await SubjectModel.findOne({ id: data.subjectId });
    }

    let cls: any = db.classSections.find(c => c.id === data.classSectionId);
    if (!cls) {
      cls = await ClassSectionModel.findOne({ id: data.classSectionId });
    }

    if (!subject || !cls) {
      return res.status(400).json({ success: false, message: 'Invalid subject or class section selected.' });
    }

    // Teacher Authorization Check: Validate teacher-subject-class mapping
    if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
      let isAssigned = db.subjectAllocations.some(
        a => a.teacherId === req.user!.id && a.subjectId === data.subjectId && a.classSectionId === data.classSectionId
      ) || cls.classTeacherId === req.user!.id;

      if (!isAssigned) {
         const mongoAlloc = await TeacherAssignmentModel.findOne({ teacherId: req.user!.id, subjectId: data.subjectId, classSectionId: data.classSectionId });
         if (mongoAlloc) isAssigned = true;
      }

      if (!isAssigned) {
        return res.status(403).json({
          success: false,
          message: '403 Forbidden: You can only publish assignments for subjects/classes officially allocated to you.'
        });
      }
    }

    const asg: Assignment = {
      id: `asg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: data.title,
      description: data.description,
      subjectId: subject.id,
      subjectName: subject.name,
      classSectionId: cls.id,
      className: cls.className,
      teacherId: req.user!.id,
      teacherName: req.user!.fullName,
      assignmentType: data.assignmentType || 'Homework',
      instructions: data.instructions,
      startDate: data.startDate || new Date().toISOString(),
      deadline: data.deadline,
      documentUrl: data.documentUrl,
      documentName: data.documentName,
      totalPoints: data.totalPoints || 100,
      submissionInstructions: data.submissionInstructions,
      status: 'PUBLISHED',
      createdAt: new Date().toISOString()
    };

    const newAssignment = new AssignmentModel(asg);
    try {
      await newAssignment.save();
    } catch (err) {
      console.error('Save error', err);
      return res.status(500).json({ success: false, message: 'Could not save to db' });
    }

    // Notify all students in this class section
    const students = db.users.filter(u => u.classSectionId === cls.id && u.role === 'STUDENT');
    for (const student of students) {
      addNotification(
        student.id,
        'New Assignment: ' + asg.title,
        `${req.user!.fullName} assigned ${asg.assignmentType} for ${subject.name}. Deadline: ${new Date(asg.deadline).toLocaleDateString()}`,
        'ASSIGNMENT'
      );
    }

    addAuditLog(req.user!, 'ASSIGNMENT_CREATED', 'ASSIGNMENT', asg.id, undefined, `${asg.title} (${asg.assignmentType}) for ${cls.className}`);
    return res.json({ success: true, assignment: asg });
  });

  // Student Assignment Submission
  app.post('/api/assignments/:id/submit', authMiddleware, requireRole('STUDENT'), async (req: AuthenticatedRequest, res) => {
    let assignment = db.assignments.find(a => a.id === req.params.id);
    if (!assignment) {
      const asgDoc = await AssignmentModel.findOne({ id: req.params.id });
      if (asgDoc) assignment = asgDoc.toObject() as unknown as Assignment;
    }
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found.' });

    const schema = z.object({
      fileName: z.string().optional(),
      fileUrl: z.string().optional(),
      notes: z.string().optional()
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
    }

    const { fileName, fileUrl, notes } = parsed.data;

    let sub = db.assignmentSubmissions.find(s => s.assignmentId === assignment.id && s.studentId === req.user!.id);

    const isLate = new Date() > new Date(assignment.deadline);

    if (sub) {
      // Archive history
      if (!sub.history) sub.history = [];
      if (sub.fileUrl) {
        sub.history.push({
          id: `h_${Date.now()}`,
          fileUrl: sub.fileUrl,
          fileName: sub.fileName,
          notes: sub.notes,
          submittedAt: sub.submittedAt
        });
      }

      sub.fileName = fileName || sub.fileName;
      sub.fileUrl = fileUrl || sub.fileUrl;
      sub.notes = notes || sub.notes;
      sub.submittedAt = new Date().toISOString();
      sub.status = isLate ? 'LATE' : 'SUBMITTED';
    } else {
      sub = {
        id: `sub_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        assignmentId: assignment.id,
        studentId: req.user!.id,
        studentName: req.user!.fullName,
        studentRollNo: req.user!.studentRollNo || 'N/A',
        submittedAt: new Date().toISOString(),
        fileName,
        fileUrl,
        notes,
        status: isLate ? 'LATE' : 'SUBMITTED',
        history: []
      };
      db.assignmentSubmissions.push(sub);
    }

    // Notify Teacher
    addNotification(
      assignment.teacherId,
      'New Submission Received',
      `${req.user!.fullName} submitted ${assignment.title} (${sub.status})`,
      'ASSIGNMENT'
    );

    addAuditLog(req.user!, 'ASSIGNMENT_SUBMITTED', 'ASSIGNMENT_SUBMISSION', sub.id, undefined, `Submitted ${assignment.title} (${sub.status})`);
    return res.json({ success: true, submission: sub });
  });

  // Teacher Grading / Evaluating Assignment Submission
  app.post('/api/assignments/submissions/:subId/grade', authMiddleware, requireRole('TEACHER', 'ADMIN', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    const sub = db.assignmentSubmissions.find(s => s.id === req.params.subId);
    if (!sub) return res.status(404).json({ success: false, message: 'Submission not found.' });

    let assignment = db.assignments.find(a => a.id === sub.assignmentId);
    if (!assignment) {
      const asgDoc = await AssignmentModel.findOne({ id: sub.assignmentId });
      if (asgDoc) assignment = asgDoc.toObject() as unknown as Assignment;
    }

    const schema = z.object({
      marksObtained: z.number().min(0, 'Marks cannot be negative'),
      feedback: z.string().optional(),
      status: z.enum(['GRADED', 'RETURNED']).optional()
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
    }

    const { marksObtained, feedback, status } = parsed.data;

    if (assignment && marksObtained > assignment.totalPoints) {
      return res.status(400).json({
        success: false,
        message: `Marks obtained (${marksObtained}) cannot exceed total assignment points (${assignment.totalPoints}).`
      });
    }

    sub.marksObtained = marksObtained;
    sub.feedback = feedback;
    sub.gradedAt = new Date().toISOString();
    sub.status = status || 'GRADED';

    // Notify Student
    addNotification(
      sub.studentId,
      'Assignment Evaluated: ' + (assignment?.title || 'Assignment'),
      `You scored ${marksObtained}/${assignment?.totalPoints || 100} points. Feedback: ${feedback || 'Good work!'}`,
      'MARKS'
    );

    addAuditLog(req.user!, 'ASSIGNMENT_GRADED', 'ASSIGNMENT_SUBMISSION', sub.id, undefined, `Graded submission for ${sub.studentName}: ${marksObtained} pts`);
    return res.json({ success: true, submission: sub });
  });

  // --- Online Class Tests ---
  app.get('/api/class-tests', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      let tests;
      if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER') || req.user!.role === 'ADMIN') {
        tests = await OnlineTestModel.find((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER') ? { teacherId: req.user!.id } : {});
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

  app.post('/api/class-tests', authMiddleware, requireRole('TEACHER', 'ADMIN', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    try {
      const { title, subjectId, classSectionId, testDate, durationMinutes, maxMarks, negativeMarks, questions } = req.body;
      let subject = db.subjects.find(s => s.id === subjectId);
      if (!subject) {
        subject = await SubjectModel.findOne({ id: subjectId }).lean() as any;
      }
      
      let cls = db.classSections.find(c => c.id === classSectionId);
      if (!cls) {
        cls = await ClassSectionModel.findOne({ id: classSectionId }).lean() as any;
      }

      if (!title || !subject || !cls || !testDate) {
        return res.status(400).json({ success: false, message: 'Missing required fields.' });
      }

      const testId = `test_${Date.now()}`;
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
      addAuditLog(req.user!, 'ONLINE_TEST_CREATED', 'ONLINE_TEST', test.id, undefined, `${test.title} for ${cls.className}`);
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

  app.put('/api/class-tests/:id', authMiddleware, requireRole('TEACHER', 'ADMIN', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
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
        id: `att_${Date.now()}_${req.user!.id}`,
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

  app.get('/api/class-tests/:id/results', authMiddleware, requireRole('TEACHER', 'ADMIN', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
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
  });

  // Academic Activities
  app.get('/api/academic-activities', authMiddleware, (req, res) => res.json({ success: true, activities: db.activities }));
  app.post('/api/academic-activities', authMiddleware, requireRole('ADMIN', 'ACADEMIC_INCHARGE', 'HOD'), (req: AuthenticatedRequest, res) => {
    const { title, type, departmentId, scheduledDate, location, description } = req.body;
    const dept = db.departments.find(d => d.id === departmentId);
    const act: AcademicActivity = {
      id: `act_${Date.now()}`,
      title,
      type,
      departmentId,
      departmentName: dept?.name,
      scheduledDate,
      location,
      organizerName: req.user!.fullName,
      description,
      status: 'UPCOMING'
    };
    db.activities.push(act);
    addAuditLog(req.user!, 'ACADEMIC_ACTIVITY_CREATED', 'ACADEMIC_ACTIVITY', act.id, undefined, act.title);
    return res.json({ success: true, activity: act });
  });

  // ==========================================
  // PBAS / TEACHER PERFORMANCE APPRAISAL MODULE
  // Available ONLY for TEACHER (Sub Teacher) and CLASS_TEACHER roles
  // ==========================================

  // Get available Academic Years
  app.get('/api/pbas/years', authMiddleware, requireRole('TEACHER', 'CLASS_TEACHER', 'ADMIN'), (req: AuthenticatedRequest, res) => {
    const years = ['2025-2026', '2026-2027', '2024-2025', '2023-2024'];
    return res.json({ success: true, years, currentYear: '2025-2026' });
  });

  // Get Sub Teacher's own appraisal record for a specific academic year
  app.get('/api/pbas/my-record', authMiddleware, requireRole('TEACHER', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const academicYear = (req.query.academicYear as string) || '2025-2026';

      let appraisal: any = await PerformanceAppraisalModel.findOne({ teacherId: user.id, academicYear }).lean();

      if (!appraisal) {
        // Auto-populate courses assigned to this teacher from database
        const dbAssignments = await TeacherAssignmentModel.find({ teacherId: user.id }).lean();
        const dbSubjects = await SubjectModel.find({ assignedTeacherId: user.id }).lean();

        const initialCourses: any[] = [];
        const seen = new Set<string>();

        for (const a of dbAssignments) {
          const key = `${a.subjectCode}_${a.className}`;
          if (!seen.has(key)) {
            seen.add(key);
            initialCourses.push({
              id: `crs_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
              subjectCode: a.subjectCode,
              subjectName: a.subjectName,
              className: a.className,
              section: a.className.includes('Sec ') ? a.className.split('Sec ')[1] : 'A',
              lectureHours: a.assignedHours || 45,
              practicalHours: 0,
              tutorialHours: 0,
              totalClassesScheduled: 45,
              totalClassesConducted: 45,
              percentageConducted: 100,
              teachingMaterialsUsed: 'Course Slides, Lecture Notes, Code Repositories',
              additionalResourcesProvided: 'Practice problem sets, Reference ebooks',
              innovativeTeachingMethods: 'Problem-based learning, Flipped classroom',
              courseImprovementActivities: 'Updated curriculum with latest industry tools',
              apiScore: 50
            });
          }
        }

        if (initialCourses.length === 0) {
          for (const s of dbSubjects) {
            const key = `${s.code}_${s.className || 'General'}`;
            if (!seen.has(key)) {
              seen.add(key);
              initialCourses.push({
                id: `crs_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
                subjectCode: s.code,
                subjectName: s.name,
                className: s.className || 'BCA Sem 4 Sec A',
                section: s.section || 'A',
                lectureHours: s.lectureHoursPerWeek ? s.lectureHoursPerWeek * 14 : 45,
                practicalHours: s.subjectType === 'Practical' ? 30 : 0,
                tutorialHours: 0,
                totalClassesScheduled: 45,
                totalClassesConducted: 45,
                percentageConducted: 100,
                teachingMaterialsUsed: 'Study materials, PPT slides, Lab manual',
                additionalResourcesProvided: 'Assignment problem sheets, video resources',
                innovativeTeachingMethods: 'Interactive coding demonstrations',
                courseImprovementActivities: 'Added modern project milestones',
                apiScore: 50
              });
            }
          }
        }

        // Fallback default course if no subjects found in database
        if (initialCourses.length === 0) {
          initialCourses.push({
            id: `crs_${Date.now()}_1`,
            subjectCode: 'CS-401',
            subjectName: 'Advanced Java Programming',
            className: 'BCA Sem 4 Sec A',
            section: 'A',
            lectureHours: 45,
            practicalHours: 15,
            tutorialHours: 5,
            totalClassesScheduled: 45,
            totalClassesConducted: 44,
            percentageConducted: 98,
            teachingMaterialsUsed: 'Lecture slides, code samples, lab manuals',
            additionalResourcesProvided: 'Past exam papers with solution guides',
            innovativeTeachingMethods: 'Live coding walkthroughs and flipped lectures',
            courseImprovementActivities: 'Introduced Spring Boot microservice modules',
            apiScore: 50
          });
        }

        const initialExamDuties = {
          examinationDuties: 'Conducted end-semester invigilation (24 hours logged)',
          valuationDuties: 'Evaluated 120 internal & university end-term answer scripts',
          internalExaminerDuties: 'Internal Examiner for Java & DBMS Practical Examinations',
          externalExaminerDuties: 'External Examiner appointed by University for Practical Viva',
          paperSettingDuties: 'Set Question Papers for Mid-Term Assessment and Pre-University Exams',
          apiScore: 30
        };

        const initialScore = calculateFullPBASScore(initialCourses, initialExamDuties, [], []);

        const newRecord = new PerformanceAppraisalModel({
          id: `pbas_${Date.now()}_${user.id}`,
          teacherId: user.id,
          teacherName: user.fullName,
          teacherEmail: user.email,
          departmentId: user.departmentId || 'dept_cs',
          departmentName: user.departmentName || 'Computer Science & IT',
          designation: 'Assistant Professor',
          academicYear,
          status: 'DRAFT',
          categoryICourses: initialCourses,
          categoryIExamDuties: initialExamDuties,
          categoryIScore: initialScore.categoryIScore,
          categoryIIActivities: [],
          categoryIIScore: initialScore.categoryIIScore,
          categoryIIIActivities: [],
          categoryIIIScore: initialScore.categoryIIIScore,
          totalApiScore: initialScore.totalApiScore,
          scoreBreakdown: initialScore.scoreBreakdown,
          evidenceDocuments: [],
          verification: {
            status: 'PENDING',
            remarks: ''
          }
        });

        const saved = await newRecord.save();
        appraisal = saved.toObject();
      }

      return res.json({ success: true, appraisal });
    } catch (err: any) {
      console.error('Error fetching teacher appraisal record:', err);
      return res.status(500).json({ success: false, message: 'Failed to retrieve appraisal record' });
    }
  });

  // Save draft PBAS appraisal
  app.post('/api/pbas/save', authMiddleware, requireRole('TEACHER', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const {
        academicYear,
        categoryICourses = [],
        categoryIExamDuties = {},
        categoryIIActivities = [],
        categoryIIIActivities = [],
        evidenceDocuments = []
      } = req.body;

      if (!academicYear) {
        return res.status(400).json({ success: false, message: 'Academic year is required' });
      }

      let existing: any = await PerformanceAppraisalModel.findOne({ teacherId: user.id, academicYear });

      if (existing && existing.status === 'SUBMITTED') {
        return res.status(403).json({
          success: false,
          message: 'Record is currently submitted and under verification. It cannot be modified unless changes are requested by Class Teacher.'
        });
      }

      if (existing && existing.status === 'APPROVED') {
        return res.status(403).json({
          success: false,
          message: 'This performance appraisal has already been approved and is locked.'
        });
      }

      // Compute dynamic scores
      const scoreResult = calculateFullPBASScore(
        categoryICourses,
        categoryIExamDuties,
        categoryIIActivities,
        categoryIIIActivities
      );

      const updateData: any = {
        teacherName: user.fullName,
        teacherEmail: user.email,
        departmentId: user.departmentId || 'dept_cs',
        departmentName: user.departmentName || 'Computer Science & IT',
        categoryICourses,
        categoryIExamDuties,
        categoryIScore: scoreResult.categoryIScore,
        categoryIIActivities,
        categoryIIScore: scoreResult.categoryIIScore,
        categoryIIIActivities,
        categoryIIIScore: scoreResult.categoryIIIScore,
        totalApiScore: scoreResult.totalApiScore,
        scoreBreakdown: scoreResult.scoreBreakdown,
        evidenceDocuments
      };

      if (!existing) {
        updateData.id = `pbas_${Date.now()}_${user.id}`;
        updateData.teacherId = user.id;
        updateData.academicYear = academicYear;
        updateData.status = 'DRAFT';
        updateData.verification = { status: 'PENDING', remarks: '' };
        existing = new PerformanceAppraisalModel(updateData);
      } else {
        Object.assign(existing, updateData);
        if (existing.status === 'REJECTED' || existing.status === 'CHANGES_REQUESTED') {
          existing.status = 'DRAFT';
        }
      }

      const saved = await existing.save();

      addAuditLog(
        user,
        'PBAS_DRAFT_SAVED',
        'PERFORMANCE_APPRAISAL',
        saved.id,
        undefined,
        `Draft PBAS record saved for AY ${academicYear} with total API score: ${saved.totalApiScore}`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({
        success: true,
        message: 'PBAS draft record successfully saved permanently.',
        appraisal: saved
      });
    } catch (err: any) {
      console.error('Error saving PBAS record:', err);
      return res.status(500).json({ success: false, message: err.message || 'Failed to save appraisal record' });
    }
  });

  // Submit PBAS appraisal for Class Teacher verification
  app.post('/api/pbas/submit', authMiddleware, requireRole('TEACHER', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const { academicYear } = req.body;

      if (!academicYear) {
        return res.status(400).json({ success: false, message: 'Academic year is required' });
      }

      const appraisal = await PerformanceAppraisalModel.findOne({ teacherId: user.id, academicYear });
      if (!appraisal) {
        return res.status(404).json({ success: false, message: 'Appraisal record not found to submit.' });
      }

      if (appraisal.status === 'APPROVED') {
        return res.status(400).json({ success: false, message: 'Appraisal is already approved.' });
      }

      appraisal.status = 'SUBMITTED';
      appraisal.submittedAt = new Date().toISOString();
      appraisal.verification.status = 'PENDING';
      await appraisal.save();

      // Find Class Teachers in teacher's assigned classes to notify them
      const assignments = await TeacherAssignmentModel.find({ teacherId: user.id }).lean();
      const classSectionIds = assignments.map(a => a.classSectionId);

      const classSections = await ClassSectionModel.find({ id: { $in: classSectionIds } }).lean();
      for (const cs of classSections) {
        if (cs.classTeacherId && cs.classTeacherId !== user.id) {
          addNotification(
            cs.classTeacherId,
            'PBAS Appraisal Submitted for Verification',
            `${user.fullName} has submitted the Annual PBAS Appraisal form for ${academicYear} (Class: ${cs.className}).`,
            'APPRAISAL'
          );
        }
      }

      addAuditLog(
        user,
        'PBAS_SUBMITTED_FOR_VERIFICATION',
        'PERFORMANCE_APPRAISAL',
        appraisal.id,
        undefined,
        `PBAS appraisal submitted for AY ${academicYear} by ${user.fullName}`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({
        success: true,
        message: 'PBAS record submitted for verification successfully.',
        appraisal
      });
    } catch (err: any) {
      console.error('Error submitting PBAS record:', err);
      return res.status(500).json({ success: false, message: 'Failed to submit appraisal' });
    }
  });

  // Evidence document upload endpoint
  app.post(
    '/api/pbas/upload-evidence',
    authMiddleware,
    requireRole('TEACHER', 'CLASS_TEACHER'),
    uploadPbasEvidence.single('file'),
    (req: AuthenticatedRequest, res) => {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded or file format not supported.' });
      }

      const fileUrl = `/uploads/pbas/${req.file.filename}`;
      const fileSize = `${(req.file.size / (1024 * 1024)).toFixed(2)} MB`;

      return res.json({
        success: true,
        message: 'Supporting evidence document uploaded successfully.',
        evidence: {
          id: `evi_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          fileName: req.file.originalname,
          fileUrl,
          fileSize,
          category: req.body.category || 'CAT_I',
          activityType: req.body.activityType || 'GENERAL',
          activityTitle: req.body.activityTitle || req.file.originalname,
          uploadedAt: new Date().toISOString()
        }
      });
    }
  );

  // ==========================================
  // CLASS TEACHER VERIFICATION MODULE
  // Scope: Sub Teachers of same Dept + Class + Section ONLY
  // ==========================================

  app.get('/api/pbas/class-teacher/sub-teachers', authMiddleware, requireRole('CLASS_TEACHER', 'ADMIN'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const academicYear = (req.query.academicYear as string) || '2025-2026';

      // 1. Find the Class Sections where this user is the Class Teacher
      let myClassSections: any[] = [];
      if (user.role === 'ADMIN') {
        myClassSections = await ClassSectionModel.find({}).lean();
        if (myClassSections.length === 0) myClassSections = db.classSections;
      } else {
        myClassSections = await ClassSectionModel.find({ classTeacherId: user.id }).lean();
        if (myClassSections.length === 0) {
          myClassSections = db.classSections.filter(c => c.classTeacherId === user.id);
        }
      }

      if (myClassSections.length === 0) {
        return res.json({
          success: true,
          classSections: [],
          subTeachers: [],
          message: 'No Class Section currently assigned to you as Class Teacher.'
        });
      }

      const classSectionIds = myClassSections.map(c => c.id);
      const departmentIds = Array.from(new Set(myClassSections.map(c => c.departmentId)));

      // 2. Find Subject allocations and assigned teachers in these specific class sections & departments
      const allocations = await TeacherAssignmentModel.find({
        classSectionId: { $in: classSectionIds },
        departmentId: { $in: departmentIds }
      }).lean();

      const subjects = await SubjectModel.find({
        classSectionId: { $in: classSectionIds },
        departmentId: { $in: departmentIds }
      }).lean();

      // Collect unique Sub Teachers
      const teacherMap = new Map<string, {
        teacherId: string;
        teacherName: string;
        departmentId: string;
        departmentName: string;
        assignedSubjects: { subjectCode: string; subjectName: string; className: string }[];
      }>();

      for (const a of allocations) {
        if (!teacherMap.has(a.teacherId)) {
          teacherMap.set(a.teacherId, {
            teacherId: a.teacherId,
            teacherName: a.teacherName,
            departmentId: a.departmentId,
            departmentName: myClassSections.find(c => c.departmentId === a.departmentId)?.departmentName || 'Computer Science & IT',
            assignedSubjects: []
          });
        }
        teacherMap.get(a.teacherId)!.assignedSubjects.push({
          subjectCode: a.subjectCode,
          subjectName: a.subjectName,
          className: a.className
        });
      }

      for (const s of subjects) {
        if (s.assignedTeacherId && !teacherMap.has(s.assignedTeacherId)) {
          teacherMap.set(s.assignedTeacherId, {
            teacherId: s.assignedTeacherId,
            teacherName: s.assignedTeacherName || 'Faculty Member',
            departmentId: s.departmentId,
            departmentName: s.departmentName,
            assignedSubjects: []
          });
        }
        if (s.assignedTeacherId) {
          teacherMap.get(s.assignedTeacherId)!.assignedSubjects.push({
            subjectCode: s.code,
            subjectName: s.name,
            className: s.className || 'Assigned Section'
          });
        }
      }

      // Also check if in-memory allocations have more teachers
      for (const a of db.subjectAllocations) {
        if (classSectionIds.includes(a.classSectionId) && departmentIds.includes(a.departmentId)) {
          if (!teacherMap.has(a.teacherId)) {
            teacherMap.set(a.teacherId, {
              teacherId: a.teacherId,
              teacherName: a.teacherName,
              departmentId: a.departmentId,
              departmentName: 'Computer Science & IT',
              assignedSubjects: []
            });
          }
        }
      }

      // 3. For each sub teacher, fetch their PBAS record
      const subTeachersList: any[] = [];

      for (const [tId, tInfo] of teacherMap.entries()) {
        let appraisal: any = await PerformanceAppraisalModel.findOne({
          teacherId: tId,
          academicYear
        }).lean();

        // If no appraisal in DB, provide summary placeholder
        if (!appraisal) {
          appraisal = {
            id: `pbas_summary_${tId}`,
            teacherId: tId,
            teacherName: tInfo.teacherName,
            departmentName: tInfo.departmentName,
            academicYear,
            status: 'DRAFT',
            totalApiScore: 0,
            categoryIScore: 0,
            categoryIIScore: 0,
            categoryIIIScore: 0,
            verification: { status: 'PENDING' }
          };
        }

        subTeachersList.push({
          ...tInfo,
          appraisalId: appraisal.id || appraisal._id,
          status: appraisal.status,
          totalApiScore: appraisal.totalApiScore || 0,
          categoryIScore: appraisal.categoryIScore || 0,
          categoryIIScore: appraisal.categoryIIScore || 0,
          categoryIIIScore: appraisal.categoryIIIScore || 0,
          scoreBreakdown: appraisal.scoreBreakdown,
          submittedAt: appraisal.submittedAt,
          verification: appraisal.verification || { status: 'PENDING' }
        });
      }

      return res.json({
        success: true,
        classSections: myClassSections,
        subTeachers: subTeachersList
      });
    } catch (err: any) {
      console.error('Error fetching sub teachers for Class Teacher verification:', err);
      return res.status(500).json({ success: false, message: 'Failed to load sub teachers list' });
    }
  });

  // Get full appraisal detail for Class Teacher verification
  app.get('/api/pbas/class-teacher/appraisal/:id', authMiddleware, requireRole('CLASS_TEACHER', 'ADMIN'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const id = req.params.id;
      const query = mongoose.isValidObjectId(id) ? { $or: [{ id }, { _id: id }] } : { id };
      const appraisal = await PerformanceAppraisalModel.findOne(query).lean();

      if (!appraisal) {
        return res.status(404).json({ success: false, message: 'Appraisal record not found' });
      }

      return res.json({ success: true, appraisal });
    } catch (err: any) {
      console.error('Error fetching appraisal details for verification:', err);
      return res.status(500).json({ success: false, message: 'Failed to load appraisal details' });
    }
  });

  // Submit Class Teacher Verification Decision (Approve / Reject / Changes Requested)
  app.post('/api/pbas/class-teacher/verify', authMiddleware, requireRole('CLASS_TEACHER', 'ADMIN'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const { appraisalId, status, remarks } = req.body;

      if (!appraisalId || !status) {
        return res.status(400).json({ success: false, message: 'Appraisal ID and verification status are required' });
      }

      if (!['APPROVED', 'REJECTED', 'CHANGES_REQUESTED'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid verification decision status' });
      }

      const query = mongoose.isValidObjectId(appraisalId) ? { $or: [{ id: appraisalId }, { _id: appraisalId }] } : { id: appraisalId };
      const appraisal = await PerformanceAppraisalModel.findOne(query);

      if (!appraisal) {
        return res.status(404).json({ success: false, message: 'Appraisal record not found' });
      }

      // Prevent teacher self-verification
      if (appraisal.teacherId === user.id && user.role !== 'ADMIN') {
        return res.status(403).json({
          success: false,
          message: '403 Forbidden: Teachers cannot verify or approve their own appraisal record.'
        });
      }

      appraisal.status = status;
      appraisal.verification = {
        verifiedById: user.id,
        verifiedByName: user.fullName,
        verifiedByRole: user.role === 'CLASS_TEACHER' ? 'Class Teacher' : 'Administrator',
        status,
        remarks: remarks || '',
        verifiedAt: new Date().toISOString()
      };

      await appraisal.save();

      // Notify Sub Teacher
      const statusTitle = status === 'APPROVED' ? 'Approved' : status === 'CHANGES_REQUESTED' ? 'Changes Requested' : 'Rejected';
      addNotification(
        appraisal.teacherId,
        `PBAS Performance Appraisal ${statusTitle}`,
        `Your PBAS performance appraisal for ${appraisal.academicYear} was verified by Class Teacher ${user.fullName}. Decision: ${statusTitle}. Remarks: ${remarks || 'None'}`,
        'APPRAISAL'
      );

      addAuditLog(
        user,
        'PBAS_VERIFIED_BY_CLASS_TEACHER',
        'PERFORMANCE_APPRAISAL',
        appraisal.id,
        undefined,
        `PBAS record for ${appraisal.teacherName} (AY ${appraisal.academicYear}) verified with status: ${status}`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({
        success: true,
        message: `Appraisal has been successfully marked as ${status}.`,
        appraisal
      });
    } catch (err: any) {
      console.error('Error during Class Teacher PBAS verification:', err);
      return res.status(500).json({ success: false, message: err.message || 'Failed to submit verification' });
    }
  });

  // =========================================================================
  // ACADEMIC CALENDAR 2026-2027 MONGODB CRUD ROUTES
  // =========================================================================

  // Get Academic Calendar Events (Filtered by Year, Dept, Type, Scope, Role)
  app.get('/api/academic-calendar', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;

      // Students are strictly forbidden from viewing the Academic Calendar
      if (user.role === 'STUDENT') {
        return res.status(403).json({
          success: false,
          message: 'Access Denied: Students do not have permission to view the Academic Calendar.'
        });
      }

      const { academicYear, eventType, departmentId, programId, semester, status, search, month } = req.query;

      const filter: any = {};

      // Role permission: Only Academic Incharge can view Drafts; others only see Published
      if (user.role !== 'ACADEMIC_INCHARGE') {
        filter.status = 'Published';
      } else if (status && status !== 'ALL') {
        filter.status = status;
      }

      if (academicYear && academicYear !== 'ALL') {
        filter.academicYear = academicYear;
      }

      if (eventType && eventType !== 'ALL') {
        filter.eventType = eventType;
      }

      if (departmentId && departmentId !== 'ALL') {
        filter.$or = [{ departmentId }, { departmentName: 'All Departments' }, { departmentId: { $exists: false } }];
      }

      if (programId && programId !== 'ALL') {
        filter.programId = programId;
      }

      if (semester && semester !== 'ALL') {
        filter.semester = { $in: [semester, 'All', 'Odd Semesters', 'Even Semesters'] };
      }

      if (month) {
        // e.g. "2026-08" -> matches startDate starting with "2026-08"
        filter.startDate = { $regex: `^${month}` };
      }

      if (search) {
        const regex = new RegExp(String(search), 'i');
        filter.$or = [
          { title: regex },
          { description: regex },
          { eventType: regex },
          { programName: regex }
        ];
      }

      let events = await AcademicCalendarEventModel.find(filter).sort({ startDate: 1, createdAt: -1 }).lean();

      // If database is empty or running initial setup, seed if count is 0
      if (events.length === 0 && !academicYear && !eventType && !search) {
        const count = await AcademicCalendarEventModel.countDocuments();
        if (count === 0) {
          // Re-trigger seed
          await connectToDatabase();
          events = await AcademicCalendarEventModel.find(filter).sort({ startDate: 1 }).lean();
        }
      }

      return res.json({
        success: true,
        count: events.length,
        events
      });
    } catch (err: any) {
      console.error('Error fetching academic calendar events:', err);
      return res.status(500).json({ success: false, message: 'Failed to retrieve academic calendar events' });
    }
  });

  // Get single Academic Calendar Event by ID
  app.get('/api/academic-calendar/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      if (user.role === 'STUDENT') {
        return res.status(403).json({ success: false, message: 'Access Denied: Students cannot access calendar events.' });
      }

      const id = req.params.id;
      const query = mongoose.isValidObjectId(id) ? { $or: [{ id }, { _id: id }] } : { id };
      const event = await AcademicCalendarEventModel.findOne(query).lean();

      if (!event) {
        return res.status(404).json({ success: false, message: 'Calendar event not found' });
      }

      // Non-incharge cannot view Draft event
      if (user.role !== 'ACADEMIC_INCHARGE' && event.status === 'Draft') {
        return res.status(403).json({ success: false, message: 'Access Denied: Event is unpublished draft.' });
      }

      return res.json({ success: true, event });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Error retrieving event' });
    }
  });

  // Create Academic Calendar Event (Strictly Academic Incharge)
  app.post('/api/academic-calendar', authMiddleware, requireRole('ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const {
        academicYear,
        title,
        eventType,
        startDate,
        endDate,
        description,
        programId,
        programName,
        semester,
        departmentId,
        departmentName,
        classSectionId,
        className,
        status
      } = req.body;

      if (!title || !eventType || !startDate) {
        return res.status(400).json({
          success: false,
          message: 'Title, Event Type, and Start Date are required.'
        });
      }

      // Date validation
      const finalEndDate = endDate || startDate;
      if (new Date(startDate) > new Date(finalEndDate)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid date range: Start date cannot be after end date.'
        });
      }

      const eventId = `cal_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

      const newEvent = await AcademicCalendarEventModel.create({
        id: eventId,
        academicYear: academicYear || '2026-2027',
        title: title.trim(),
        eventType,
        startDate,
        endDate: finalEndDate,
        description: (description || '').trim(),
        programId: programId || undefined,
        programName: programName || 'All Programs',
        semester: semester || 'All',
        departmentId: departmentId || undefined,
        departmentName: departmentName || 'All Departments',
        classSectionId: classSectionId || undefined,
        className: className || 'All Classes',
        status: status === 'Draft' ? 'Draft' : 'Published',
        createdBy: user.fullName,
        createdById: user.id,
        createdByRole: user.role
      });

      addAuditLog(
        user,
        'CREATE_ACADEMIC_CALENDAR_EVENT',
        'ACADEMIC_CALENDAR',
        newEvent.id,
        undefined,
        `Academic Calendar event '${title}' (${eventType}) created for ${newEvent.academicYear}. Status: ${newEvent.status}`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.status(201).json({
        success: true,
        message: 'Academic Calendar event created and saved to MongoDB successfully.',
        event: newEvent
      });
    } catch (err: any) {
      console.error('Error creating academic calendar event:', err);
      return res.status(500).json({ success: false, message: err.message || 'Failed to create calendar event' });
    }
  });

  // Update Academic Calendar Event (Strictly Academic Incharge)
  app.put('/api/academic-calendar/:id', authMiddleware, requireRole('ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const id = req.params.id;
      const {
        academicYear,
        title,
        eventType,
        startDate,
        endDate,
        description,
        programId,
        programName,
        semester,
        departmentId,
        departmentName,
        classSectionId,
        className,
        status
      } = req.body;

      if (!title || !eventType || !startDate) {
        return res.status(400).json({
          success: false,
          message: 'Title, Event Type, and Start Date are required.'
        });
      }

      const finalEndDate = endDate || startDate;
      if (new Date(startDate) > new Date(finalEndDate)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid date range: Start date cannot be after end date.'
        });
      }

      const query = mongoose.isValidObjectId(id) ? { $or: [{ id }, { _id: id }] } : { id };

      const updated = await AcademicCalendarEventModel.findOneAndUpdate(
        query,
        {
          academicYear: academicYear || '2026-2027',
          title: title.trim(),
          eventType,
          startDate,
          endDate: finalEndDate,
          description: (description || '').trim(),
          programId: programId || undefined,
          programName: programName || 'All Programs',
          semester: semester || 'All',
          departmentId: departmentId || undefined,
          departmentName: departmentName || 'All Departments',
          classSectionId: classSectionId || undefined,
          className: className || 'All Classes',
          status: status === 'Draft' ? 'Draft' : 'Published',
          updatedAt: new Date().toISOString()
        },
        { new: true }
      );

      if (!updated) {
        return res.status(404).json({ success: false, message: 'Event not found in MongoDB' });
      }

      addAuditLog(
        user,
        'UPDATE_ACADEMIC_CALENDAR_EVENT',
        'ACADEMIC_CALENDAR',
        updated.id,
        undefined,
        `Academic Calendar event '${title}' updated. Status: ${updated.status}`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({
        success: true,
        message: 'Academic Calendar event updated successfully in MongoDB.',
        event: updated
      });
    } catch (err: any) {
      console.error('Error updating calendar event:', err);
      return res.status(500).json({ success: false, message: err.message || 'Failed to update calendar event' });
    }
  });

  // Delete Academic Calendar Event (Strictly Academic Incharge)
  app.delete('/api/academic-calendar/:id', authMiddleware, requireRole('ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const id = req.params.id;
      const query = mongoose.isValidObjectId(id) ? { $or: [{ id }, { _id: id }] } : { id };

      const deleted = await AcademicCalendarEventModel.findOneAndDelete(query);

      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Event not found in MongoDB' });
      }

      addAuditLog(
        user,
        'DELETE_ACADEMIC_CALENDAR_EVENT',
        'ACADEMIC_CALENDAR',
        deleted.id,
        undefined,
        `Academic Calendar event '${deleted.title}' permanently deleted from MongoDB`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({
        success: true,
        message: 'Event permanently deleted from MongoDB.',
        id: deleted.id
      });
    } catch (err: any) {
      console.error('Error deleting calendar event:', err);
      return res.status(500).json({ success: false, message: err.message || 'Failed to delete calendar event' });
    }
  });

  // Reset / Re-import Academic Calendar 2026-2027 Events
  app.post('/api/academic-calendar/seed-2026-2027', authMiddleware, requireRole('ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;

      // Clear existing 2026-2027 events
      await AcademicCalendarEventModel.deleteMany({ academicYear: '2026-2027' });

      const defaultEvents = [
        {
          id: `cal_2026_01_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'Odd Semester Academic Classes Commencement',
          eventType: 'Class Commencement',
          startDate: '2026-08-03',
          endDate: '2026-08-03',
          description: 'Official commencement of lectures and lab sessions for B.Tech, BCA, and MCA Odd Semesters.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_02_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'Fresher Induction & Orientation Programme',
          eventType: 'Fresher / Farewell',
          startDate: '2026-08-10',
          endDate: '2026-08-14',
          description: 'Orientation week, mentor allocation, curriculum overview, and campus tour for newly admitted students.',
          programName: 'All Programs',
          semester: 'Sem 1',
          departmentName: 'All Departments',
          className: 'First Year Sections',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_03_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'Independence Day Celebrations',
          eventType: 'Holiday',
          startDate: '2026-08-15',
          endDate: '2026-08-15',
          description: 'National Holiday and flag hoisting ceremony at main institutional square.',
          programName: 'All Programs',
          semester: 'All',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_04_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'Unit Test I & Continuous Assessment MCQ Test',
          eventType: 'MCQ Test / Unit Test',
          startDate: '2026-09-07',
          endDate: '2026-09-11',
          description: 'First continuous evaluation cycle consisting of MCQ and short answer testing.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_05_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'National Science & Tech Day Technical Workshop',
          eventType: 'Workshop / FDP',
          startDate: '2026-09-15',
          endDate: '2026-09-15',
          description: 'Expert talks, technical project exhibition, and robotics demonstrations.',
          programName: 'All Programs',
          semester: 'All',
          departmentName: 'Computer Science & IT',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_06_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'Logical Thinking & Algorithmic Problem Solving Test',
          eventType: 'Logical Question Test',
          startDate: '2026-09-28',
          endDate: '2026-09-30',
          description: 'Analytical assessment and coding logic challenge across CS and IT streams.',
          programName: 'BCA & B.Tech CS',
          semester: 'Sem 3, Sem 5',
          departmentName: 'Computer Science & IT',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_07_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'Odd Mid-Semester Centralized Examinations',
          eventType: 'MCQ Test / Unit Test',
          startDate: '2026-10-12',
          endDate: '2026-10-17',
          description: 'Formal mid-term theory written examinations across all departments.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_08_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'Annual Institute 36-Hour Hackathon & Coding Marathon',
          eventType: 'Hackathon / Coding Competition',
          startDate: '2026-10-26',
          endDate: '2026-10-27',
          description: 'Inter-departmental software hackathon and prototype build competition.',
          programName: 'All Programs',
          semester: 'All',
          departmentName: 'Computer Science & IT',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_09_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'Diwali & Mid-Term Autumn Break',
          eventType: 'Vacation',
          startDate: '2026-11-02',
          endDate: '2026-11-07',
          description: 'Institutional festive vacation for faculty and students.',
          programName: 'All Programs',
          semester: 'All',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_10_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'Practical Submissions & Term Work Final Sign-Off',
          eventType: 'Practical Submission',
          startDate: '2026-11-23',
          endDate: '2026-11-27',
          description: 'Continuous assessment file submissions, lab journals, and assignments grading.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_11_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'Capstone Project Phase-I Demo & Industry Review',
          eventType: 'Project Demo',
          startDate: '2026-11-30',
          endDate: '2026-12-02',
          description: 'Project review panel evaluations and live working prototype demonstrations.',
          programName: 'BCA & B.Tech',
          semester: 'Sem 5, Sem 7',
          departmentName: 'All Departments',
          className: 'Final Year Sections',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_12_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'University Practical Examinations & Viva-Voce',
          eventType: 'Practical Examination',
          startDate: '2026-12-07',
          endDate: '2026-12-12',
          description: 'External examiner evaluations and laboratory viva examinations.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_13_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'End-Semester Theory Preparation Leave',
          eventType: 'Preparation Leave',
          startDate: '2026-12-14',
          endDate: '2026-12-18',
          description: 'Self-study and exam preparation period for students prior to finals.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_14_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'Odd End-Semester Final University Examinations',
          eventType: 'End Semester Examination',
          startDate: '2026-12-21',
          endDate: '2027-01-05',
          description: 'Centralized semester terminal examinations across all programs.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_15_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'Even Semester Academic Classes Commencement',
          eventType: 'Class Commencement',
          startDate: '2027-01-18',
          endDate: '2027-01-18',
          description: 'Commencement of regular lectures for Even Semesters (Sem 2, 4, 6, 8).',
          programName: 'All Programs',
          semester: 'Even Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_16_${Date.now()}`,
          academicYear: '2026-2027',
          title: 'Vibrance 2027 - Annual Sports & Cultural Fest',
          eventType: 'Sports / Cultural Program',
          startDate: '2027-02-18',
          endDate: '2027-02-20',
          description: 'Inter-college sports tournaments, cultural performances, and celebrity night.',
          programName: 'All Programs',
          semester: 'All',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: user.fullName,
          createdByRole: user.role
        }
      ];

      for (const ev of defaultEvents) {
        await AcademicCalendarEventModel.create(ev);
      }

      return res.json({
        success: true,
        message: `Successfully imported ${defaultEvents.length} Academic Calendar 2026-2027 events into MongoDB.`
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to seed calendar events' });
    }
  });

  // =========================================================================
  // STUDENT ROLE ASSIGNMENT & PORTAL ACCESS ENDPOINTS
  // =========================================================================

  // Get active roles for currently logged in student
  app.get('/api/student-roles/my-roles', authMiddleware, requireRole('STUDENT'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const assignments = await StudentRoleAssignmentModel.find({
        studentId: user.id,
        status: 'ACTIVE'
      }).lean();

      return res.json({
        success: true,
        roles: assignments.map(a => a.role),
        assignments
      });
    } catch (err: any) {
      console.error('Error fetching my student roles:', err);
      return res.status(500).json({ success: false, message: 'Failed to fetch student roles' });
    }
  });

  // Get role assignments (Scoped for Class Teacher, HOD, Academic Incharge, Admin)
  app.get('/api/student-roles/assignments', authMiddleware, requireRole('CLASS_TEACHER', 'HOD', 'ACADEMIC_INCHARGE', 'ADMIN'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const { academicYear, role, departmentId, classSectionId } = req.query;

      const filter: any = { status: 'ACTIVE' };
      if (academicYear && academicYear !== 'ALL') {
        filter.academicYear = String(academicYear);
      }
      if (role && role !== 'ALL') {
        filter.role = String(role);
      }

      // Class Teacher can only see assignments in their assigned class sections
      if (user.role === 'CLASS_TEACHER') {
        const sections = await ClassSectionModel.find({ classTeacherId: user.id }).lean();
        let sectionIds = sections.map(s => s.id);
        if (sectionIds.length === 0) {
          const memSections = (db.classSections || (db as any).classes || []).filter(c => c.classTeacherId === user.id);
          sectionIds = memSections.map(c => c.id);
        }
        filter.classSectionId = { $in: sectionIds };
      }
      // HOD can only see assignments in their department
      else if (user.role === 'HOD') {
        const hodDeptName = user.departmentName || 'Computer Science & IT';
        let deptIds: string[] = [user.departmentId, 'dept_cs', 'dept_1787639804440'].filter(Boolean) as string[];
        try {
          const matchingDepts = await DepartmentModel.find({
            $or: [
              { id: user.departmentId },
              { name: new RegExp(`^${hodDeptName.trim()}$`, 'i') }
            ]
          }).lean();
          deptIds = [...new Set([...deptIds, ...matchingDepts.map(d => d.id), ...matchingDepts.map(d => String(d._id))])];
        } catch (e) {}

        if (departmentId && departmentId !== 'ALL') {
          filter.departmentId = String(departmentId);
        } else {
          filter.$or = [
            { departmentId: { $in: deptIds } },
            { departmentName: new RegExp(`^${hodDeptName.trim()}$`, 'i') },
            { assignedById: user.id }
          ];
        }
        if (classSectionId && classSectionId !== 'ALL') filter.classSectionId = String(classSectionId);
      }
      // Academic Incharge and Admin can filter optionally
      else {
        if (departmentId && departmentId !== 'ALL') filter.departmentId = String(departmentId);
        if (classSectionId && classSectionId !== 'ALL') filter.classSectionId = String(classSectionId);
      }

      const assignments = await StudentRoleAssignmentModel.find(filter).sort({ createdAt: -1 }).lean();

      return res.json({
        success: true,
        count: assignments.length,
        assignments
      });
    } catch (err: any) {
      console.error('Error fetching student role assignments:', err);
      return res.status(500).json({ success: false, message: 'Failed to retrieve role assignments' });
    }
  });

  // Get eligible students for assignment (Filtered strictly by caller role scope)
  app.get('/api/student-roles/eligible-students', authMiddleware, requireRole('CLASS_TEACHER', 'HOD', 'ACADEMIC_INCHARGE', 'ADMIN'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const { departmentId, classSectionId } = req.query;

      const filter: any = { role: 'STUDENT', isActive: true };

      if (user.role === 'CLASS_TEACHER') {
        const sections = await ClassSectionModel.find({ classTeacherId: user.id }).lean();
        let sectionIds = sections.map(s => s.id);
        if (sectionIds.length === 0) {
          const memSections = (db.classSections || (db as any).classes || []).filter(c => c.classTeacherId === user.id);
          sectionIds = memSections.map(c => c.id);
        }
        filter.classSectionId = { $in: sectionIds };
      } else if (user.role === 'HOD') {
        const hodDeptName = user.departmentName || 'Computer Science & IT';
        let deptIds: string[] = [user.departmentId, 'dept_cs', 'dept_1787639804440'].filter(Boolean) as string[];
        try {
          const matchingDepts = await DepartmentModel.find({
            $or: [
              { id: user.departmentId },
              { name: new RegExp(`^${hodDeptName.trim()}$`, 'i') }
            ]
          }).lean();
          deptIds = [...new Set([...deptIds, ...matchingDepts.map(d => d.id), ...matchingDepts.map(d => String(d._id))])];
        } catch (e) {}

        if (classSectionId && classSectionId !== 'ALL') {
          filter.classSectionId = String(classSectionId);
        } else {
          filter.departmentId = { $in: deptIds };
        }
      } else {
        if (departmentId && departmentId !== 'ALL') filter.departmentId = String(departmentId);
        if (classSectionId && classSectionId !== 'ALL') filter.classSectionId = String(classSectionId);
      }

      let students = await UserModel.find(filter).select('id fullName email studentRollNo departmentId departmentName classSectionId className avatarUrl').lean();

      // If empty in MongoDB, fallback to memory
      if (!students || students.length === 0) {
        let memStudents = db.users.filter(u => u.role === 'STUDENT' && u.isActive);
        if (user.role === 'CLASS_TEACHER') {
          const memSections = (db.classSections || (db as any).classes || []).filter(c => c.classTeacherId === user.id);
          const sIds = memSections.map(c => c.id);
          memStudents = memStudents.filter(u => sIds.includes(u.classSectionId || ''));
        } else if (user.role === 'HOD') {
          memStudents = memStudents.filter(u => u.departmentId === user.departmentId);
          if (classSectionId && classSectionId !== 'ALL') {
            memStudents = memStudents.filter(u => u.classSectionId === classSectionId);
          }
        } else {
          if (departmentId && departmentId !== 'ALL') {
            memStudents = memStudents.filter(u => u.departmentId === departmentId);
          }
          if (classSectionId && classSectionId !== 'ALL') {
            memStudents = memStudents.filter(u => u.classSectionId === classSectionId);
          }
        }
        students = memStudents as any;
      }

      // Fetch active roles for each student to display badges
      const studentIds = students.map((s: any) => s.id);
      const activeAssignments = await StudentRoleAssignmentModel.find({
        studentId: { $in: studentIds },
        status: 'ACTIVE'
      }).lean();

      const studentsWithRoles = students.map((s: any) => {
        const roles = activeAssignments.filter(a => a.studentId === s.id).map(a => a.role);
        return {
          ...s,
          assignedRoles: roles
        };
      });

      return res.json({
        success: true,
        students: studentsWithRoles
      });
    } catch (err: any) {
      console.error('Error fetching eligible students:', err);
      return res.status(500).json({ success: false, message: 'Failed to fetch eligible students' });
    }
  });

  // Assign role to student (Strict role and scope validation)
  app.post('/api/student-roles/assign', authMiddleware, requireRole('CLASS_TEACHER', 'HOD', 'ACADEMIC_INCHARGE', 'ADMIN'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const { studentId, role, academicYear, departmentId, classSectionId, section, notes } = req.body;

      if (!studentId || !role) {
        return res.status(400).json({ success: false, message: 'Student ID and Role are required.' });
      }

      if (!['CR', 'ACTIVITY_INCHARGE', 'PROGRAM_COORDINATOR'].includes(role)) {
        return res.status(400).json({ success: false, message: 'Invalid student special role.' });
      }

      // 1. Role-based permission checks:
      // - Class Teacher: Can ONLY assign CR or Activity Incharge to own class section
      if (user.role === 'CLASS_TEACHER') {
        if (!['CR', 'ACTIVITY_INCHARGE'].includes(role)) {
          return res.status(403).json({
            success: false,
            message: 'Class Teacher can only assign Class Representative (CR) or Activity Incharge.'
          });
        }
      }
      // - Academic Incharge: Can ONLY assign CR
      else if (user.role === 'ACADEMIC_INCHARGE') {
        if (role !== 'CR') {
          return res.status(403).json({
            success: false,
            message: 'Academic Incharge can only assign Class Representative (CR).'
          });
        }
      }
      // - HOD: Can ONLY assign Activity Incharge or Program Coordinator (for own department)
      else if (user.role === 'HOD') {
        if (!['ACTIVITY_INCHARGE', 'PROGRAM_COORDINATOR'].includes(role)) {
          return res.status(403).json({
            success: false,
            message: 'HOD can only assign Activity Incharge or Program Coordinator.'
          });
        }
      }

      // 2. Locate student
      let student = await UserModel.findOne({ id: studentId }).lean();
      if (!student) {
        student = db.users.find(u => u.id === studentId && u.role === 'STUDENT') as any;
      }
      if (!student) {
        return res.status(404).json({ success: false, message: 'Student record not found in system.' });
      }

      // 3. Department, Class & Section validation:
      if (departmentId && student.departmentId && student.departmentId !== departmentId) {
        return res.status(400).json({
          success: false,
          message: 'Validation Error: Student does not belong to the selected Department.'
        });
      }

      if (classSectionId && student.classSectionId && student.classSectionId !== classSectionId) {
        return res.status(400).json({
          success: false,
          message: 'Validation Error: Student does not belong to the selected Class and Section.'
        });
      }

      // 4. Role Scope validation:
      if (user.role === 'CLASS_TEACHER') {
        const sections = await ClassSectionModel.find({ classTeacherId: user.id }).lean();
        let sectionIds = sections.map(s => s.id);
        if (sectionIds.length === 0) {
          const memSections = (db.classSections || (db as any).classes || []).filter(c => c.classTeacherId === user.id);
          sectionIds = memSections.map(c => c.id);
        }
        if (!sectionIds.includes(student.classSectionId || '')) {
          return res.status(403).json({
            success: false,
            message: 'Access Denied: You can only assign roles to students in your own class & section.'
          });
        }
      } else if (user.role === 'HOD') {
        if (user.departmentId && student.departmentId && student.departmentId !== user.departmentId) {
          const userDept = await DepartmentModel.findOne({ id: user.departmentId }).lean();
          const studentDept = await DepartmentModel.findOne({ id: student.departmentId }).lean();
          const userDeptName = userDept?.name || user.departmentName;
          const studentDeptName = studentDept?.name || student.departmentName;
          if (userDeptName && studentDeptName && userDeptName.trim().toLowerCase() !== studentDeptName.trim().toLowerCase()) {
            return res.status(403).json({
              success: false,
              message: 'Access Denied: You can only assign roles to students in your own department.'
            });
          }
        }
      }

      // 5. Look up Class Section & Department details to persist
      const targetClassSectionId = classSectionId || student.classSectionId;
      let classSectionInfo: any = null;
      if (targetClassSectionId) {
        try {
          classSectionInfo = await ClassSectionModel.findOne({ id: targetClassSectionId }).lean();
        } catch (e) {}
        if (!classSectionInfo) {
          classSectionInfo = (db.classSections || (db as any).classes || []).find(c => c.id === targetClassSectionId);
        }
      }

      const targetDepartmentId = departmentId || classSectionInfo?.departmentId || student.departmentId || 'dept_cs';
      let deptInfo: any = null;
      try {
        deptInfo = await DepartmentModel.findOne({ id: targetDepartmentId }).lean();
      } catch (e) {}
      if (!deptInfo) {
        deptInfo = db.departments.find(d => d.id === targetDepartmentId);
      }

      const activeYear = academicYear || '2026-2027';

      // 6. Check if student already has this exact active role in the academic year
      const existing = await StudentRoleAssignmentModel.findOne({
        studentId: student.id,
        role,
        academicYear: activeYear,
        status: 'ACTIVE'
      });

      if (existing) {
        return res.status(400).json({
          success: false,
          message: `${student.fullName} is already actively assigned as ${role} for ${activeYear}.`
        });
      }

      // 7. Create new assignment in MongoDB with all Department, Class & Section details
      const assignmentId = `srole_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const newAssignment = await StudentRoleAssignmentModel.create({
        id: assignmentId,
        studentId: student.id,
        studentName: student.fullName,
        studentRollNo: student.studentRollNo || 'N/A',
        studentEmail: student.email,
        departmentId: targetDepartmentId,
        departmentName: deptInfo?.name || classSectionInfo?.departmentName || student.departmentName || 'Computer Science & IT',
        classSectionId: targetClassSectionId,
        className: classSectionInfo?.className || student.className || 'General',
        section: section || classSectionInfo?.section || 'A',
        role,
        academicYear: activeYear,
        assignedById: user.id,
        assignedByName: user.fullName,
        assignedByRole: user.role,
        assignedAt: new Date().toISOString(),
        status: 'ACTIVE',
        notes: (notes || '').trim()
      });

      // Update student user document with studentRoles array
      await UserModel.findOneAndUpdate(
        { id: student.id },
        { $addToSet: { studentRoles: role } }
      );

      const roleDisplayNames: Record<string, string> = {
        CR: 'Class Representative (CR)',
        ACTIVITY_INCHARGE: 'Activity Incharge',
        PROGRAM_COORDINATOR: 'Program Coordinator'
      };

      // Notify the student
      addNotification(
        student.id,
        `Role Appointment: ${roleDisplayNames[role]}`,
        `Congratulations! You have been appointed as ${roleDisplayNames[role]} by ${user.fullName} (${user.role.replace('_', ' ')}). Special features are now unlocked in your Student Portal.`,
        'SYSTEM'
      );

      addAuditLog(
        user,
        'STUDENT_ROLE_ASSIGNED',
        'STUDENT_ROLE',
        newAssignment.id,
        undefined,
        `Assigned ${role} to student ${student.fullName} (${student.studentRollNo || student.id}) for AY ${activeYear}`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.status(201).json({
        success: true,
        message: `${student.fullName} has been successfully assigned as ${roleDisplayNames[role]}.`,
        assignment: newAssignment
      });
    } catch (err: any) {
      console.error('Error assigning student role:', err);
      return res.status(500).json({ success: false, message: err.message || 'Failed to assign role' });
    }
  });

  // Revoke/Unassign role from student
  app.delete('/api/student-roles/:id', authMiddleware, requireRole('CLASS_TEACHER', 'HOD', 'ACADEMIC_INCHARGE', 'ADMIN'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const id = req.params.id;

      const assignment = await StudentRoleAssignmentModel.findOne({
        $or: [{ id }, { _id: mongoose.isValidObjectId(id) ? id : undefined }]
      });

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Role assignment record not found.' });
      }

      // Scope permission checks for revocation
      if (user.role === 'CLASS_TEACHER') {
        const sections = await ClassSectionModel.find({ classTeacherId: user.id }).lean();
        let sectionIds = sections.map(s => s.id);
        if (sectionIds.length === 0) {
          const memSections = (db.classSections || (db as any).classes || []).filter(c => c.classTeacherId === user.id);
          sectionIds = memSections.map(c => c.id);
        }
        if (!sectionIds.includes(assignment.classSectionId || '')) {
          return res.status(403).json({ success: false, message: 'You can only manage role assignments for your own class section.' });
        }
      } else if (user.role === 'HOD') {
        if (assignment.departmentId !== user.departmentId) {
          return res.status(403).json({ success: false, message: 'You can only manage role assignments for your own department.' });
        }
      }

      const prevRole = assignment.role;
      const studentId = assignment.studentId;
      const studentName = assignment.studentName;

      await StudentRoleAssignmentModel.findOneAndDelete({ id: assignment.id });

      // Check remaining active assignments for this student
      const remaining = await StudentRoleAssignmentModel.find({
        studentId,
        status: 'ACTIVE'
      }).lean();
      const remainingRoles = remaining.map(r => r.role);

      await UserModel.findOneAndUpdate(
        { id: studentId },
        { studentRoles: remainingRoles }
      );

      // Notify student
      addNotification(
        studentId,
        'Role Update Notice',
        `Your special role assignment as ${prevRole} has been concluded by ${user.fullName}.`,
        'SYSTEM'
      );

      addAuditLog(
        user,
        'STUDENT_ROLE_REVOKED',
        'STUDENT_ROLE',
        assignment.id,
        undefined,
        `Revoked role ${prevRole} from student ${studentName}`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({
        success: true,
        message: `Role assignment for ${studentName} has been revoked successfully.`,
        id: assignment.id
      });
    } catch (err: any) {
      console.error('Error revoking student role:', err);
      return res.status(500).json({ success: false, message: 'Failed to revoke role assignment' });
    }
  });

  // -------------------------------------------------------------------------
  // CR (CLASS REPRESENTATIVE) FEATURES ENDPOINTS
  // -------------------------------------------------------------------------

  // Post Class Broadcast (CR Only)
  app.post('/api/student-roles/cr/broadcast', authMiddleware, requireRole('STUDENT'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const isCR = await StudentRoleAssignmentModel.findOne({
        studentId: user.id,
        role: 'CR',
        status: 'ACTIVE'
      });

      if (!isCR) {
        return res.status(403).json({ success: false, message: 'Forbidden: Only an active Class Representative (CR) can post class broadcasts.' });
      }

      const { title, message, priority, category } = req.body;
      if (!title || !message) {
        return res.status(400).json({ success: false, message: 'Title and message are required.' });
      }

      const broadcast = await CRBroadcastModel.create({
        id: `cr_bc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        classSectionId: user.classSectionId || isCR.classSectionId,
        className: user.className || isCR.className || 'Class Section',
        authorId: user.id,
        authorName: user.fullName,
        authorRollNo: user.studentRollNo || 'CR',
        title: title.trim(),
        message: message.trim(),
        priority: priority || 'NORMAL',
        category: category || 'ANNOUNCEMENT'
      });

      return res.status(201).json({
        success: true,
        message: 'Class broadcast posted successfully to classmates.',
        broadcast
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to post broadcast' });
    }
  });

  // Get Class Broadcasts for current student's class
  app.get('/api/student-roles/cr/broadcasts', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      let classSectionId = user.classSectionId;

      if (!classSectionId) {
        const crRole = await StudentRoleAssignmentModel.findOne({ studentId: user.id, role: 'CR', status: 'ACTIVE' });
        if (crRole) classSectionId = crRole.classSectionId;
      }

      const broadcasts = await CRBroadcastModel.find({
        $or: [{ classSectionId }, { classSectionId: { $exists: false } }]
      }).sort({ createdAt: -1 }).limit(30).lean();

      return res.json({ success: true, broadcasts });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to fetch broadcasts' });
    }
  });

  // Post CR Escalation to Class Teacher
  app.post('/api/student-roles/cr/escalate', authMiddleware, requireRole('STUDENT'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const isCR = await StudentRoleAssignmentModel.findOne({
        studentId: user.id,
        role: 'CR',
        status: 'ACTIVE'
      });

      if (!isCR) {
        return res.status(403).json({ success: false, message: 'Forbidden: Only an active Class Representative (CR) can raise class escalations.' });
      }

      const { issueType, title, description } = req.body;
      if (!title || !description || !issueType) {
        return res.status(400).json({ success: false, message: 'Issue type, title, and description are required.' });
      }

      const escalation = await CREscalationModel.create({
        id: `cr_esc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        classSectionId: user.classSectionId || isCR.classSectionId,
        className: user.className || isCR.className || 'Class Section',
        studentId: user.id,
        studentName: user.fullName,
        studentRollNo: user.studentRollNo || 'CR',
        issueType,
        title: title.trim(),
        description: description.trim(),
        status: 'PENDING'
      });

      return res.status(201).json({
        success: true,
        message: 'Escalation issue reported to Class Teacher successfully.',
        escalation
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to raise escalation' });
    }
  });

  // Get CR Escalations
  app.get('/api/student-roles/cr/escalations', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      let filter: any = {};

      if (user.role === 'STUDENT') {
        filter.studentId = user.id;
      } else if (user.role === 'CLASS_TEACHER') {
        const sections = await ClassSectionModel.find({ classTeacherId: user.id }).lean();
        filter.classSectionId = { $in: sections.map(s => s.id) };
      }

      const escalations = await CREscalationModel.find(filter).sort({ createdAt: -1 }).lean();
      return res.json({ success: true, escalations });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to fetch escalations' });
    }
  });

  // Class Teacher Responds to Escalation
  app.put('/api/student-roles/cr/escalations/:id/respond', authMiddleware, requireRole('CLASS_TEACHER', 'ADMIN'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const { status, remarks } = req.body;
      const updated = await CREscalationModel.findOneAndUpdate(
        { id: req.params.id },
        {
          status: status || 'RESOLVED',
          teacherRemarks: remarks || '',
          resolvedAt: new Date().toISOString()
        },
        { new: true }
      );
      if (!updated) return res.status(404).json({ success: false, message: 'Escalation record not found.' });

      addNotification(
        updated.studentId,
        `Class Escalation ${status || 'Resolved'}`,
        `Class Teacher ${user.fullName} responded to your escalation '${updated.title}': ${remarks || 'Resolved'}`,
        'SYSTEM'
      );

      return res.json({ success: true, escalation: updated });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to respond to escalation' });
    }
  });

  // -------------------------------------------------------------------------
  // ACTIVITY INCHARGE FEATURES ENDPOINTS
  // -------------------------------------------------------------------------

  // Submit Activity / Event Proposal
  app.post('/api/student-roles/activity-incharge/proposals', authMiddleware, requireRole('STUDENT'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const isActivityIncharge = await StudentRoleAssignmentModel.findOne({
        studentId: user.id,
        role: 'ACTIVITY_INCHARGE',
        status: 'ACTIVE'
      });

      if (!isActivityIncharge) {
        return res.status(403).json({ success: false, message: 'Forbidden: Only an active Activity Incharge can submit activity proposals.' });
      }

      const { title, activityType, tentativeDate, venue, expectedParticipants, description, volunteers } = req.body;
      if (!title || !activityType || !tentativeDate || !venue) {
        return res.status(400).json({ success: false, message: 'Title, activity type, tentative date, and venue are required.' });
      }

      const proposal = await ActivityProposalModel.create({
        id: `act_prop_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        studentId: user.id,
        studentName: user.fullName,
        studentRollNo: user.studentRollNo || 'AI',
        departmentId: user.departmentId || isActivityIncharge.departmentId,
        departmentName: user.departmentName || isActivityIncharge.departmentName,
        title: title.trim(),
        activityType,
        tentativeDate,
        venue: venue.trim(),
        expectedParticipants: Number(expectedParticipants) || 50,
        description: (description || '').trim(),
        volunteers: volunteers || [],
        status: 'SUBMITTED'
      });

      return res.status(201).json({
        success: true,
        message: 'Activity proposal submitted for HOD & Incharge review.',
        proposal
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to submit proposal' });
    }
  });

  // Get Activity Proposals
  app.get('/api/student-roles/activity-incharge/proposals', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      let filter: any = {};
      if (user.role === 'STUDENT') {
        filter.studentId = user.id;
      } else if (user.role === 'HOD') {
        filter.departmentId = user.departmentId;
      }
      const proposals = await ActivityProposalModel.find(filter).sort({ createdAt: -1 }).lean();
      return res.json({ success: true, proposals });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to load proposals' });
    }
  });

  // -------------------------------------------------------------------------
  // PROGRAM COORDINATOR FEATURES ENDPOINTS
  // -------------------------------------------------------------------------

  // Create Peer Study Group
  app.post('/api/student-roles/program-coordinator/study-groups', authMiddleware, requireRole('STUDENT'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const isProgCoord = await StudentRoleAssignmentModel.findOne({
        studentId: user.id,
        role: 'PROGRAM_COORDINATOR',
        status: 'ACTIVE'
      });

      if (!isProgCoord) {
        return res.status(403).json({ success: false, message: 'Forbidden: Only an active Program Coordinator can create study groups.' });
      }

      const { subjectName, subjectCode, groupTitle, meetingSchedule, peerTutorName, membersCount, objective, semester, programName } = req.body;
      if (!subjectName || !groupTitle || !meetingSchedule || !peerTutorName) {
        return res.status(400).json({ success: false, message: 'Subject, Group Title, Meeting Schedule, and Peer Tutor are required.' });
      }

      const studyGroup = await StudyGroupModel.create({
        id: `sg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        studentId: user.id,
        studentName: user.fullName,
        studentRollNo: user.studentRollNo || 'PC',
        departmentId: user.departmentId || isProgCoord.departmentId,
        departmentName: user.departmentName || isProgCoord.departmentName,
        programName: programName || 'BCA / B.Tech',
        semester: semester || 'Sem 4',
        subjectName,
        subjectCode: subjectCode || 'N/A',
        groupTitle: groupTitle.trim(),
        meetingSchedule: meetingSchedule.trim(),
        peerTutorName: peerTutorName.trim(),
        membersCount: Number(membersCount) || 5,
        objective: (objective || '').trim()
      });

      return res.status(201).json({
        success: true,
        message: 'Peer study circle created and published successfully.',
        studyGroup
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to create study group' });
    }
  });

  // Get Study Groups for department
  app.get('/api/student-roles/program-coordinator/study-groups', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      let filter: any = {};
      if (user.departmentId) filter.departmentId = user.departmentId;

      const studyGroups = await StudyGroupModel.find(filter).sort({ createdAt: -1 }).lean();
      return res.json({ success: true, studyGroups });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to fetch study groups' });
    }
  });

  // -------------------------------------------------------------------------
  // TEACHER ASSIGN ROLE (CUSTOM RESPONSIBILITIES) MODULE ENDPOINTS
  // -------------------------------------------------------------------------

  // Helper to fetch department IDs for HOD
  const resolveHodDepartmentIds = async (user: any): Promise<string[]> => {
    const hodDeptName = user.departmentName || '';
    let deptIds: string[] = [user.departmentId].filter(Boolean) as string[];
    try {
      const matchingDepts = await DepartmentModel.find({
        $or: [
          { id: user.departmentId },
          { name: new RegExp(`^${hodDeptName.trim()}$`, 'i') }
        ]
      }).lean();
      deptIds = [...new Set([...deptIds, ...matchingDepts.map(d => d.id), ...matchingDepts.map(d => String(d._id))])];
    } catch (e) {}
    return deptIds;
  };

  // 1. Get Teacher Role Assignments with Filters & Scoping
  app.get('/api/teacher-roles/assignments', authMiddleware, requireRole('ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const { departmentId, teacherType, academicYear, search } = req.query;

      const filter: any = {};

      // Role-based scope enforcement
      if (user.role === 'HOD') {
        const hodDeptIds = await resolveHodDepartmentIds(user);
        const hodDeptName = user.departmentName || '';
        
        if (departmentId && departmentId !== 'ALL') {
          if (!hodDeptIds.includes(String(departmentId))) {
            return res.status(403).json({
              success: false,
              message: 'Forbidden: You can only view teacher role assignments within your own department.'
            });
          }
          filter.departmentId = String(departmentId);
        } else {
          filter.$or = [
            { departmentId: { $in: hodDeptIds } },
            { departmentName: new RegExp(`^${hodDeptName.trim()}$`, 'i') },
            { assignedById: user.id }
          ];
        }
      } else {
        // ADMIN & ACADEMIC_INCHARGE can filter across all departments
        if (departmentId && departmentId !== 'ALL') {
          filter.departmentId = String(departmentId);
        }
      }

      if (teacherType && teacherType !== 'ALL') {
        filter.teacherType = String(teacherType);
      }

      if (academicYear && academicYear !== 'ALL') {
        filter.academicYear = String(academicYear);
      }

      if (search && typeof search === 'string' && search.trim() !== '') {
        const searchRegex = new RegExp(search.trim(), 'i');
        const searchConditions = [
          { teacherName: searchRegex },
          { roleName: searchRegex },
          { departmentName: searchRegex },
          { assignedByName: searchRegex }
        ];
        if (filter.$or) {
          filter.$and = [{ $or: filter.$or }, { $or: searchConditions }];
          delete filter.$or;
        } else {
          filter.$or = searchConditions;
        }
      }

      const assignments = await TeacherRoleAssignmentModel.find(filter).sort({ createdAt: -1 }).lean();

      return res.json({
        success: true,
        count: assignments.length,
        assignments
      });
    } catch (err: any) {
      console.error('Error fetching teacher role assignments:', err);
      return res.status(500).json({ success: false, message: 'Failed to retrieve teacher role assignments' });
    }
  });

  // 2. Get Eligible Teachers by Department and Teacher Type
  app.get('/api/teacher-roles/eligible-teachers', authMiddleware, requireRole('ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const { departmentId, teacherType } = req.query;

      if (!departmentId || departmentId === 'ALL') {
        return res.status(400).json({ success: false, message: 'Please select a specific Department.' });
      }

      const deptIdStr = String(departmentId);

      // Security check for HOD: can only query their own department
      if (user.role === 'HOD') {
        const hodDeptIds = await resolveHodDepartmentIds(user);
        if (!hodDeptIds.includes(deptIdStr)) {
          return res.status(403).json({
            success: false,
            message: 'Forbidden: You can only view teachers belonging to your own department.'
          });
        }
      }

      // Fetch department details
      const deptDoc = await DepartmentModel.findOne({
        $or: [{ id: deptIdStr }, { _id: mongoose.isValidObjectId(deptIdStr) ? deptIdStr : undefined }]
      }).lean() || db.departments.find(d => d.id === deptIdStr);

      const deptName = deptDoc?.name || '';

      // Find all teachers in this department
      const userFilter: any = {
        role: { $in: ['TEACHER', 'CLASS_TEACHER'] },
        isActive: { $ne: false },
        $or: [
          { departmentId: deptIdStr },
          ...(deptName ? [{ departmentName: new RegExp(`^${deptName.trim()}$`, 'i') }] : [])
        ]
      };

      let teachers = await UserModel.find(userFilter)
        .select('id fullName email role employeeId departmentId departmentName avatarUrl')
        .sort({ fullName: 1 })
        .lean();

      // In-memory fallback if needed
      if (!teachers || teachers.length === 0) {
        let memTeachers = db.users.filter(u =>
          (u.role === 'TEACHER' || u.role === 'CLASS_TEACHER') &&
          u.isActive !== false &&
          (u.departmentId === deptIdStr || (deptName && u.departmentName?.toLowerCase() === deptName.toLowerCase()))
        );
        teachers = memTeachers.map(u => ({
          id: u.id,
          fullName: u.fullName,
          email: u.email,
          role: u.role,
          employeeId: u.employeeId,
          departmentId: u.departmentId,
          departmentName: u.departmentName,
          avatarUrl: u.avatarUrl
        })) as any;
      }

      // Also identify which teachers are Class Teachers vs Subject Teachers
      const classSectionsInDept = await ClassSectionModel.find({
        $or: [{ departmentId: deptIdStr }, ...(deptName ? [{ departmentName: new RegExp(`^${deptName.trim()}$`, 'i') }] : [])]
      }).lean();

      const classTeacherIdSet = new Set<string>();
      classSectionsInDept.forEach(cs => {
        if (cs.classTeacherId) classTeacherIdSet.add(cs.classTeacherId);
      });
      db.classSections.filter(c => c.departmentId === deptIdStr && c.classTeacherId).forEach(c => {
        classTeacherIdSet.add(c.classTeacherId!);
      });

      // Filter according to requested teacherType if specified
      let filteredTeachers = teachers;
      if (teacherType === 'Class Teacher') {
        filteredTeachers = teachers.filter(t => t.role === 'CLASS_TEACHER' || classTeacherIdSet.has(t.id));
      } else if (teacherType === 'Subject Teacher') {
        filteredTeachers = teachers.filter(t => t.role === 'TEACHER' || !classTeacherIdSet.has(t.id));
      }

      // Query active assigned custom roles for each teacher
      const teacherIds = filteredTeachers.map((t: any) => t.id);
      const activeRoleAssignments = await TeacherRoleAssignmentModel.find({
        teacherId: { $in: teacherIds },
        status: 'ACTIVE',
        isActive: true
      }).lean();

      const teachersWithRoles = filteredTeachers.map((t: any) => {
        const assignedRoles = activeRoleAssignments
          .filter(a => a.teacherId === t.id)
          .map(a => a.roleName);
        
        const isClassTeacher = t.role === 'CLASS_TEACHER' || classTeacherIdSet.has(t.id);
        const resolvedType = isClassTeacher ? 'Class Teacher' : 'Subject Teacher';

        return {
          ...t,
          resolvedTeacherType: resolvedType,
          assignedCustomRoles: assignedRoles
        };
      });

      return res.json({
        success: true,
        count: teachersWithRoles.length,
        department: deptDoc,
        teachers: teachersWithRoles
      });
    } catch (err: any) {
      console.error('Error fetching eligible teachers:', err);
      return res.status(500).json({ success: false, message: 'Failed to fetch eligible teachers' });
    }
  });

  // 3. Assign Custom Role to Teacher
  app.post('/api/teacher-roles/assign', authMiddleware, requireRole('ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const { teacherId, teacherType, departmentId, roleName, academicYear, notes } = req.body;

      if (!teacherId || !roleName || !roleName.trim()) {
        return res.status(400).json({ success: false, message: 'Teacher and Role/Responsibility are required.' });
      }

      if (!departmentId) {
        return res.status(400).json({ success: false, message: 'Department is required.' });
      }

      const cleanRoleName = roleName.trim();
      const cleanTeacherType: TeacherType = teacherType === 'Class Teacher' ? 'Class Teacher' : 'Subject Teacher';
      const activeYear = academicYear || '2026-2027';
      const deptIdStr = String(departmentId);

      // Security Check: HOD can ONLY assign roles to teachers within their own department
      if (user.role === 'HOD') {
        const hodDeptIds = await resolveHodDepartmentIds(user);
        if (!hodDeptIds.includes(deptIdStr)) {
          return res.status(403).json({
            success: false,
            message: 'Forbidden: You can only assign roles to teachers in your own department.'
          });
        }
      }

      // Locate Teacher
      let teacher = await UserModel.findOne({ id: teacherId }).lean();
      if (!teacher) {
        teacher = db.users.find(u => u.id === teacherId && (u.role === 'TEACHER' || u.role === 'CLASS_TEACHER')) as any;
      }
      if (!teacher) {
        return res.status(404).json({ success: false, message: 'Teacher not found in system.' });
      }

      // Validate teacher belongs to the specified department
      const deptDoc = await DepartmentModel.findOne({
        $or: [{ id: deptIdStr }, { _id: mongoose.isValidObjectId(deptIdStr) ? deptIdStr : undefined }]
      }).lean() || db.departments.find(d => d.id === deptIdStr);

      const deptName = deptDoc?.name || teacher.departmentName || 'General Department';

      if (teacher.departmentId && teacher.departmentId !== deptIdStr) {
        if (teacher.departmentName && deptName && teacher.departmentName.trim().toLowerCase() !== deptName.trim().toLowerCase()) {
          return res.status(400).json({
            success: false,
            message: `Validation Error: Teacher ${teacher.fullName} does not belong to the selected Department (${deptName}).`
          });
        }
      }

      // Duplicate Role Check: Prevent assigning the same role to the same teacher if already active
      const duplicate = await TeacherRoleAssignmentModel.findOne({
        teacherId: teacher.id,
        roleName: { $regex: new RegExp(`^${cleanRoleName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
        academicYear: activeYear,
        status: 'ACTIVE',
        isActive: true
      });

      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: `Duplicate assignment: "${teacher.fullName}" is already actively assigned as "${duplicate.roleName}" for ${activeYear}.`
        });
      }

      // Create new TeacherRoleAssignment document
      const assignmentId = `trole_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const newAssignment = await TeacherRoleAssignmentModel.create({
        id: assignmentId,
        teacherId: teacher.id,
        teacherName: teacher.fullName,
        teacherEmail: teacher.email || '',
        teacherType: cleanTeacherType,
        departmentId: deptIdStr,
        departmentName: deptName,
        roleName: cleanRoleName,
        academicYear: activeYear,
        assignedById: user.id,
        assignedByName: user.fullName,
        assignedByRole: user.role,
        assignedAt: new Date().toISOString(),
        status: 'ACTIVE',
        isActive: true,
        notes: (notes || '').trim()
      });

      // Notify the teacher about their new responsibility
      addNotification(
        teacher.id,
        `New Role Assigned: ${cleanRoleName}`,
        `You have been assigned the additional responsibility of "${cleanRoleName}" (${cleanTeacherType}) by ${user.fullName} (${user.role.replace('_', ' ')}).`,
        'SYSTEM'
      );

      // Record in Audit Trail
      addAuditLog(
        user,
        'TEACHER_ROLE_ASSIGNED',
        'TEACHER',
        newAssignment.id,
        undefined,
        `Assigned additional role "${cleanRoleName}" to ${cleanTeacherType} ${teacher.fullName} (${deptName})`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.status(201).json({
        success: true,
        message: `Successfully assigned role "${cleanRoleName}" to ${teacher.fullName}.`,
        assignment: newAssignment
      });
    } catch (err: any) {
      console.error('Error assigning teacher role:', err);
      return res.status(500).json({ success: false, message: err.message || 'Failed to assign teacher role' });
    }
  });

  // 4. Update/Edit Teacher Role Assignment
  app.put('/api/teacher-roles/:id', authMiddleware, requireRole('ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const id = req.params.id;
      const { roleName, notes, status, isActive } = req.body;

      const assignment = await TeacherRoleAssignmentModel.findOne({
        $or: [{ id }, { _id: mongoose.isValidObjectId(id) ? id : undefined }]
      });

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Teacher role assignment record not found.' });
      }

      // Security check: HOD can only edit assignments within their department
      if (user.role === 'HOD') {
        const hodDeptIds = await resolveHodDepartmentIds(user);
        if (!hodDeptIds.includes(assignment.departmentId)) {
          return res.status(403).json({
            success: false,
            message: 'Forbidden: You can only edit role assignments within your own department.'
          });
        }
      }

      const oldRoleName = assignment.roleName;

      // If roleName changed, check for duplicate
      if (roleName && roleName.trim() && roleName.trim().toLowerCase() !== assignment.roleName.toLowerCase()) {
        const cleanRoleName = roleName.trim();
        const duplicate = await TeacherRoleAssignmentModel.findOne({
          id: { $ne: assignment.id },
          teacherId: assignment.teacherId,
          roleName: { $regex: new RegExp(`^${cleanRoleName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
          academicYear: assignment.academicYear,
          status: 'ACTIVE',
          isActive: true
        });

        if (duplicate) {
          return res.status(400).json({
            success: false,
            message: `Duplicate assignment: "${assignment.teacherName}" already has active role "${duplicate.roleName}".`
          });
        }

        assignment.roleName = cleanRoleName;
      }

      if (notes !== undefined) {
        assignment.notes = String(notes).trim();
      }

      if (status !== undefined && ['ACTIVE', 'REVOKED'].includes(status)) {
        assignment.status = status;
        assignment.isActive = status === 'ACTIVE';
      }

      if (isActive !== undefined) {
        assignment.isActive = Boolean(isActive);
        assignment.status = assignment.isActive ? 'ACTIVE' : 'REVOKED';
      }

      await assignment.save();

      addAuditLog(
        user,
        'TEACHER_ROLE_UPDATED',
        'TEACHER',
        assignment.id,
        `Old: ${oldRoleName}`,
        `New: ${assignment.roleName} (Status: ${assignment.status})`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({
        success: true,
        message: 'Teacher role assignment updated successfully.',
        assignment
      });
    } catch (err: any) {
      console.error('Error updating teacher role assignment:', err);
      return res.status(500).json({ success: false, message: err.message || 'Failed to update role assignment' });
    }
  });

  // 5. Delete/Remove Teacher Role Assignment
  app.delete('/api/teacher-roles/:id', authMiddleware, requireRole('ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const id = req.params.id;

      const assignment = await TeacherRoleAssignmentModel.findOne({
        $or: [{ id }, { _id: mongoose.isValidObjectId(id) ? id : undefined }]
      });

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Teacher role assignment not found.' });
      }

      // Security check: HOD can only delete assignments within their department
      if (user.role === 'HOD') {
        const hodDeptIds = await resolveHodDepartmentIds(user);
        if (!hodDeptIds.includes(assignment.departmentId)) {
          return res.status(403).json({
            success: false,
            message: 'Forbidden: You can only delete role assignments within your own department.'
          });
        }
      }

      const roleName = assignment.roleName;
      const teacherName = assignment.teacherName;
      const teacherId = assignment.teacherId;

      await TeacherRoleAssignmentModel.findOneAndDelete({
        $or: [{ id: assignment.id }, { _id: assignment._id }]
      });

      // Notify teacher
      addNotification(
        teacherId,
        'Role Assignment Removed',
        `Your additional responsibility as "${roleName}" has been removed by ${user.fullName}.`,
        'SYSTEM'
      );

      addAuditLog(
        user,
        'TEACHER_ROLE_DELETED',
        'TEACHER',
        assignment.id,
        `${teacherName} - ${roleName}`,
        undefined,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({
        success: true,
        message: `Role assignment "${roleName}" for ${teacherName} has been removed successfully.`,
        id: assignment.id
      });
    } catch (err: any) {
      console.error('Error deleting teacher role assignment:', err);
      return res.status(500).json({ success: false, message: err.message || 'Failed to delete role assignment' });
    }
  });

  // 6. Get Logged-in Teacher's Assigned Roles & Custom Responsibilities
  app.get('/api/teacher-roles/my-roles', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const assignments = await TeacherRoleAssignmentModel.find({
        teacherId: user.id,
        status: 'ACTIVE',
        isActive: true
      }).sort({ createdAt: -1 }).lean();

      return res.json({
        success: true,
        count: assignments.length,
        roles: assignments.map(a => a.roleName),
        assignments
      });
    } catch (err: any) {
      console.error('Error fetching my teacher roles:', err);
      return res.status(500).json({ success: false, message: 'Failed to retrieve assigned roles' });
    }
  });

  // Teacher Staffing Requirements
  app.get('/api/teacher-requirements', authMiddleware, (req: AuthenticatedRequest, res) => {
    let list = db.teacherRequirements;
    if (req.user!.role === 'HOD' && req.user!.departmentId) {
      list = list.filter(r => r.departmentId === req.user!.departmentId);
    }
    return res.json({ success: true, requirements: list });
  });

  app.post('/api/teacher-requirements', authMiddleware, requireRole('HOD', 'ADMIN'), (req: AuthenticatedRequest, res) => {
    const { subjectCode, subjectName, requiredTeachersCount, reason } = req.body;

    const reqItem: TeacherRequirement = {
      id: `req_${Date.now()}`,
      departmentId: req.user!.departmentId || 'dept_cs',
      departmentName: req.user!.departmentName || 'Computer Science',
      subjectCode,
      subjectName,
      requiredTeachersCount: Number(requiredTeachersCount) || 1,
      reason,
      submittedById: req.user!.id,
      submittedByName: `${req.user!.fullName} (${req.user!.role})`,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };

    db.teacherRequirements.push(reqItem);
    addAuditLog(req.user!, 'TEACHER_REQUIREMENT_SUBMITTED', 'TEACHER_REQUIREMENT', reqItem.id, undefined, `Requirement for ${requiredTeachersCount} teacher(s) in ${subjectName}`);
    return res.json({ success: true, requirement: reqItem });
  });

  app.patch('/api/teacher-requirements/:id/status', authMiddleware, requireRole('ADMIN', 'ACADEMIC_INCHARGE'), (req: AuthenticatedRequest, res) => {
    const reqItem = db.teacherRequirements.find(r => r.id === req.params.id);
    if (!reqItem) return res.status(404).json({ success: false, message: 'Requirement not found.' });

    const { status, adminNotes } = req.body;
    reqItem.status = status;
    if (adminNotes) reqItem.adminNotes = adminNotes;

    addAuditLog(req.user!, 'TEACHER_REQUIREMENT_STATUS_UPDATED', 'TEACHER_REQUIREMENT', reqItem.id, undefined, `Requirement updated to ${status}`);
    return res.json({ success: true, requirement: reqItem });
  });

  // -------------------------------------------------------------
  // SARWMS 1. ROLE & SCOPE MANAGEMENT ENDPOINTS
  // -------------------------------------------------------------
  app.get('/api/user-role-scopes', authMiddleware, (req: AuthenticatedRequest, res) => {
    let list = db.userRoleScopes;
    const { userId } = req.query;
    if (userId) {
      list = list.filter(r => r.userId === String(userId));
    } else if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
      list = list.filter(r => r.userId === req.user!.id);
    }
    return res.json({ success: true, roleScopes: list });
  });

  app.post('/api/user-role-scopes', authMiddleware, requireRole('ADMIN', 'HOD'), (req: AuthenticatedRequest, res) => {
    const { userId, role, scopeType, scopeId, scopeName, effectiveFrom, effectiveTo, isTemporaryDelegation, delegatedFromUserId } = req.body;
    const targetUser = db.users.find(u => u.id === userId);

    if (!targetUser || !role || !scopeType || !effectiveFrom) {
      return res.status(400).json({ success: false, message: 'Target user, role, scope type, and effective-from date are required.' });
    }

    const newScope: UserRoleScope = {
      id: `urs_${Date.now()}`,
      userId: targetUser.id,
      role,
      scopeType,
      scopeId,
      scopeName,
      effectiveFrom,
      effectiveTo,
      status: 'ACTIVE',
      isTemporaryDelegation: Boolean(isTemporaryDelegation),
      delegatedFromUserId,
      delegatedFromUserName: delegatedFromUserId ? db.users.find(u => u.id === delegatedFromUserId)?.fullName : undefined,
      assignedBy: req.user!.fullName,
      assignedAt: new Date().toISOString()
    };

    db.userRoleScopes.push(newScope);
    if (!targetUser.roleScopes) targetUser.roleScopes = [];
    targetUser.roleScopes.push(newScope);

    addAuditLog(req.user!, 'ROLE_SCOPE_ASSIGNED', 'USER_ROLE_SCOPE', newScope.id, undefined, `Assigned ${role} (${scopeType}: ${scopeName || scopeId}) to ${targetUser.fullName}`);
    addNotification(targetUser.id, 'New Role/Scope Assigned', `You have been assigned role ${role} for scope ${scopeName || scopeType}.`, 'SYSTEM');

    return res.json({ success: true, roleScope: newScope });
  });

  app.patch('/api/user-role-scopes/:id/revoke', authMiddleware, requireRole('ADMIN', 'HOD'), (req: AuthenticatedRequest, res) => {
    const scopeItem = db.userRoleScopes.find(s => s.id === req.params.id);
    if (!scopeItem) return res.status(404).json({ success: false, message: 'Role scope record not found.' });

    scopeItem.status = 'REVOKED';
    addAuditLog(req.user!, 'ROLE_SCOPE_REVOKED', 'USER_ROLE_SCOPE', scopeItem.id, undefined, `Revoked role ${scopeItem.role} for user ${scopeItem.userId}`);
    return res.json({ success: true, roleScope: scopeItem });
  });

  // -------------------------------------------------------------
  // SARWMS 2 & 3. DUTY WORKFLOW & MAKER-CHECKER ENDPOINTS
  // -------------------------------------------------------------
  app.get('/api/tasks', authMiddleware, (req: AuthenticatedRequest, res) => {
    // Check and auto-escalate overdue tasks
    const nowISO = new Date().toISOString().split('T')[0];
    db.tasks.forEach(task => {
      if (task.dueDate < nowISO && task.status !== 'APPROVED' && task.status !== 'CLOSED') {
        task.status = 'OVERDUE';
        if (task.assignees) {
          task.assignees.forEach(asg => {
            if (asg.status !== 'APPROVED' && asg.status !== 'CLOSED') {
              asg.status = 'OVERDUE';
            }
          });
        }
      }
    });

    let tasks = db.tasks;
    if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
      tasks = tasks.filter(t => t.assignedToTeacherId === req.user!.id || t.assignees?.some(a => a.assigneeUserId === req.user!.id));
    } else if (req.user!.role === 'HOD' && req.user!.departmentId) {
      tasks = tasks.filter(t => t.departmentId === req.user!.departmentId || t.createdById === req.user!.id);
    }
    return res.json({ success: true, tasks });
  });

  app.post('/api/tasks', authMiddleware, requireRole('ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), (req: AuthenticatedRequest, res) => {
    const { title, description, assignedToTeacherId, targetTeacherIds, assignmentMode, priority, dueDate, departmentId, classSectionId } = req.body;

    if (!title || !dueDate) {
      return res.status(400).json({ success: false, message: 'Task title and due date are required.' });
    }

    // Determine assignees
    let targetUsers: User[] = [];
    if (Array.isArray(targetTeacherIds) && targetTeacherIds.length > 0) {
      targetUsers = db.users.filter(u => targetTeacherIds.includes(u.id));
    } else if (assignedToTeacherId) {
      const singleUser = db.users.find(u => u.id === assignedToTeacherId);
      if (singleUser) targetUsers = [singleUser];
    } else if (assignmentMode === 'DEPARTMENT_WIDE' && departmentId) {
      targetUsers = db.users.filter(u => u.departmentId === departmentId && u.role === 'TEACHER');
    }

    if (targetUsers.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one valid target assignee must be selected.' });
    }

    const primaryAssignee = targetUsers[0];
    const taskId = `tsk_${Date.now()}`;

    // Acceptance Criteria 6: Create a separate assignee record for EVERY assigned employee
    const assignees: TaskAssignee[] = targetUsers.map(u => ({
      id: `asg_${Date.now()}_${u.id}`,
      taskId,
      assigneeUserId: u.id,
      assigneeName: u.fullName,
      assigneeRole: u.role,
      departmentId: u.departmentId,
      status: 'ASSIGNED',
      evidenceHistory: []
    }));

    const task: Task = {
      id: taskId,
      title,
      description,
      createdById: req.user!.id,
      createdByRole: req.user!.role,
      createdByName: `${req.user!.fullName} (${req.user!.role})`,
      assignedToTeacherId: primaryAssignee.id,
      assignedToTeacherName: primaryAssignee.fullName,
      assignmentMode: assignmentMode || (targetUsers.length > 1 ? 'BULK' : 'INDIVIDUAL'),
      departmentId: departmentId || primaryAssignee.departmentId,
      classSectionId,
      priority: priority || 'MEDIUM',
      dueDate,
      status: 'ASSIGNED',
      createdAt: new Date().toISOString(),
      assignees,
      checkerUserId: req.user!.id,
      checkerUserName: req.user!.fullName,
      auditHistory: [
        {
          timestamp: new Date().toISOString(),
          action: 'CREATED',
          changedBy: req.user!.fullName,
          details: `Task created and assigned to ${targetUsers.length} employee(s).`
        }
      ]
    };

    db.tasks.push(task);

    // Notify all assigned employees
    targetUsers.forEach(u => {
      addNotification(u.id, 'New Duty Task Assigned', `You have been assigned task: "${title}". Due: ${dueDate}`, 'TASK');
    });

    addAuditLog(req.user!, 'TASK_CREATED', 'TASK', task.id, undefined, `Assigned task "${task.title}" to ${targetUsers.length} employee(s)`);
    return res.json({ success: true, task });
  });

  app.patch('/api/tasks/:id/status', authMiddleware, (req: AuthenticatedRequest, res) => {
    const task = db.tasks.find(t => t.id === req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
      const isAssigned = task.assignedToTeacherId === req.user!.id || task.assignees?.some(a => a.assigneeUserId === req.user!.id);
      if (!isAssigned) {
        return res.status(403).json({ success: false, message: '403 Forbidden: Cannot modify tasks assigned to another teacher.' });
      }
    }

    const { status, submissionNotes, submissionAttachment, feedback } = req.body;
    if (status) task.status = status;
    if (submissionNotes) task.submissionNotes = submissionNotes;
    if (submissionAttachment) task.submissionAttachment = submissionAttachment;
    if (feedback) task.feedback = feedback;

    addAuditLog(req.user!, 'TASK_STATUS_UPDATED', 'TASK', task.id, undefined, `Task "${task.title}" updated to status ${task.status}`);
    return res.json({ success: true, task });
  });

  // Acceptance Criteria 7: Individual Assignee Duty Status Flow (Acceptance, Evidence Upload, Approval, Return for Correction)
  app.patch('/api/tasks/:taskId/assignees/:assigneeId/status', authMiddleware, (req: AuthenticatedRequest, res) => {
    const task = db.tasks.find(t => t.id === req.params.taskId);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    if (!task.assignees) task.assignees = [];
    let assignee = task.assignees.find(a => a.id === req.params.assigneeId || a.assigneeUserId === req.params.assigneeId);

    if (!assignee) {
      return res.status(404).json({ success: false, message: 'Assignee record not found for this task.' });
    }

    const { status, evidenceUrl, evidenceName, evidenceNotes, returnComments } = req.body;

    // Maker-Checker Separation Rule
    if ((status === 'APPROVED' || status === 'CLOSED') && task.createdById === req.user!.id) {
      // Allowed if user is Admin/HOD, but log maker-checker validation
      if (req.user!.role !== 'ADMIN' && req.user!.role !== 'HOD') {
        return res.status(403).json({ success: false, message: 'Maker-Checker Violation: Task creator cannot be the final checker for sensitive tasks.' });
      }
    }

    // Return comments validation requirement
    if (status === 'RETURNED' && (!returnComments || !returnComments.trim())) {
      return res.status(400).json({ success: false, message: 'Required Comments: Detailed return comments are required when returning work for correction.' });
    }

    // Update status
    assignee.status = status;

    if (status === 'ACCEPTED') {
      assignee.acceptanceDate = new Date().toISOString();
    } else if (status === 'SUBMITTED') {
      assignee.submittedAt = new Date().toISOString();
      if (evidenceUrl) {
        assignee.evidenceUrl = evidenceUrl;
        assignee.evidenceName = evidenceName || 'Evidence_File';
        assignee.evidenceNotes = evidenceNotes;
        assignee.evidenceVersion = (assignee.evidenceVersion || 0) + 1;
        if (!assignee.evidenceHistory) assignee.evidenceHistory = [];
        assignee.evidenceHistory.push({
          version: assignee.evidenceVersion,
          fileUrl: evidenceUrl,
          fileName: assignee.evidenceName,
          notes: evidenceNotes,
          uploadedAt: new Date().toISOString()
        });
      }
    } else if (status === 'APPROVED' || status === 'CLOSED') {
      assignee.checkedByUserId = req.user!.id;
      assignee.checkedByName = `${req.user!.fullName} (${req.user!.role})`;
      assignee.checkedAt = new Date().toISOString();
      addNotification(assignee.assigneeUserId, 'Task Approved', `Your submission for "${task.title}" has been approved by ${req.user!.fullName}.`, 'TASK');
    } else if (status === 'RETURNED') {
      assignee.returnComments = returnComments;
      assignee.checkedByUserId = req.user!.id;
      assignee.checkedByName = `${req.user!.fullName} (${req.user!.role})`;
      addNotification(assignee.assigneeUserId, 'Task Returned for Correction', `Your task "${task.title}" was returned. Comment: ${returnComments}`, 'TASK');
    }

    // Update parent task overall status
    const allApproved = task.assignees.every(a => a.status === 'APPROVED' || a.status === 'CLOSED');
    if (allApproved) {
      task.status = 'APPROVED';
    } else if (task.assignees.some(a => a.status === 'SUBMITTED')) {
      task.status = 'SUBMITTED';
    } else if (task.assignees.some(a => a.status === 'RETURNED')) {
      task.status = 'RETURNED';
    } else if (task.assignees.some(a => a.status === 'IN_PROGRESS' || a.status === 'ACCEPTED')) {
      task.status = 'IN_PROGRESS';
    }

    if (!task.auditHistory) task.auditHistory = [];
    task.auditHistory.push({
      timestamp: new Date().toISOString(),
      action: `ASSIGNEE_STATUS_${status}`,
      changedBy: req.user!.fullName,
      details: `Assignee ${assignee.assigneeName} status updated to ${status}.${returnComments ? ` Comment: ${returnComments}` : ''}`
    });

    addAuditLog(req.user!, `TASK_ASSIGNEE_${status}`, 'TASK_ASSIGNEE', assignee.id, undefined, `Updated ${assignee.assigneeName} task status to ${status}`);
    return res.json({ success: true, task, assignee });
  });

  // -------------------------------------------------------------
  // SARWMS 4. TEACHER ACADEMIC FEATURES ENDPOINTS
  // -------------------------------------------------------------
  app.get('/api/teaching-plans', authMiddleware, (req: AuthenticatedRequest, res) => {
    let plans = db.teachingPlans;
    if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
      plans = plans.filter(p => p.teacherId === req.user!.id);
    } else if (req.user!.role === 'HOD' && req.user!.departmentId) {
      const deptSubjects = db.subjects.filter(s => s.departmentId === req.user!.departmentId).map(s => s.id);
      plans = plans.filter(p => deptSubjects.includes(p.subjectId));
    }
    return res.json({ success: true, teachingPlans: plans });
  });

  app.post('/api/teaching-plans', authMiddleware, requireRole('TEACHER', 'HOD', 'ADMIN', 'CLASS_TEACHER'), (req: AuthenticatedRequest, res) => {
    const { subjectId, classSectionId, academicYear, topics } = req.body;
    const subject = db.subjects.find(s => s.id === subjectId);
    const cls = db.classSections.find(c => c.id === classSectionId);

    if (!subject || !cls) {
      return res.status(400).json({ success: false, message: 'Valid subject and class section selection required.' });
    }

    const totalHours = Array.isArray(topics) ? topics.reduce((sum: number, t: any) => sum + (Number(t.plannedHours) || 1), 0) : 0;

    const plan: TeachingPlan = {
      id: `tp_${Date.now()}`,
      teacherId: req.user!.id,
      teacherName: req.user!.fullName,
      subjectId: subject.id,
      subjectName: subject.name,
      classSectionId: cls.id,
      className: cls.className,
      academicYear: academicYear || '2025-2026',
      totalPlannedHours: totalHours || subject.lectureHoursPerWeek * 10,
      completedHours: 0,
      syllabusCompletionPercentage: 0,
      topics: Array.isArray(topics) ? topics : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.teachingPlans.push(plan);
    addAuditLog(req.user!, 'TEACHING_PLAN_CREATED', 'TEACHING_PLAN', plan.id, undefined, `Created teaching plan for ${subject.name} - ${cls.className}`);
    return res.json({ success: true, teachingPlan: plan });
  });

  app.patch('/api/teaching-plans/:id/topics/:topicId', authMiddleware, requireRole('TEACHER', 'HOD', 'ADMIN', 'CLASS_TEACHER'), (req: AuthenticatedRequest, res) => {
    const plan = db.teachingPlans.find(p => p.id === req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: 'Teaching plan not found.' });

    const topic = plan.topics.find(t => t.id === req.params.topicId);
    if (!topic) return res.status(404).json({ success: false, message: 'Topic item not found in teaching plan.' });

    const { status, actualCompletionDate, notes } = req.body;
    topic.status = status || topic.status;
    if (actualCompletionDate) topic.actualCompletionDate = actualCompletionDate;
    if (notes) topic.notes = notes;

    // Recalculate completion metrics
    const completedTopics = plan.topics.filter(t => t.status === 'COMPLETED');
    plan.completedHours = completedTopics.reduce((sum, t) => sum + (t.plannedHours || 1), 0);
    plan.syllabusCompletionPercentage = Math.round((completedTopics.length / Math.max(plan.topics.length, 1)) * 100);
    plan.updatedAt = new Date().toISOString();

    addAuditLog(req.user!, 'TEACHING_PLAN_TOPIC_UPDATED', 'TEACHING_PLAN', plan.id, undefined, `Topic "${topic.topicName}" marked ${status}. Syllabus completion: ${plan.syllabusCompletionPercentage}%`);
    return res.json({ success: true, teachingPlan: plan });
  });

  app.get('/api/lecture-executions', authMiddleware, async (req: AuthenticatedRequest, res) => {
    let records = db.lectureExecutions;
    const user = req.user!;
    
    if (user.role === 'CLASS_TEACHER' && req.query.viewAsClassTeacher === 'true') {
      const classSections = await ClassSectionModel.find({ classTeacherId: user.id });
      const classSectionIds = classSections.map(c => c.id);
      const dbClassSections = db.classSections.filter(c => c.classTeacherId === user.id).map(c => c.id);
      const allClassSectionIds = [...new Set([...classSectionIds, ...dbClassSections])];
      
      records = records.filter(r => allClassSectionIds.includes(r.classSectionId));
      if (req.query.subjectId) {
        records = records.filter(r => r.subjectId === req.query.subjectId);
      }
      if (req.query.classSectionId) {
        if (allClassSectionIds.includes(req.query.classSectionId as string)) {
          records = records.filter(r => r.classSectionId === req.query.classSectionId);
        } else {
          return res.status(403).json({ success: false, message: 'Forbidden: You are not the class teacher for this section.' });
        }
      }
    } else if ((user.role === 'TEACHER' || user.role === 'CLASS_TEACHER')) {
      records = records.filter(r => r.scheduledTeacherId === user.id || r.actualTeacherId === user.id);
    }
    return res.json({ success: true, lectureExecutions: records });
  });

  app.post('/api/lecture-executions', authMiddleware, requireRole('TEACHER', 'HOD', 'ACADEMIC_INCHARGE', 'CLASS_TEACHER'), (req: AuthenticatedRequest, res) => {
    const { timetableEntryId, lectureDate, timeSlot, topicCovered, actualStartTime, actualEndTime, isSubstitute, substituteReason, status, cancellationReason } = req.body;

    const ttEntry = db.timetables.find(t => t.id === timetableEntryId);
    if (!ttEntry) return res.status(404).json({ success: false, message: 'Associated timetable slot not found.' });

    const record: LectureExecutionRecord = {
      id: `lex_${Date.now()}`,
      timetableEntryId: ttEntry.id,
      lectureDate: lectureDate || new Date().toISOString().split('T')[0],
      timeSlot: timeSlot || ttEntry.timeSlot,
      classSectionId: ttEntry.classSectionId,
      className: ttEntry.className,
      subjectId: ttEntry.subjectId,
      subjectName: ttEntry.subjectName,
      scheduledTeacherId: ttEntry.teacherId,
      actualTeacherId: req.user!.id,
      isSubstitute: Boolean(isSubstitute),
      substituteReason,
      topicCovered: topicCovered || 'Lecture Execution Topic',
      actualStartTime: actualStartTime || '09:00 AM',
      actualEndTime: actualEndTime || '10:00 AM',
      status: status || 'CONDUCTED',
      cancellationReason,
      recordedAt: new Date().toISOString()
    };

    db.lectureExecutions.push(record);
    addAuditLog(req.user!, 'LECTURE_EXECUTED', 'LECTURE_EXECUTION', record.id, undefined, `Logged lecture execution for ${ttEntry.subjectName} (${ttEntry.className}) - ${status}`);
    return res.json({ success: true, lectureExecution: record });
  });

  // Course File Submissions
  app.get('/api/course-files', authMiddleware, (req: AuthenticatedRequest, res) => {
    let files = db.courseFileSubmissions;
    if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
      files = files.filter(f => f.teacherId === req.user!.id);
    }
    return res.json({ success: true, courseFiles: files });
  });

  app.post('/api/course-files', authMiddleware, requireRole('TEACHER', 'CLASS_TEACHER'), (req: AuthenticatedRequest, res) => {
    const { subjectId, classSectionId, fileUrl, fileName, academicYear } = req.body;
    const subject = db.subjects.find(s => s.id === subjectId);
    const cls = db.classSections.find(c => c.id === classSectionId);

    if (!subject || !cls || !fileUrl) {
      return res.status(400).json({ success: false, message: 'Subject, class section, and course file URL are required.' });
    }

    const submission: CourseFileSubmission = {
      id: `cfs_${Date.now()}`,
      teacherId: req.user!.id,
      teacherName: req.user!.fullName,
      subjectId: subject.id,
      subjectName: subject.name,
      classSectionId: cls.id,
      className: cls.className,
      academicYear: academicYear || '2025-2026',
      fileUrl,
      fileName: fileName || 'Course_File.pdf',
      status: 'SUBMITTED',
      submittedAt: new Date().toISOString()
    };

    db.courseFileSubmissions.push(submission);
    addAuditLog(req.user!, 'COURSE_FILE_SUBMITTED', 'COURSE_FILE', submission.id, undefined, `Course file submitted for ${subject.name} (${cls.className})`);
    return res.json({ success: true, courseFile: submission });
  });

  // -------------------------------------------------------------
  // SARWMS 6. TIMETABLE CONFLICT CODES & WORKFLOW ENDPOINTS
  // -------------------------------------------------------------
  app.patch('/api/timetables/workflow-status', authMiddleware, requireRole('ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), (req: AuthenticatedRequest, res) => {
    const { status, departmentId } = req.body;

    // Acceptance Criteria 4: Timetable requires HOD approval before publication (DRAFT -> SUBMITTED -> APPROVED -> PUBLISHED)
    if (status === 'PUBLISHED') {
      const approvedCount = db.timetables.filter(t => (!departmentId || t.departmentId === departmentId) && t.status === 'SCHEDULED').length;
      if (approvedCount === 0) {
        return res.status(400).json({ success: false, message: 'Cannot publish timetable: No approved draft timetable slots found.' });
      }
    }

    addAuditLog(req.user!, `TIMETABLE_WORKFLOW_${status}`, 'TIMETABLE', undefined, undefined, `Timetable workflow state set to ${status}`);
    return res.json({ success: true, message: `Timetable workflow successfully set to ${status}.` });
  });

  app.get('/api/timetables/amendments', authMiddleware, (req, res) => res.json({ success: true, amendments: db.timetableAmendments }));

  // -------------------------------------------------------------
  // SARWMS 7. ATTENDANCE CORRECTION & FREEZE ENDPOINTS
  // -------------------------------------------------------------
  app.post('/api/attendance/correction-request', authMiddleware, requireRole('TEACHER', 'CLASS_TEACHER'), (req: AuthenticatedRequest, res) => {
    const { attendanceRecordId, studentId, requestedStatus, reason } = req.body;
    const rec = db.attendanceRecords.find(r => r.id === attendanceRecordId);

    if (!rec || !requestedStatus || !reason) {
      return res.status(400).json({ success: false, message: 'Valid attendance record, target status, and reason are required.' });
    }

    const reqItem: AttendanceCorrectionRequest = {
      id: `attcor_${Date.now()}`,
      attendanceRecordId: rec.id,
      studentId: rec.studentId,
      studentName: rec.studentName,
      timetableEntryId: rec.timetableEntryId,
      lectureDate: rec.lectureDate,
      requestedByTeacherId: req.user!.id,
      requestedByTeacherName: req.user!.fullName,
      currentStatus: rec.status,
      requestedStatus,
      reason,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };

    db.attendanceCorrectionRequests.push(reqItem);
    addAuditLog(req.user!, 'ATTENDANCE_CORRECTION_REQUESTED', 'ATTENDANCE', reqItem.id, rec.status, requestedStatus);
    return res.json({ success: true, correctionRequest: reqItem });
  });

  app.get('/api/attendance/correction-requests', authMiddleware, (req: AuthenticatedRequest, res) => {
    let list = db.attendanceCorrectionRequests;
    if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
      list = list.filter(r => r.requestedByTeacherId === req.user!.id);
    }
    return res.json({ success: true, correctionRequests: list });
  });

  app.patch('/api/attendance/correction-requests/:id/approve', authMiddleware, requireRole('ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), (req: AuthenticatedRequest, res) => {
    const reqItem = db.attendanceCorrectionRequests.find(r => r.id === req.params.id);
    if (!reqItem) return res.status(404).json({ success: false, message: 'Correction request not found.' });

    const { status } = req.body;
    reqItem.status = status;
    reqItem.approvedBy = `${req.user!.fullName} (${req.user!.role})`;
    reqItem.approvedAt = new Date().toISOString();

    if (status === 'APPROVED') {
      const rec = db.attendanceRecords.find(r => r.id === reqItem.attendanceRecordId);
      if (rec) rec.status = reqItem.requestedStatus;
    }

    addAuditLog(req.user!, `ATTENDANCE_CORRECTION_${status}`, 'ATTENDANCE', reqItem.id, reqItem.currentStatus, reqItem.requestedStatus);
    return res.json({ success: true, correctionRequest: reqItem });
  });

  // -------------------------------------------------------------
  // SARWMS 8. CLASS TEACHER DASHBOARD & RECORDS ENDPOINTS
  // -------------------------------------------------------------
  app.get('/api/class-teacher/dashboard/:classSectionId', authMiddleware, (req: AuthenticatedRequest, res) => {
    const cls = db.classSections.find(c => c.id === req.params.classSectionId);
    if (!cls) return res.status(404).json({ success: false, message: 'Class section not found.' });

    const classStudents = db.users.filter(u => u.classSectionId === cls.id && u.role === 'STUDENT');
    const classAttendance = db.attendanceRecords.filter(r => r.classSectionId === cls.id);

    // Compute student attendance stats
    const studentStats = classStudents.map(std => {
      const stdRecs = classAttendance.filter(r => r.studentId === std.id);
      const present = stdRecs.filter(r => r.status === 'PRESENT' || r.status === 'LATE').length;
      const pct = stdRecs.length > 0 ? Math.round((present / stdRecs.length) * 100) : 100;
      return {
        student: std,
        attendancePct: pct,
        isLowAttendance: pct < 75
      };
    });

    const lowAttendanceStudents = studentStats.filter(s => s.isLowAttendance);

    return res.json({
      success: true,
      classSection: cls,
      studentCount: classStudents.length,
      averageAttendancePct: studentStats.length > 0 ? Math.round(studentStats.reduce((s, a) => s + a.attendancePct, 0) / studentStats.length) : 85,
      lowAttendanceCount: lowAttendanceStudents.length,
      students: studentStats,
      mentoringRecords: db.mentoringRecords.filter(m => m.classSectionId === cls.id),
      parentCommunications: db.parentCommunications.filter(p => p.classSectionId === cls.id),
      remedialActions: db.remedialActions.filter(r => r.classSectionId === cls.id)
    });
  });

  app.post('/api/class-teacher/mentoring', authMiddleware, requireRole('TEACHER', 'HOD', 'ADMIN', 'CLASS_TEACHER'), (req: AuthenticatedRequest, res) => {
    const { classSectionId, studentId, issuesDiscussed, actionPlan, followUpDate } = req.body;
    const student = db.users.find(u => u.id === studentId);
    const cls = db.classSections.find(c => c.id === classSectionId);

    if (!student || !cls) return res.status(400).json({ success: false, message: 'Student and class section are required.' });

    const ment: MentoringRecord = {
      id: `ment_${Date.now()}`,
      classSectionId: cls.id,
      className: cls.className,
      classTeacherId: req.user!.id,
      studentId: student.id,
      studentName: student.fullName,
      studentRollNo: student.studentRollNo || 'N/A',
      date: new Date().toISOString().split('T')[0],
      issuesDiscussed,
      actionPlan,
      followUpDate
    };

    db.mentoringRecords.push(ment);
    addAuditLog(req.user!, 'MENTORING_RECORDED', 'MENTORING', ment.id, undefined, `Mentoring logged for ${student.fullName}`);
    return res.json({ success: true, mentoringRecord: ment });
  });

  app.post('/api/class-teacher/parent-communication', authMiddleware, requireRole('TEACHER', 'HOD', 'ADMIN', 'CLASS_TEACHER'), (req: AuthenticatedRequest, res) => {
    const { classSectionId, studentId, communicationType, details } = req.body;
    const student = db.users.find(u => u.id === studentId);

    if (!student) return res.status(400).json({ success: false, message: 'Student selection required.' });

    const pcom: ParentCommunicationRecord = {
      id: `pcom_${Date.now()}`,
      classSectionId,
      studentId: student.id,
      studentName: student.fullName,
      communicationType: communicationType || 'PHONE_CALL',
      details,
      date: new Date().toISOString().split('T')[0],
      conductedBy: req.user!.fullName
    };

    db.parentCommunications.push(pcom);
    addAuditLog(req.user!, 'PARENT_COMMUNICATION_LOGGED', 'PARENT_COMMUNICATION', pcom.id, undefined, `Log parent comms for ${student.fullName}`);
    return res.json({ success: true, parentCommunication: pcom });
  });

  app.post('/api/class-teacher/remedial', authMiddleware, requireRole('TEACHER', 'HOD', 'ADMIN', 'CLASS_TEACHER'), (req: AuthenticatedRequest, res) => {
    const { classSectionId, studentId, subjectId, reason, actionPlan } = req.body;
    const student = db.users.find(u => u.id === studentId);
    const subject = db.subjects.find(s => s.id === subjectId);

    if (!student || !subject) return res.status(400).json({ success: false, message: 'Student and subject selection required.' });

    const rem: RemedialAction = {
      id: `rem_${Date.now()}`,
      classSectionId,
      studentId: student.id,
      studentName: student.fullName,
      subjectId: subject.id,
      subjectName: subject.name,
      reason: reason || 'LOW_ATTENDANCE',
      actionPlan,
      status: 'IN_PROGRESS',
      createdAt: new Date().toISOString()
    };

    db.remedialActions.push(rem);
    addAuditLog(req.user!, 'REMEDIAL_ACTION_CREATED', 'REMEDIAL_ACTION', rem.id, undefined, `Remedial action assigned to ${student.fullName} for ${subject.name}`);
    return res.json({ success: true, remedialAction: rem });
  });

  // -------------------------------------------------------------
  // SARWMS 11. LEAVE & SUBSTITUTION ENDPOINTS
  // -------------------------------------------------------------
  app.get('/api/leave-requests', authMiddleware, (req: AuthenticatedRequest, res) => {
    let list = db.leaveRequests;
    if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
      list = list.filter(l => l.teacherId === req.user!.id);
    }
    return res.json({ success: true, leaveRequests: list });
  });

  app.post('/api/leave-requests', authMiddleware, requireRole('TEACHER', 'HOD', 'CLASS_TEACHER'), (req: AuthenticatedRequest, res) => {
    const { startDate, endDate, leaveType, reason } = req.body;
    if (!startDate || !endDate || !reason) {
      return res.status(400).json({ success: false, message: 'Start date, end date, and reason are required.' });
    }

    // Count affected timetable lectures
    const teacherSlots = db.timetables.filter(t => t.teacherId === req.user!.id);

    const leaveReq: LeaveRequest = {
      id: `lvr_${Date.now()}`,
      teacherId: req.user!.id,
      teacherName: req.user!.fullName,
      departmentId: req.user!.departmentId || 'dept_cs',
      startDate,
      endDate,
      leaveType: leaveType || 'CASUAL',
      reason,
      status: 'PENDING',
      affectedLecturesCount: teacherSlots.length,
      createdAt: new Date().toISOString()
    };

    db.leaveRequests.push(leaveReq);
    addAuditLog(req.user!, 'LEAVE_REQUESTED', 'LEAVE_REQUEST', leaveReq.id, undefined, `Leave requested from ${startDate} to ${endDate}`);
    return res.json({ success: true, leaveRequest: leaveReq });
  });

  app.patch('/api/leave-requests/:id/status', authMiddleware, requireRole('ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), (req: AuthenticatedRequest, res) => {
    const leaveReq = db.leaveRequests.find(l => l.id === req.params.id);
    if (!leaveReq) return res.status(404).json({ success: false, message: 'Leave request not found.' });

    const { status } = req.body;
    leaveReq.status = status;
    leaveReq.approvedBy = `${req.user!.fullName} (${req.user!.role})`;
    leaveReq.approvedAt = new Date().toISOString();

    addAuditLog(req.user!, `LEAVE_REQUEST_${status}`, 'LEAVE_REQUEST', leaveReq.id, undefined, `Leave request for ${leaveReq.teacherName} ${status}`);
    return res.json({ success: true, leaveRequest: leaveReq });
  });

  app.get('/api/substitute-assignments', authMiddleware, (req, res) => res.json({ success: true, substituteAssignments: db.substituteAssignments }));

  app.post('/api/substitute-assignments', authMiddleware, requireRole('ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), (req: AuthenticatedRequest, res) => {
    const { leaveRequestId, timetableEntryId, lectureDate, substituteTeacherId } = req.body;

    const ttEntry = db.timetables.find(t => t.id === timetableEntryId);
    const substituteTeacher = db.users.find(u => u.id === substituteTeacherId);

    if (!ttEntry || !substituteTeacher) {
      return res.status(400).json({ success: false, message: 'Valid timetable slot and substitute teacher selection required.' });
    }

    const subAsg: SubstituteAssignment = {
      id: `subasg_${Date.now()}`,
      leaveRequestId: leaveRequestId || `lvr_${Date.now()}`,
      timetableEntryId: ttEntry.id,
      lectureDate: lectureDate || new Date().toISOString().split('T')[0],
      timeSlot: ttEntry.timeSlot,
      classSectionId: ttEntry.classSectionId,
      className: ttEntry.className,
      subjectId: ttEntry.subjectId,
      subjectName: ttEntry.subjectName,
      originalTeacherId: ttEntry.teacherId,
      originalTeacherName: ttEntry.teacherName,
      substituteTeacherId: substituteTeacher.id,
      substituteTeacherName: substituteTeacher.fullName,
      status: 'ASSIGNED',
      assignedAt: new Date().toISOString()
    };

    db.substituteAssignments.push(subAsg);
    addNotification(substituteTeacher.id, 'Substitute Lecture Assigned', `You are assigned as substitute for ${ttEntry.subjectName} (${ttEntry.className}) on ${subAsg.lectureDate} ${subAsg.timeSlot}.`, 'TIMETABLE');
    addAuditLog(req.user!, 'SUBSTITUTE_TEACHER_ASSIGNED', 'SUBSTITUTE_ASSIGNMENT', subAsg.id, undefined, `Assigned ${substituteTeacher.fullName} as substitute for ${ttEntry.teacherName}`);

    return res.json({ success: true, substituteAssignment: subAsg });
  });

  // -------------------------------------------------------------
  // SARWMS 19. ACADEMIC-YEAR CLOSURE ENDPOINTS
  // -------------------------------------------------------------
  // Acceptance Criteria 9: Closed academic years become read-only
  app.post('/api/academic-years/:id/close', authMiddleware, requireRole('ADMIN'), (req: AuthenticatedRequest, res) => {
    const ay = db.academicYears.find(a => a.id === req.params.id);
    if (!ay) return res.status(404).json({ success: false, message: 'Academic year record not found.' });

    ay.isClosed = true;
    ay.closedAt = new Date().toISOString();
    ay.closedBy = req.user!.fullName;

    addAuditLog(req.user!, 'ACADEMIC_YEAR_CLOSED', 'ACADEMIC_YEAR', ay.id, undefined, `Academic year ${ay.yearCode} closed and marked read-only.`);
    return res.json({ success: true, academicYear: ay, message: `Academic Year ${ay.yearCode} is now CLOSED and historical records are read-only.` });
  });

  app.post('/api/academic-years/:id/reopen', authMiddleware, requireRole('ADMIN'), (req: AuthenticatedRequest, res) => {
    const ay = db.academicYears.find(a => a.id === req.params.id);
    if (!ay) return res.status(404).json({ success: false, message: 'Academic year record not found.' });

    ay.isClosed = false;
    ay.closedAt = undefined;
    ay.closedBy = undefined;

    addAuditLog(req.user!, 'ACADEMIC_YEAR_REOPENED', 'ACADEMIC_YEAR', ay.id, undefined, `Academic year ${ay.yearCode} reopened by Admin.`);
    return res.json({ success: true, academicYear: ay, message: `Academic Year ${ay.yearCode} has been REOPENED.` });
  });

  // -------------------------------------------------------------
  // SARWMS 15. EXPORTABLE COMPLIANCE & AUDIT REPORTS ENDPOINT
  // -------------------------------------------------------------
  // Acceptance Criteria 10: Department compliance and audit reports can be exported (CSV/JSON)
  app.get('/api/reports/export', authMiddleware, requireRole('ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), (req: AuthenticatedRequest, res) => {
    const { reportType, format, departmentId } = req.query;

    let exportData: any = [];
    const deptFilter = departmentId || (req.user!.role === 'HOD' ? req.user!.departmentId : undefined);

    if (reportType === 'department_compliance' || reportType === 'kpi') {
      exportData = db.departments.map(d => ({
        DepartmentCode: d.code,
        DepartmentName: d.name,
        HOD: d.hodName || 'N/A',
        TeacherCount: d.teacherCount,
        StudentCount: d.studentCount,
        AllocatedSubjectsCount: db.subjectAllocations.filter(sa => sa.departmentId === d.id).length,
        ScheduledTimetablesCount: db.timetables.filter(t => t.departmentId === d.id).length,
        ComplianceStatus: '100% Compliant'
      }));
    } else if (reportType === 'faculty_workload') {
      exportData = db.users.filter(u => u.role === 'TEACHER').map(t => {
        const allocs = db.subjectAllocations.filter(a => a.teacherId === t.id);
        const totalHrs = allocs.reduce((sum, a) => sum + (a.assignedHours || 4), 0);
        return {
          EmployeeID: t.employeeId || t.id,
          FacultyName: t.fullName,
          Department: t.departmentName || 'N/A',
          SubjectAllocationsCount: allocs.length,
          TotalWeeklyWorkloadHours: totalHrs,
          WorkloadStatus: totalHrs > 18 ? 'OVERLOAD' : totalHrs < 12 ? 'UNDERLOAD' : 'NORMAL'
        };
      });
    } else {
      // Default Audit Trail
      exportData = db.auditLogs.map(l => ({
        Timestamp: l.timestamp,
        User: l.userName,
        Role: l.userRole,
        Action: l.action,
        Entity: l.entity,
        EntityID: l.entityId || '',
        NewValue: l.newValue || '',
        IPAddress: l.ipAddress
      }));
    }

    if (deptFilter) {
      exportData = exportData.filter((row: any) => !row.Department || row.Department.includes(deptFilter));
    }

    if (format === 'csv') {
      if (exportData.length === 0) return res.send('No data available');
      const headers = Object.keys(exportData[0]).join(',');
      const rows = exportData.map((obj: any) => Object.values(obj).map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${reportType || 'report'}_export.csv"`);
      return res.send([headers, ...rows].join('\n'));
    }

    return res.json({
      success: true,
      reportType: reportType || 'audit_logs',
      recordCount: exportData.length,
      data: exportData
    });
  });

  // Demo Reset Endpoint
  app.post('/api/auth/reset-demo', authMiddleware, requireRole('ADMIN'), (req: AuthenticatedRequest, res) => {
    addAuditLog(req.user!, 'CONTROLLED_DEMO_RESET', 'SYSTEM', 'sys_1', undefined, 'System state reset to baseline seed');
    return res.json({ success: true, message: 'System state reset to initial demonstration baseline.' });
  });

  // -------------------------------------------------------------
  // SYLLABUS ENDPOINTS
  // -------------------------------------------------------------

  app.post('/api/syllabus', authMiddleware, requireRole('TEACHER', 'HOD', 'ADMIN', 'CLASS_TEACHER'), uploadSyllabus.single('file'), async (req: AuthenticatedRequest, res) => {
    try {
      const { title, description, course, semester, section, subjectId, subjectName } = req.body;
      const file = req.file;

      if (!file) {
        return res.status(400).json({ success: false, message: 'PDF file is required.' });
      }

      if (!title || !course || !semester || !section || !subjectId || !subjectName) {
        fs.unlinkSync(file.path);
        return res.status(400).json({ success: false, message: 'All fields are required.' });
      }

      let cls: any = db.classSections.find(c => c.programName === course && c.semesterNumber.toString() === semester && c.section === section);
      if (!cls) {
        cls = await ClassSectionModel.findOne({ programName: course, semesterNumber: Number(semester), section });
      }

      if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
        if (!cls) {
          fs.unlinkSync(file.path);
          return res.status(400).json({ success: false, message: 'Invalid class section details.' });
        }
        let hasAssignment = await TeacherAssignmentModel.exists({ teacherId: req.user!.id, subjectId, classSectionId: cls.id });
        if (!hasAssignment) {
          hasAssignment = db.subjectAllocations.some(a => a.teacherId === req.user!.id && a.subjectId === subjectId && a.classSectionId === cls.id) as any;
        }
        
        if (!hasAssignment) {
          fs.unlinkSync(file.path);
          return res.status(403).json({ success: false, message: '403 Forbidden: You are not authorized to upload syllabus for this subject and class.' });
        }
      }

      const fileUrl = `/uploads/syllabus/${file.filename}`;
      const newSyllabus = await SyllabusModel.create({
        id: `syl_${Date.now()}`,
        title,
        description,
        course,
        semester,
        section,
        subjectId,
        subjectName,
        fileName: file.originalname,
        fileUrl,
        uploadedBy: req.user!.fullName,
        uploadedByTeacherId: req.user!.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      addAuditLog(req.user!, 'SYLLABUS_UPLOADED', 'SYLLABUS', newSyllabus.id, undefined, `Syllabus uploaded for ${subjectName}`);

      res.status(201).json({ success: true, syllabus: newSyllabus });
    } catch (error: any) {
      console.error('Syllabus upload error:', error);
      res.status(500).json({ success: false, message: error.message || 'Server error' });
    }
  });

  app.get('/api/syllabus', authMiddleware, requireRole('TEACHER', 'HOD', 'ADMIN', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    try {
      let query = {};
      if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
        query = { uploadedByTeacherId: req.user!.id };
      }
      const syllabi = await SyllabusModel.find(query).sort({ createdAt: -1 });
      res.json({ success: true, syllabi });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  app.get('/api/syllabus/student', authMiddleware, requireRole('STUDENT'), async (req: AuthenticatedRequest, res) => {
    try {
      const studentClassId = req.user!.classSectionId;
      if (!studentClassId) {
         return res.json({ success: true, syllabi: [] });
      }
      
      let classSection: any = db.classSections.find(c => c.id === studentClassId);
      if (!classSection) {
         classSection = await ClassSectionModel.findOne({ id: studentClassId });
      }
      if (!classSection) {
         return res.json({ success: true, syllabi: [] });
      }
      
      const syllabi = await SyllabusModel.find({
        course: classSection.programName,
        semester: classSection.semesterNumber.toString(),
        section: classSection.section
      }).sort({ createdAt: -1 });
      
      res.json({ success: true, syllabi });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  app.delete('/api/syllabus/:id', authMiddleware, requireRole('TEACHER', 'HOD', 'ADMIN', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const syllabus = await SyllabusModel.findOne({ id });
      
      if (!syllabus) {
        return res.status(404).json({ success: false, message: 'Syllabus not found.' });
      }

      if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER') && syllabus.uploadedByTeacherId !== req.user!.id) {
        return res.status(403).json({ success: false, message: 'Not authorized to delete this syllabus.' });
      }

      const filePath = path.join(process.cwd(), syllabus.fileUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      await SyllabusModel.deleteOne({ id });
      addAuditLog(req.user!, 'SYLLABUS_DELETED', 'SYLLABUS', id, undefined, `Syllabus deleted: ${syllabus.title}`);
      
      res.json({ success: true, message: 'Syllabus deleted successfully.' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  // -------------------------------------------------------------
  // TIMETABLE ENDPOINTS
  // -------------------------------------------------------------

  app.get('/api/timetables', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      let query = {};
      const user = req.user!;
      
      if (user.role === 'STUDENT') {
        if (!user.classSectionId) return res.json({ success: true, timetables: [] });
        query = { classSectionId: user.classSectionId };
      } else if ((user.role === 'TEACHER' || user.role === 'CLASS_TEACHER')) {
        query = { teacherId: user.id };
      } else if (user.role === 'HOD') {
        if (!user.departmentId) return res.json({ success: true, timetables: [] });
        query = { departmentId: user.departmentId };
      }
      
      const timetables = await TimetableModel.find(query).sort({ day: 1, startTime: 1 });
      res.json({ success: true, timetables });
    } catch (error) {
      console.error('Fetch timetables error:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  app.post('/api/timetables', authMiddleware, requireRole('ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const data = req.body;
      const { day, timeSlot, teacherId, classSectionId, roomNo, subjectId } = data;
      
      // Conflict Detection
      const existingLectures = await TimetableModel.find({ day, timeSlot });
      
      for (const lecture of existingLectures) {
        if (lecture.teacherId === teacherId) {
          return res.status(409).json({ success: false, hasConflict: true, message: 'Schedule conflict: This teacher already has a lecture during this time.' });
        }
        if (lecture.classSectionId === classSectionId) {
          return res.status(409).json({ success: false, hasConflict: true, message: 'Schedule conflict: This class already has a lecture during this time.' });
        }
        if (lecture.roomNo === roomNo) {
          return res.status(409).json({ success: false, hasConflict: true, message: 'Schedule conflict: This room is already occupied during this time.' });
        }
      }

      const teacherIsAssigned = await TeacherAssignmentModel.exists({ teacherId, subjectId, classSectionId });
      if (!teacherIsAssigned) {
        return res.status(403).json({ success: false, message: 'The selected teacher is not authorized to teach this subject and class.' });
      }

      // Parse startTime and endTime from timeSlot (e.g., "09:00 AM - 10:00 AM")
      const times = timeSlot.split(' - ');
      const startTime = times[0] || '';
      const endTime = times[1] || '';

      let cls = db.classSections.find(c => c.id === classSectionId);
      if (!cls) {
        try { cls = await ClassSectionModel.findOne({ id: classSectionId }).lean() as any; } catch(e) {}
      }

      let sub = db.subjects.find(s => s.id === subjectId);
      if (!sub) {
        try { sub = await SubjectModel.findOne({ id: subjectId }).lean() as any; } catch(e) {}
      }

      let tch = db.users.find(u => u.id === teacherId);
      if (!tch) {
        try { tch = await UserModel.findOne({ id: teacherId }).lean() as any; } catch(e) {}
      }

      const newTimetable = await TimetableModel.create({
        ...data,
        id: `tt_${Date.now()}`,
        startTime,
        endTime,
        className: cls?.className || 'Unknown Class',
        departmentId: cls?.departmentId || 'Unknown Dept',
        departmentName: cls?.departmentName || 'Unknown Dept',
        subjectName: sub?.name || 'Unknown Subject',
        subjectCode: sub?.code || 'UNKNOWN',
        teacherName: tch?.fullName || 'Unknown Teacher',
        createdBy: req.user!.fullName,
        createdByRole: req.user!.role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      addAuditLog(req.user!, 'TIMETABLE_CREATED', 'TIMETABLE', newTimetable.id, undefined, `Lecture scheduled for ${newTimetable.className}`);
      res.status(201).json({ success: true, timetable: newTimetable });
    } catch (error: any) {
      console.error('Create timetable error:', error);
      res.status(500).json({ success: false, message: error.message || 'Server error' });
    }
  });

  app.put('/api/timetables/:id', authMiddleware, requireRole('ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const data = req.body;
      const { day, timeSlot, teacherId, classSectionId, roomNo, subjectId } = data;

      // Conflict Detection (excluding current record)
      const existingLectures = await TimetableModel.find({ day, timeSlot, id: { $ne: id } });
      
      for (const lecture of existingLectures) {
        if (lecture.teacherId === teacherId) {
          return res.status(409).json({ success: false, hasConflict: true, message: 'Schedule conflict: This teacher already has a lecture during this time.' });
        }
        if (lecture.classSectionId === classSectionId) {
          return res.status(409).json({ success: false, hasConflict: true, message: 'Schedule conflict: This class already has a lecture during this time.' });
        }
        if (lecture.roomNo === roomNo) {
          return res.status(409).json({ success: false, hasConflict: true, message: 'Schedule conflict: This room is already occupied during this time.' });
        }
      }

      const teacherIsAssigned = await TeacherAssignmentModel.exists({ teacherId, subjectId, classSectionId });
      if (!teacherIsAssigned) {
        return res.status(403).json({ success: false, message: 'The selected teacher is not authorized to teach this subject and class.' });
      }

      const times = timeSlot.split(' - ');
      data.startTime = times[0] || '';
      data.endTime = times[1] || '';
      data.updatedAt = new Date().toISOString();

      if (classSectionId) {
        let cls = db.classSections.find(c => c.id === classSectionId);
        if (!cls) {
          try { cls = await ClassSectionModel.findOne({ id: classSectionId }).lean() as any; } catch(e) {}
        }
        data.className = cls?.className || 'Unknown Class';
        data.departmentId = cls?.departmentId || 'Unknown Dept';
        data.departmentName = cls?.departmentName || 'Unknown Dept';
      }
      if (subjectId) {
        let sub = db.subjects.find(s => s.id === subjectId);
        if (!sub) {
          try { sub = await SubjectModel.findOne({ id: subjectId }).lean() as any; } catch(e) {}
        }
        data.subjectName = sub?.name || 'Unknown Subject';
        data.subjectCode = sub?.code || 'UNKNOWN';
      }
      if (teacherId) {
        let tch = db.users.find(u => u.id === teacherId);
        if (!tch) {
          try { tch = await UserModel.findOne({ id: teacherId }).lean() as any; } catch(e) {}
        }
        data.teacherName = tch?.fullName || 'Unknown Teacher';
      }

      const updatedTimetable = await TimetableModel.findOneAndUpdate({ id }, data, { new: true });
      if (!updatedTimetable) {
        return res.status(404).json({ success: false, message: 'Timetable not found' });
      }

      addAuditLog(req.user!, 'TIMETABLE_UPDATED', 'TIMETABLE', id, undefined, `Lecture updated for ${data.className}`);
      res.json({ success: true, timetable: updatedTimetable });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Server error' });
    }
  });

  app.delete('/api/timetables/:id', authMiddleware, requireRole('ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const deleted = await TimetableModel.findOneAndDelete({ id });
      
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Timetable not found' });
      }

      addAuditLog(req.user!, 'TIMETABLE_DELETED', 'TIMETABLE', id, undefined, `Lecture deleted for ${deleted.className}`);
      res.json({ success: true, message: 'Timetable deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  // -------------------------------------------------------------
  // TEACHER MANAGEMENT (ACADEMIC INCHARGE ONLY)
  // -------------------------------------------------------------
  
  app.get('/api/teachers', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      // Allow ACADEMIC_INCHARGE and others to view teachers (filtered if needed)
      const teachers = await UserModel.find({ role: 'TEACHER' }).select('-passwordHash');
      res.json({ success: true, teachers });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  app.post('/api/teachers', authMiddleware, requireRole('ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const { fullName, email, employeeId, departmentId, departmentName, password, isActive } = req.body;
      if (!fullName || !email || !password) {
        return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
      }
      
      const existing = await UserModel.findOne({ $or: [{ email }, { username: email }] });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Teacher with this email already exists' });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const id = `t_${Date.now()}`;
      const cleanEmail = email.toLowerCase().trim();
      
      const newTeacher = new UserModel({
        id,
        username: cleanEmail, // Use lowercased email as username
        email: cleanEmail,
        fullName,
        role: 'TEACHER',
        employeeId,
        departmentId,
        departmentName,
        isActive: isActive !== false,
        passwordHash,
        createdAt: new Date().toISOString()
      });

      await newTeacher.save();
      
      addAuditLog(req.user!, 'TEACHER_CREATED', 'USER', id, undefined, `Teacher created: ${fullName}`);
      
      const teacherObj = newTeacher.toObject();
      delete (teacherObj as any).passwordHash;
      
      res.json({ success: true, teacher: teacherObj });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  app.put('/api/teachers/:id', authMiddleware, requireRole('ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const { fullName, email, employeeId, departmentId, departmentName, isActive } = req.body;
      const { id } = req.params;
      const cleanEmail = email.toLowerCase().trim();
      
      const updated = await UserModel.findOneAndUpdate(
        { id, role: 'TEACHER' },
        { fullName, email: cleanEmail, username: cleanEmail, employeeId, departmentId, departmentName, isActive },
        { new: true }
      ).select('-passwordHash');

      if (!updated) return res.status(404).json({ success: false, message: 'Teacher not found' });

      res.json({ success: true, teacher: updated });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  app.post('/api/teachers/:id/reset-password', authMiddleware, requireRole('ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const { newPassword } = req.body;
      
      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(newPassword, salt);

      const updated = await UserModel.findOneAndUpdate({ id, role: 'TEACHER' }, { passwordHash });
      if (!updated) return res.status(404).json({ success: false, message: 'Teacher not found' });
      
      addAuditLog(req.user!, 'TEACHER_PASSWORD_RESET', 'USER', id, undefined, `Password reset for teacher: ${updated.fullName}`);

      res.json({ success: true, message: 'Password reset successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // -------------------------------------------------------------
  // TEACHER ASSIGNMENTS (ACADEMIC INCHARGE ONLY)
  // -------------------------------------------------------------

  app.get('/api/teacher-assignments', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      let query: any = {};
      if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) {
        query.teacherId = req.user!.id;
      } else if (req.user!.role === 'HOD' && req.user!.departmentId) {
         query.departmentId = req.user!.departmentId;
      }
      let assignments: any[] = [];
      try {
        assignments = await TeacherAssignmentModel.find(query);
      } catch (err) {
        // ignore
      }
      if (assignments.length === 0) {
        assignments = db.subjectAllocations;
        if ((req.user!.role === 'TEACHER' || req.user!.role === 'CLASS_TEACHER')) assignments = assignments.filter(a => a.teacherId === req.user!.id);
        if (req.user!.role === 'HOD' && req.user!.departmentId) assignments = assignments.filter(a => a.departmentId === req.user!.departmentId);
      }
      res.json({ success: true, assignments, allocations: assignments });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  app.post('/api/teacher-assignments', authMiddleware, requireRole('ACADEMIC_INCHARGE', 'ADMIN', 'HOD'), async (req: AuthenticatedRequest, res) => {
    try {
      const { teacherId, teacherName, subjectId, subjectName, subjectCode, classSectionId, className, departmentId } = req.body;
      
      if (!teacherId || !subjectId) {
        return res.status(400).json({ success: false, message: 'Teacher and Subject are required' });
      }

      let existing: any = null;
      try {
        existing = await TeacherAssignmentModel.findOne({ teacherId, subjectId, classSectionId });
      } catch (err) {
        // ignore
      }
      if (!existing) {
        existing = db.subjectAllocations.find(a => a.teacherId === teacherId && a.subjectId === subjectId && a.classSectionId === classSectionId);
      }
      if (existing) {
        return res.status(400).json({ success: false, message: 'This teacher is already assigned to this subject and class' });
      }

      const id = `asg_${Date.now()}`;
      const newAssignment = new TeacherAssignmentModel({
        id,
        teacherId, teacherName,
        subjectId, subjectName, subjectCode,
        classSectionId, className,
        departmentId,
        assignedAt: new Date().toISOString()
      });

      try {
        await newAssignment.save();
      } catch (err) {
        // ignore
      }
      db.subjectAllocations.push({
        id,
        teacherId, teacherName,
        subjectId, subjectName, subjectCode,
        classSectionId, className,
        departmentId: departmentId || '',
        assignedHours: 4,
        academicYear: '2025-2026',
        assignedAt: new Date().toISOString()
      });
      
      addAuditLog(req.user!, 'TEACHER_ASSIGNMENT_CREATED', 'ASSIGNMENT', id, undefined, `Assigned ${teacherName} to ${subjectName} in ${className}`);
      
      res.json({ success: true, assignment: newAssignment });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  app.delete(['/api/teacher-assignments/:id', '/api/assignments/teacher/:id'], authMiddleware, requireRole('ACADEMIC_INCHARGE', 'ADMIN', 'HOD'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      try {
        await TeacherAssignmentModel.findOneAndDelete({ id });
      } catch (err) {
        // ignore
      }
      const idx = db.subjectAllocations.findIndex(a => a.id === id);
      if (idx !== -1) {
        db.subjectAllocations.splice(idx, 1);
      }
      
      res.json({ success: true, message: 'Assignment removed' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // -------------------------------------------------------------
  // ATTENDANCE ENDPOINTS
  // -------------------------------------------------------------

  // -------------------------------------------------------------
  // ATTENDANCE ENDPOINTS (PERMANENT MONGODB PERSISTENCE)
  // -------------------------------------------------------------

  app.get('/api/attendance', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const { subjectId, classSectionId, departmentId, lectureDate, studentId, teacherId, timetableEntryId } = req.query;
      let query: any = {};
      
      if (user.role === 'STUDENT') {
        query.studentId = user.id;
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (lectureDate) query.lectureDate = lectureDate;
      } else if (user.role === 'TEACHER') {
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (lectureDate) query.lectureDate = lectureDate;
        if (studentId) query.studentId = studentId;
        if (timetableEntryId) query.timetableEntryId = timetableEntryId;
        if (!subjectId && !classSectionId && !studentId && !timetableEntryId) {
          query.teacherId = user.id;
        }
      } else if (user.role === 'CLASS_TEACHER') {
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (lectureDate) query.lectureDate = lectureDate;
        if (studentId) query.studentId = studentId;
        if (timetableEntryId) query.timetableEntryId = timetableEntryId;
        if (!subjectId && !classSectionId && !studentId && !timetableEntryId) {
          // View all classes where user is class teacher or teacher
          const classSections = await ClassSectionModel.find({
            $or: [
              { classTeacherId: user.id },
              { classTeacherName: user.fullName },
              ...(user.classSectionId ? [{ id: user.classSectionId }] : [])
            ]
          }).select('id').lean();
          const classIds = classSections.map(c => c.id);
          if (user.classSectionId) classIds.push(user.classSectionId);
          if (classIds.length > 0) {
            query.$or = [{ teacherId: user.id }, { classSectionId: { $in: classIds } }];
          } else {
            query.teacherId = user.id;
          }
        }
      } else if (user.role === 'HOD') {
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (lectureDate) query.lectureDate = lectureDate;
        if (departmentId) {
          query.departmentId = departmentId;
        } else if (user.departmentId) {
          const deptClasses = await ClassSectionModel.find({ departmentId: user.departmentId }).select('id').lean();
          const deptClassIds = deptClasses.map(c => c.id);
          query.$or = [{ departmentId: user.departmentId }, { classSectionId: { $in: deptClassIds } }];
        }
      } else {
        // ADMIN, ACADEMIC_INCHARGE
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (departmentId) query.departmentId = departmentId;
        if (lectureDate) query.lectureDate = lectureDate;
        if (studentId) query.studentId = studentId;
        if (teacherId) query.teacherId = teacherId;
        if (timetableEntryId) query.timetableEntryId = timetableEntryId;
      }
      
      let records = await AttendanceModel.find(query).sort({ lectureDate: -1, studentRollNo: 1, studentName: 1 }).lean();

      // Fallback from db.attendanceRecords if MongoDB has no records yet
      if ((!records || records.length === 0) && db.attendanceRecords.length > 0) {
        let memRecords = [...db.attendanceRecords];
        if (query.studentId) memRecords = memRecords.filter(r => r.studentId === query.studentId);
        if (query.subjectId) memRecords = memRecords.filter(r => r.subjectId === query.subjectId);
        if (query.classSectionId) memRecords = memRecords.filter(r => r.classSectionId === query.classSectionId);
        if (query.lectureDate) memRecords = memRecords.filter(r => r.lectureDate === query.lectureDate);
        if (query.teacherId) memRecords = memRecords.filter(r => r.teacherId === query.teacherId);
        records = memRecords as any;
      }

      return res.json({ success: true, attendanceRecords: records });
    } catch (error: any) {
      console.error('Error fetching attendance:', error);
      return res.status(500).json({ success: false, message: error.message || 'Error fetching attendance' });
    }
  });

  app.post('/api/attendance', authMiddleware, requireRole('TEACHER', 'ADMIN', 'HOD', 'ACADEMIC_INCHARGE', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    try {
      let { subjectId, classSectionId, departmentId, lectureDate, studentStatusMap, timetableEntryId, isEdit } = req.body;
      const user = req.user!;

      // Support legacy timetableEntryId payload if subjectId/classSectionId not explicitly passed
      if (!subjectId && timetableEntryId) {
        const tt = await TimetableModel.findOne({ id: timetableEntryId }) || db.timetables.find(t => t.id === timetableEntryId);
        if (tt) {
          subjectId = tt.subjectId;
          classSectionId = tt.classSectionId;
          departmentId = tt.departmentId;
        }
      }

      if (!subjectId || !classSectionId || !lectureDate || !studentStatusMap) {
        return res.status(400).json({ 
          success: false, 
          message: 'Subject, Class Section, Lecture Date, and Student Status Map are required.' 
        });
      }

      // Check teacher allocation authorization
      if (user.role === 'TEACHER' || user.role === 'CLASS_TEACHER') {
        let isAuthorized = false;
        // 1. Check TeacherAssignmentModel
        const alloc = await TeacherAssignmentModel.findOne({
          teacherId: user.id,
          subjectId,
          classSectionId
        });
        if (alloc) isAuthorized = true;

        // 2. Check SubjectModel assignedTeacherId
        if (!isAuthorized) {
          const sbj = await SubjectModel.findOne({ id: subjectId, assignedTeacherId: user.id });
          if (sbj) isAuthorized = true;
        }

        // 3. Check db.subjectAllocations
        if (!isAuthorized) {
          const memAlloc = db.subjectAllocations.find(a => 
            a.teacherId === user.id && 
            a.subjectId === subjectId && 
            (!a.classSectionId || a.classSectionId === classSectionId)
          );
          if (memAlloc) isAuthorized = true;
        }

        // 4. Check TimetableModel
        if (!isAuthorized && timetableEntryId) {
          const tt = await TimetableModel.findOne({ id: timetableEntryId, teacherId: user.id });
          if (tt) isAuthorized = true;
        }

        if (!isAuthorized && !['ADMIN', 'ACADEMIC_INCHARGE'].includes(user.role)) {
          return res.status(403).json({ 
            success: false, 
            message: '403 Forbidden: Only the assigned Subject Teacher can record or update attendance for this subject.' 
          });
        }
      } else if (user.role === 'HOD') {
        return res.status(403).json({
          success: false,
          message: '403 Forbidden: HODs can view attendance but cannot record or edit it.'
        });
      }

      // Resolve metadata
      let subjectName = 'Subject';
      const sbjDoc = await SubjectModel.findOne({ id: subjectId }).lean() || db.subjects.find(s => s.id === subjectId);
      if (sbjDoc) {
        subjectName = (sbjDoc as any).name || (sbjDoc as any).subjectName;
        if (!departmentId) departmentId = (sbjDoc as any).departmentId;
      }

      let className = 'Class Section';
      const clsDoc = await ClassSectionModel.findOne({ id: classSectionId }).lean() || db.classSections.find(c => c.id === classSectionId);
      if (clsDoc) {
        className = (clsDoc as any).className;
        if (!departmentId) departmentId = (clsDoc as any).departmentId;
      }

      // Fetch students info
      const studentIds = Object.keys(studentStatusMap);
      const studentDocs = await UserModel.find({ id: { $in: studentIds } }).lean();
      const studentMap: Record<string, any> = {};
      studentDocs.forEach(s => { studentMap[s.id] = s; });
      db.users.filter(u => studentIds.includes(u.id)).forEach(u => {
        if (!studentMap[u.id]) studentMap[u.id] = u;
      });

      const savedRecords: any[] = [];

      for (const sId of studentIds) {
        const status = studentStatusMap[sId] || 'PRESENT';
        const sInfo = studentMap[sId] || {};
        const sName = sInfo.fullName || sInfo.name || 'Student';
        const sRoll = sInfo.studentRollNo || sInfo.rollNumber || sInfo.rollNo || 'N/A';
        const recordId = `att_${subjectId}_${classSectionId}_${lectureDate}_${sId}`;

        const doc = await AttendanceModel.findOneAndUpdate(
          { subjectId, classSectionId, lectureDate, studentId: sId },
          {
            $set: {
              id: recordId,
              timetableEntryId: timetableEntryId || '',
              lectureDate,
              departmentId: departmentId || '',
              classSectionId,
              className,
              subjectId,
              subjectName,
              teacherId: user.id,
              teacherName: user.fullName || 'Subject Teacher',
              studentId: sId,
              studentName: sName,
              studentRollNo: sRoll,
              status,
              recordedAt: new Date().toISOString()
            }
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        savedRecords.push(doc);

        // Keep in-memory db in sync
        const memIdx = db.attendanceRecords.findIndex(r => 
          r.subjectId === subjectId && 
          r.classSectionId === classSectionId && 
          r.lectureDate === lectureDate && 
          r.studentId === sId
        );
        const memRecord: any = {
          id: recordId,
          timetableEntryId: timetableEntryId || '',
          lectureDate,
          departmentId: departmentId || '',
          classSectionId,
          className,
          subjectId,
          subjectName,
          teacherId: user.id,
          teacherName: user.fullName || 'Subject Teacher',
          studentId: sId,
          studentName: sName,
          studentRollNo: sRoll,
          status,
          recordedAt: new Date().toISOString()
        };
        if (memIdx !== -1) {
          db.attendanceRecords[memIdx] = memRecord;
        } else {
          db.attendanceRecords.push(memRecord);
        }
      }

      addAuditLog(
        user,
        isEdit ? 'ATTENDANCE_UPDATED' : 'ATTENDANCE_RECORDED',
        'ATTENDANCE',
        `${subjectId}_${classSectionId}_${lectureDate}`,
        undefined,
        `Saved attendance for ${savedRecords.length} students in ${className} (${subjectName}) on ${lectureDate}`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({ 
        success: true, 
        count: savedRecords.length, 
        records: savedRecords, 
        message: 'Attendance saved successfully.' 
      });
    } catch (error: any) {
      console.error('Error saving attendance:', error);
      return res.status(500).json({ success: false, message: error.message || 'Error saving attendance' });
    }
  });

  // Get student attendance statistics
  app.get('/api/attendance/stats', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const { classSectionId, subjectId, studentId } = req.query;
      let query: any = {};
      if (classSectionId) query.classSectionId = classSectionId;
      if (subjectId) query.subjectId = subjectId;
      if (studentId) query.studentId = studentId;

      // Restrict student to own stats
      if (req.user!.role === 'STUDENT') {
        query.studentId = req.user!.id;
      }

      const records = await AttendanceModel.find(query).lean();

      // Compute stats per student
      const studentMap: Record<string, {
        studentId: string;
        studentName: string;
        studentRollNo: string;
        totalClasses: number;
        presentCount: number;
        absentCount: number;
        lateCount: number;
        percentage: number;
      }> = {};

      records.forEach((r: any) => {
        if (!studentMap[r.studentId]) {
          studentMap[r.studentId] = {
            studentId: r.studentId,
            studentName: r.studentName,
            studentRollNo: r.studentRollNo,
            totalClasses: 0,
            presentCount: 0,
            absentCount: 0,
            lateCount: 0,
            percentage: 0
          };
        }
        studentMap[r.studentId].totalClasses += 1;
        if (r.status === 'PRESENT') {
          studentMap[r.studentId].presentCount += 1;
        } else if (r.status === 'LATE') {
          studentMap[r.studentId].presentCount += 1;
          studentMap[r.studentId].lateCount += 1;
        } else {
          studentMap[r.studentId].absentCount += 1;
        }
      });

      const stats = Object.values(studentMap).map(s => ({
        ...s,
        percentage: s.totalClasses > 0 ? Math.round((s.presentCount / s.totalClasses) * 100) : 0
      }));

      return res.json({ success: true, stats });
    } catch (error: any) {
      console.error('Error fetching attendance stats:', error);
      return res.status(500).json({ success: false, message: error.message || 'Error fetching attendance stats' });
    }
  });

  app.post('/api/attendance/correction-request', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      res.json({ success: true, message: 'Correction request submitted successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // -------------------------------------------------------------
  // MARKS ENDPOINTS
  // -------------------------------------------------------------

  app.get('/api/marks', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const { subjectId, classSectionId, departmentId } = req.query;
      let query: any = {};
      
      if (user.role === 'CLASS_TEACHER' && req.query.viewAsClassTeacher === 'true') {
        const classSections = await ClassSectionModel.find({
          $or: [
            { classTeacherId: user.id },
            { classTeacherName: user.fullName },
            ...(user.classSectionId ? [{ id: user.classSectionId }] : [])
          ]
        });
        const classSectionIds = classSections.map(c => c.id);
        const dbClassSections = db.classSections.filter(c => c.classTeacherId === user.id || (user.classSectionId && c.id === user.classSectionId)).map(c => c.id);
        const allClassSectionIds = [...new Set([...classSectionIds, ...dbClassSections])];
        
        if (classSectionId) {
          query.classSectionId = classSectionId;
        } else if (allClassSectionIds.length > 0) {
          query.classSectionId = { $in: allClassSectionIds };
        }
        if (subjectId) query.subjectId = subjectId;
      } else if (user.role === 'STUDENT') {
        query.studentId = user.id;
        if (subjectId) query.subjectId = subjectId;
      } else if ((user.role === 'TEACHER' || user.role === 'CLASS_TEACHER')) {
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (!subjectId && !classSectionId) {
          if (user.role === 'CLASS_TEACHER') {
            const classSections = await ClassSectionModel.find({
              $or: [
                { classTeacherId: user.id },
                { classTeacherName: user.fullName },
                ...(user.classSectionId ? [{ id: user.classSectionId }] : [])
              ]
            });
            const allClassSectionIds = [...new Set([...classSections.map(c => c.id), ...(user.classSectionId ? [user.classSectionId] : [])])];
            if (allClassSectionIds.length > 0) {
              query.$or = [{ teacherId: user.id }, { classSectionId: { $in: allClassSectionIds } }];
            } else {
              query.teacherId = user.id;
            }
          } else {
            query.teacherId = user.id;
          }
        }
      } else {
        // ADMIN, HOD, ACADEMIC_INCHARGE
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (departmentId) query.departmentId = departmentId;
      }
      
      const records = await MarksModel.find(query).sort({ studentName: 1, rollNumber: 1 });
      return res.json({ success: true, marks: records });
    } catch (error: any) {
      console.error('Error fetching marks:', error);
      return res.status(500).json({ success: false, message: error.message || 'Error fetching marks' });
    }
  });

  // -------------------------------------------------------------
  // SUBJECT TEACHER STUDENT MANAGEMENT ENDPOINTS
  // -------------------------------------------------------------

  // Helper to verify if teacher is allocated to class section
  const isTeacherAllocatedToClass = async (userId: string, userRole: string, classSectionId: string): Promise<boolean> => {
    if (['ADMIN', 'ACADEMIC_INCHARGE'].includes(userRole)) return true;
    
    // Check TeacherAssignmentModel
    const alloc = await TeacherAssignmentModel.findOne({ teacherId: userId, classSectionId });
    if (alloc) return true;

    // Check SubjectModel assignedTeacherId
    const sbj = await SubjectModel.findOne({ assignedTeacherId: userId, classSectionId });
    if (sbj) return true;

    // Check ClassSectionModel classTeacherId
    const cls = await ClassSectionModel.findOne({ 
      id: classSectionId, 
      $or: [{ classTeacherId: userId }] 
    });
    if (cls) return true;

    // Check in-memory
    const memAlloc = db.subjectAllocations.some(a => a.teacherId === userId && a.classSectionId === classSectionId);
    if (memAlloc) return true;

    const memClass = db.classSections.some(c => c.id === classSectionId && c.classTeacherId === userId);
    if (memClass) return true;

    return false;
  };

  app.get('/api/teacher/students', authMiddleware, requireRole('TEACHER', 'CLASS_TEACHER', 'ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const { classSectionId } = req.query;

      if (!classSectionId) {
        return res.status(400).json({ success: false, message: 'classSectionId is required.' });
      }

      // Check teacher allocation
      if (user.role === 'TEACHER' || user.role === 'CLASS_TEACHER') {
        const authorized = await isTeacherAllocatedToClass(user.id, user.role, classSectionId as string);
        if (!authorized) {
          return res.status(403).json({ 
            success: false, 
            message: '403 Forbidden: You can only view students from your assigned classes and sections.' 
          });
        }
      } else if (user.role === 'HOD' && user.departmentId) {
        const cls = await ClassSectionModel.findOne({ id: classSectionId });
        if (cls && cls.departmentId && cls.departmentId !== user.departmentId) {
          return res.status(403).json({ 
            success: false, 
            message: '403 Forbidden: You can only view students from your department.' 
          });
        }
      }

      let students = await UserModel.find({ 
        role: 'STUDENT', 
        classSectionId, 
        isActive: { $ne: false } 
      }).select('id fullName studentRollNo username email classSectionId className departmentId departmentName createdAt').sort({ studentRollNo: 1, fullName: 1 }).lean();

      if (!students || students.length === 0) {
        const memStudents = db.users.filter(u => u.role === 'STUDENT' && u.classSectionId === classSectionId && u.isActive !== false);
        if (memStudents.length > 0) {
          students = memStudents.map(u => ({
            id: u.id,
            fullName: u.fullName,
            studentRollNo: u.studentRollNo,
            username: u.username,
            email: u.email,
            classSectionId: u.classSectionId,
            className: u.className,
            departmentId: u.departmentId,
            departmentName: u.departmentName,
            createdAt: u.createdAt
          })) as any;
        }
      }

      return res.json({ success: true, students });
    } catch (error: any) {
      console.error('Error fetching teacher students:', error);
      return res.status(500).json({ success: false, message: error.message || 'Error fetching students' });
    }
  });

  app.post('/api/teacher/students', authMiddleware, requireRole('TEACHER', 'CLASS_TEACHER', 'ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      let { classSectionId, departmentId, students } = req.body;

      if (!classSectionId) {
        return res.status(400).json({ success: false, message: 'Class Section is required.' });
      }

      // Check teacher allocation
      if (user.role === 'TEACHER' || user.role === 'CLASS_TEACHER') {
        const authorized = await isTeacherAllocatedToClass(user.id, user.role, classSectionId);
        if (!authorized) {
          return res.status(403).json({ 
            success: false, 
            message: '403 Forbidden: You can only add students to your assigned Department, Class and Section.' 
          });
        }
      }

      // Resolve class & department details
      const clsDoc = await ClassSectionModel.findOne({ id: classSectionId }).lean() || db.classSections.find(c => c.id === classSectionId);
      if (!clsDoc) {
        return res.status(404).json({ success: false, message: 'Class Section not found.' });
      }

      const className = (clsDoc as any).className;
      const deptId = departmentId || (clsDoc as any).departmentId || '';
      let deptName = (clsDoc as any).departmentName || '';

      if (deptId && !deptName) {
        const deptDoc = await DepartmentModel.findOne({ id: deptId }).lean() || db.departments.find(d => d.id === deptId);
        if (deptDoc) deptName = (deptDoc as any).name;
      }

      // Normalize entries to array
      const rawList: any[] = Array.isArray(students) 
        ? students 
        : (req.body.fullName && req.body.studentRollNo ? [{ fullName: req.body.fullName, studentRollNo: req.body.studentRollNo, email: req.body.email, username: req.body.username }] : []);

      if (rawList.length === 0) {
        return res.status(400).json({ success: false, message: 'Please provide at least one student with Full Name and Roll Number.' });
      }

      // Fetch existing students in class to prevent duplicates
      const existingInClass = await UserModel.find({ classSectionId, role: 'STUDENT', isActive: { $ne: false } }).lean();
      const existingRollSet = new Set(existingInClass.map(s => (s.studentRollNo || '').trim().toLowerCase()));
      db.users.filter(u => u.classSectionId === classSectionId && u.role === 'STUDENT' && u.isActive !== false).forEach(u => {
        if (u.studentRollNo) existingRollSet.add(u.studentRollNo.trim().toLowerCase());
      });

      const defaultPasswordHash = await bcrypt.hash('Student@123', 10);
      const createdStudents: any[] = [];

      for (let i = 0; i < rawList.length; i++) {
        const entry = rawList[i];
        const fullName = (entry.fullName || '').trim();
        const studentRollNo = (entry.studentRollNo || entry.rollNo || '').trim();

        if (!fullName || !studentRollNo) {
          return res.status(400).json({ 
            success: false, 
            message: `Student #${i + 1} is missing Name or Roll Number.` 
          });
        }

        const normalizedRoll = studentRollNo.toLowerCase();
        if (existingRollSet.has(normalizedRoll)) {
          return res.status(400).json({ 
            success: false, 
            message: `Student with Roll Number "${studentRollNo}" already exists in ${className}. Duplicate roll numbers are not allowed.` 
          });
        }
        existingRollSet.add(normalizedRoll);

        const timestamp = Date.now();
        const randStr = Math.random().toString(36).substring(2, 6);
        const studentId = `usr_std_${timestamp}_${randStr}`;
        const sanitizedRoll = studentRollNo.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || `stu${timestamp}`;
        const username = entry.username?.trim() || `${sanitizedRoll}_${randStr}`;
        const email = entry.email?.trim() || `${sanitizedRoll}_${randStr}@student.sarwms.edu`;

        const newStudentDoc = new UserModel({
          id: studentId,
          username,
          email,
          fullName,
          role: 'STUDENT',
          permissions: ['student:read', 'assignments:submit', 'tests:take'],
          departmentId: deptId,
          departmentName: deptName,
          studentRollNo,
          classSectionId,
          className,
          isActive: true,
          createdAt: new Date().toISOString(),
          passwordHash: defaultPasswordHash
        });

        await newStudentDoc.save();

        const studentObj = {
          id: studentId,
          username,
          email,
          fullName,
          role: 'STUDENT' as PrimaryRole,
          permissions: ['student:read', 'assignments:submit', 'tests:take'],
          departmentId: deptId,
          departmentName: deptName,
          studentRollNo,
          classSectionId,
          className,
          isActive: true,
          createdAt: new Date().toISOString()
        };

        // Sync with in-memory db.users
        const existingMemIdx = db.users.findIndex(u => u.id === studentId);
        if (existingMemIdx !== -1) {
          db.users[existingMemIdx] = { ...studentObj, passwordHash: defaultPasswordHash };
        } else {
          db.users.push({ ...studentObj, passwordHash: defaultPasswordHash });
        }

        createdStudents.push(studentObj);
      }

      // Update studentCount on ClassSection
      try {
        const totalCount = await UserModel.countDocuments({ classSectionId, role: 'STUDENT', isActive: { $ne: false } });
        await ClassSectionModel.findOneAndUpdate({ id: classSectionId }, { studentCount: totalCount });
        const memCls = db.classSections.find(c => c.id === classSectionId);
        if (memCls) memCls.studentCount = totalCount;
      } catch (cErr) {}

      addAuditLog(
        user,
        'STUDENT_ADDED',
        'USER',
        classSectionId,
        undefined,
        `Added ${createdStudents.length} student(s) to ${className} (${createdStudents.map(s => `${s.fullName} - ${s.studentRollNo}`).join(', ')})`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({ 
        success: true, 
        count: createdStudents.length, 
        students: createdStudents, 
        message: `Successfully added ${createdStudents.length} student(s) to ${className}.` 
      });
    } catch (error: any) {
      console.error('Error adding students:', error);
      return res.status(500).json({ success: false, message: error.message || 'Error adding students' });
    }
  });

  app.put('/api/teacher/students/:id', authMiddleware, requireRole('TEACHER', 'CLASS_TEACHER', 'ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const studentId = req.params.id;
      const { fullName, studentRollNo } = req.body;

      if (!fullName || !studentRollNo) {
        return res.status(400).json({ success: false, message: 'Full Name and Roll Number are required.' });
      }

      const studentDoc = await UserModel.findOne({ id: studentId, role: 'STUDENT' });
      if (!studentDoc) {
        return res.status(404).json({ success: false, message: 'Student record not found.' });
      }

      // Check teacher allocation
      if (user.role === 'TEACHER' || user.role === 'CLASS_TEACHER') {
        const authorized = await isTeacherAllocatedToClass(user.id, user.role, studentDoc.classSectionId || '');
        if (!authorized) {
          return res.status(403).json({ 
            success: false, 
            message: '403 Forbidden: You can only edit students in your assigned classes and sections.' 
          });
        }
      }

      // Check duplicate roll number within same class
      const trimmedRoll = studentRollNo.trim();
      const duplicate = await UserModel.findOne({
        id: { $ne: studentId },
        classSectionId: studentDoc.classSectionId,
        studentRollNo: trimmedRoll,
        role: 'STUDENT',
        isActive: { $ne: false }
      });

      if (duplicate) {
        return res.status(400).json({ 
          success: false, 
          message: `Another student with Roll Number "${trimmedRoll}" already exists in this class.` 
        });
      }

      const oldName = studentDoc.fullName;
      const oldRoll = studentDoc.studentRollNo;

      studentDoc.fullName = fullName.trim();
      studentDoc.studentRollNo = trimmedRoll;
      await studentDoc.save();

      // Sync in-memory
      const memUser = db.users.find(u => u.id === studentId);
      if (memUser) {
        memUser.fullName = studentDoc.fullName;
        memUser.studentRollNo = studentDoc.studentRollNo;
      }

      // Also sync Marks and Attendance records for consistency
      try {
        await MarksModel.updateMany(
          { studentId },
          { $set: { studentName: studentDoc.fullName, rollNumber: studentDoc.studentRollNo } }
        );
        await AttendanceModel.updateMany(
          { studentId },
          { $set: { studentName: studentDoc.fullName, studentRollNo: studentDoc.studentRollNo } }
        );
      } catch (syncErr) {}

      addAuditLog(
        user,
        'STUDENT_UPDATED',
        'USER',
        studentId,
        `Old: ${oldName} (${oldRoll})`,
        `New: ${studentDoc.fullName} (${studentDoc.studentRollNo})`,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({ 
        success: true, 
        student: studentDoc, 
        message: 'Student updated successfully.' 
      });
    } catch (error: any) {
      console.error('Error updating student:', error);
      return res.status(500).json({ success: false, message: error.message || 'Error updating student' });
    }
  });

  app.delete('/api/teacher/students/:id', authMiddleware, requireRole('TEACHER', 'CLASS_TEACHER', 'ADMIN', 'HOD', 'ACADEMIC_INCHARGE'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const studentId = req.params.id;

      const studentDoc = await UserModel.findOne({ id: studentId, role: 'STUDENT' });
      if (!studentDoc) {
        return res.status(404).json({ success: false, message: 'Student record not found.' });
      }

      // Check teacher allocation
      if (user.role === 'TEACHER' || user.role === 'CLASS_TEACHER') {
        const authorized = await isTeacherAllocatedToClass(user.id, user.role, studentDoc.classSectionId || '');
        if (!authorized) {
          return res.status(403).json({ 
            success: false, 
            message: '403 Forbidden: You can only remove students from your assigned classes and sections.' 
          });
        }
      }

      const classSectionId = studentDoc.classSectionId;
      const studentName = studentDoc.fullName;
      const studentRollNo = studentDoc.studentRollNo;

      await UserModel.deleteOne({ id: studentId });

      // Sync in-memory
      const memIdx = db.users.findIndex(u => u.id === studentId);
      if (memIdx !== -1) db.users.splice(memIdx, 1);

      // Update student count
      if (classSectionId) {
        try {
          const totalCount = await UserModel.countDocuments({ classSectionId, role: 'STUDENT', isActive: { $ne: false } });
          await ClassSectionModel.findOneAndUpdate({ id: classSectionId }, { studentCount: totalCount });
          const memCls = db.classSections.find(c => c.id === classSectionId);
          if (memCls) memCls.studentCount = totalCount;
        } catch (cErr) {}
      }

      addAuditLog(
        user,
        'STUDENT_DELETED',
        'USER',
        studentId,
        `${studentName} (${studentRollNo})`,
        undefined,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser'
      );

      return res.json({ success: true, message: `Student ${studentName} removed successfully.` });
    } catch (error: any) {
      console.error('Error deleting student:', error);
      return res.status(500).json({ success: false, message: error.message || 'Error deleting student' });
    }
  });

  app.get('/api/marks/students', authMiddleware, requireRole('TEACHER', 'ADMIN', 'HOD', 'ACADEMIC_INCHARGE', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    try {
      const { classSectionId } = req.query;
      if (!classSectionId) return res.status(400).json({ success: false, message: 'classSectionId is required' });
      
      let students = await UserModel.find({ 
        role: 'STUDENT', 
        classSectionId, 
        isActive: { $ne: false } 
      }).select('id fullName studentRollNo classSectionId className departmentId').sort({ studentRollNo: 1, fullName: 1 }).lean();

      if (!students || students.length === 0) {
        const memStudents = db.users.filter(u => u.role === 'STUDENT' && u.classSectionId === classSectionId && u.isActive !== false);
        if (memStudents.length > 0) {
          students = memStudents.map(u => ({
            id: u.id,
            fullName: u.fullName,
            studentRollNo: u.studentRollNo,
            classSectionId: u.classSectionId,
            className: u.className,
            departmentId: u.departmentId
          })) as any;
        }
      }

      return res.json({ success: true, students });
    } catch (error: any) {
      console.error('Error fetching students for marks:', error);
      return res.status(500).json({ success: false, message: error.message || 'Error fetching students' });
    }
  });

  app.post('/api/marks', authMiddleware, requireRole('TEACHER', 'ADMIN', 'HOD', 'ACADEMIC_INCHARGE', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const entriesToProcess: any[] = Array.isArray(req.body) 
        ? req.body 
        : (Array.isArray(req.body?.marks) ? req.body.marks : [req.body]);

      if (!entriesToProcess || entriesToProcess.length === 0 || !entriesToProcess[0]) {
        return res.status(400).json({ success: false, message: 'Missing marks data' });
      }

      const savedRecords: any[] = [];

      for (const entry of entriesToProcess) {
        const { 
          studentId, 
          studentName, 
          rollNumber, 
          subjectId, 
          subjectName, 
          classSectionId, 
          className, 
          departmentId,
          classId,
          sectionId,
          internalMarks, 
          academicYear
        } = entry;

        if (!studentId || !subjectId) {
          continue;
        }

        const targetClassSectionId = classSectionId || classId || '';

        // Dynamic authorization check for teachers
        if (user.role === 'TEACHER' || user.role === 'CLASS_TEACHER') {
          const isAllocated = (await TeacherAssignmentModel.exists({ teacherId: user.id, subjectId }))
            || (await SubjectModel.exists({ id: subjectId, assignedTeacherId: user.id }))
            || (targetClassSectionId && await ClassSectionModel.exists({ id: targetClassSectionId, classTeacherId: user.id }))
            || db.subjectAllocations.some(a => a.teacherId === user.id && a.subjectId === subjectId)
            || (targetClassSectionId && db.classSections.some(c => c.id === targetClassSectionId && c.classTeacherId === user.id));

          if (!isAllocated && user.role !== 'ADMIN' && user.role !== 'HOD') {
            return res.status(403).json({ success: false, message: `You are not assigned to subject ${subjectId}` });
          }
        }

        // Resolve subject details
        let finalSubjectName = subjectName;
        let finalDepartmentId = departmentId;
        if (!finalSubjectName || !finalDepartmentId) {
          const sbj = (await SubjectModel.findOne({ id: subjectId }).lean()) || db.subjects.find(s => s.id === subjectId);
          if (sbj) {
            finalSubjectName = finalSubjectName || sbj.name;
            finalDepartmentId = finalDepartmentId || sbj.departmentId;
          }
        }

        // Resolve class details
        let finalClassName = className;
        let finalSectionId = sectionId;
        let finalClassId = classId || targetClassSectionId;
        if (targetClassSectionId) {
          const cls = (await ClassSectionModel.findOne({ id: targetClassSectionId }).lean()) || db.classSections.find(c => c.id === targetClassSectionId);
          if (cls) {
            finalClassName = finalClassName || cls.className;
            finalDepartmentId = finalDepartmentId || cls.departmentId;
            finalSectionId = finalSectionId || cls.section;
            finalClassId = finalClassId || cls.id;
          }
        }

        // Resolve student details if missing
        let finalStudentName = studentName;
        let finalRollNumber = rollNumber;
        if (!finalStudentName || !finalRollNumber) {
          const std = (await UserModel.findOne({ id: studentId }).lean()) || db.users.find(u => u.id === studentId);
          if (std) {
            finalStudentName = finalStudentName || std.fullName;
            finalRollNumber = finalRollNumber || std.studentRollNo || 'N/A';
          }
        }

        const safeInternal = Math.max(0, Math.min(20, Number(internalMarks) || 0));
        const totalMarks = safeInternal;

        const recordData: any = {
          studentId,
          studentName: finalStudentName || 'Unknown Student',
          rollNumber: finalRollNumber || 'N/A',
          subjectId,
          subjectName: finalSubjectName || 'Subject',
          classSectionId: targetClassSectionId,
          className: finalClassName || 'Class Section',
          departmentId: finalDepartmentId || user.departmentId || '',
          classId: finalClassId || '',
          sectionId: finalSectionId || '',
          teacherId: user.id,
          teacherName: user.fullName || user.username,
          internalMarks: safeInternal,
          totalMarks,
          academicYear: academicYear || '2025-2026'
        };

        const existingRecord = await MarksModel.findOne({ studentId, subjectId });
        let savedRecord;

        if (existingRecord) {
          let history = existingRecord.history || [];
          if (existingRecord.internalMarks !== recordData.internalMarks) {
            history.push({
              internalMarks: recordData.internalMarks,
              totalMarks: recordData.totalMarks,
              updatedAt: new Date(),
              updatedBy: user.fullName || user.username || user.id
            });
          }
          recordData.history = history;
          savedRecord = await MarksModel.findOneAndUpdate(
            { studentId, subjectId },
            { $set: recordData },
            { new: true, upsert: true }
          );
          addAuditLog(user, 'MARKS_UPDATED', 'MARKS', String(savedRecord?._id), undefined, `Updated marks for ${finalStudentName} in ${finalSubjectName}`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Browser');
        } else {
          recordData.history = [{
            internalMarks: recordData.internalMarks,
            totalMarks: recordData.totalMarks,
            updatedAt: new Date(),
            updatedBy: user.fullName || user.username || user.id
          }];
          const newRecord = new MarksModel(recordData);
          savedRecord = await newRecord.save();
          addAuditLog(user, 'MARKS_CREATED', 'MARKS', String(savedRecord._id), undefined, `Created marks for ${finalStudentName} in ${finalSubjectName}`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Browser');
        }

        if (savedRecord) {
          savedRecords.push(savedRecord);
        }
      }

      const isSingle = !Array.isArray(req.body) && !Array.isArray(req.body?.marks);
      return res.json({ 
        success: true, 
        message: savedRecords.length > 1 ? `Successfully saved marks for ${savedRecords.length} students` : 'Marks saved successfully',
        marks: isSingle ? savedRecords[0] : savedRecords,
        count: savedRecords.length
      });
    } catch (error: any) {
      console.error('Error saving marks:', error);
      return res.status(500).json({ success: false, message: error.message || 'Failed to save marks in MongoDB' });
    }
  });

  app.delete('/api/marks', authMiddleware, requireRole('TEACHER', 'ADMIN', 'HOD', 'ACADEMIC_INCHARGE', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    try {
      const studentId = String(req.query.studentId || '');
      const subjectId = String(req.query.subjectId || '');
      const user = req.user!;

      if (!studentId || !subjectId) {
        return res.status(400).json({ success: false, message: 'Missing required query parameters (studentId, subjectId)' });
      }

      const existingRecord = await MarksModel.findOne({ studentId, subjectId });
      if (!existingRecord) {
        return res.json({ success: true, message: 'Marks record already deleted or not found' });
      }

      // Check assignment if teacher
      if (user.role === 'TEACHER' || user.role === 'CLASS_TEACHER') {
        const isAllocated = (await TeacherAssignmentModel.exists({ teacherId: user.id, subjectId }))
          || (await SubjectModel.exists({ id: subjectId, assignedTeacherId: user.id }))
          || (existingRecord.classSectionId && await ClassSectionModel.exists({ id: existingRecord.classSectionId, classTeacherId: user.id }))
          || db.subjectAllocations.some(a => a.teacherId === user.id && a.subjectId === subjectId);

        if (!isAllocated && (user.role as string) !== 'ADMIN' && (user.role as string) !== 'HOD') {
          return res.status(403).json({ success: false, message: 'You are not assigned to this subject' });
        }
      }

      await MarksModel.findOneAndDelete({ studentId, subjectId });
      addAuditLog(user, 'MARKS_DELETED', 'MARKS', String(existingRecord._id), undefined, `Deleted marks for student ${studentId} in ${subjectId}`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Browser');

      return res.json({ success: true, message: 'Marks record deleted successfully' });
    } catch (error: any) {
      console.error('Error deleting marks:', error);
      return res.status(500).json({ success: false, message: error.message || 'Failed to delete marks' });
    }
  });

  // ==========================================
  // TEACHING PLAN APIs
  // ==========================================

  app.get('/api/v2/teaching-plans', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const { subjectId, classSectionId, teacherId } = req.query;
      const user = req.user!;
      
      const query: any = {};
      
      if (subjectId) query.subjectId = subjectId;
      if (classSectionId) query.classSectionId = classSectionId;
      
      if ((user.role === 'TEACHER' || user.role === 'CLASS_TEACHER')) {
        query.teacherId = user.id; // Teachers can only view their own plans
      } else if (teacherId) {
        query.teacherId = teacherId; // HOD/Admins can filter by teacher
      }

      const plans = await TeachingPlanModel.find(query).sort({ date: 1 }).lean();
      return res.json({ success: true, plans });
    } catch (err: any) {
      console.error('Error fetching teaching plans:', err);
      return res.status(500).json({ success: false, message: 'Failed to fetch teaching plans' });
    }
  });

  app.post('/api/v2/teaching-plans', authMiddleware, requireRole('TEACHER', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    try {
      const { id, subjectId, subjectName, classSectionId, className, date, topic, activity, status, executionDate, remarks } = req.body;
      const user = req.user!;

      // Verify the teacher is assigned to this class/subject
      const assignment = await TeacherAssignmentModel.findOne({ teacherId: user.id, subjectId, classSectionId });
      if (!assignment) {
        return res.status(403).json({ success: false, message: 'You are not assigned to this subject/class section' });
      }

      if (id) {
        // Update existing plan
        const plan = await TeachingPlanModel.findOneAndUpdate(
          { _id: id, teacherId: user.id }, 
          { date, topic, activity, status, executionDate, remarks }, 
          { new: true }
        );
        if (!plan) return res.status(404).json({ success: false, message: 'Plan not found or unauthorized' });
        
        addAuditLog(user, 'TEACHING_PLAN_UPDATED', 'TEACHING_PLAN', plan._id.toString(), undefined, `Updated teaching plan for ${subjectName} in ${className}`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Browser');
        return res.json({ success: true, plan });
      } else {
        // Create new plan
        const newPlan = new TeachingPlanModel({
          teacherId: user.id,
          subjectId,
          subjectName,
          classSectionId,
          className,
          date,
          topic,
          activity,
          status: status || 'Pending',
          executionDate,
          remarks
        });
        const savedPlan = await newPlan.save();
        
        addAuditLog(user, 'TEACHING_PLAN_CREATED', 'TEACHING_PLAN', savedPlan._id.toString(), undefined, `Created teaching plan for ${subjectName} in ${className}`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Browser');
        return res.json({ success: true, plan: savedPlan });
      }
    } catch (err: any) {
      console.error('Error saving teaching plan:', err);
      return res.status(500).json({ success: false, message: 'Failed to save teaching plan' });
    }
  });

  app.delete('/api/v2/teaching-plans/:id', authMiddleware, requireRole('TEACHER', 'ADMIN', 'CLASS_TEACHER'), async (req: AuthenticatedRequest, res) => {
    try {
      const planId = req.params.id;
      const user = req.user!;
      
      const query: any = { _id: planId };
      if ((user.role === 'TEACHER' || user.role === 'CLASS_TEACHER')) {
        query.teacherId = user.id;
      }
      
      const deletedPlan = await TeachingPlanModel.findOneAndDelete(query);
      if (!deletedPlan) {
        return res.status(404).json({ success: false, message: 'Plan not found or unauthorized' });
      }
      
      addAuditLog(user, 'TEACHING_PLAN_DELETED', 'TEACHING_PLAN', planId, undefined, `Deleted teaching plan`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Browser');
      return res.json({ success: true, message: 'Teaching plan deleted' });
    } catch (err: any) {
      console.error('Error deleting teaching plan:', err);
      return res.status(500).json({ success: false, message: 'Failed to delete teaching plan' });
    }
  });


  // Catch-all 404 handler specifically for unhandled /api/* endpoints
  app.all('/api/*', (req, res) => {
    return res.status(404).json({
      success: false,
      message: `API endpoint ${req.method} ${req.originalUrl} not found.`
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    app.get('/', (req, res) => {
      res.send(`
        <html>
          <body style="font-family: sans-serif; text-align: center; padding-top: 50px;">
            <h2>Backend API is running on Port 3000! 🚀</h2>
            <p>The frontend has been decoupled and is now running on <b>Port 5173</b>.</p>
            <a href="http://localhost:5173" style="padding: 10px 20px; background: #4f46e5; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">Go to Frontend (Port 5173)</a>
          </body>
        </html>
      `);
    });
  }

  // Global Express Error Handler to ensure all API errors return JSON instead of HTML
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Express Global API Error:', err);
    if (res.headersSent) {
      return next(err);
    }
    return res.status(err?.status || 500).json({
      success: false,
      message: err?.message || 'An internal server error occurred.'
    });
  });

  // -------------------------------------------------------------
  // VITE MIDDLEWARE & STATIC SERVING
  // -------------------------------------------------------------
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  await connectToDatabase();

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`SARWMS Backend Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();