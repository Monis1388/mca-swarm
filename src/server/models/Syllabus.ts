import mongoose, { Schema, Document } from 'mongoose';

export interface ISyllabus extends Document {
  id: string; // explicitly define id string
  title: string;
  description?: string;
  course: string;
  semester: string;
  section: string;
  subjectId: string;
  subjectName: string;
  fileName: string;
  fileUrl: string;
  uploadedBy: string; // Name of the teacher
  uploadedByTeacherId: string; // ID of the teacher
  createdAt: string;
  updatedAt: string;
}

const SyllabusSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String },
  course: { type: String, required: true },
  semester: { type: String, required: true },
  section: { type: String, required: true },
  subjectId: { type: String, required: true },
  subjectName: { type: String, required: true },
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  uploadedBy: { type: String, required: true },
  uploadedByTeacherId: { type: String, required: true },
  createdAt: { type: String, required: true },
  updatedAt: { type: String, required: true }
});

export const SyllabusModel =
  (mongoose.models.Syllabus as mongoose.Model<ISyllabus>) ||
  mongoose.model<ISyllabus>('Syllabus', SyllabusSchema);
