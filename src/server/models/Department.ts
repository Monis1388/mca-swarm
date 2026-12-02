import mongoose, { Schema, Document } from 'mongoose';

export interface IDepartment extends Document {
  id: string; // Keep string ID for compatibility with existing code
  code: string;
  name: string;
  hodId?: string;
  hodName?: string;
  teacherCount: number;
  studentCount: number;
  isActive: boolean;
}

const DepartmentSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  hodId: { type: String },
  hodName: { type: String },
  teacherCount: { type: Number, default: 0 },
  studentCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
});

export const DepartmentModel =
  (mongoose.models.Department as mongoose.Model<IDepartment>) ||
  mongoose.model<IDepartment>('Department', DepartmentSchema);
