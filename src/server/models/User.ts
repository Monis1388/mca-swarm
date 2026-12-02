import mongoose, { Schema, Document } from 'mongoose';
import { PrimaryRole } from '../../types/auth';

export interface IUser extends Document {
  id: string; // Keep string ID for compatibility with existing code
  username: string;
  email: string;
  fullName: string;
  role: PrimaryRole;
  permissions?: string[];
  departmentId?: string;
  departmentName?: string;
  employeeId?: string;
  studentRollNo?: string;
  classSectionId?: string;
  className?: string;
  avatarUrl?: string;
  studentRoles?: string[];
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  passwordHash: string;
}

const UserSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  role: { type: String, required: true },
  permissions: { type: [String] },
  studentRoles: { type: [String], default: [] },
  departmentId: { type: String },
  departmentName: { type: String },
  employeeId: { type: String },
  studentRollNo: { type: String },
  classSectionId: { type: String },
  className: { type: String },
  avatarUrl: { type: String },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: String },
  createdAt: { type: String },
  passwordHash: { type: String, required: true }
});

export const UserModel =
  (mongoose.models.User as mongoose.Model<IUser>) ||
  mongoose.model<IUser>('User', UserSchema);
