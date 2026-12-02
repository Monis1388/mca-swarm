import mongoose, { Schema, Document } from 'mongoose';

export type StudentSpecialRole = 'CR' | 'ACTIVITY_INCHARGE' | 'PROGRAM_COORDINATOR';

export interface IStudentRoleAssignment extends Document {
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
  assignedByRole: string;
  assignedAt: string;
  status: 'ACTIVE' | 'REVOKED';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

const StudentRoleAssignmentSchema: Schema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    studentId: { type: String, required: true, index: true },
    studentName: { type: String, required: true },
    studentRollNo: { type: String, required: true },
    studentEmail: { type: String },
    departmentId: { type: String, required: true, index: true },
    departmentName: { type: String, required: true },
    classSectionId: { type: String, index: true },
    className: { type: String },
    section: { type: String },
    role: {
      type: String,
      required: true,
      enum: ['CR', 'ACTIVITY_INCHARGE', 'PROGRAM_COORDINATOR'],
      index: true
    },
    academicYear: { type: String, required: true, default: '2026-2027', index: true },
    assignedById: { type: String, required: true },
    assignedByName: { type: String, required: true },
    assignedByRole: { type: String, required: true },
    assignedAt: { type: String, default: () => new Date().toISOString() },
    status: { type: String, enum: ['ACTIVE', 'REVOKED'], default: 'ACTIVE', index: true },
    notes: { type: String, default: '' }
  },
  {
    timestamps: true
  }
);

StudentRoleAssignmentSchema.index({ studentId: 1, role: 1, academicYear: 1, status: 1 });
StudentRoleAssignmentSchema.index({ classSectionId: 1, role: 1 });
StudentRoleAssignmentSchema.index({ departmentId: 1, role: 1 });

export const StudentRoleAssignmentModel =
  (mongoose.models.StudentRoleAssignment as mongoose.Model<IStudentRoleAssignment>) ||
  mongoose.model<IStudentRoleAssignment>(
    'StudentRoleAssignment',
    StudentRoleAssignmentSchema
  );

// -------------------------------------------------------------
// CR Class Broadcasts Model
// -------------------------------------------------------------
export interface ICRBroadcast extends Document {
  id: string;
  classSectionId: string;
  className: string;
  authorId: string;
  authorName: string;
  authorRollNo: string;
  title: string;
  message: string;
  priority: 'NORMAL' | 'IMPORTANT' | 'URGENT';
  category: 'ANNOUNCEMENT' | 'EXAM_REMINDER' | 'ASSIGNMENT_REMINDER' | 'CLASS_CHANGE' | 'OTHER';
  createdAt: string;
}

const CRBroadcastSchema: Schema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    classSectionId: { type: String, required: true, index: true },
    className: { type: String, required: true },
    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    authorRollNo: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    priority: { type: String, enum: ['NORMAL', 'IMPORTANT', 'URGENT'], default: 'NORMAL' },
    category: {
      type: String,
      enum: ['ANNOUNCEMENT', 'EXAM_REMINDER', 'ASSIGNMENT_REMINDER', 'CLASS_CHANGE', 'OTHER'],
      default: 'ANNOUNCEMENT'
    }
  },
  { timestamps: true }
);

export const CRBroadcastModel =
  (mongoose.models.CRBroadcast as mongoose.Model<ICRBroadcast>) ||
  mongoose.model<ICRBroadcast>('CRBroadcast', CRBroadcastSchema);

// -------------------------------------------------------------
// CR Escalations / Issue Reports to Class Teacher Model
// -------------------------------------------------------------
export interface ICREscalation extends Document {
  id: string;
  classSectionId: string;
  className: string;
  studentId: string;
  studentName: string;
  studentRollNo: string;
  issueType: 'ATTENDANCE_DISCREPANCY' | 'TIMETABLE_CLASH' | 'LAB_EQUIPMENT' | 'STUDY_MATERIAL' | 'OTHER';
  title: string;
  description: string;
  status: 'PENDING' | 'ACKNOWLEDGED' | 'RESOLVED' | 'CLOSED';
  teacherRemarks?: string;
  resolvedAt?: string;
  createdAt: string;
}

const CREscalationSchema: Schema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    classSectionId: { type: String, required: true, index: true },
    className: { type: String, required: true },
    studentId: { type: String, required: true },
    studentName: { type: String, required: true },
    studentRollNo: { type: String, required: true },
    issueType: {
      type: String,
      enum: ['ATTENDANCE_DISCREPANCY', 'TIMETABLE_CLASH', 'LAB_EQUIPMENT', 'STUDY_MATERIAL', 'OTHER'],
      required: true
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: ['PENDING', 'ACKNOWLEDGED', 'RESOLVED', 'CLOSED'], default: 'PENDING', index: true },
    teacherRemarks: { type: String, default: '' },
    resolvedAt: { type: String }
  },
  { timestamps: true }
);

export const CREscalationModel =
  (mongoose.models.CREscalation as mongoose.Model<ICREscalation>) ||
  mongoose.model<ICREscalation>('CREscalation', CREscalationSchema);

// -------------------------------------------------------------
// Activity Incharge Event Proposals Model
// -------------------------------------------------------------
export interface IActivityProposal extends Document {
  id: string;
  studentId: string;
  studentName: string;
  studentRollNo: string;
  departmentId: string;
  departmentName: string;
  title: string;
  activityType: 'SPORTS' | 'CULTURAL' | 'TECHNICAL' | 'WORKSHOP' | 'COMPETITION' | 'COMMUNITY';
  tentativeDate: string;
  venue: string;
  expectedParticipants: number;
  description: string;
  volunteers: { studentName: string; rollNo: string; role: string }[];
  status: 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
  reviewerRemarks?: string;
  reviewedBy?: string;
  createdAt: string;
}

const ActivityProposalSchema: Schema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    studentId: { type: String, required: true, index: true },
    studentName: { type: String, required: true },
    studentRollNo: { type: String, required: true },
    departmentId: { type: String, required: true, index: true },
    departmentName: { type: String, required: true },
    title: { type: String, required: true },
    activityType: {
      type: String,
      enum: ['SPORTS', 'CULTURAL', 'TECHNICAL', 'WORKSHOP', 'COMPETITION', 'COMMUNITY'],
      required: true
    },
    tentativeDate: { type: String, required: true },
    venue: { type: String, required: true },
    expectedParticipants: { type: Number, default: 50 },
    description: { type: String, required: true },
    volunteers: [
      {
        studentName: { type: String },
        rollNo: { type: String },
        role: { type: String }
      }
    ],
    status: { type: String, enum: ['SUBMITTED', 'APPROVED', 'REJECTED', 'COMPLETED'], default: 'SUBMITTED' },
    reviewerRemarks: { type: String, default: '' },
    reviewedBy: { type: String }
  },
  { timestamps: true }
);

export const ActivityProposalModel =
  (mongoose.models.ActivityProposal as mongoose.Model<IActivityProposal>) ||
  mongoose.model<IActivityProposal>('ActivityProposal', ActivityProposalSchema);

// -------------------------------------------------------------
// Program Coordinator Initiatives & Study Groups Model
// -------------------------------------------------------------
export interface IStudyGroup extends Document {
  id: string;
  studentId: string;
  studentName: string;
  studentRollNo: string;
  departmentId: string;
  departmentName: string;
  programName: string;
  semester: string;
  subjectName: string;
  subjectCode: string;
  groupTitle: string;
  meetingSchedule: string;
  peerTutorName: string;
  membersCount: number;
  objective: string;
  createdAt: string;
}

const StudyGroupSchema: Schema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    studentId: { type: String, required: true, index: true },
    studentName: { type: String, required: true },
    studentRollNo: { type: String, required: true },
    departmentId: { type: String, required: true, index: true },
    departmentName: { type: String, required: true },
    programName: { type: String, default: 'All Programs' },
    semester: { type: String, default: 'All' },
    subjectName: { type: String, required: true },
    subjectCode: { type: String, required: true },
    groupTitle: { type: String, required: true },
    meetingSchedule: { type: String, required: true },
    peerTutorName: { type: String, required: true },
    membersCount: { type: Number, default: 5 },
    objective: { type: String, default: '' }
  },
  { timestamps: true }
);

export const StudyGroupModel =
  (mongoose.models.StudyGroup as mongoose.Model<IStudyGroup>) ||
  mongoose.model<IStudyGroup>('StudyGroup', StudyGroupSchema);
