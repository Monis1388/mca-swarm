import mongoose, { Schema, Document } from 'mongoose';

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

export interface IAcademicCalendarEvent extends Document {
  id: string;
  academicYear: string; // e.g. "2026-2027"
  title: string;
  eventType: AcademicEventType;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  description?: string;
  programId?: string;
  programName?: string;
  semester?: string; // 'All', 'Sem 1', 'Sem 3', 'Odd Semesters', 'Even Semesters'
  departmentId?: string;
  departmentName?: string;
  classSectionId?: string;
  className?: string;
  status: 'Draft' | 'Published';
  createdBy: string;
  createdById?: string;
  createdByRole?: string;
  createdAt: string;
  updatedAt: string;
}

export type AcademicCalendarEventInput = Pick<
  IAcademicCalendarEvent,
  | 'id'
  | 'academicYear'
  | 'title'
  | 'eventType'
  | 'startDate'
  | 'endDate'
  | 'description'
  | 'programId'
  | 'programName'
  | 'semester'
  | 'departmentId'
  | 'departmentName'
  | 'classSectionId'
  | 'className'
  | 'status'
  | 'createdBy'
  | 'createdById'
  | 'createdByRole'
>;

const AcademicCalendarEventSchema: Schema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    academicYear: { type: String, required: true, default: '2026-2027', index: true },
    title: { type: String, required: true },
    eventType: {
      type: String,
      required: true,
      enum: [
        'Semester',
        'Class Commencement',
        'MCQ Test / Unit Test',
        'Logical Question Test',
        'Project Demo',
        'Practical Submission',
        'Practical Examination',
        'End Semester Examination',
        'Workshop / FDP',
        'Industrial Visit',
        'Holiday',
        'Sports / Cultural Program',
        'Fresher / Farewell',
        'Conference',
        'Hackathon / Coding Competition',
        'Internship',
        'Preparation Leave',
        'Vacation',
        'Other'
      ],
      index: true
    },
    startDate: { type: String, required: true, index: true },
    endDate: { type: String, required: true },
    description: { type: String, default: '' },
    programId: { type: String },
    programName: { type: String, default: 'All Programs' },
    semester: { type: String, default: 'All' },
    departmentId: { type: String, index: true },
    departmentName: { type: String, default: 'All Departments' },
    classSectionId: { type: String },
    className: { type: String, default: 'All Classes' },
    status: { type: String, enum: ['Draft', 'Published'], default: 'Published', index: true },
    createdBy: { type: String, required: true },
    createdById: { type: String },
    createdByRole: { type: String, default: 'ACADEMIC_INCHARGE' }
  },
  {
    timestamps: true
  }
);

AcademicCalendarEventSchema.index({ academicYear: 1, startDate: 1 });
AcademicCalendarEventSchema.index({ departmentId: 1, academicYear: 1 });

export const AcademicCalendarEventModel =
  (mongoose.models.AcademicCalendarEvent as mongoose.Model<IAcademicCalendarEvent>) ||
  mongoose.model<IAcademicCalendarEvent>(
    'AcademicCalendarEvent',
    AcademicCalendarEventSchema
  );
