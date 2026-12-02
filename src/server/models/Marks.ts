import mongoose, { Schema, Document } from 'mongoose';

export interface IMarks extends Document {
  studentId: string;
  studentName: string;
  rollNumber: string;
  subjectId: string;
  subjectName: string;
  classSectionId: string;
  className: string;
  departmentId?: string;
  classId?: string;
  sectionId?: string;
  teacherId: string;
  teacherName?: string;
  internalMarks: number;
  totalMarks: number;
  academicYear: string;
  history?: {
    internalMarks: number;
    totalMarks?: number;
    updatedAt: Date;
    updatedBy: string;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const MarksSchema: Schema = new Schema({
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  rollNumber: { type: String, required: true },
  subjectId: { type: String, required: true },
  subjectName: { type: String, required: true },
  classSectionId: { type: String, required: true },
  className: { type: String, required: true },
  departmentId: { type: String },
  classId: { type: String },
  sectionId: { type: String },
  teacherId: { type: String, required: true },
  teacherName: { type: String },
  internalMarks: { type: Number, required: true, default: 0 },
  totalMarks: { type: Number, required: true, default: 0 },
  academicYear: { type: String, required: true, default: '2025-2026' },
  history: [{
    internalMarks: Number,
    totalMarks: Number,
    updatedAt: Date,
    updatedBy: String
  }]
}, { timestamps: true });

// Ensure one student only has one marks record per subject
MarksSchema.index({ studentId: 1, subjectId: 1 }, { unique: true });

export const MarksModel =
  (mongoose.models.Marks as mongoose.Model<IMarks>) ||
  mongoose.model<IMarks>('Marks', MarksSchema);
