import { PrimaryRole } from './auth';

export interface Department {
  id: string;
  _id?: string | { toString(): string };
  code: string;
  name: string;
  hodId?: string;
  hodName?: string;
  teacherCount: number;
  studentCount: number;
  isActive: boolean;
}

export interface Program {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  departmentName: string;
  durationYears: number;
}

export interface AcademicYear {
  id: string;
  yearCode: string; // e.g. "2025-2026"
  isCurrent: boolean;
  startDate: string;
  endDate: string;
  isClosed?: boolean;
  closedAt?: string;
  closedBy?: string;
}

export interface Semester {
  id: string;
  academicYearId: string;
  number: number; // 1-8
  isCurrent: boolean;
}

export interface ClassSection {
  id: string;
  _id?: string | { toString(): string };
  programId: string;
  programName: string;
  departmentId: string;
  departmentName: string;
  semesterNumber: number;
  section: string; // 'A', 'B'
  className: string; // e.g. "BCA Sem 4 Sec A"
  classTeacherId?: string;
  classTeacherName?: string;
  studentCount: number;
}

export type SubjectType = 'Theory' | 'Practical' | 'Other';
export type SubjectStatus = 'Active' | 'Inactive';

export interface Subject {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  departmentName: string;
  classSectionId?: string;
  className?: string;
  programId?: string;
  programName?: string;
  section?: string;
  subjectType?: SubjectType;
  status?: SubjectStatus;
  isActive?: boolean;
  credits: number;
  lectureHoursPerWeek: number;
  syllabusOverview?: string;
  assignedTeacherId?: string;
  assignedTeacherName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubjectTeacherAssignment {
  id: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  teacherId: string;
  teacherName: string;
  classSectionId: string;
  className: string;
  departmentId: string;
  assignedHours: number;
  academicYear: string;
  assignedAt: string;
}

export interface TimetableEntry {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  timeSlot: string; // e.g., "09:00 AM - 10:00 AM"
  classSectionId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  teacherId: string;
  teacherName: string;
  roomNo: string;
  departmentId: string;
  status: 'SCHEDULED' | 'CANCELLED' | 'RESCHEDULED';
  overrideReason?: string;
}

export interface AttendanceRecord {
  id: string;
  timetableEntryId: string;
  lectureDate: string; // YYYY-MM-DD
  classSectionId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  studentId: string;
  studentName: string;
  studentRollNo: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE';
  recordedAt: string;
}

export type AssignmentType =
  | 'Homework'
  | 'Classwork'
  | 'Project'
  | 'Practical'
  | 'Tutorial'
  | 'Worksheet'
  | 'Quiz'
  | 'Internal Assessment'
  | 'Other';

export interface Assignment {
  id: string;
  title: string;
  description: string;
  subjectId: string;
  subjectName: string;
  classSectionId: string;
  className: string;
  teacherId: string;
  teacherName: string;
  assignmentType: AssignmentType;
  instructions?: string;
  startDate?: string;
  deadline: string;
  documentUrl?: string;
  documentName?: string;
  totalPoints: number;
  submissionInstructions?: string;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  createdAt: string;
}

export interface AssignmentSubmissionHistoryItem {
  id: string;
  fileUrl?: string;
  fileName?: string;
  notes?: string;
  submittedAt: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  studentRollNo: string;
  submittedAt: string;
  fileUrl?: string;
  fileName?: string;
  notes?: string;
  marksObtained?: number;
  feedback?: string;
  gradedAt?: string;
  status: 'SUBMITTED' | 'GRADED' | 'LATE' | 'RETURNED';
  history?: AssignmentSubmissionHistoryItem[];
}

export interface StudyMaterial {
  id: string;
  title: string;
  description?: string;
  subjectId: string;
  subjectName: string;
  classSectionId?: string;
  className?: string;
  teacherId: string;
  teacherName: string;
  materialType: 'LECTURE_NOTES' | 'PDF' | 'WORKSHEET' | 'PRACTICAL_SHEET' | 'REFERENCE_MATERIAL' | 'QUESTION_PAPER' | 'OTHER';
  fileUrl: string;
  fileName: string;
  fileSize?: string;
  uploadedAt: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  category: 'ACADEMIC' | 'ASSIGNMENT' | 'EXAMINATION' | 'TIMETABLE' | 'DEPARTMENT' | 'ACTIVITY' | 'GENERAL';
  targetRole?: PrimaryRole | 'ALL';
  departmentId?: string;
  departmentName?: string;
  classSectionId?: string;
  className?: string;
  authorId: string;
  authorName: string;
  authorRole: PrimaryRole;
  isImportant: boolean;
  attachmentUrl?: string;
  attachmentName?: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'ASSIGNMENT' | 'TASK' | 'APPRAISAL' | 'TIMETABLE' | 'NOTICE' | 'MARKS' | 'ATTENDANCE' | 'SYSTEM';
  linkUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface TestQuestion {
  id: string;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption?: 'A' | 'B' | 'C' | 'D'; // Optional for students
  marks: number;
}

export interface OnlineTest {
  id: string;
  title: string;
  subjectId: string;
  subjectName: string;
  classSectionId: string;
  className: string;
  teacherId: string;
  teacherName: string;
  testDate: string;
  durationMinutes: number;
  maxMarks: number;
  negativeMarks?: number;
  isPublished: boolean;
  questions: TestQuestion[];
  createdAt: string;
}

export interface TestAnswer {
  questionId: string;
  selectedOption: 'A' | 'B' | 'C' | 'D' | null;
}

export interface TestAttempt {
  id: string;
  testId: string;
  studentId: string;
  studentName: string;
  studentRollNo: string;
  startTime: string;
  endTime?: string;
  status: 'IN_PROGRESS' | 'SUBMITTED';
  answers: TestAnswer[];
  marksObtained: number;
  totalMarks: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
}


export type AcademicEventType =
  | 'Semester'
  | 'Class Commencement'
  | 'MCQ Test / Unit Test'
  | 'Logical Question Test'
  | 'Project Demo'
  | 'Practical Submission'
  | 'Practical Examination'
  | 'End Semester Examination'
  | 'Workshop / FDP'
  | 'Industrial Visit'
  | 'Holiday'
  | 'Sports / Cultural Program'
  | 'Fresher / Farewell'
  | 'Conference'
  | 'Hackathon / Coding Competition'
  | 'Internship'
  | 'Preparation Leave'
  | 'Vacation'
  | 'Other';

export interface AcademicCalendarEvent {
  id: string;
  academicYear?: string;
  title: string;
  description?: string;
  eventType: AcademicEventType | string;
  startDate: string;
  endDate: string;
  programId?: string;
  programName?: string;
  semester?: string;
  departmentId?: string;
  departmentName?: string;
  classSectionId?: string;
  className?: string;
  status?: 'Draft' | 'Published';
  isPublished?: boolean;
  createdBy: string;
  createdById?: string;
  createdByRole?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AcademicActivity {
  id: string;
  title: string;
  type: 'SEMINAR' | 'WORKSHOP' | 'GUEST_LECTURE' | 'PRACTICAL_EXAM' | 'DEPARTMENT_EVENT' | 'CULTURAL';
  departmentId?: string;
  departmentName?: string;
  classSectionId?: string;
  scheduledDate: string;
  location: string;
  organizerName: string;
  description: string;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';
}

export type DutyTaskStatus =
  | 'DRAFT'
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'RETURNED'
  | 'CLOSED'
  | 'OVERDUE'
  | 'ESCALATED';

export interface TaskAssignee {
  id: string;
  taskId: string;
  assigneeUserId: string;
  assigneeName: string;
  assigneeRole?: PrimaryRole;
  departmentId?: string;
  status: DutyTaskStatus;
  acceptanceDate?: string;
  evidenceUrl?: string;
  evidenceName?: string;
  evidenceNotes?: string;
  evidenceVersion?: number;
  evidenceHistory?: { version: number; fileUrl: string; fileName: string; notes?: string; uploadedAt: string }[];
  submittedAt?: string;
  checkedByUserId?: string;
  checkedByName?: string;
  checkedAt?: string;
  returnComments?: string; // MANDATORY when returning work
  overdueEscalatedAt?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  createdById: string;
  createdByRole: PrimaryRole;
  createdByName: string;
  assignedToTeacherId: string;
  assignedToTeacherName: string;
  assignmentMode?: 'INDIVIDUAL' | 'BULK' | 'ROLE_BASED' | 'DEPARTMENT_WIDE' | 'CLASS_SPECIFIC' | 'COMMITTEE';
  departmentId?: string;
  classSectionId?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  dueDate: string;
  status: DutyTaskStatus;
  submissionNotes?: string;
  submissionAttachment?: string;
  submittedAt?: string;
  feedback?: string;
  createdAt: string;
  assignees?: TaskAssignee[];
  checkerUserId?: string;
  checkerUserName?: string;
  auditHistory?: { timestamp: string; action: string; changedBy: string; details: string }[];
}

export interface TeachingPlanTopic {
  id: string;
  unitNo: number;
  topicName: string;
  plannedHours: number;
  plannedCompletionDate: string;
  actualCompletionDate?: string;
  status: 'PLANNED' | 'COMPLETED' | 'DELAYED';
  notes?: string;
}

export interface TeachingPlan {
  id: string;
  teacherId: string;
  teacherName: string;
  subjectId: string;
  subjectName: string;
  classSectionId: string;
  className: string;
  academicYear: string;
  topics: TeachingPlanTopic[];
  totalPlannedHours: number;
  completedHours: number;
  syllabusCompletionPercentage: number;
  createdAt: string;
  updatedAt: string;
}

export interface LectureExecutionRecord {
  id: string;
  timetableEntryId: string;
  lectureDate: string; // YYYY-MM-DD
  timeSlot: string;
  classSectionId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  scheduledTeacherId: string;
  actualTeacherId: string;
  isSubstitute: boolean;
  substituteReason?: string;
  topicCovered: string;
  actualStartTime: string;
  actualEndTime: string;
  status: 'CONDUCTED' | 'CANCELLED' | 'RESCHEDULED';
  cancellationReason?: string;
  recordedAt: string;
}

export interface CourseFileSubmission {
  id: string;
  teacherId: string;
  teacherName: string;
  subjectId: string;
  subjectName: string;
  classSectionId: string;
  className: string;
  academicYear: string;
  fileUrl: string;
  fileName: string;
  status: 'SUBMITTED' | 'APPROVED' | 'RETURNED';
  feedback?: string;
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface TimetableAmendment {
  id: string;
  timetableId: string;
  amendedBy: string;
  amendedByName: string;
  reason: string;
  oldValue: string;
  newValue: string;
  timestamp: string;
}

export interface AttendanceCorrectionRequest {
  id: string;
  attendanceRecordId: string;
  studentId: string;
  studentName: string;
  timetableEntryId: string;
  lectureDate: string;
  requestedByTeacherId: string;
  requestedByTeacherName: string;
  currentStatus: 'PRESENT' | 'ABSENT' | 'LATE';
  requestedStatus: 'PRESENT' | 'ABSENT' | 'LATE';
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
}

export interface MentoringRecord {
  id: string;
  classSectionId: string;
  className: string;
  classTeacherId: string;
  studentId: string;
  studentName: string;
  studentRollNo: string;
  date: string;
  issuesDiscussed: string;
  actionPlan: string;
  followUpDate?: string;
}

export interface ParentCommunicationRecord {
  id: string;
  classSectionId: string;
  studentId: string;
  studentName: string;
  communicationType: 'PHONE_CALL' | 'EMAIL' | 'MEETING' | 'SMS';
  details: string;
  date: string;
  conductedBy: string;
}

export interface RemedialAction {
  id: string;
  classSectionId: string;
  studentId: string;
  studentName: string;
  subjectId: string;
  subjectName: string;
  reason: 'LOW_ATTENDANCE' | 'LOW_MARKS' | 'OTHER';
  actionPlan: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
}

export interface ClassTeacherMonthlyReport {
  id: string;
  classSectionId: string;
  className: string;
  classTeacherId: string;
  classTeacherName: string;
  monthYear: string; // e.g., "2026-08"
  totalLecturesConducted: number;
  averageAttendancePercentage: number;
  weakStudentsCount: number;
  lowAttendanceCount: number;
  summaryNotes: string;
  status: 'SUBMITTED' | 'REVIEWED';
  submittedAt: string;
}

export interface LeaveRequest {
  id: string;
  teacherId: string;
  teacherName: string;
  departmentId: string;
  startDate: string;
  endDate: string;
  leaveType: 'CASUAL' | 'MEDICAL' | 'DUTY_LEAVE' | 'OTHER';
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  affectedLecturesCount: number;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
}

export interface SubstituteAssignment {
  id: string;
  leaveRequestId: string;
  timetableEntryId: string;
  lectureDate: string;
  timeSlot: string;
  classSectionId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  originalTeacherId: string;
  originalTeacherName: string;
  substituteTeacherId: string;
  substituteTeacherName: string;
  status: 'ASSIGNED' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';
  assignedAt: string;
}

export interface EvidenceDocument {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize?: string;
  category: 'CAT_I' | 'CAT_II' | 'CAT_III';
  activityType: string;
  activityTitle: string;
  uploadedAt: string;
}

export interface CategoryICourse {
  id: string;
  subjectCode: string;
  subjectName: string;
  className: string;
  section: string;
  lectureHours: number;
  practicalHours: number;
  tutorialHours: number;
  totalClassesScheduled: number;
  totalClassesConducted: number;
  percentageConducted: number;
  teachingMaterialsUsed: string;
  additionalResourcesProvided: string;
  innovativeTeachingMethods: string;
  courseImprovementActivities: string;
  evidenceDocumentId?: string;
  evidenceDocumentUrl?: string;
  evidenceDocumentName?: string;
  apiScore: number;
}

export interface CategoryIExamDuties {
  examinationDuties: string;
  valuationDuties: string;
  internalExaminerDuties: string;
  externalExaminerDuties: string;
  paperSettingDuties: string;
  evidenceDocumentUrl?: string;
  evidenceDocumentName?: string;
  apiScore: number;
}

export interface CategoryIIActivity {
  id: string;
  activityType:
    | 'EXTENSION'
    | 'CO_CURRICULAR'
    | 'FIELD_BASED'
    | 'SYSTEM_ADMIN'
    | 'INSTITUTIONAL'
    | 'COMMITTEE'
    | 'PROFESSIONAL_MEMBERSHIP'
    | 'TRAINING_FDP'
    | 'OTHER_DEVELOPMENT';
  title: string;
  description: string;
  role: string;
  durationOrDate: string;
  organizationOrBody: string;
  evidenceDocumentUrl?: string;
  evidenceDocumentName?: string;
  apiScore: number;
}

export interface CategoryIIIActivity {
  id: string;
  activityType:
    | 'JOURNAL_PAPER'
    | 'CONFERENCE_PAPER'
    | 'BOOK_CHAPTER'
    | 'BOOK'
    | 'RESEARCH_PROJECT'
    | 'CONSULTANCY'
    | 'RESEARCH_GUIDANCE'
    | 'TRAINING_FDP_CONDUCTED'
    | 'CONFERENCE_PRESENTATION'
    | 'INVITED_LECTURE';
  title: string;
  details: string;
  issnIsbn?: string;
  impactFactorOrFunding?: string;
  indexing?: string;
  authorshipOrRole?: string;
  dateOrYear: string;
  evidenceDocumentUrl?: string;
  evidenceDocumentName?: string;
  apiScore: number;
}

export interface PBASScoreBreakdown {
  categoryI: { coursesScore: number; examDutiesScore: number; total: number };
  categoryII: { total: number; cappedTotal: number };
  categoryIII: { total: number };
  grandTotal: number;
}

export interface PerformanceAppraisalRecord {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherEmail?: string;
  departmentId: string;
  departmentName: string;
  designation?: string;
  academicYear: string;
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED';
  categoryICourses: CategoryICourse[];
  categoryIExamDuties: CategoryIExamDuties;
  categoryIScore: number;
  categoryIIActivities: CategoryIIActivity[];
  categoryIIScore: number;
  categoryIIIActivities: CategoryIIIActivity[];
  categoryIIIScore: number;
  totalApiScore: number;
  scoreBreakdown: PBASScoreBreakdown;
  evidenceDocuments: EvidenceDocument[];
  verification: {
    verifiedById?: string;
    verifiedByName?: string;
    verifiedByRole?: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED';
    remarks?: string;
    verifiedAt?: string;
  };
  submittedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TeacherAppraisal extends PerformanceAppraisalRecord {}

export interface TeacherRequirement {
  id: string;
  departmentId: string;
  departmentName: string;
  subjectCode: string;
  subjectName: string;
  requiredTeachersCount: number;
  reason: string;
  submittedById: string;
  submittedByName: string;
  status: 'PENDING' | 'RECOMMENDED' | 'APPROVED' | 'REJECTED';
  adminNotes?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userEmail: string;
  userName: string;
  userRole: PrimaryRole;
  action: string;
  entity: string;
  entityId?: string;
  oldValue?: string;
  newValue?: string;
  ipAddress: string;
  userAgent: string;
}

export interface Syllabus {
  id: string;
  title: string;
  description?: string;
  course: string;
  semester: string;
  section: string;
  subjectId: string;
  subjectName: string;
  fileName: string;
  fileUrl: string;
  uploadedBy: string;
  uploadedByTeacherId: string;
  createdAt: string;
  updatedAt: string;
}
