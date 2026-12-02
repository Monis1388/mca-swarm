import mongoose, { Schema, Document } from 'mongoose';

export interface ITeacherAssignment extends Document {
  id: string; // Keep string ID for compatibility with existing code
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

const TeacherAssignmentSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  subjectId: { type: String, required: true },
  subjectName: { type: String, required: true },
  subjectCode: { type: String, required: true },
  teacherId: { type: String, required: true },
  teacherName: { type: String, required: true },
  classSectionId: { type: String, required: true },
  className: { type: String, required: true },
  departmentId: { type: String, required: true },
  assignedHours: { type: Number, default: 0 },
  academicYear: { type: String, default: '2025-2026' },
  assignedAt: { type: String, required: true }
});

export const TeacherAssignmentModel =
  (mongoose.models.TeacherAssignment as mongoose.Model<ITeacherAssignment>) ||
  mongoose.model<ITeacherAssignment>('TeacherAssignment', TeacherAssignmentSchema);
