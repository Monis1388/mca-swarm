import mongoose, { Schema, Document } from 'mongoose';
import { SubjectType, SubjectStatus } from '../../types/academic';

export interface ISubject extends Document {
  id: string; // unique ID e.g. sbj_12345
  name: string;
  code: string;
  departmentId: string;
  departmentName: string;
  classSectionId?: string;
  className?: string;
  programId?: string;
  programName?: string;
  section?: string;
  subjectType: SubjectType;
  status: SubjectStatus;
  isActive: boolean;
  credits: number;
  lectureHoursPerWeek: number;
  assignedTeacherId?: string;
  assignedTeacherName?: string;
  syllabusOverview?: string;
  createdAt: string;
  updatedAt: string;
}

const SubjectSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  code: { type: String, required: true },
  departmentId: { type: String, required: true },
  departmentName: { type: String, required: true },
  classSectionId: { type: String },
  className: { type: String },
  programId: { type: String },
  programName: { type: String },
  section: { type: String },
  subjectType: { type: String, enum: ['Theory', 'Practical', 'Other'], default: 'Theory' },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  isActive: { type: Boolean, default: true },
  credits: { type: Number, default: 4 },
  lectureHoursPerWeek: { type: Number, default: 4 },
  assignedTeacherId: { type: String },
  assignedTeacherName: { type: String },
  syllabusOverview: { type: String },
  createdAt: { type: String, required: true },
  updatedAt: { type: String, required: true }
});

export const SubjectModel =
  (mongoose.models.Subject as mongoose.Model<ISubject>) ||
  mongoose.model<ISubject>('Subject', SubjectSchema);
