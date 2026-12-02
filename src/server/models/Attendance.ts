import mongoose, { Schema, Document } from 'mongoose';

export interface IAttendanceRecord extends Document {
  id: string;
  timetableEntryId?: string;
  lectureDate: string; // YYYY-MM-DD
  departmentId?: string;
  classSectionId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  studentId: string;
  studentName: string;
  studentRollNo: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE';
  recordedAt: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const AttendanceSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  timetableEntryId: { type: String, default: '' },
  lectureDate: { type: String, required: true },
  departmentId: { type: String, default: '' },
  classSectionId: { type: String, required: true },
  className: { type: String, required: true },
  subjectId: { type: String, required: true },
  subjectName: { type: String, required: true },
  teacherId: { type: String, required: true },
  teacherName: { type: String, required: true },
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  studentRollNo: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['PRESENT', 'ABSENT', 'LATE'],
    required: true,
    default: 'PRESENT'
  },
  recordedAt: { type: String, required: true }
}, { timestamps: true });

// Compound index to guarantee uniqueness per student per subject + class + date
AttendanceSchema.index({ subjectId: 1, classSectionId: 1, lectureDate: 1, studentId: 1 }, { unique: true });
// Compound indexes for fast query filtering
AttendanceSchema.index({ classSectionId: 1, lectureDate: 1 });
AttendanceSchema.index({ subjectId: 1, classSectionId: 1 });
AttendanceSchema.index({ studentId: 1 });
AttendanceSchema.index({ teacherId: 1 });
AttendanceSchema.index({ lectureDate: 1 });

export const AttendanceModel =
  (mongoose.models.Attendance as mongoose.Model<IAttendanceRecord>) ||
  mongoose.model<IAttendanceRecord>('Attendance', AttendanceSchema);
