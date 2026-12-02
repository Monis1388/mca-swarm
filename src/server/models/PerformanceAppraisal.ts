import mongoose, { Schema, Document } from 'mongoose';

export interface IEvidenceDocument {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize?: string;
  category: 'CAT_I' | 'CAT_II' | 'CAT_III';
  activityType: string;
  activityTitle: string;
  uploadedAt: string;
}

export interface ICategoryICourse {
  id: string;
  subjectCode: string;
  subjectName: string;
  className: string;
  section: string;
  lectureHours: number;
  practicalHours: number;
  tutorialHours: number;
  totalClassesScheduled: number;
  totalClassesConducted: number;
  percentageConducted: number;
  teachingMaterialsUsed: string;
  additionalResourcesProvided: string;
  innovativeTeachingMethods: string;
  courseImprovementActivities: string;
  evidenceDocumentId?: string;
  evidenceDocumentUrl?: string;
  evidenceDocumentName?: string;
  apiScore: number;
}

export interface ICategoryIExamDuties {
  examinationDuties: string; // invigilation, coordination
  valuationDuties: string; // answer sheet evaluation
  internalExaminerDuties: string; // internal viva / practicals
  externalExaminerDuties: string; // external viva / paper check
  paperSettingDuties: string; // question paper setting
  evidenceDocumentUrl?: string;
  evidenceDocumentName?: string;
  apiScore: number;
}

export interface ICategoryIIActivity {
  id: string;
  activityType:
    | 'EXTENSION'
    | 'CO_CURRICULAR'
    | 'FIELD_BASED'
    | 'SYSTEM_ADMIN'
    | 'INSTITUTIONAL'
    | 'COMMITTEE'
    | 'PROFESSIONAL_MEMBERSHIP'
    | 'TRAINING_FDP'
    | 'OTHER_DEVELOPMENT';
  title: string;
  description: string;
  role: string;
  durationOrDate: string;
  organizationOrBody: string;
  evidenceDocumentUrl?: string;
  evidenceDocumentName?: string;
  apiScore: number;
}

export interface ICategoryIIIActivity {
  id: string;
  activityType:
    | 'JOURNAL_PAPER'
    | 'CONFERENCE_PAPER'
    | 'BOOK_CHAPTER'
    | 'BOOK'
    | 'RESEARCH_PROJECT'
    | 'CONSULTANCY'
    | 'RESEARCH_GUIDANCE'
    | 'TRAINING_FDP_CONDUCTED'
    | 'CONFERENCE_PRESENTATION'
    | 'INVITED_LECTURE';
  title: string;
  details: string; // journal name, publisher, project agency, etc.
  issnIsbn?: string;
  impactFactorOrFunding?: string;
  indexing?: string; // UGC CARE, Scopus, SCI, Peer Reviewed
  authorshipOrRole?: string; // First Author, Corresponding, PI, Co-PI
  dateOrYear: string;
  evidenceDocumentUrl?: string;
  evidenceDocumentName?: string;
  apiScore: number;
}

export interface IPerformanceAppraisal extends Document {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherEmail: string;
  departmentId: string;
  departmentName: string;
  designation: string;
  academicYear: string; // e.g. "2025-2026"
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED';
  
  // Category I
  categoryICourses: ICategoryICourse[];
  categoryIExamDuties: ICategoryIExamDuties;
  categoryIScore: number;

  // Category II
  categoryIIActivities: ICategoryIIActivity[];
  categoryIIScore: number;

  // Category III
  categoryIIIActivities: ICategoryIIIActivity[];
  categoryIIIScore: number;

  // Total & Breakdown
  totalApiScore: number;
  scoreBreakdown: {
    categoryI: { coursesScore: number; examDutiesScore: number; total: number };
    categoryII: { total: number; cappedTotal: number };
    categoryIII: { total: number };
    grandTotal: number;
  };

  // Evidence
  evidenceDocuments: IEvidenceDocument[];

  // Verification & Remarks
  verification: {
    verifiedById?: string;
    verifiedByName?: string;
    verifiedByRole?: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED';
    remarks?: string;
    verifiedAt?: string;
  };

  submittedAt?: string;
  createdAt: string;
  updatedAt: string;
}

const EvidenceDocumentSchema = new Schema({
  id: { type: String, required: true },
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  fileSize: { type: String },
  category: { type: String, required: true },
  activityType: { type: String, required: true },
  activityTitle: { type: String, required: true },
  uploadedAt: { type: String, required: true }
});

const CategoryICourseSchema = new Schema({
  id: { type: String, required: true },
  subjectCode: { type: String, required: true },
  subjectName: { type: String, required: true },
  className: { type: String, required: true },
  section: { type: String, default: 'A' },
  lectureHours: { type: Number, default: 0 },
  practicalHours: { type: Number, default: 0 },
  tutorialHours: { type: Number, default: 0 },
  totalClassesScheduled: { type: Number, default: 0 },
  totalClassesConducted: { type: Number, default: 0 },
  percentageConducted: { type: Number, default: 0 },
  teachingMaterialsUsed: { type: String, default: '' },
  additionalResourcesProvided: { type: String, default: '' },
  innovativeTeachingMethods: { type: String, default: '' },
  courseImprovementActivities: { type: String, default: '' },
  evidenceDocumentId: { type: String },
  evidenceDocumentUrl: { type: String },
  evidenceDocumentName: { type: String },
  apiScore: { type: Number, default: 0 }
});

const CategoryIExamDutiesSchema = new Schema({
  examinationDuties: { type: String, default: '' },
  valuationDuties: { type: String, default: '' },
  internalExaminerDuties: { type: String, default: '' },
  externalExaminerDuties: { type: String, default: '' },
  paperSettingDuties: { type: String, default: '' },
  evidenceDocumentUrl: { type: String },
  evidenceDocumentName: { type: String },
  apiScore: { type: Number, default: 0 }
});

const CategoryIIActivitySchema = new Schema({
  id: { type: String, required: true },
  activityType: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  role: { type: String, default: '' },
  durationOrDate: { type: String, default: '' },
  organizationOrBody: { type: String, default: '' },
  evidenceDocumentUrl: { type: String },
  evidenceDocumentName: { type: String },
  apiScore: { type: Number, default: 0 }
});

const CategoryIIIActivitySchema = new Schema({
  id: { type: String, required: true },
  activityType: { type: String, required: true },
  title: { type: String, required: true },
  details: { type: String, default: '' },
  issnIsbn: { type: String, default: '' },
  impactFactorOrFunding: { type: String, default: '' },
  indexing: { type: String, default: '' },
  authorshipOrRole: { type: String, default: '' },
  dateOrYear: { type: String, default: '' },
  evidenceDocumentUrl: { type: String },
  evidenceDocumentName: { type: String },
  apiScore: { type: Number, default: 0 }
});

const PerformanceAppraisalSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    teacherId: { type: String, required: true, index: true },
    teacherName: { type: String, required: true },
    teacherEmail: { type: String, default: '' },
    departmentId: { type: String, required: true, index: true },
    departmentName: { type: String, required: true },
    designation: { type: String, default: 'Assistant Professor' },
    academicYear: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED', 'CHANGES_REQUESTED'],
      default: 'DRAFT',
      index: true
    },
    categoryICourses: { type: [CategoryICourseSchema], default: [] },
    categoryIExamDuties: { type: CategoryIExamDutiesSchema, default: () => ({}) },
    categoryIScore: { type: Number, default: 0 },

    categoryIIActivities: { type: [CategoryIIActivitySchema], default: [] },
    categoryIIScore: { type: Number, default: 0 },

    categoryIIIActivities: { type: [CategoryIIIActivitySchema], default: [] },
    categoryIIIScore: { type: Number, default: 0 },

    totalApiScore: { type: Number, default: 0 },
    scoreBreakdown: {
      type: Object,
      default: () => ({
        categoryI: { coursesScore: 0, examDutiesScore: 0, total: 0 },
        categoryII: { total: 0, cappedTotal: 0 },
        categoryIII: { total: 0 },
        grandTotal: 0
      })
    },

    evidenceDocuments: { type: [EvidenceDocumentSchema], default: [] },

    verification: {
      verifiedById: { type: String },
      verifiedByName: { type: String },
      verifiedByRole: { type: String },
      status: {
        type: String,
        enum: ['PENDING', 'APPROVED', 'REJECTED', 'CHANGES_REQUESTED'],
        default: 'PENDING'
      },
      remarks: { type: String, default: '' },
      verifiedAt: { type: String }
    },

    submittedAt: { type: String }
  },
  {
    timestamps: true
  }
);

PerformanceAppraisalSchema.index({ teacherId: 1, academicYear: 1 }, { unique: true });
PerformanceAppraisalSchema.index({ departmentId: 1, academicYear: 1 });

export const PerformanceAppraisalModel =
  (mongoose.models.PerformanceAppraisal as mongoose.Model<IPerformanceAppraisal>) ||
  mongoose.model<IPerformanceAppraisal>(
    'PerformanceAppraisal',
    PerformanceAppraisalSchema
  );
