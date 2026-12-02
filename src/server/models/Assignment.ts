import mongoose, { Schema, Document } from 'mongoose';

export interface IAssignment extends Document {
  id: string; // Keep string ID for compatibility with existing code
  title: string;
  description: string;
  subjectId: string;
  subjectName: string;
  classSectionId: string;
  className: string;
  teacherId: string;
  teacherName: string;
  assignmentType: string;
  instructions?: string;
  startDate: string;
  deadline: string;
  documentUrl?: string;
  documentName?: string;
  totalPoints: number;
  submissionInstructions?: string;
  status: string;
  createdAt: string;
}

const AssignmentSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  subjectId: { type: String, required: true },
  subjectName: { type: String, required: true },
  classSectionId: { type: String, required: true },
  className: { type: String, required: true },
  teacherId: { type: String, required: true },
  teacherName: { type: String, required: true },
  assignmentType: { type: String, default: 'Homework' },
  instructions: { type: String },
  startDate: { type: String, required: true },
  deadline: { type: String, required: true },
  documentUrl: { type: String },
  documentName: { type: String },
  totalPoints: { type: Number, default: 100 },
  submissionInstructions: { type: String },
  status: { type: String, default: 'PUBLISHED' },
  createdAt: { type: String, required: true }
});

export const AssignmentModel =
  (mongoose.models.Assignment as mongoose.Model<IAssignment>) ||
  mongoose.model<IAssignment>('Assignment', AssignmentSchema);
