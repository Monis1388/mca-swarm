import bcrypt from 'bcryptjs';
import { User, PrimaryRole, Permission, UserRoleScope } from '../types/auth';
import {
  Department,
  Program,
  AcademicYear,
  ClassSection,
  Subject,
  SubjectTeacherAssignment,
  TimetableEntry,
  AttendanceRecord,
  Assignment,
  AssignmentSubmission,
  OnlineTest,
  TestAttempt,
  AcademicCalendarEvent,
  AcademicActivity,
  Task,
  TaskAssignee,
  TeacherAppraisal,
  TeacherRequirement,
  AuditLog,
  StudyMaterial,
  Notice,
  AppNotification,
  TeachingPlan,
  LectureExecutionRecord,
  CourseFileSubmission,
  TimetableAmendment,
  AttendanceCorrectionRequest,
  MentoringRecord,
  ParentCommunicationRecord,
  RemedialAction,
  ClassTeacherMonthlyReport,
  LeaveRequest,
  SubstituteAssignment
} from '../types/academic';

// Role -> Permissions Mapping
export const ROLE_PERMISSIONS: Record<PrimaryRole, Permission[]> = {
  ADMIN: [
    'user:create', 'user:read', 'user:update', 'user:delete', 'user:reset_password', 'role:assign',
    'department:manage', 'department:read', 'program:manage', 'academic_year:manage',
    'class:manage', 'class_teacher:assign', 'teacher:manage', 'subject:manage',
    'subject_teacher:assign', 'timetable:manage', 'timetable:override', 'timetable:read',
    'calendar:manage', 'activity:manage', 'task:create', 'task:review',
    'attendance:read', 'reports:all', 'reports:department', 'reports:academic',
    'audit_log:read', 'system:settings', 'teacher_requirement:manage',
    'notice:manage', 'notice:read', 'material:manage', 'material:read'
  ],
  HOD: [
    'department:read', 'class:manage', 'teacher:manage', 'subject:manage',
    'subject_teacher:assign', 'timetable:read', 'activity:manage',
    'task:create', 'task:review', 'attendance:read',
    'reports:department', 'teacher_requirement:submit',
    'notice:manage', 'notice:read', 'material:manage', 'material:read'
  ],
  ACADEMIC_INCHARGE: [
    'department:read', 'timetable:manage', 'timetable:override', 'timetable:read',
    'calendar:manage', 'activity:manage', 'task:create', 'task:review',
    'attendance:read', 'reports:academic',
    'subject:manage',
    'subject_teacher:assign',
    'notice:manage', 'notice:read', 'material:manage', 'material:read'
  ],
  TEACHER: [
    'department:read', 'timetable:read', 'attendance:record', 'attendance:read',
    'assignment:create', 'assignment:grade', 'class_test:manage',
    'task:submit', 'appraisal:submit',
    'notice:manage', 'notice:read', 'material:manage', 'material:read'
  ],
  STUDENT: [
    'timetable:read', 'attendance:read', 'assignment:submit',
    'notice:read', 'material:read'
  ],
  CLASS_TEACHER: [
    'department:read', 'timetable:read', 'attendance:record', 'attendance:read',
    'assignment:create', 'assignment:grade', 'class_test:manage',
    'task:submit', 'appraisal:submit', 'appraisal:review',
    'notice:manage', 'notice:read', 'material:manage', 'material:read'
  ]
};

// Database state container
interface DBStore {
  users: (User & { passwordHash: string })[];
  userRoleScopes: UserRoleScope[];
  departments: Department[];
  programs: Program[];
  academicYears: AcademicYear[];
  classSections: ClassSection[];
  subjects: Subject[];
  subjectAllocations: SubjectTeacherAssignment[];
  timetables: TimetableEntry[];
  teachingPlans: TeachingPlan[];
  lectureExecutions: LectureExecutionRecord[];
  courseFileSubmissions: CourseFileSubmission[];
  timetableAmendments: TimetableAmendment[];
  attendanceRecords: AttendanceRecord[];
  attendanceCorrectionRequests: AttendanceCorrectionRequest[];
  assignments: Assignment[];
  assignmentSubmissions: AssignmentSubmission[];
  onlineTests: OnlineTest[];
  testAttempts: TestAttempt[];
  calendarEvents: AcademicCalendarEvent[];
  activities: AcademicActivity[];
  tasks: Task[];
  appraisals: TeacherAppraisal[];
  teacherRequirements: TeacherRequirement[];
  studyMaterials: StudyMaterial[];
  notices: Notice[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];
  mentoringRecords: MentoringRecord[];
  parentCommunications: ParentCommunicationRecord[];
  remedialActions: RemedialAction[];
  classTeacherReports: ClassTeacherMonthlyReport[];
  leaveRequests: LeaveRequest[];
  substituteAssignments: SubstituteAssignment[];
  resetTokens: { token: string; email: string; expiresAt: number }[];
}

const SALT_ROUNDS = 10;
const HASH = (pwd: string) => bcrypt.hashSync(pwd, SALT_ROUNDS);

export const db: DBStore = {
  users: [
    {
      id: 'usr_admin',
      username: 'admin@sarwms.edu',
      email: 'admin@sarwms.edu',
      fullName: 'Dr. Arthur Vance',
      role: 'ADMIN',
      permissions: ROLE_PERMISSIONS['ADMIN'],
      isActive: true,
      employeeId: 'EMP-ADM-001',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      createdAt: '2026-01-01T00:00:00.000Z',
      passwordHash: HASH('Admin@123')
    },
    {
      id: 'usr_hod_cs',
      username: 'hod.cs@sarwms.edu',
      email: 'hod.cs@sarwms.edu',
      fullName: 'Dr. Rajesh Sharma',
      role: 'HOD',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      permissions: ROLE_PERMISSIONS['HOD'],
      isActive: true,
      employeeId: 'EMP-HOD-101',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      createdAt: '2026-01-01T00:00:00.000Z',
      passwordHash: HASH('Hod@123')
    },
    {
      id: 'usr_hod_mech',
      username: 'hod.mech@sarwms.edu',
      email: 'hod.mech@sarwms.edu',
      fullName: 'Dr. Vikram Patel',
      role: 'HOD',
      departmentId: 'dept_mech',
      departmentName: 'Mechanical Engineering',
      permissions: ROLE_PERMISSIONS['HOD'],
      isActive: true,
      employeeId: 'EMP-HOD-201',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      createdAt: '2026-01-01T00:00:00.000Z',
      passwordHash: HASH('Hod@123')
    },
    {
      id: 'usr_academic',
      username: 'academic.incharge@sarwms.edu',
      email: 'academic.incharge@sarwms.edu',
      fullName: 'Prof. Eleanor Vance',
      role: 'ACADEMIC_INCHARGE',
      permissions: ROLE_PERMISSIONS['ACADEMIC_INCHARGE'],
      isActive: true,
      employeeId: 'EMP-ACA-001',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
      createdAt: '2026-01-01T00:00:00.000Z',
      passwordHash: HASH('Academic@123')
    },
    {
      id: 'usr_tch_java',
      username: 'sub.teacher@sarwms.edu',
      email: 'sub.teacher@sarwms.edu',
      fullName: 'Prof. Alan Turing',
      role: 'TEACHER',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      permissions: ROLE_PERMISSIONS['TEACHER'],
      isActive: true,
      employeeId: 'EMP-TCH-102',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
      createdAt: '2026-01-01T00:00:00.000Z',
      passwordHash: HASH('Teacher@123')
    },
    {
      id: 'usr_tch_dbms',
      username: 'teacher.dbms@sarwms.edu',
      email: 'teacher.dbms@sarwms.edu',
      fullName: 'Prof. Ada Lovelace',
      role: 'TEACHER',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      permissions: ROLE_PERMISSIONS['TEACHER'],
      isActive: true,
      employeeId: 'EMP-TCH-103',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
      createdAt: '2026-01-01T00:00:00.000Z',
      passwordHash: HASH('Teacher@123')
    },
    {
      id: 'usr_std_1',
      username: 'student.bca1@sarwms.edu',
      email: 'student.bca1@sarwms.edu',
      fullName: 'Rahul Kumar',
      role: 'STUDENT',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      permissions: ROLE_PERMISSIONS['STUDENT'],
      isActive: true,
      studentRollNo: 'CS202401',
      avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
      createdAt: '2026-01-01T00:00:00.000Z',
      passwordHash: HASH('Student@123')
    },
    {
      id: 'usr_std_2',
      username: 'student.bca2@sarwms.edu',
      email: 'student.bca2@sarwms.edu',
      fullName: 'Priya Sharma',
      role: 'STUDENT',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      permissions: ROLE_PERMISSIONS['STUDENT'],
      isActive: true,
      studentRollNo: 'CS202402',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
      createdAt: '2026-01-01T00:00:00.000Z',
      passwordHash: HASH('Student@123')
    },
    {
      id: 'usr_class_tch_1',
      username: 'class.teacher@sarwms.edu',
      email: 'class.teacher@sarwms.edu',
      fullName: 'Prof. Grace Hopper',
      role: 'CLASS_TEACHER',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      permissions: ROLE_PERMISSIONS['CLASS_TEACHER'],
      isActive: true,
      employeeId: 'EMP-TCH-104',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
      createdAt: '2026-01-01T00:00:00.000Z',
      passwordHash: HASH('Teacher@123')
    }
  ],

  userRoleScopes: [
    {
      id: 'urs_1',
      userId: 'usr_tch_java',
      role: 'TEACHER',
      scopeType: 'DEPARTMENT',
      scopeId: 'dept_cs',
      scopeName: 'Computer Science & IT',
      effectiveFrom: '2026-01-01',
      status: 'ACTIVE'
    },
    {
      id: 'urs_3',
      userId: 'usr_hod_cs',
      role: 'HOD',
      scopeType: 'DEPARTMENT',
      scopeId: 'dept_cs',
      scopeName: 'Computer Science & IT',
      effectiveFrom: '2026-01-01',
      status: 'ACTIVE'
    }
  ],

  departments: [
    { id: 'dept_cs', code: 'CS', name: 'Computer Science & IT', hodId: 'usr_hod_cs', hodName: 'Dr. Rajesh Sharma', teacherCount: 12, studentCount: 240, isActive: true },
    { id: 'dept_mech', code: 'MECH', name: 'Mechanical Engineering', hodId: 'usr_hod_mech', hodName: 'Dr. Vikram Patel', teacherCount: 8, studentCount: 180, isActive: true },
    { id: 'dept_eee', code: 'EEE', name: 'Electrical & Electronics', hodId: undefined, hodName: 'Vacant', teacherCount: 6, studentCount: 140, isActive: true },
    { id: 'dept_mba', code: 'MBA', name: 'Business Administration', hodId: undefined, hodName: 'Vacant', teacherCount: 5, studentCount: 120, isActive: true }
  ],

  programs: [
    { id: 'prg_bca', code: 'BCA', name: 'Bachelor of Computer Applications', departmentId: 'dept_cs', departmentName: 'Computer Science & IT', durationYears: 3 },
    { id: 'prg_btech_cs', code: 'BTECH-CS', name: 'B.Tech Computer Science', departmentId: 'dept_cs', departmentName: 'Computer Science & IT', durationYears: 4 },
    { id: 'prg_btech_mech', code: 'BTECH-MECH', name: 'B.Tech Mechanical', departmentId: 'dept_mech', departmentName: 'Mechanical Engineering', durationYears: 4 }
  ],

  academicYears: [
    { id: 'ay_2025_26', yearCode: '2025-2026', isCurrent: true, startDate: '2025-08-01', endDate: '2026-06-30' },
    { id: 'ay_2026_27', yearCode: '2026-2027', isCurrent: false, startDate: '2026-08-01', endDate: '2027-06-30' }
  ],

  classSections: [
    { id: 'cls_bca_4a', programId: 'prg_bca', programName: 'BCA', departmentId: 'dept_cs', departmentName: 'Computer Science & IT', semesterNumber: 4, section: 'A', className: 'BCA Sem 4 Sec A', classTeacherId: 'usr_class_tch_1', classTeacherName: 'Prof. Grace Hopper', studentCount: 45 },
    { id: 'cls_bca_4b', programId: 'prg_bca', programName: 'BCA', departmentId: 'dept_cs', departmentName: 'Computer Science & IT', semesterNumber: 4, section: 'B', className: 'BCA Sem 4 Sec B', classTeacherId: 'usr_tch_dbms', classTeacherName: 'Prof. Ada Lovelace', studentCount: 42 },
    { id: 'cls_mech_6a', programId: 'prg_btech_mech', programName: 'B.Tech Mechanical', departmentId: 'dept_mech', departmentName: 'Mechanical Engineering', semesterNumber: 6, section: 'A', className: 'B.Tech Mech Sem 6 Sec A', studentCount: 38 }
  ],

  subjects: [
    {
      id: 'sbj_java',
      code: 'CS-401',
      name: 'Advanced Java Programming',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      section: 'A',
      subjectType: 'Theory',
      status: 'Active',
      isActive: true,
      credits: 4,
      lectureHoursPerWeek: 4,
      assignedTeacherId: 'usr_tch_java',
      assignedTeacherName: 'Prof. Alan Turing',
      syllabusOverview: 'OOP in Java, Multithreading, JDBC, Servlets, Spring Boot Basics.'
    },
    {
      id: 'sbj_java_b',
      code: 'CS-401',
      name: 'Advanced Java Programming',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      classSectionId: 'cls_bca_4b',
      className: 'BCA Sem 4 Sec B',
      section: 'B',
      subjectType: 'Theory',
      status: 'Active',
      isActive: true,
      credits: 4,
      lectureHoursPerWeek: 4,
      assignedTeacherId: 'usr_tch_java',
      assignedTeacherName: 'Prof. Alan Turing',
      syllabusOverview: 'OOP in Java, Multithreading, JDBC, Servlets, Spring Boot Basics.'
    },
    {
      id: 'sbj_dbms',
      code: 'CS-402',
      name: 'Database Management Systems',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      section: 'A',
      subjectType: 'Theory',
      status: 'Active',
      isActive: true,
      credits: 4,
      lectureHoursPerWeek: 4,
      assignedTeacherId: 'usr_tch_dbms',
      assignedTeacherName: 'Prof. Ada Lovelace',
      syllabusOverview: 'Relational Model, SQL, Normalization, ACID Properties, Indexing.'
    },
    {
      id: 'sbj_dbms_b',
      code: 'CS-402',
      name: 'Database Management Systems',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      classSectionId: 'cls_bca_4b',
      className: 'BCA Sem 4 Sec B',
      section: 'B',
      subjectType: 'Theory',
      status: 'Active',
      isActive: true,
      credits: 4,
      lectureHoursPerWeek: 4,
      assignedTeacherId: 'usr_tch_dbms',
      assignedTeacherName: 'Prof. Ada Lovelace',
      syllabusOverview: 'Relational Model, SQL, Normalization, ACID Properties, Indexing.'
    },
    {
      id: 'sbj_se',
      code: 'CS-403',
      name: 'Software Engineering',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      section: 'A',
      subjectType: 'Theory',
      status: 'Active',
      isActive: true,
      credits: 3,
      lectureHoursPerWeek: 3,
      assignedTeacherId: 'usr_tch_java',
      assignedTeacherName: 'Prof. Alan Turing',
      syllabusOverview: 'Agile methodologies, SDLC, UML diagrams, Testing frameworks.'
    },
    {
      id: 'sbj_java_lab',
      code: 'CS-404',
      name: 'Java Programming Lab',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      section: 'A',
      subjectType: 'Practical',
      status: 'Active',
      isActive: true,
      credits: 2,
      lectureHoursPerWeek: 3,
      assignedTeacherId: 'usr_tch_java',
      assignedTeacherName: 'Prof. Alan Turing',
      syllabusOverview: 'Hands-on Java exercises, Socket programming, JDBC connections.'
    },
    {
      id: 'sbj_thermo',
      code: 'ME-601',
      name: 'Thermodynamics & Heat Transfer',
      departmentId: 'dept_mech',
      departmentName: 'Mechanical Engineering',
      classSectionId: 'cls_mech_6a',
      className: 'B.Tech Mech Sem 6 Sec A',
      section: 'A',
      subjectType: 'Theory',
      status: 'Active',
      isActive: true,
      credits: 4,
      lectureHoursPerWeek: 4,
      syllabusOverview: 'Laws of thermodynamics, Rankine cycle, Conduction and Convection.'
    }
  ],

  subjectAllocations: [
    { id: 'alloc_1', subjectId: 'sbj_java', subjectName: 'Advanced Java Programming', subjectCode: 'CS-401', teacherId: 'usr_tch_java', teacherName: 'Prof. Alan Turing', classSectionId: 'cls_bca_4a', className: 'BCA Sem 4 Sec A', departmentId: 'dept_cs', assignedHours: 4, academicYear: '2025-2026', assignedAt: '2026-01-10T00:00:00.000Z' },
    { id: 'alloc_1b', subjectId: 'sbj_java', subjectName: 'Advanced Java Programming', subjectCode: 'CS-401', teacherId: 'usr_tch_java', teacherName: 'Prof. Alan Turing', classSectionId: 'cls_bca_4b', className: 'BCA Sem 4 Sec B', departmentId: 'dept_cs', assignedHours: 4, academicYear: '2025-2026', assignedAt: '2026-01-10T00:00:00.000Z' },
    { id: 'alloc_1c', subjectId: 'sbj_se', subjectName: 'Software Engineering', subjectCode: 'CS-403', teacherId: 'usr_tch_java', teacherName: 'Prof. Alan Turing', classSectionId: 'cls_bca_4a', className: 'BCA Sem 4 Sec A', departmentId: 'dept_cs', assignedHours: 3, academicYear: '2025-2026', assignedAt: '2026-01-10T00:00:00.000Z' },
    { id: 'alloc_2', subjectId: 'sbj_dbms', subjectName: 'Database Management Systems', subjectCode: 'CS-402', teacherId: 'usr_tch_dbms', teacherName: 'Prof. Ada Lovelace', classSectionId: 'cls_bca_4a', className: 'BCA Sem 4 Sec A', departmentId: 'dept_cs', assignedHours: 4, academicYear: '2025-2026', assignedAt: '2026-01-10T00:00:00.000Z' },
    { id: 'alloc_2b', subjectId: 'sbj_dbms', subjectName: 'Database Management Systems', subjectCode: 'CS-402', teacherId: 'usr_tch_dbms', teacherName: 'Prof. Ada Lovelace', classSectionId: 'cls_bca_4b', className: 'BCA Sem 4 Sec B', departmentId: 'dept_cs', assignedHours: 4, academicYear: '2025-2026', assignedAt: '2026-01-10T00:00:00.000Z' },
    { id: 'alloc_2c', subjectId: 'sbj_dbms', subjectName: 'Database Management Systems', subjectCode: 'CS-402', teacherId: 'usr_tch_dbms', teacherName: 'Prof. Ada Lovelace', classSectionId: 'cls_mech_6a', className: 'B.Tech Mech Sem 6 Sec A', departmentId: 'dept_cs', assignedHours: 3, academicYear: '2025-2026', assignedAt: '2026-01-10T00:00:00.000Z' }
  ],

  timetables: [
    { id: 'tt_1', day: 'Monday', timeSlot: '11:00 AM - 12:00 PM', classSectionId: 'cls_bca_4a', className: 'BCA Sem 4 Sec A', subjectId: 'sbj_java', subjectName: 'Advanced Java Programming', subjectCode: 'CS-401', teacherId: 'usr_tch_java', teacherName: 'Prof. Alan Turing', roomNo: 'Lab CS-201', departmentId: 'dept_cs', status: 'SCHEDULED' },
    { id: 'tt_2', day: 'Monday', timeSlot: '12:00 PM - 01:00 PM', classSectionId: 'cls_bca_4a', className: 'BCA Sem 4 Sec A', subjectId: 'sbj_dbms', subjectName: 'Database Management Systems', subjectCode: 'CS-402', teacherId: 'usr_tch_dbms', teacherName: 'Prof. Ada Lovelace', roomNo: 'Room 304', departmentId: 'dept_cs', status: 'SCHEDULED' },
    { id: 'tt_3', day: 'Tuesday', timeSlot: '11:00 AM - 12:00 PM', classSectionId: 'cls_bca_4a', className: 'BCA Sem 4 Sec A', subjectId: 'sbj_java', subjectName: 'Advanced Java Programming', subjectCode: 'CS-401', teacherId: 'usr_tch_java', teacherName: 'Prof. Alan Turing', roomNo: 'Lab CS-201', departmentId: 'dept_cs', status: 'SCHEDULED' },
    { id: 'tt_4', day: 'Wednesday', timeSlot: '01:00 PM - 02:00 PM', classSectionId: 'cls_bca_4a', className: 'BCA Sem 4 Sec A', subjectId: 'sbj_dbms', subjectName: 'Database Management Systems', subjectCode: 'CS-402', teacherId: 'usr_tch_dbms', teacherName: 'Prof. Ada Lovelace', roomNo: 'Room 304', departmentId: 'dept_cs', status: 'SCHEDULED' },
    { id: 'tt_5', day: 'Monday', timeSlot: '02:00 PM - 03:00 PM', classSectionId: 'cls_bca_4b', className: 'BCA Sem 4 Sec B', subjectId: 'sbj_java', subjectName: 'Advanced Java Programming', subjectCode: 'CS-401', teacherId: 'usr_tch_java', teacherName: 'Prof. Alan Turing', roomNo: 'Lab CS-202', departmentId: 'dept_cs', status: 'SCHEDULED' },
    { id: 'tt_6', day: 'Tuesday', timeSlot: '03:00 PM - 04:00 PM', classSectionId: 'cls_bca_4b', className: 'BCA Sem 4 Sec B', subjectId: 'sbj_dbms', subjectName: 'Database Management Systems', subjectCode: 'CS-402', teacherId: 'usr_tch_dbms', teacherName: 'Prof. Ada Lovelace', roomNo: 'Room 305', departmentId: 'dept_cs', status: 'SCHEDULED' },
    { id: 'tt_7', day: 'Thursday', timeSlot: '04:00 PM - 05:00 PM', classSectionId: 'cls_mech_6a', className: 'B.Tech Mech Sem 6 Sec A', subjectId: 'sbj_dbms', subjectName: 'Database Management Systems', subjectCode: 'CS-402', teacherId: 'usr_tch_dbms', teacherName: 'Prof. Ada Lovelace', roomNo: 'Room 102', departmentId: 'dept_cs', status: 'SCHEDULED' }
  ],

  attendanceRecords: [
    { id: 'att_1', timetableEntryId: 'tt_1', lectureDate: '2026-08-10', classSectionId: 'cls_bca_4a', className: 'BCA Sem 4 Sec A', subjectId: 'sbj_java', subjectName: 'Advanced Java Programming', teacherId: 'usr_tch_java', teacherName: 'Prof. Alan Turing', studentId: 'usr_std_1', studentName: 'Rahul Kumar', studentRollNo: 'CS202401', status: 'PRESENT', recordedAt: '2026-08-10T09:55:00.000Z' },
    { id: 'att_2', timetableEntryId: 'tt_1', lectureDate: '2026-08-10', classSectionId: 'cls_bca_4a', className: 'BCA Sem 4 Sec A', subjectId: 'sbj_java', subjectName: 'Advanced Java Programming', teacherId: 'usr_tch_java', teacherName: 'Prof. Alan Turing', studentId: 'usr_std_2', studentName: 'Priya Sharma', studentRollNo: 'CS202402', status: 'PRESENT', recordedAt: '2026-08-10T09:55:00.000Z' },
    { id: 'att_3', timetableEntryId: 'tt_2', lectureDate: '2026-08-10', classSectionId: 'cls_bca_4a', className: 'BCA Sem 4 Sec A', subjectId: 'sbj_dbms', subjectName: 'Database Management Systems', teacherId: 'usr_tch_dbms', teacherName: 'Prof. Ada Lovelace', studentId: 'usr_std_1', studentName: 'Rahul Kumar', studentRollNo: 'CS202401', status: 'PRESENT', recordedAt: '2026-08-10T11:10:00.000Z' },
    { id: 'att_4', timetableEntryId: 'tt_2', lectureDate: '2026-08-10', classSectionId: 'cls_bca_4a', className: 'BCA Sem 4 Sec A', subjectId: 'sbj_dbms', subjectName: 'Database Management Systems', teacherId: 'usr_tch_dbms', teacherName: 'Prof. Ada Lovelace', studentId: 'usr_std_2', studentName: 'Priya Sharma', studentRollNo: 'CS202402', status: 'ABSENT', recordedAt: '2026-08-10T11:10:00.000Z' }
  ],

  assignments: [
    {
      id: 'asg_1',
      title: 'Spring Boot REST API Implementation',
      description: 'Design and build a complete RESTful API for a library catalog using Java Spring Boot, JPA, and MySQL. Include JUnit tests.',
      subjectId: 'sbj_java',
      subjectName: 'Advanced Java Programming',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      teacherId: 'usr_tch_java',
      teacherName: 'Prof. Alan Turing',
      assignmentType: 'Project',
      instructions: 'Submit a single ZIP file with source code and documentation.',
      startDate: '2026-08-05T10:00:00.000Z',
      deadline: '2026-08-20T23:59:00.000Z',
      documentUrl: '/docs/assignment-java-spring.pdf',
      documentName: 'Assignment_SpringREST.pdf',
      totalPoints: 100,
      submissionInstructions: 'Ensure test coverage is above 80%.',
      status: 'PUBLISHED',
      createdAt: '2026-08-05T10:00:00.000Z'
    },
    {
      id: 'asg_2',
      title: 'Database Normalization Case Study',
      description: 'Analyze the given unnormalized relational database schema and convert it into 3NF and BCNF with functional dependencies decomposition.',
      subjectId: 'sbj_dbms',
      subjectName: 'Database Management Systems',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      teacherId: 'usr_tch_dbms',
      teacherName: 'Prof. Ada Lovelace',
      assignmentType: 'Homework',
      instructions: 'Solve all 5 normalization questions in the PDF sheet.',
      startDate: '2026-08-08T12:00:00.000Z',
      deadline: '2026-08-18T23:59:00.000Z',
      documentUrl: '/docs/assignment-dbms-normalization.pdf',
      documentName: 'DBMS_CaseStudy.pdf',
      totalPoints: 50,
      submissionInstructions: 'Submit clear handwritten scanned PDF or typed document.',
      status: 'PUBLISHED',
      createdAt: '2026-08-08T12:00:00.000Z'
    }
  ],

  assignmentSubmissions: [
    {
      id: 'sub_1',
      assignmentId: 'asg_1',
      studentId: 'usr_std_1',
      studentName: 'Rahul Kumar',
      studentRollNo: 'CS202401',
      submittedAt: '2026-08-11T14:30:00.000Z',
      fileName: 'Rahul_Kumar_SpringBoot_API.zip',
      fileUrl: '/uploads/Rahul_Kumar_SpringBoot_API.zip',
      notes: 'Completed all required CRUD endpoints and verified JUnit coverage above 85%.',
      marksObtained: 95,
      feedback: 'Excellent clean code structure and well-documented endpoints!',
      gradedAt: '2026-08-12T08:00:00.000Z',
      status: 'GRADED'
    }
  ],

  onlineTests: [],

  testAttempts: [],

  calendarEvents: [
    { id: 'cal_1', title: 'Odd Semester Commencement', description: 'Formal start of academic classes for B.Tech & BCA odd semesters.', eventType: 'SEMESTER_START', startDate: '2026-08-01', endDate: '2026-08-01', isPublished: true, createdBy: 'Academic In-Charge' },
    { id: 'cal_2', title: 'Mid-Semester Examination', description: 'Centralized mid-term assessments across all departments.', eventType: 'EXAMINATION', startDate: '2026-10-12', endDate: '2026-10-18', isPublished: true, createdBy: 'Academic In-Charge' },
    { id: 'cal_3', title: 'National Science & Tech Day', description: 'Institution-wide holiday and technical project exhibition.', eventType: 'HOLIDAY', startDate: '2026-09-15', endDate: '2026-09-15', isPublished: true, createdBy: 'Academic In-Charge' }
  ],

  activities: [
    { id: 'act_1', title: 'Cloud Native & Microservices Workshop', type: 'WORKSHOP', departmentId: 'dept_cs', departmentName: 'Computer Science & IT', scheduledDate: '2026-08-25', location: 'Auditorium Hall A', organizerName: 'Dr. Rajesh Sharma', description: 'Hands-on training session on Docker, Kubernetes, and Go microservices for final year students.', status: 'UPCOMING' },
    { id: 'act_2', title: 'Industrial Robotics Seminar', type: 'GUEST_LECTURE', departmentId: 'dept_mech', departmentName: 'Mechanical Engineering', scheduledDate: '2026-08-28', location: 'Seminar Hall 2', organizerName: 'Dr. Vikram Patel', description: 'Guest lecture by Siemens Automation specialists on AI in manufacturing.', status: 'UPCOMING' }
  ],

  tasks: [
    {
      id: 'tsk_1',
      title: 'Submit Mid-Term Question Paper Drafts',
      description: 'Prepare and upload 2 sets of question papers for Advanced Java Programming with Bloom Taxonomy matrix.',
      createdById: 'usr_hod_cs',
      createdByRole: 'HOD',
      createdByName: 'Dr. Rajesh Sharma (HOD CS)',
      assignedToTeacherId: 'usr_tch_java',
      assignedToTeacherName: 'Prof. Alan Turing',
      departmentId: 'dept_cs',
      priority: 'HIGH',
      dueDate: '2026-08-18',
      status: 'IN_PROGRESS',
      createdAt: '2026-08-10T08:00:00.000Z'
    },
    {
      id: 'tsk_2',
      title: 'Consolidate Monthly Attendance Shortage List',
      description: 'Verify student attendance records below 75% threshold and notify academic cell.',
      createdById: 'usr_academic',
      createdByRole: 'ACADEMIC_INCHARGE',
      createdByName: 'Prof. Eleanor Vance (Academic In-Charge)',
      assignedToTeacherId: 'usr_tch_dbms',
      assignedToTeacherName: 'Prof. Ada Lovelace',
      departmentId: 'dept_cs',
      priority: 'MEDIUM',
      dueDate: '2026-08-22',
      status: 'ASSIGNED',
      createdAt: '2026-08-11T09:30:00.000Z'
    }
  ],

  appraisals: [
    {
      id: 'apr_1',
      teacherId: 'usr_tch_java',
      teacherName: 'Prof. Alan Turing',
      teacherEmail: 'sub.teacher@sarwms.edu',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      designation: 'Assistant Professor',
      academicYear: '2025-2026',
      status: 'SUBMITTED',
      categoryICourses: [
        {
          id: 'crs_seed_1',
          subjectCode: 'CS-401',
          subjectName: 'Advanced Java Programming',
          className: 'BCA Sem 4 Sec A',
          section: 'A',
          lectureHours: 45,
          practicalHours: 15,
          tutorialHours: 0,
          totalClassesScheduled: 45,
          totalClassesConducted: 45,
          percentageConducted: 100,
          teachingMaterialsUsed: 'Lecture slides, code samples, lab manuals',
          additionalResourcesProvided: 'Practice problem sets, reference ebooks',
          innovativeTeachingMethods: 'Problem-based learning, flipped lectures',
          courseImprovementActivities: 'Introduced Spring Boot microservice modules',
          apiScore: 50
        }
      ],
      categoryIExamDuties: {
        examinationDuties: 'Conducted end-semester invigilation (24 hours logged)',
        valuationDuties: 'Evaluated 120 internal & university end-term answer scripts',
        internalExaminerDuties: 'Internal Examiner for Java & DBMS Practical Examinations',
        externalExaminerDuties: 'External Examiner appointed by University for Practical Viva',
        paperSettingDuties: 'Set Question Papers for Mid-Term Assessment and Pre-University Exams',
        apiScore: 30
      },
      categoryIScore: 80,
      categoryIIActivities: [
        {
          id: 'act_ii_seed_1',
          activityType: 'EXTENSION',
          title: 'NSS Digital Outreach Coordinator',
          description: 'Organized community computer literacy outreach program',
          role: 'Coordinator',
          organizationOrBody: 'NSS Unit',
          durationOrDate: '2025-26',
          apiScore: 15
        }
      ],
      categoryIIScore: 15,
      categoryIIIActivities: [
        {
          id: 'act_iii_seed_1',
          activityType: 'JOURNAL_PAPER',
          title: 'Scalable Distributed Architectures for Cloud ERPs',
          details: 'IEEE Transactions on Cloud Computing',
          issnIsbn: 'ISSN 2168-7161',
          impactFactorOrFunding: 'Impact Factor: 6.5',
          indexing: 'UGC-CARE / Scopus / SCI Indexed',
          authorshipOrRole: 'First Author',
          dateOrYear: '2025',
          apiScore: 25
        }
      ],
      categoryIIIScore: 25,
      totalApiScore: 120,
      scoreBreakdown: {
        categoryI: { coursesScore: 50, examDutiesScore: 30, total: 80 },
        categoryII: { total: 15, cappedTotal: 15 },
        categoryIII: { total: 25 },
        grandTotal: 120
      },
      evidenceDocuments: [
        {
          id: 'evi_seed_1',
          fileName: 'IEEE_Journal_Proof.pdf',
          fileUrl: '/uploads/pbas/sample_proof.pdf',
          fileSize: '1.2 MB',
          category: 'CAT_III',
          activityType: 'JOURNAL_PAPER',
          activityTitle: 'Scalable Distributed Architectures',
          uploadedAt: '2026-01-10T10:00:00.000Z'
        }
      ],
      verification: {
        status: 'PENDING',
        remarks: ''
      },
      submittedAt: '2026-01-10T10:00:00.000Z'
    }
  ],

  teacherRequirements: [
    {
      id: 'req_1',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      subjectCode: 'CS-403',
      subjectName: 'Software Engineering & Agile',
      requiredTeachersCount: 2,
      reason: 'Increased student intake in BCA Sem 4 required splitting into 3 sections.',
      submittedById: 'usr_hod_cs',
      submittedByName: 'Dr. Rajesh Sharma (HOD CS)',
      status: 'RECOMMENDED',
      adminNotes: 'Reviewed by Academic Cell. Under budget allocation review.',
      createdAt: '2026-08-02T11:00:00.000Z'
    }
  ],

  studyMaterials: [
    {
      id: 'mat_1',
      title: 'Java Spring Boot Architecture Notes',
      description: 'Comprehensive notes covering Spring MVC, Dependency Injection, and REST controllers.',
      subjectId: 'sbj_java',
      subjectName: 'Advanced Java Programming',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      teacherId: 'usr_tch_java',
      teacherName: 'Prof. Alan Turing',
      materialType: 'LECTURE_NOTES',
      fileUrl: '/uploads/Java_Spring_Notes.pdf',
      fileName: 'Java_Spring_Notes.pdf',
      fileSize: '2.4 MB',
      uploadedAt: '2026-08-06T09:00:00.000Z'
    },
    {
      id: 'mat_2',
      title: 'DBMS ER Diagrams & Relational Model Worksheet',
      description: 'Practice problems for drawing ER diagrams and converting to Relational Schema.',
      subjectId: 'sbj_dbms',
      subjectName: 'Database Management Systems',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      teacherId: 'usr_tch_dbms',
      teacherName: 'Prof. Ada Lovelace',
      materialType: 'WORKSHEET',
      fileUrl: '/uploads/DBMS_Worksheet_1.pdf',
      fileName: 'DBMS_Worksheet_1.pdf',
      fileSize: '1.1 MB',
      uploadedAt: '2026-08-07T11:30:00.000Z'
    }
  ],

  notices: [
    {
      id: 'ntc_1',
      title: 'Mid-Semester Exam Schedule Announcement',
      content: 'The Mid-Semester examinations for BCA Sem 4 and B.Tech will commence on October 12, 2026. Detailed date sheet is attached.',
      category: 'EXAMINATION',
      targetRole: 'ALL',
      authorId: 'usr_academic',
      authorName: 'Prof. Eleanor Vance',
      authorRole: 'ACADEMIC_INCHARGE',
      isImportant: true,
      attachmentUrl: '/docs/mid_sem_datesheet.pdf',
      attachmentName: 'Mid_Sem_Datesheet.pdf',
      createdAt: '2026-08-10T09:00:00.000Z'
    },
    {
      id: 'ntc_2',
      title: 'Computer Science Department Research Seminar',
      content: 'All faculty members and final year students are requested to attend the guest lecture on Cloud Native Systems on August 25.',
      category: 'DEPARTMENT',
      targetRole: 'ALL',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science & IT',
      authorId: 'usr_hod_cs',
      authorName: 'Dr. Rajesh Sharma',
      authorRole: 'HOD',
      isImportant: false,
      createdAt: '2026-08-11T14:00:00.000Z'
    }
  ],

  notifications: [
    {
      id: 'notif_1',
      userId: 'usr_std_1',
      title: 'New Assignment Published',
      message: 'Prof. Alan Turing published a new assignment: Spring Boot REST API Implementation.',
      type: 'ASSIGNMENT',
      isRead: false,
      createdAt: '2026-08-05T10:01:00.000Z'
    },
    {
      id: 'notif_2',
      userId: 'usr_tch_java',
      title: 'New Task Assigned',
      message: 'HOD Dr. Rajesh Sharma assigned you a task: Submit Mid-Term Question Paper Drafts.',
      type: 'TASK',
      isRead: true,
      createdAt: '2026-08-10T08:01:00.000Z'
    }
  ],

  auditLogs: [
    {
      id: 'aud_1',
      timestamp: '2026-08-12T07:00:00.000Z',
      userId: 'usr_admin',
      userEmail: 'admin@sarwms.edu',
      userName: 'Dr. Arthur Vance',
      userRole: 'ADMIN',
      action: 'SYSTEM_BOOT',
      entity: 'SYSTEM',
      entityId: 'sys_1',
      oldValue: undefined,
      newValue: 'SARWMS RBAC Architecture initialized with secure authentication.',
      ipAddress: '127.0.0.1',
      userAgent: 'SARWMS Server Initialization'
    }
  ],

  teachingPlans: [
    {
      id: 'tp_1',
      teacherId: 'usr_tch_java',
      teacherName: 'Prof. Alan Turing',
      subjectId: 'sbj_java',
      subjectName: 'Java Programming & OOP',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      academicYear: '2025-2026',
      totalPlannedHours: 40,
      completedHours: 24,
      syllabusCompletionPercentage: 60,
      topics: [
        { id: 'tpt_1', unitNo: 1, topicName: 'OOP Concepts & Java Basics', plannedHours: 10, plannedCompletionDate: '2026-08-15', actualCompletionDate: '2026-08-14', status: 'COMPLETED' },
        { id: 'tpt_2', unitNo: 2, topicName: 'Inheritance, Interfaces & Packages', plannedHours: 14, plannedCompletionDate: '2026-08-30', actualCompletionDate: '2026-08-28', status: 'COMPLETED' },
        { id: 'tpt_3', unitNo: 3, topicName: 'Exception Handling & Multithreading', plannedHours: 16, plannedCompletionDate: '2026-09-15', status: 'PLANNED' }
      ],
      createdAt: '2026-08-01T00:00:00.000Z',
      updatedAt: '2026-08-12T00:00:00.000Z'
    }
  ],

  lectureExecutions: [
    {
      id: 'lex_1',
      timetableEntryId: 'tt_1',
      lectureDate: '2026-08-11',
      timeSlot: '09:00 AM - 10:00 AM',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      subjectId: 'sbj_java',
      subjectName: 'Java Programming & OOP',
      scheduledTeacherId: 'usr_tch_java',
      actualTeacherId: 'usr_tch_java',
      isSubstitute: false,
      topicCovered: 'Interface Default Methods and Abstract Classes',
      actualStartTime: '09:02 AM',
      actualEndTime: '09:58 AM',
      status: 'CONDUCTED',
      recordedAt: '2026-08-11T10:05:00.000Z'
    }
  ],

  courseFileSubmissions: [],
  timetableAmendments: [],
  attendanceCorrectionRequests: [],

  mentoringRecords: [
    {
      id: 'ment_1',
      classSectionId: 'cls_bca_4a',
      className: 'BCA Sem 4 Sec A',
      classTeacherId: 'usr_tch_java',
      studentId: 'usr_std_2',
      studentName: 'Priya Sharma',
      studentRollNo: 'CS202402',
      date: '2026-08-10',
      issuesDiscussed: 'Low attendance in Data Structures and difficulty in recursion topics.',
      actionPlan: 'Assigned peer tutor and extra guidance session on Fridays.',
      followUpDate: '2026-08-25'
    }
  ],

  parentCommunications: [
    {
      id: 'pcom_1',
      classSectionId: 'cls_bca_4a',
      studentId: 'usr_std_2',
      studentName: 'Priya Sharma',
      communicationType: 'PHONE_CALL',
      details: 'Informed parent regarding attendance falling below 75% in Data Structures.',
      date: '2026-08-11',
      conductedBy: 'Prof. Alan Turing'
    }
  ],

  remedialActions: [
    {
      id: 'rem_1',
      classSectionId: 'cls_bca_4a',
      studentId: 'usr_std_2',
      studentName: 'Priya Sharma',
      subjectId: 'sbj_ds',
      subjectName: 'Data Structures & Algorithms',
      reason: 'LOW_ATTENDANCE',
      actionPlan: 'Enrolled in Saturday remedial tutorial class.',
      status: 'IN_PROGRESS',
      createdAt: '2026-08-11T12:00:00.000Z'
    }
  ],

  classTeacherReports: [],

  leaveRequests: [
    {
      id: 'lvr_1',
      teacherId: 'usr_tch_dbms',
      teacherName: 'Prof. Ada Lovelace',
      departmentId: 'dept_cs',
      startDate: '2026-08-20',
      endDate: '2026-08-20',
      leaveType: 'CASUAL',
      reason: 'Personal family emergency.',
      status: 'PENDING',
      affectedLecturesCount: 2,
      createdAt: '2026-08-12T08:00:00.000Z'
    }
  ],

  substituteAssignments: [],

  resetTokens: []
};

// Log audit entry helper
export function addAuditLog(
  user: { id: string; email: string; fullName: string; role: PrimaryRole },
  action: string,
  entity: string,
  entityId?: string,
  oldValue?: string,
  newValue?: string,
  ipAddress: string = '127.0.0.1',
  userAgent: string = 'Browser'
) {
  const log: AuditLog = {
    id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
    userId: user.id,
    userEmail: user.email,
    userName: user.fullName,
    userRole: user.role,
    action,
    entity,
    entityId,
    oldValue,
    newValue,
    ipAddress,
    userAgent
  };
  db.auditLogs.unshift(log);
}

// In-app Notification helper
export function addNotification(
  userId: string,
  title: string,
  message: string,
  type: 'ASSIGNMENT' | 'TASK' | 'APPRAISAL' | 'TIMETABLE' | 'NOTICE' | 'MARKS' | 'ATTENDANCE' | 'SYSTEM',
  linkUrl?: string
) {
  const notif: AppNotification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    userId,
    title,
    message,
    type,
    linkUrl,
    isRead: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.unshift(notif);
}
