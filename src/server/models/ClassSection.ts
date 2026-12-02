import mongoose, { Schema, Document } from 'mongoose';

export interface IClassSection extends Document {
  id: string;
  programId: string;
  programName: string;
  departmentId: string;
  departmentName: string;
  semesterNumber: number;
  section: string;
  className: string;
  classTeacherId?: string;
  classTeacherName?: string;
  studentCount: number;
  createdAt: string;
  updatedAt: string;
}

const ClassSectionSchema: Schema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    programId: { type: String, required: true },
    programName: { type: String, required: true },
    departmentId: { type: String, required: true },
    departmentName: { type: String, required: true },
    semesterNumber: { type: Number, required: true },
    section: { type: String, required: true },
    className: { type: String, required: true },
    classTeacherId: { type: String },
    classTeacherName: { type: String },
    studentCount: { type: Number, default: 0 }
  },
  {
    timestamps: true
  }
);

export const ClassSectionModel =
  (mongoose.models.ClassSection as mongoose.Model<IClassSection>) ||
  mongoose.model<IClassSection>('ClassSection', ClassSectionSchema);
