import mongoose, { Schema, Document } from 'mongoose';

export interface ITestQuestion {
  id: string;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: 'A' | 'B' | 'C' | 'D';
  marks: number;
}

export interface IOnlineTest extends Document {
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
  questions: ITestQuestion[];
  createdAt: string;
}

const QuestionSchema = new Schema({
  id: { type: String, required: true },
  text: { type: String, required: true },
  optionA: { type: String, required: true },
  optionB: { type: String, required: true },
  optionC: { type: String, required: true },
  optionD: { type: String, required: true },
  correctOption: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
  marks: { type: Number, required: true, default: 1 }
});

const OnlineTestSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  subjectId: { type: String, required: true },
  subjectName: { type: String, required: true },
  classSectionId: { type: String, required: true },
  className: { type: String, required: true },
  teacherId: { type: String, required: true },
  teacherName: { type: String, required: true },
  testDate: { type: String, required: true },
  durationMinutes: { type: Number, required: true, default: 60 },
  maxMarks: { type: Number, required: true },
  negativeMarks: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: false },
  questions: [QuestionSchema],
  createdAt: { type: String, required: true }
});

export const OnlineTestModel =
  (mongoose.models.OnlineTest as mongoose.Model<IOnlineTest>) ||
  mongoose.model<IOnlineTest>('OnlineTest', OnlineTestSchema);
