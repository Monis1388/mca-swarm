export type PrimaryRole = 'ADMIN' | 'HOD' | 'ACADEMIC_INCHARGE' | 'TEACHER' | 'STUDENT' | 'CLASS_TEACHER';

export type Permission =
  // User & Role
  | 'user:create'
  | 'user:read'
  | 'user:update'
  | 'user:delete'
  | 'user:reset_password'
  | 'role:assign'
  
  // Academic Structure
  | 'department:manage'
  | 'department:read'
  | 'program:manage'
  | 'academic_year:manage'
  
  // Class & Teacher Assignment
  | 'class:manage'
  | 'class_teacher:assign'
  
  // Faculty & Subjects
  | 'teacher:manage'
  | 'subject:manage'
  | 'subject_teacher:assign'
  
  // Timetable
  | 'timetable:manage'
  | 'timetable:override'
  | 'timetable:read'
  
  // Academic Calendar & Activities
  | 'calendar:manage'
  | 'activity:manage'
  
  // Tasks
  | 'task:create'
  | 'task:submit'
  | 'task:review'
  
  // Appraisals
  | 'appraisal:submit'
  | 'appraisal:review'
  
  // Attendance
  | 'attendance:record'
  | 'attendance:read'
  
  // Assignments & Tests
  | 'assignment:create'
  | 'assignment:submit'
  | 'assignment:grade'
  | 'class_test:manage'
  
  // Reports & Audits
  | 'reports:all'
  | 'reports:department'
  | 'reports:academic'
  | 'audit_log:read'
  | 'system:settings'
  | 'teacher_requirement:submit'
  | 'teacher_requirement:manage'

  // Notices & Materials
  | 'notice:manage'
  | 'notice:read'
  | 'material:manage'
  | 'material:read';

export type StudentSpecialRole = 'CR' | 'ACTIVITY_INCHARGE' | 'PROGRAM_COORDINATOR';

export interface StudentRoleAssignment {
  id: string;
  studentId: string;
  studentName: string;
  studentRollNo: string;
  studentEmail?: string;
  departmentId: string;
  departmentName: string;
  classSectionId?: string;
  className?: string;
  section?: string;
  role: StudentSpecialRole;
  academicYear: string;
  assignedById: string;
  assignedByName: string;
  assignedByRole: PrimaryRole;
  assignedAt: string;
  status: 'ACTIVE' | 'REVOKED';
  notes?: string;
}

export type TeacherType = 'Subject Teacher' | 'Class Teacher';

export interface TeacherRoleAssignment {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherEmail?: string;
  teacherType: TeacherType;
  departmentId: string;
  departmentName: string;
  roleName: string;
  academicYear: string;
  assignedById: string;
  assignedByName: string;
  assignedByRole: PrimaryRole | string;
  assignedAt: string;
  status: 'ACTIVE' | 'REVOKED';
  isActive: boolean;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserRoleScope {
  id: string;
  userId: string;
  role: PrimaryRole | 'CLASS_TEACHER';
  scopeType: 'DEPARTMENT' | 'CLASS' | 'PROGRAM' | 'INSTITUTE';
  scopeId?: string;
  scopeName?: string;
  effectiveFrom: string;
  effectiveTo?: string;
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  isTemporaryDelegation?: boolean;
  delegatedFromUserId?: string;
  delegatedFromUserName?: string;
  assignedBy?: string;
  assignedAt?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  passwordHash?: string;
  role: PrimaryRole;
  permissions: Permission[];
  roleScopes?: UserRoleScope[];
  studentRoles?: StudentSpecialRole[];
  teacherRoles?: string[];
  departmentId?: string;
  departmentName?: string;
  isActive: boolean;
  avatarUrl?: string;
  employeeId?: string;
  studentRollNo?: string;
  classSectionId?: string;
  className?: string;
  createdAt: string;
  lastLogin?: string;
}

export interface AuthSessionUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: PrimaryRole;
  permissions: Permission[];
  roleScopes?: UserRoleScope[];
  studentRoles?: StudentSpecialRole[];
  teacherRoles?: string[];
  departmentId?: string;
  departmentName?: string;
  employeeId?: string;
  studentRollNo?: string;
  classSectionId?: string;
  className?: string;
  isImpersonating?: boolean;
  originalAdminId?: string;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: AuthSessionUser;
}
