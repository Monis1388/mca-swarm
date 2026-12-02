import mongoose, { Schema, Document } from 'mongoose';

export type TeacherType = 'Subject Teacher' | 'Class Teacher';

export interface ITeacherRoleAssignment extends Document {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherEmail?: string;
  teacherType: TeacherType;
  departmentId: string;
  departmentName: string;
  roleName: string;
  academicYear: string;
  assignedById: string;
  assignedByName: string;
  assignedByRole: string;
  assignedAt: string;
  status: 'ACTIVE' | 'REVOKED';
  isActive: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

const TeacherRoleAssignmentSchema: Schema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    teacherId: { type: String, required: true, index: true },
    teacherName: { type: String, required: true },
    teacherEmail: { type: String, default: '' },
    teacherType: {
      type: String,
      required: true,
      enum: ['Subject Teacher', 'Class Teacher'],
      index: true
    },
    departmentId: { type: String, required: true, index: true },
    departmentName: { type: String, required: true },
    roleName: { type: String, required: true, trim: true, index: true },
    academicYear: { type: String, required: true, default: '2026-2027', index: true },
    assignedById: { type: String, required: true },
    assignedByName: { type: String, required: true },
    assignedByRole: { type: String, required: true },
    assignedAt: { type: String, default: () => new Date().toISOString() },
    status: { type: String, enum: ['ACTIVE', 'REVOKED'], default: 'ACTIVE', index: true },
    isActive: { type: Boolean, default: true, index: true },
    notes: { type: String, default: '' }
  },
  {
    timestamps: true
  }
);

TeacherRoleAssignmentSchema.index({ teacherId: 1, roleName: 1, academicYear: 1, status: 1 });
TeacherRoleAssignmentSchema.index({ departmentId: 1, teacherType: 1 });

export const TeacherRoleAssignmentModel =
  (mongoose.models.TeacherRoleAssignment as mongoose.Model<ITeacherRoleAssignment>) ||
  mongoose.model<ITeacherRoleAssignment>(
    'TeacherRoleAssignment',
    TeacherRoleAssignmentSchema
  );
