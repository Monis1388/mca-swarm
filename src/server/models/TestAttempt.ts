import mongoose, { Schema, Document } from 'mongoose';

export interface ITestAnswer {
  questionId: string;
  selectedOption: 'A' | 'B' | 'C' | 'D' | null;
}

export interface ITestAttempt extends Document {
  id: string;
  testId: string;
  studentId: string;
  studentName: string;
  studentRollNo: string;
  startTime: string;
  endTime?: string;
  status: 'IN_PROGRESS' | 'SUBMITTED';
  answers: ITestAnswer[];
  marksObtained: number;
  totalMarks: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
}

const AnswerSchema = new Schema({
  questionId: { type: String, required: true },
  selectedOption: { type: String, enum: ['A', 'B', 'C', 'D', null], default: null }
});

const TestAttemptSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  testId: { type: String, required: true },
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  studentRollNo: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String },
  status: { type: String, enum: ['IN_PROGRESS', 'SUBMITTED'], default: 'IN_PROGRESS' },
  answers: [AnswerSchema],
  marksObtained: { type: Number, default: 0 },
  totalMarks: { type: Number, default: 0 },
  correctCount: { type: Number, default: 0 },
  wrongCount: { type: Number, default: 0 },
  unansweredCount: { type: Number, default: 0 }
});

export const TestAttemptModel =
  (mongoose.models.TestAttempt as mongoose.Model<ITestAttempt>) ||
  mongoose.model<ITestAttempt>('TestAttempt', TestAttemptSchema);
