import mongoose, { Schema, Document } from 'mongoose';

export interface ITimetable extends Document {
  id: string;
  departmentId: string;
  departmentName: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  timeSlot: string;
  startTime: string;
  endTime: string;
  classSectionId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  teacherId: string;
  teacherName: string;
  roomNo: string;
  status: 'SCHEDULED' | 'CANCELLED' | 'RESCHEDULED';
  overrideReason?: string;
  createdBy: string;
  createdByRole: string;
  createdAt: string;
  updatedAt: string;
}

const TimetableSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  departmentId: { type: String, required: true },
  departmentName: { type: String, required: true },
  day: { 
    type: String, 
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    required: true 
  },
  timeSlot: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  classSectionId: { type: String, required: true },
  className: { type: String, required: true },
  subjectId: { type: String, required: true },
  subjectName: { type: String, required: true },
  subjectCode: { type: String, required: true },
  teacherId: { type: String, required: true },
  teacherName: { type: String, required: true },
  roomNo: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['SCHEDULED', 'CANCELLED', 'RESCHEDULED'],
    default: 'SCHEDULED' 
  },
  overrideReason: { type: String },
  createdBy: { type: String, required: true },
  createdByRole: { type: String, required: true },
  createdAt: { type: String, required: true },
  updatedAt: { type: String, required: true }
});

export const TimetableModel =
  (mongoose.models.Timetable as mongoose.Model<ITimetable>) ||
  mongoose.model<ITimetable>('Timetable', TimetableSchema);
