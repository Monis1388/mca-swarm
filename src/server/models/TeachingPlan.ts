import mongoose, { Schema, Document } from 'mongoose';

export interface ITeachingPlan extends Document {
  teacherId: string;
  subjectId: string;
  subjectName: string;
  classSectionId: string;
  className: string;
  date: Date;
  topic: string;
  activity: string;
  status: 'Pending' | 'Completed' | 'Rescheduled';
  executionDate?: Date;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TeachingPlanSchema: Schema = new Schema({
  teacherId: { type: String, required: true },
  subjectId: { type: String, required: true },
  subjectName: { type: String, required: true },
  classSectionId: { type: String, required: true },
  className: { type: String, required: true },
  date: { type: Date, required: true },
  topic: { type: String, required: true },
  activity: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Completed', 'Rescheduled'], default: 'Pending' },
  executionDate: { type: Date },
  remarks: { type: String }
}, { timestamps: true });

// Indexes for fast fetching
TeachingPlanSchema.index({ teacherId: 1, date: -1 });
TeachingPlanSchema.index({ classSectionId: 1, subjectId: 1 });

export const TeachingPlanModel =
  (mongoose.models.TeachingPlan as mongoose.Model<ITeachingPlan>) ||
  mongoose.model<ITeachingPlan>('TeachingPlan', TeachingPlanSchema);
