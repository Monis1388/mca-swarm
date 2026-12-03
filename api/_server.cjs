var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/server/vercelHandler.ts
var vercelHandler_exports = {};
__export(vercelHandler_exports, {
  default: () => handler
});
module.exports = __toCommonJS(vercelHandler_exports);

// src/server/app.ts
var import_express = __toESM(require("express"), 1);
var import_mongoose19 = __toESM(require("mongoose"), 1);
var import_path2 = __toESM(require("path"), 1);
var import_cookie_parser = __toESM(require("cookie-parser"), 1);
var import_bcryptjs2 = __toESM(require("bcryptjs"), 1);
var import_zod = require("zod");
var import_multer = __toESM(require("multer"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_os = __toESM(require("os"), 1);

// src/server/models/Syllabus.ts
var import_mongoose = __toESM(require("mongoose"), 1);
var SyllabusSchema = new import_mongoose.Schema({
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
var SyllabusModel = import_mongoose.default.models.Syllabus || import_mongoose.default.model("Syllabus", SyllabusSchema);

// src/server/models/Timetable.ts
var import_mongoose2 = __toESM(require("mongoose"), 1);
var TimetableSchema = new import_mongoose2.Schema({
  id: { type: String, required: true, unique: true },
  departmentId: { type: String, required: true },
  departmentName: { type: String, required: true },
  day: {
    type: String,
    enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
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
    enum: ["SCHEDULED", "CANCELLED", "RESCHEDULED"],
    default: "SCHEDULED"
  },
  overrideReason: { type: String },
  createdBy: { type: String, required: true },
  createdByRole: { type: String, required: true },
  createdAt: { type: String, required: true },
  updatedAt: { type: String, required: true }
});
var TimetableModel = import_mongoose2.default.models.Timetable || import_mongoose2.default.model("Timetable", TimetableSchema);

// src/server/models/TeacherAssignment.ts
var import_mongoose3 = __toESM(require("mongoose"), 1);
var TeacherAssignmentSchema = new import_mongoose3.Schema({
  id: { type: String, required: true, unique: true },
  subjectId: { type: String, required: true },
  subjectName: { type: String, required: true },
  subjectCode: { type: String, required: true },
  teacherId: { type: String, required: true },
  teacherName: { type: String, required: true },
  classSectionId: { type: String, required: true },
  className: { type: String, required: true },
  departmentId: { type: String, required: true },
  assignedHours: { type: Number, default: 0 },
  academicYear: { type: String, default: "2025-2026" },
  assignedAt: { type: String, required: true }
});
var TeacherAssignmentModel = import_mongoose3.default.models.TeacherAssignment || import_mongoose3.default.model("TeacherAssignment", TeacherAssignmentSchema);

// src/server/models/User.ts
var import_mongoose4 = __toESM(require("mongoose"), 1);
var UserSchema = new import_mongoose4.Schema({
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
var UserModel = import_mongoose4.default.models.User || import_mongoose4.default.model("User", UserSchema);

// src/server/models/Assignment.ts
var import_mongoose5 = __toESM(require("mongoose"), 1);
var AssignmentSchema = new import_mongoose5.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  subjectId: { type: String, required: true },
  subjectName: { type: String, required: true },
  classSectionId: { type: String, required: true },
  className: { type: String, required: true },
  teacherId: { type: String, required: true },
  teacherName: { type: String, required: true },
  assignmentType: { type: String, default: "Homework" },
  instructions: { type: String },
  startDate: { type: String, required: true },
  deadline: { type: String, required: true },
  documentUrl: { type: String },
  documentName: { type: String },
  totalPoints: { type: Number, default: 100 },
  submissionInstructions: { type: String },
  status: { type: String, default: "PUBLISHED" },
  createdAt: { type: String, required: true }
});
var AssignmentModel = import_mongoose5.default.models.Assignment || import_mongoose5.default.model("Assignment", AssignmentSchema);

// src/server/models/Attendance.ts
var import_mongoose6 = __toESM(require("mongoose"), 1);
var AttendanceSchema = new import_mongoose6.Schema({
  id: { type: String, required: true, unique: true },
  timetableEntryId: { type: String, default: "" },
  lectureDate: { type: String, required: true },
  departmentId: { type: String, default: "" },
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
    enum: ["PRESENT", "ABSENT", "LATE"],
    required: true,
    default: "PRESENT"
  },
  recordedAt: { type: String, required: true }
}, { timestamps: true });
AttendanceSchema.index({ subjectId: 1, classSectionId: 1, lectureDate: 1, studentId: 1 }, { unique: true });
AttendanceSchema.index({ classSectionId: 1, lectureDate: 1 });
AttendanceSchema.index({ subjectId: 1, classSectionId: 1 });
AttendanceSchema.index({ studentId: 1 });
AttendanceSchema.index({ teacherId: 1 });
AttendanceSchema.index({ lectureDate: 1 });
var AttendanceModel = import_mongoose6.default.models.Attendance || import_mongoose6.default.model("Attendance", AttendanceSchema);

// src/server/models/OnlineTest.ts
var import_mongoose7 = __toESM(require("mongoose"), 1);
var QuestionSchema = new import_mongoose7.Schema({
  id: { type: String, required: true },
  text: { type: String, required: true },
  optionA: { type: String, required: true },
  optionB: { type: String, required: true },
  optionC: { type: String, required: true },
  optionD: { type: String, required: true },
  correctOption: { type: String, enum: ["A", "B", "C", "D"], required: true },
  marks: { type: Number, required: true, default: 1 }
});
var OnlineTestSchema = new import_mongoose7.Schema({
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
var OnlineTestModel = import_mongoose7.default.models.OnlineTest || import_mongoose7.default.model("OnlineTest", OnlineTestSchema);

// src/server/models/TestAttempt.ts
var import_mongoose8 = __toESM(require("mongoose"), 1);
var AnswerSchema = new import_mongoose8.Schema({
  questionId: { type: String, required: true },
  selectedOption: { type: String, enum: ["A", "B", "C", "D", null], default: null }
});
var TestAttemptSchema = new import_mongoose8.Schema({
  id: { type: String, required: true, unique: true },
  testId: { type: String, required: true },
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  studentRollNo: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String },
  status: { type: String, enum: ["IN_PROGRESS", "SUBMITTED"], default: "IN_PROGRESS" },
  answers: [AnswerSchema],
  marksObtained: { type: Number, default: 0 },
  totalMarks: { type: Number, default: 0 },
  correctCount: { type: Number, default: 0 },
  wrongCount: { type: Number, default: 0 },
  unansweredCount: { type: Number, default: 0 }
});
var TestAttemptModel = import_mongoose8.default.models.TestAttempt || import_mongoose8.default.model("TestAttempt", TestAttemptSchema);

// src/server/models/Subject.ts
var import_mongoose9 = __toESM(require("mongoose"), 1);
var SubjectSchema = new import_mongoose9.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  code: { type: String, required: true },
  departmentId: { type: String, required: true },
  departmentName: { type: String, required: true },
  classSectionId: { type: String },
  className: { type: String },
  programId: { type: String },
  programName: { type: String },
  section: { type: String },
  subjectType: { type: String, enum: ["Theory", "Practical", "Other"], default: "Theory" },
  status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
  isActive: { type: Boolean, default: true },
  credits: { type: Number, default: 4 },
  lectureHoursPerWeek: { type: Number, default: 4 },
  assignedTeacherId: { type: String },
  assignedTeacherName: { type: String },
  syllabusOverview: { type: String },
  createdAt: { type: String, required: true },
  updatedAt: { type: String, required: true }
});
var SubjectModel = import_mongoose9.default.models.Subject || import_mongoose9.default.model("Subject", SubjectSchema);

// src/server/models/ClassSection.ts
var import_mongoose10 = __toESM(require("mongoose"), 1);
var ClassSectionSchema = new import_mongoose10.Schema(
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
var ClassSectionModel = import_mongoose10.default.models.ClassSection || import_mongoose10.default.model("ClassSection", ClassSectionSchema);

// src/server/models/Department.ts
var import_mongoose11 = __toESM(require("mongoose"), 1);
var DepartmentSchema = new import_mongoose11.Schema({
  id: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  hodId: { type: String },
  hodName: { type: String },
  teacherCount: { type: Number, default: 0 },
  studentCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
});
var DepartmentModel = import_mongoose11.default.models.Department || import_mongoose11.default.model("Department", DepartmentSchema);

// src/server/models/Marks.ts
var import_mongoose12 = __toESM(require("mongoose"), 1);
var MarksSchema = new import_mongoose12.Schema({
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  rollNumber: { type: String, required: true },
  subjectId: { type: String, required: true },
  subjectName: { type: String, required: true },
  classSectionId: { type: String, required: true },
  className: { type: String, required: true },
  departmentId: { type: String },
  classId: { type: String },
  sectionId: { type: String },
  teacherId: { type: String, required: true },
  teacherName: { type: String },
  internalMarks: { type: Number, required: true, default: 0 },
  totalMarks: { type: Number, required: true, default: 0 },
  academicYear: { type: String, required: true, default: "2025-2026" },
  history: [{
    internalMarks: Number,
    totalMarks: Number,
    updatedAt: Date,
    updatedBy: String
  }]
}, { timestamps: true });
MarksSchema.index({ studentId: 1, subjectId: 1 }, { unique: true });
var MarksModel = import_mongoose12.default.models.Marks || import_mongoose12.default.model("Marks", MarksSchema);

// src/server/models/TeachingPlan.ts
var import_mongoose13 = __toESM(require("mongoose"), 1);
var TeachingPlanSchema = new import_mongoose13.Schema({
  teacherId: { type: String, required: true },
  subjectId: { type: String, required: true },
  subjectName: { type: String, required: true },
  classSectionId: { type: String, required: true },
  className: { type: String, required: true },
  date: { type: Date, required: true },
  topic: { type: String, required: true },
  activity: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Completed", "Rescheduled"], default: "Pending" },
  executionDate: { type: Date },
  remarks: { type: String }
}, { timestamps: true });
TeachingPlanSchema.index({ teacherId: 1, date: -1 });
TeachingPlanSchema.index({ classSectionId: 1, subjectId: 1 });
var TeachingPlanModel = import_mongoose13.default.models.TeachingPlan || import_mongoose13.default.model("TeachingPlan", TeachingPlanSchema);

// src/server/models/PerformanceAppraisal.ts
var import_mongoose14 = __toESM(require("mongoose"), 1);
var EvidenceDocumentSchema = new import_mongoose14.Schema({
  id: { type: String, required: true },
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  fileSize: { type: String },
  category: { type: String, required: true },
  activityType: { type: String, required: true },
  activityTitle: { type: String, required: true },
  uploadedAt: { type: String, required: true }
});
var CategoryICourseSchema = new import_mongoose14.Schema({
  id: { type: String, required: true },
  subjectCode: { type: String, required: true },
  subjectName: { type: String, required: true },
  className: { type: String, required: true },
  section: { type: String, default: "A" },
  lectureHours: { type: Number, default: 0 },
  practicalHours: { type: Number, default: 0 },
  tutorialHours: { type: Number, default: 0 },
  totalClassesScheduled: { type: Number, default: 0 },
  totalClassesConducted: { type: Number, default: 0 },
  percentageConducted: { type: Number, default: 0 },
  teachingMaterialsUsed: { type: String, default: "" },
  additionalResourcesProvided: { type: String, default: "" },
  innovativeTeachingMethods: { type: String, default: "" },
  courseImprovementActivities: { type: String, default: "" },
  evidenceDocumentId: { type: String },
  evidenceDocumentUrl: { type: String },
  evidenceDocumentName: { type: String },
  apiScore: { type: Number, default: 0 }
});
var CategoryIExamDutiesSchema = new import_mongoose14.Schema({
  examinationDuties: { type: String, default: "" },
  valuationDuties: { type: String, default: "" },
  internalExaminerDuties: { type: String, default: "" },
  externalExaminerDuties: { type: String, default: "" },
  paperSettingDuties: { type: String, default: "" },
  evidenceDocumentUrl: { type: String },
  evidenceDocumentName: { type: String },
  apiScore: { type: Number, default: 0 }
});
var CategoryIIActivitySchema = new import_mongoose14.Schema({
  id: { type: String, required: true },
  activityType: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: "" },
  role: { type: String, default: "" },
  durationOrDate: { type: String, default: "" },
  organizationOrBody: { type: String, default: "" },
  evidenceDocumentUrl: { type: String },
  evidenceDocumentName: { type: String },
  apiScore: { type: Number, default: 0 }
});
var CategoryIIIActivitySchema = new import_mongoose14.Schema({
  id: { type: String, required: true },
  activityType: { type: String, required: true },
  title: { type: String, required: true },
  details: { type: String, default: "" },
  issnIsbn: { type: String, default: "" },
  impactFactorOrFunding: { type: String, default: "" },
  indexing: { type: String, default: "" },
  authorshipOrRole: { type: String, default: "" },
  dateOrYear: { type: String, default: "" },
  evidenceDocumentUrl: { type: String },
  evidenceDocumentName: { type: String },
  apiScore: { type: Number, default: 0 }
});
var PerformanceAppraisalSchema = new import_mongoose14.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    teacherId: { type: String, required: true, index: true },
    teacherName: { type: String, required: true },
    teacherEmail: { type: String, default: "" },
    departmentId: { type: String, required: true, index: true },
    departmentName: { type: String, required: true },
    designation: { type: String, default: "Assistant Professor" },
    academicYear: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ["DRAFT", "SUBMITTED", "APPROVED", "REJECTED", "CHANGES_REQUESTED"],
      default: "DRAFT",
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
        enum: ["PENDING", "APPROVED", "REJECTED", "CHANGES_REQUESTED"],
        default: "PENDING"
      },
      remarks: { type: String, default: "" },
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
var PerformanceAppraisalModel = import_mongoose14.default.models.PerformanceAppraisal || import_mongoose14.default.model(
  "PerformanceAppraisal",
  PerformanceAppraisalSchema
);

// src/server/models/AcademicCalendarEvent.ts
var import_mongoose15 = __toESM(require("mongoose"), 1);
var AcademicCalendarEventSchema = new import_mongoose15.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    academicYear: { type: String, required: true, default: "2026-2027", index: true },
    title: { type: String, required: true },
    eventType: {
      type: String,
      required: true,
      enum: [
        "Semester",
        "Class Commencement",
        "MCQ Test / Unit Test",
        "Logical Question Test",
        "Project Demo",
        "Practical Submission",
        "Practical Examination",
        "End Semester Examination",
        "Workshop / FDP",
        "Industrial Visit",
        "Holiday",
        "Sports / Cultural Program",
        "Fresher / Farewell",
        "Conference",
        "Hackathon / Coding Competition",
        "Internship",
        "Preparation Leave",
        "Vacation",
        "Other"
      ],
      index: true
    },
    startDate: { type: String, required: true, index: true },
    endDate: { type: String, required: true },
    description: { type: String, default: "" },
    programId: { type: String },
    programName: { type: String, default: "All Programs" },
    semester: { type: String, default: "All" },
    departmentId: { type: String, index: true },
    departmentName: { type: String, default: "All Departments" },
    classSectionId: { type: String },
    className: { type: String, default: "All Classes" },
    status: { type: String, enum: ["Draft", "Published"], default: "Published", index: true },
    createdBy: { type: String, required: true },
    createdById: { type: String },
    createdByRole: { type: String, default: "ACADEMIC_INCHARGE" }
  },
  {
    timestamps: true
  }
);
AcademicCalendarEventSchema.index({ academicYear: 1, startDate: 1 });
AcademicCalendarEventSchema.index({ departmentId: 1, academicYear: 1 });
var AcademicCalendarEventModel = import_mongoose15.default.models.AcademicCalendarEvent || import_mongoose15.default.model(
  "AcademicCalendarEvent",
  AcademicCalendarEventSchema
);

// src/server/models/StudentRoleAssignment.ts
var import_mongoose16 = __toESM(require("mongoose"), 1);
var StudentRoleAssignmentSchema = new import_mongoose16.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    studentId: { type: String, required: true, index: true },
    studentName: { type: String, required: true },
    studentRollNo: { type: String, required: true },
    studentEmail: { type: String },
    departmentId: { type: String, required: true, index: true },
    departmentName: { type: String, required: true },
    classSectionId: { type: String, index: true },
    className: { type: String },
    section: { type: String },
    role: {
      type: String,
      required: true,
      enum: ["CR", "ACTIVITY_INCHARGE", "PROGRAM_COORDINATOR"],
      index: true
    },
    academicYear: { type: String, required: true, default: "2026-2027", index: true },
    assignedById: { type: String, required: true },
    assignedByName: { type: String, required: true },
    assignedByRole: { type: String, required: true },
    assignedAt: { type: String, default: () => (/* @__PURE__ */ new Date()).toISOString() },
    status: { type: String, enum: ["ACTIVE", "REVOKED"], default: "ACTIVE", index: true },
    notes: { type: String, default: "" }
  },
  {
    timestamps: true
  }
);
StudentRoleAssignmentSchema.index({ studentId: 1, role: 1, academicYear: 1, status: 1 });
StudentRoleAssignmentSchema.index({ classSectionId: 1, role: 1 });
StudentRoleAssignmentSchema.index({ departmentId: 1, role: 1 });
var StudentRoleAssignmentModel = import_mongoose16.default.models.StudentRoleAssignment || import_mongoose16.default.model(
  "StudentRoleAssignment",
  StudentRoleAssignmentSchema
);
var CRBroadcastSchema = new import_mongoose16.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    classSectionId: { type: String, required: true, index: true },
    className: { type: String, required: true },
    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    authorRollNo: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    priority: { type: String, enum: ["NORMAL", "IMPORTANT", "URGENT"], default: "NORMAL" },
    category: {
      type: String,
      enum: ["ANNOUNCEMENT", "EXAM_REMINDER", "ASSIGNMENT_REMINDER", "CLASS_CHANGE", "OTHER"],
      default: "ANNOUNCEMENT"
    }
  },
  { timestamps: true }
);
var CRBroadcastModel = import_mongoose16.default.models.CRBroadcast || import_mongoose16.default.model("CRBroadcast", CRBroadcastSchema);
var CREscalationSchema = new import_mongoose16.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    classSectionId: { type: String, required: true, index: true },
    className: { type: String, required: true },
    studentId: { type: String, required: true },
    studentName: { type: String, required: true },
    studentRollNo: { type: String, required: true },
    issueType: {
      type: String,
      enum: ["ATTENDANCE_DISCREPANCY", "TIMETABLE_CLASH", "LAB_EQUIPMENT", "STUDY_MATERIAL", "OTHER"],
      required: true
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: ["PENDING", "ACKNOWLEDGED", "RESOLVED", "CLOSED"], default: "PENDING", index: true },
    teacherRemarks: { type: String, default: "" },
    resolvedAt: { type: String }
  },
  { timestamps: true }
);
var CREscalationModel = import_mongoose16.default.models.CREscalation || import_mongoose16.default.model("CREscalation", CREscalationSchema);
var ActivityProposalSchema = new import_mongoose16.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    studentId: { type: String, required: true, index: true },
    studentName: { type: String, required: true },
    studentRollNo: { type: String, required: true },
    departmentId: { type: String, required: true, index: true },
    departmentName: { type: String, required: true },
    title: { type: String, required: true },
    activityType: {
      type: String,
      enum: ["SPORTS", "CULTURAL", "TECHNICAL", "WORKSHOP", "COMPETITION", "COMMUNITY"],
      required: true
    },
    tentativeDate: { type: String, required: true },
    venue: { type: String, required: true },
    expectedParticipants: { type: Number, default: 50 },
    description: { type: String, required: true },
    volunteers: [
      {
        studentName: { type: String },
        rollNo: { type: String },
        role: { type: String }
      }
    ],
    status: { type: String, enum: ["SUBMITTED", "APPROVED", "REJECTED", "COMPLETED"], default: "SUBMITTED" },
    reviewerRemarks: { type: String, default: "" },
    reviewedBy: { type: String }
  },
  { timestamps: true }
);
var ActivityProposalModel = import_mongoose16.default.models.ActivityProposal || import_mongoose16.default.model("ActivityProposal", ActivityProposalSchema);
var StudyGroupSchema = new import_mongoose16.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    studentId: { type: String, required: true, index: true },
    studentName: { type: String, required: true },
    studentRollNo: { type: String, required: true },
    departmentId: { type: String, required: true, index: true },
    departmentName: { type: String, required: true },
    programName: { type: String, default: "All Programs" },
    semester: { type: String, default: "All" },
    subjectName: { type: String, required: true },
    subjectCode: { type: String, required: true },
    groupTitle: { type: String, required: true },
    meetingSchedule: { type: String, required: true },
    peerTutorName: { type: String, required: true },
    membersCount: { type: Number, default: 5 },
    objective: { type: String, default: "" }
  },
  { timestamps: true }
);
var StudyGroupModel = import_mongoose16.default.models.StudyGroup || import_mongoose16.default.model("StudyGroup", StudyGroupSchema);

// src/server/models/TeacherRoleAssignment.ts
var import_mongoose17 = __toESM(require("mongoose"), 1);
var TeacherRoleAssignmentSchema = new import_mongoose17.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    teacherId: { type: String, required: true, index: true },
    teacherName: { type: String, required: true },
    teacherEmail: { type: String, default: "" },
    teacherType: {
      type: String,
      required: true,
      enum: ["Subject Teacher", "Class Teacher"],
      index: true
    },
    departmentId: { type: String, required: true, index: true },
    departmentName: { type: String, required: true },
    roleName: { type: String, required: true, trim: true, index: true },
    academicYear: { type: String, required: true, default: "2026-2027", index: true },
    assignedById: { type: String, required: true },
    assignedByName: { type: String, required: true },
    assignedByRole: { type: String, required: true },
    assignedAt: { type: String, default: () => (/* @__PURE__ */ new Date()).toISOString() },
    status: { type: String, enum: ["ACTIVE", "REVOKED"], default: "ACTIVE", index: true },
    isActive: { type: Boolean, default: true, index: true },
    notes: { type: String, default: "" }
  },
  {
    timestamps: true
  }
);
TeacherRoleAssignmentSchema.index({ teacherId: 1, roleName: 1, academicYear: 1, status: 1 });
TeacherRoleAssignmentSchema.index({ departmentId: 1, teacherType: 1 });
var TeacherRoleAssignmentModel = import_mongoose17.default.models.TeacherRoleAssignment || import_mongoose17.default.model(
  "TeacherRoleAssignment",
  TeacherRoleAssignmentSchema
);

// src/utils/pbasScoring.ts
var DEFAULT_PBAS_SCORING_RULES = {
  categoryI: {
    maxPointsPerCourseClassPercentage: 50,
    minClassPercentageForFullCredit: 80,
    innovativeMethodPoints: 10,
    courseImprovementPoints: 5,
    examDutiesInvigilationPoints: 10,
    valuationDutiesPoints: 10,
    examinerPaperSettingPoints: 10
  },
  categoryII: {
    maxCappedScore: 50,
    extensionActivityPoints: 15,
    coCurricularPoints: 15,
    fieldBasedPoints: 10,
    systemAdminPoints: 15,
    institutionalPoints: 15,
    committeePoints: 10,
    professionalMembershipPoints: 5,
    trainingFdpPoints: 15,
    otherDevelopmentPoints: 10
  },
  categoryIII: {
    journalPaperUgcCareFirstAuthor: 25,
    journalPaperCoAuthor: 15,
    conferencePaper: 10,
    bookInternational: 30,
    bookNational: 20,
    bookChapter: 10,
    researchProjectMajor: 20,
    researchProjectMinor: 10,
    consultancyProject: 10,
    phdGuidanceAwarded: 15,
    phdGuidanceSubmitted: 10,
    pgGuidance: 5,
    fdpConducted: 10,
    invitedLecture: 10,
    conferencePresentation: 5
  }
};
function calculateCategoryICourseScore(course, rules = DEFAULT_PBAS_SCORING_RULES.categoryI) {
  let score = 0;
  const scheduled = Number(course.totalClassesScheduled) || 0;
  const conducted = Number(course.totalClassesConducted) || 0;
  let pct = 0;
  if (scheduled > 0) {
    pct = Math.min(100, Math.round(conducted / scheduled * 100));
  } else if (conducted > 0) {
    pct = 100;
  }
  if (pct >= rules.minClassPercentageForFullCredit) {
    score += rules.maxPointsPerCourseClassPercentage;
  } else if (pct >= 50) {
    score += Math.round(pct / 100 * rules.maxPointsPerCourseClassPercentage);
  }
  if (course.innovativeTeachingMethods && course.innovativeTeachingMethods.trim().length > 5) {
    score += rules.innovativeMethodPoints;
  }
  if (course.courseImprovementActivities && course.courseImprovementActivities.trim().length > 5) {
    score += rules.courseImprovementPoints;
  }
  return score;
}
function calculateCategoryIExamDutiesScore(duties, rules = DEFAULT_PBAS_SCORING_RULES.categoryI) {
  if (!duties) return 0;
  let score = 0;
  if (duties.examinationDuties && duties.examinationDuties.trim().length > 3) {
    score += rules.examDutiesInvigilationPoints;
  }
  if (duties.valuationDuties && duties.valuationDuties.trim().length > 3) {
    score += rules.valuationDutiesPoints;
  }
  if (duties.internalExaminerDuties && duties.internalExaminerDuties.trim().length > 3 || duties.externalExaminerDuties && duties.externalExaminerDuties.trim().length > 3 || duties.paperSettingDuties && duties.paperSettingDuties.trim().length > 3) {
    score += rules.examinerPaperSettingPoints;
  }
  return score;
}
function calculateCategoryIIActivityScore(activity, rules = DEFAULT_PBAS_SCORING_RULES.categoryII) {
  switch (activity.activityType) {
    case "EXTENSION":
      return rules.extensionActivityPoints;
    case "CO_CURRICULAR":
      return rules.coCurricularPoints;
    case "FIELD_BASED":
      return rules.fieldBasedPoints;
    case "SYSTEM_ADMIN":
      return rules.systemAdminPoints;
    case "INSTITUTIONAL":
      return rules.institutionalPoints;
    case "COMMITTEE":
      return rules.committeePoints;
    case "PROFESSIONAL_MEMBERSHIP":
      return rules.professionalMembershipPoints;
    case "TRAINING_FDP":
      return rules.trainingFdpPoints;
    case "OTHER_DEVELOPMENT":
      return rules.otherDevelopmentPoints;
    default:
      return 10;
  }
}
function calculateCategoryIIIActivityScore(activity, rules = DEFAULT_PBAS_SCORING_RULES.categoryIII) {
  switch (activity.activityType) {
    case "JOURNAL_PAPER": {
      const isCoAuthor = activity.authorshipOrRole?.toLowerCase().includes("co-author") || activity.authorshipOrRole?.toLowerCase().includes("second") || activity.authorshipOrRole?.toLowerCase().includes("joint");
      return isCoAuthor ? rules.journalPaperCoAuthor : rules.journalPaperUgcCareFirstAuthor;
    }
    case "CONFERENCE_PAPER":
      return rules.conferencePaper;
    case "BOOK": {
      const isIntl = activity.details?.toLowerCase().includes("international") || activity.indexing?.toLowerCase().includes("international");
      return isIntl ? rules.bookInternational : rules.bookNational;
    }
    case "BOOK_CHAPTER":
      return rules.bookChapter;
    case "RESEARCH_PROJECT": {
      const isMinor = activity.impactFactorOrFunding?.toLowerCase().includes("minor") || activity.details && activity.details.toLowerCase().includes("minor");
      return isMinor ? rules.researchProjectMinor : rules.researchProjectMajor;
    }
    case "CONSULTANCY":
      return rules.consultancyProject;
    case "RESEARCH_GUIDANCE": {
      const lower = (activity.details || "") + " " + (activity.title || "");
      if (lower.toLowerCase().includes("awarded")) return rules.phdGuidanceAwarded;
      if (lower.toLowerCase().includes("submitted") || lower.toLowerCase().includes("phd")) return rules.phdGuidanceSubmitted;
      return rules.pgGuidance;
    }
    case "TRAINING_FDP_CONDUCTED":
      return rules.fdpConducted;
    case "INVITED_LECTURE":
      return rules.invitedLecture;
    case "CONFERENCE_PRESENTATION":
      return rules.conferencePresentation;
    default:
      return 10;
  }
}
function calculateFullPBASScore(categoryICourses, categoryIExamDuties, categoryIIActivities, categoryIIIActivities, rules = DEFAULT_PBAS_SCORING_RULES) {
  let coursesScore = 0;
  (categoryICourses || []).forEach((c) => {
    coursesScore += calculateCategoryICourseScore(c, rules.categoryI);
  });
  const examDutiesScore = calculateCategoryIExamDutiesScore(categoryIExamDuties, rules.categoryI);
  const categoryIScore = coursesScore + examDutiesScore;
  let rawCatIIScore = 0;
  (categoryIIActivities || []).forEach((a) => {
    rawCatIIScore += calculateCategoryIIActivityScore(a, rules.categoryII);
  });
  const cappedCatIIScore = Math.min(rules.categoryII.maxCappedScore, rawCatIIScore);
  let categoryIIIScore = 0;
  (categoryIIIActivities || []).forEach((a) => {
    categoryIIIScore += calculateCategoryIIIActivityScore(a, rules.categoryIII);
  });
  const totalApiScore = categoryIScore + cappedCatIIScore + categoryIIIScore;
  const scoreBreakdown = {
    categoryI: {
      coursesScore,
      examDutiesScore,
      total: categoryIScore
    },
    categoryII: {
      total: rawCatIIScore,
      cappedTotal: cappedCatIIScore
    },
    categoryIII: {
      total: categoryIIIScore
    },
    grandTotal: totalApiScore
  };
  return {
    categoryIScore,
    categoryIIScore: cappedCatIIScore,
    categoryIIIScore,
    totalApiScore,
    scoreBreakdown
  };
}

// src/server/mongoose.ts
var import_mongoose18 = __toESM(require("mongoose"), 1);
var import_dotenv = __toESM(require("dotenv"), 1);
var import_path = __toESM(require("path"), 1);
var import_dns = __toESM(require("dns"), 1);

// src/server/db.ts
var import_bcryptjs = __toESM(require("bcryptjs"), 1);
var ROLE_PERMISSIONS = {
  ADMIN: [
    "user:create",
    "user:read",
    "user:update",
    "user:delete",
    "user:reset_password",
    "role:assign",
    "department:manage",
    "department:read",
    "program:manage",
    "academic_year:manage",
    "class:manage",
    "class_teacher:assign",
    "teacher:manage",
    "subject:manage",
    "subject_teacher:assign",
    "timetable:manage",
    "timetable:override",
    "timetable:read",
    "calendar:manage",
    "activity:manage",
    "task:create",
    "task:review",
    "attendance:read",
    "reports:all",
    "reports:department",
    "reports:academic",
    "audit_log:read",
    "system:settings",
    "teacher_requirement:manage",
    "notice:manage",
    "notice:read",
    "material:manage",
    "material:read"
  ],
  HOD: [
    "department:read",
    "class:manage",
    "teacher:manage",
    "subject:manage",
    "subject_teacher:assign",
    "timetable:read",
    "activity:manage",
    "task:create",
    "task:review",
    "attendance:read",
    "reports:department",
    "teacher_requirement:submit",
    "notice:manage",
    "notice:read",
    "material:manage",
    "material:read"
  ],
  ACADEMIC_INCHARGE: [
    "department:read",
    "timetable:manage",
    "timetable:override",
    "timetable:read",
    "calendar:manage",
    "activity:manage",
    "task:create",
    "task:review",
    "attendance:read",
    "reports:academic",
    "subject:manage",
    "subject_teacher:assign",
    "notice:manage",
    "notice:read",
    "material:manage",
    "material:read"
  ],
  TEACHER: [
    "department:read",
    "timetable:read",
    "attendance:record",
    "attendance:read",
    "assignment:create",
    "assignment:grade",
    "class_test:manage",
    "task:submit",
    "appraisal:submit",
    "notice:manage",
    "notice:read",
    "material:manage",
    "material:read"
  ],
  STUDENT: [
    "timetable:read",
    "attendance:read",
    "assignment:submit",
    "notice:read",
    "material:read"
  ],
  CLASS_TEACHER: [
    "department:read",
    "timetable:read",
    "attendance:record",
    "attendance:read",
    "assignment:create",
    "assignment:grade",
    "class_test:manage",
    "task:submit",
    "appraisal:submit",
    "appraisal:review",
    "notice:manage",
    "notice:read",
    "material:manage",
    "material:read"
  ]
};
var SALT_ROUNDS = 10;
var HASH = (pwd) => import_bcryptjs.default.hashSync(pwd, SALT_ROUNDS);
var db = {
  users: [
    {
      id: "usr_admin",
      username: "admin@sarwms.edu",
      email: "admin@sarwms.edu",
      fullName: "Dr. Arthur Vance",
      role: "ADMIN",
      permissions: ROLE_PERMISSIONS["ADMIN"],
      isActive: true,
      employeeId: "EMP-ADM-001",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      createdAt: "2026-01-01T00:00:00.000Z",
      passwordHash: HASH("Admin@123")
    },
    {
      id: "usr_hod_cs",
      username: "hod.cs@sarwms.edu",
      email: "hod.cs@sarwms.edu",
      fullName: "Dr. Rajesh Sharma",
      role: "HOD",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      permissions: ROLE_PERMISSIONS["HOD"],
      isActive: true,
      employeeId: "EMP-HOD-101",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
      createdAt: "2026-01-01T00:00:00.000Z",
      passwordHash: HASH("Hod@123")
    },
    {
      id: "usr_hod_mech",
      username: "hod.mech@sarwms.edu",
      email: "hod.mech@sarwms.edu",
      fullName: "Dr. Vikram Patel",
      role: "HOD",
      departmentId: "dept_mech",
      departmentName: "Mechanical Engineering",
      permissions: ROLE_PERMISSIONS["HOD"],
      isActive: true,
      employeeId: "EMP-HOD-201",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
      createdAt: "2026-01-01T00:00:00.000Z",
      passwordHash: HASH("Hod@123")
    },
    {
      id: "usr_academic",
      username: "academic.incharge@sarwms.edu",
      email: "academic.incharge@sarwms.edu",
      fullName: "Prof. Eleanor Vance",
      role: "ACADEMIC_INCHARGE",
      permissions: ROLE_PERMISSIONS["ACADEMIC_INCHARGE"],
      isActive: true,
      employeeId: "EMP-ACA-001",
      avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
      createdAt: "2026-01-01T00:00:00.000Z",
      passwordHash: HASH("Academic@123")
    },
    {
      id: "usr_tch_java",
      username: "sub.teacher@sarwms.edu",
      email: "sub.teacher@sarwms.edu",
      fullName: "Prof. Alan Turing",
      role: "TEACHER",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      permissions: ROLE_PERMISSIONS["TEACHER"],
      isActive: true,
      employeeId: "EMP-TCH-102",
      avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
      createdAt: "2026-01-01T00:00:00.000Z",
      passwordHash: HASH("Teacher@123")
    },
    {
      id: "usr_tch_dbms",
      username: "teacher.dbms@sarwms.edu",
      email: "teacher.dbms@sarwms.edu",
      fullName: "Prof. Ada Lovelace",
      role: "TEACHER",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      permissions: ROLE_PERMISSIONS["TEACHER"],
      isActive: true,
      employeeId: "EMP-TCH-103",
      avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
      createdAt: "2026-01-01T00:00:00.000Z",
      passwordHash: HASH("Teacher@123")
    },
    {
      id: "usr_std_1",
      username: "student.bca1@sarwms.edu",
      email: "student.bca1@sarwms.edu",
      fullName: "Rahul Kumar",
      role: "STUDENT",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      classSectionId: "cls_bca_4a",
      className: "BCA Sem 4 Sec A",
      permissions: ROLE_PERMISSIONS["STUDENT"],
      isActive: true,
      studentRollNo: "CS202401",
      avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150",
      createdAt: "2026-01-01T00:00:00.000Z",
      passwordHash: HASH("Student@123")
    },
    {
      id: "usr_std_2",
      username: "student.bca2@sarwms.edu",
      email: "student.bca2@sarwms.edu",
      fullName: "Priya Sharma",
      role: "STUDENT",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      classSectionId: "cls_bca_4a",
      className: "BCA Sem 4 Sec A",
      permissions: ROLE_PERMISSIONS["STUDENT"],
      isActive: true,
      studentRollNo: "CS202402",
      avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
      createdAt: "2026-01-01T00:00:00.000Z",
      passwordHash: HASH("Student@123")
    },
    {
      id: "usr_class_tch_1",
      username: "class.teacher@sarwms.edu",
      email: "class.teacher@sarwms.edu",
      fullName: "Prof. Grace Hopper",
      role: "CLASS_TEACHER",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      permissions: ROLE_PERMISSIONS["CLASS_TEACHER"],
      isActive: true,
      employeeId: "EMP-TCH-104",
      avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
      createdAt: "2026-01-01T00:00:00.000Z",
      passwordHash: HASH("Teacher@123")
    }
  ],
  userRoleScopes: [
    {
      id: "urs_1",
      userId: "usr_tch_java",
      role: "TEACHER",
      scopeType: "DEPARTMENT",
      scopeId: "dept_cs",
      scopeName: "Computer Science & IT",
      effectiveFrom: "2026-01-01",
      status: "ACTIVE"
    },
    {
      id: "urs_3",
      userId: "usr_hod_cs",
      role: "HOD",
      scopeType: "DEPARTMENT",
      scopeId: "dept_cs",
      scopeName: "Computer Science & IT",
      effectiveFrom: "2026-01-01",
      status: "ACTIVE"
    }
  ],
  departments: [
    { id: "dept_cs", code: "CS", name: "Computer Science & IT", hodId: "usr_hod_cs", hodName: "Dr. Rajesh Sharma", teacherCount: 12, studentCount: 240, isActive: true },
    { id: "dept_mech", code: "MECH", name: "Mechanical Engineering", hodId: "usr_hod_mech", hodName: "Dr. Vikram Patel", teacherCount: 8, studentCount: 180, isActive: true },
    { id: "dept_eee", code: "EEE", name: "Electrical & Electronics", hodId: void 0, hodName: "Vacant", teacherCount: 6, studentCount: 140, isActive: true },
    { id: "dept_mba", code: "MBA", name: "Business Administration", hodId: void 0, hodName: "Vacant", teacherCount: 5, studentCount: 120, isActive: true }
  ],
  programs: [
    { id: "prg_bca", code: "BCA", name: "Bachelor of Computer Applications", departmentId: "dept_cs", departmentName: "Computer Science & IT", durationYears: 3 },
    { id: "prg_btech_cs", code: "BTECH-CS", name: "B.Tech Computer Science", departmentId: "dept_cs", departmentName: "Computer Science & IT", durationYears: 4 },
    { id: "prg_btech_mech", code: "BTECH-MECH", name: "B.Tech Mechanical", departmentId: "dept_mech", departmentName: "Mechanical Engineering", durationYears: 4 }
  ],
  academicYears: [
    { id: "ay_2025_26", yearCode: "2025-2026", isCurrent: true, startDate: "2025-08-01", endDate: "2026-06-30" },
    { id: "ay_2026_27", yearCode: "2026-2027", isCurrent: false, startDate: "2026-08-01", endDate: "2027-06-30" }
  ],
  classSections: [
    { id: "cls_bca_4a", programId: "prg_bca", programName: "BCA", departmentId: "dept_cs", departmentName: "Computer Science & IT", semesterNumber: 4, section: "A", className: "BCA Sem 4 Sec A", classTeacherId: "usr_class_tch_1", classTeacherName: "Prof. Grace Hopper", studentCount: 45 },
    { id: "cls_bca_4b", programId: "prg_bca", programName: "BCA", departmentId: "dept_cs", departmentName: "Computer Science & IT", semesterNumber: 4, section: "B", className: "BCA Sem 4 Sec B", classTeacherId: "usr_tch_dbms", classTeacherName: "Prof. Ada Lovelace", studentCount: 42 },
    { id: "cls_mech_6a", programId: "prg_btech_mech", programName: "B.Tech Mechanical", departmentId: "dept_mech", departmentName: "Mechanical Engineering", semesterNumber: 6, section: "A", className: "B.Tech Mech Sem 6 Sec A", studentCount: 38 }
  ],
  subjects: [
    {
      id: "sbj_java",
      code: "CS-401",
      name: "Advanced Java Programming",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      classSectionId: "cls_bca_4a",
      className: "BCA Sem 4 Sec A",
      section: "A",
      subjectType: "Theory",
      status: "Active",
      isActive: true,
      credits: 4,
      lectureHoursPerWeek: 4,
      assignedTeacherId: "usr_tch_java",
      assignedTeacherName: "Prof. Alan Turing",
      syllabusOverview: "OOP in Java, Multithreading, JDBC, Servlets, Spring Boot Basics."
    },
    {
      id: "sbj_java_b",
      code: "CS-401",
      name: "Advanced Java Programming",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      classSectionId: "cls_bca_4b",
      className: "BCA Sem 4 Sec B",
      section: "B",
      subjectType: "Theory",
      status: "Active",
      isActive: true,
      credits: 4,
      lectureHoursPerWeek: 4,
      assignedTeacherId: "usr_tch_java",
      assignedTeacherName: "Prof. Alan Turing",
      syllabusOverview: "OOP in Java, Multithreading, JDBC, Servlets, Spring Boot Basics."
    },
    {
      id: "sbj_dbms",
      code: "CS-402",
      name: "Database Management Systems",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      classSectionId: "cls_bca_4a",
      className: "BCA Sem 4 Sec A",
      section: "A",
      subjectType: "Theory",
      status: "Active",
      isActive: true,
      credits: 4,
      lectureHoursPerWeek: 4,
      assignedTeacherId: "usr_tch_dbms",
      assignedTeacherName: "Prof. Ada Lovelace",
      syllabusOverview: "Relational Model, SQL, Normalization, ACID Properties, Indexing."
    },
    {
      id: "sbj_dbms_b",
      code: "CS-402",
      name: "Database Management Systems",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      classSectionId: "cls_bca_4b",
      className: "BCA Sem 4 Sec B",
      section: "B",
      subjectType: "Theory",
      status: "Active",
      isActive: true,
      credits: 4,
      lectureHoursPerWeek: 4,
      assignedTeacherId: "usr_tch_dbms",
      assignedTeacherName: "Prof. Ada Lovelace",
      syllabusOverview: "Relational Model, SQL, Normalization, ACID Properties, Indexing."
    },
    {
      id: "sbj_se",
      code: "CS-403",
      name: "Software Engineering",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      classSectionId: "cls_bca_4a",
      className: "BCA Sem 4 Sec A",
      section: "A",
      subjectType: "Theory",
      status: "Active",
      isActive: true,
      credits: 3,
      lectureHoursPerWeek: 3,
      assignedTeacherId: "usr_tch_java",
      assignedTeacherName: "Prof. Alan Turing",
      syllabusOverview: "Agile methodologies, SDLC, UML diagrams, Testing frameworks."
    },
    {
      id: "sbj_java_lab",
      code: "CS-404",
      name: "Java Programming Lab",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      classSectionId: "cls_bca_4a",
      className: "BCA Sem 4 Sec A",
      section: "A",
      subjectType: "Practical",
      status: "Active",
      isActive: true,
      credits: 2,
      lectureHoursPerWeek: 3,
      assignedTeacherId: "usr_tch_java",
      assignedTeacherName: "Prof. Alan Turing",
      syllabusOverview: "Hands-on Java exercises, Socket programming, JDBC connections."
    },
    {
      id: "sbj_thermo",
      code: "ME-601",
      name: "Thermodynamics & Heat Transfer",
      departmentId: "dept_mech",
      departmentName: "Mechanical Engineering",
      classSectionId: "cls_mech_6a",
      className: "B.Tech Mech Sem 6 Sec A",
      section: "A",
      subjectType: "Theory",
      status: "Active",
      isActive: true,
      credits: 4,
      lectureHoursPerWeek: 4,
      syllabusOverview: "Laws of thermodynamics, Rankine cycle, Conduction and Convection."
    }
  ],
  subjectAllocations: [
    { id: "alloc_1", subjectId: "sbj_java", subjectName: "Advanced Java Programming", subjectCode: "CS-401", teacherId: "usr_tch_java", teacherName: "Prof. Alan Turing", classSectionId: "cls_bca_4a", className: "BCA Sem 4 Sec A", departmentId: "dept_cs", assignedHours: 4, academicYear: "2025-2026", assignedAt: "2026-01-10T00:00:00.000Z" },
    { id: "alloc_1b", subjectId: "sbj_java", subjectName: "Advanced Java Programming", subjectCode: "CS-401", teacherId: "usr_tch_java", teacherName: "Prof. Alan Turing", classSectionId: "cls_bca_4b", className: "BCA Sem 4 Sec B", departmentId: "dept_cs", assignedHours: 4, academicYear: "2025-2026", assignedAt: "2026-01-10T00:00:00.000Z" },
    { id: "alloc_1c", subjectId: "sbj_se", subjectName: "Software Engineering", subjectCode: "CS-403", teacherId: "usr_tch_java", teacherName: "Prof. Alan Turing", classSectionId: "cls_bca_4a", className: "BCA Sem 4 Sec A", departmentId: "dept_cs", assignedHours: 3, academicYear: "2025-2026", assignedAt: "2026-01-10T00:00:00.000Z" },
    { id: "alloc_2", subjectId: "sbj_dbms", subjectName: "Database Management Systems", subjectCode: "CS-402", teacherId: "usr_tch_dbms", teacherName: "Prof. Ada Lovelace", classSectionId: "cls_bca_4a", className: "BCA Sem 4 Sec A", departmentId: "dept_cs", assignedHours: 4, academicYear: "2025-2026", assignedAt: "2026-01-10T00:00:00.000Z" },
    { id: "alloc_2b", subjectId: "sbj_dbms", subjectName: "Database Management Systems", subjectCode: "CS-402", teacherId: "usr_tch_dbms", teacherName: "Prof. Ada Lovelace", classSectionId: "cls_bca_4b", className: "BCA Sem 4 Sec B", departmentId: "dept_cs", assignedHours: 4, academicYear: "2025-2026", assignedAt: "2026-01-10T00:00:00.000Z" },
    { id: "alloc_2c", subjectId: "sbj_dbms", subjectName: "Database Management Systems", subjectCode: "CS-402", teacherId: "usr_tch_dbms", teacherName: "Prof. Ada Lovelace", classSectionId: "cls_mech_6a", className: "B.Tech Mech Sem 6 Sec A", departmentId: "dept_cs", assignedHours: 3, academicYear: "2025-2026", assignedAt: "2026-01-10T00:00:00.000Z" }
  ],
  timetables: [
    { id: "tt_1", day: "Monday", timeSlot: "11:00 AM - 12:00 PM", classSectionId: "cls_bca_4a", className: "BCA Sem 4 Sec A", subjectId: "sbj_java", subjectName: "Advanced Java Programming", subjectCode: "CS-401", teacherId: "usr_tch_java", teacherName: "Prof. Alan Turing", roomNo: "Lab CS-201", departmentId: "dept_cs", status: "SCHEDULED" },
    { id: "tt_2", day: "Monday", timeSlot: "12:00 PM - 01:00 PM", classSectionId: "cls_bca_4a", className: "BCA Sem 4 Sec A", subjectId: "sbj_dbms", subjectName: "Database Management Systems", subjectCode: "CS-402", teacherId: "usr_tch_dbms", teacherName: "Prof. Ada Lovelace", roomNo: "Room 304", departmentId: "dept_cs", status: "SCHEDULED" },
    { id: "tt_3", day: "Tuesday", timeSlot: "11:00 AM - 12:00 PM", classSectionId: "cls_bca_4a", className: "BCA Sem 4 Sec A", subjectId: "sbj_java", subjectName: "Advanced Java Programming", subjectCode: "CS-401", teacherId: "usr_tch_java", teacherName: "Prof. Alan Turing", roomNo: "Lab CS-201", departmentId: "dept_cs", status: "SCHEDULED" },
    { id: "tt_4", day: "Wednesday", timeSlot: "01:00 PM - 02:00 PM", classSectionId: "cls_bca_4a", className: "BCA Sem 4 Sec A", subjectId: "sbj_dbms", subjectName: "Database Management Systems", subjectCode: "CS-402", teacherId: "usr_tch_dbms", teacherName: "Prof. Ada Lovelace", roomNo: "Room 304", departmentId: "dept_cs", status: "SCHEDULED" },
    { id: "tt_5", day: "Monday", timeSlot: "02:00 PM - 03:00 PM", classSectionId: "cls_bca_4b", className: "BCA Sem 4 Sec B", subjectId: "sbj_java", subjectName: "Advanced Java Programming", subjectCode: "CS-401", teacherId: "usr_tch_java", teacherName: "Prof. Alan Turing", roomNo: "Lab CS-202", departmentId: "dept_cs", status: "SCHEDULED" },
    { id: "tt_6", day: "Tuesday", timeSlot: "03:00 PM - 04:00 PM", classSectionId: "cls_bca_4b", className: "BCA Sem 4 Sec B", subjectId: "sbj_dbms", subjectName: "Database Management Systems", subjectCode: "CS-402", teacherId: "usr_tch_dbms", teacherName: "Prof. Ada Lovelace", roomNo: "Room 305", departmentId: "dept_cs", status: "SCHEDULED" },
    { id: "tt_7", day: "Thursday", timeSlot: "04:00 PM - 05:00 PM", classSectionId: "cls_mech_6a", className: "B.Tech Mech Sem 6 Sec A", subjectId: "sbj_dbms", subjectName: "Database Management Systems", subjectCode: "CS-402", teacherId: "usr_tch_dbms", teacherName: "Prof. Ada Lovelace", roomNo: "Room 102", departmentId: "dept_cs", status: "SCHEDULED" }
  ],
  attendanceRecords: [
    { id: "att_1", timetableEntryId: "tt_1", lectureDate: "2026-08-10", classSectionId: "cls_bca_4a", className: "BCA Sem 4 Sec A", subjectId: "sbj_java", subjectName: "Advanced Java Programming", teacherId: "usr_tch_java", teacherName: "Prof. Alan Turing", studentId: "usr_std_1", studentName: "Rahul Kumar", studentRollNo: "CS202401", status: "PRESENT", recordedAt: "2026-08-10T09:55:00.000Z" },
    { id: "att_2", timetableEntryId: "tt_1", lectureDate: "2026-08-10", classSectionId: "cls_bca_4a", className: "BCA Sem 4 Sec A", subjectId: "sbj_java", subjectName: "Advanced Java Programming", teacherId: "usr_tch_java", teacherName: "Prof. Alan Turing", studentId: "usr_std_2", studentName: "Priya Sharma", studentRollNo: "CS202402", status: "PRESENT", recordedAt: "2026-08-10T09:55:00.000Z" },
    { id: "att_3", timetableEntryId: "tt_2", lectureDate: "2026-08-10", classSectionId: "cls_bca_4a", className: "BCA Sem 4 Sec A", subjectId: "sbj_dbms", subjectName: "Database Management Systems", teacherId: "usr_tch_dbms", teacherName: "Prof. Ada Lovelace", studentId: "usr_std_1", studentName: "Rahul Kumar", studentRollNo: "CS202401", status: "PRESENT", recordedAt: "2026-08-10T11:10:00.000Z" },
    { id: "att_4", timetableEntryId: "tt_2", lectureDate: "2026-08-10", classSectionId: "cls_bca_4a", className: "BCA Sem 4 Sec A", subjectId: "sbj_dbms", subjectName: "Database Management Systems", teacherId: "usr_tch_dbms", teacherName: "Prof. Ada Lovelace", studentId: "usr_std_2", studentName: "Priya Sharma", studentRollNo: "CS202402", status: "ABSENT", recordedAt: "2026-08-10T11:10:00.000Z" }
  ],
  assignments: [
    {
      id: "asg_1",
      title: "Spring Boot REST API Implementation",
      description: "Design and build a complete RESTful API for a library catalog using Java Spring Boot, JPA, and MySQL. Include JUnit tests.",
      subjectId: "sbj_java",
      subjectName: "Advanced Java Programming",
      classSectionId: "cls_bca_4a",
      className: "BCA Sem 4 Sec A",
      teacherId: "usr_tch_java",
      teacherName: "Prof. Alan Turing",
      assignmentType: "Project",
      instructions: "Submit a single ZIP file with source code and documentation.",
      startDate: "2026-08-05T10:00:00.000Z",
      deadline: "2026-08-20T23:59:00.000Z",
      documentUrl: "/docs/assignment-java-spring.pdf",
      documentName: "Assignment_SpringREST.pdf",
      totalPoints: 100,
      submissionInstructions: "Ensure test coverage is above 80%.",
      status: "PUBLISHED",
      createdAt: "2026-08-05T10:00:00.000Z"
    },
    {
      id: "asg_2",
      title: "Database Normalization Case Study",
      description: "Analyze the given unnormalized relational database schema and convert it into 3NF and BCNF with functional dependencies decomposition.",
      subjectId: "sbj_dbms",
      subjectName: "Database Management Systems",
      classSectionId: "cls_bca_4a",
      className: "BCA Sem 4 Sec A",
      teacherId: "usr_tch_dbms",
      teacherName: "Prof. Ada Lovelace",
      assignmentType: "Homework",
      instructions: "Solve all 5 normalization questions in the PDF sheet.",
      startDate: "2026-08-08T12:00:00.000Z",
      deadline: "2026-08-18T23:59:00.000Z",
      documentUrl: "/docs/assignment-dbms-normalization.pdf",
      documentName: "DBMS_CaseStudy.pdf",
      totalPoints: 50,
      submissionInstructions: "Submit clear handwritten scanned PDF or typed document.",
      status: "PUBLISHED",
      createdAt: "2026-08-08T12:00:00.000Z"
    }
  ],
  assignmentSubmissions: [
    {
      id: "sub_1",
      assignmentId: "asg_1",
      studentId: "usr_std_1",
      studentName: "Rahul Kumar",
      studentRollNo: "CS202401",
      submittedAt: "2026-08-11T14:30:00.000Z",
      fileName: "Rahul_Kumar_SpringBoot_API.zip",
      fileUrl: "/uploads/Rahul_Kumar_SpringBoot_API.zip",
      notes: "Completed all required CRUD endpoints and verified JUnit coverage above 85%.",
      marksObtained: 95,
      feedback: "Excellent clean code structure and well-documented endpoints!",
      gradedAt: "2026-08-12T08:00:00.000Z",
      status: "GRADED"
    }
  ],
  onlineTests: [],
  testAttempts: [],
  calendarEvents: [
    { id: "cal_1", title: "Odd Semester Commencement", description: "Formal start of academic classes for B.Tech & BCA odd semesters.", eventType: "SEMESTER_START", startDate: "2026-08-01", endDate: "2026-08-01", isPublished: true, createdBy: "Academic In-Charge" },
    { id: "cal_2", title: "Mid-Semester Examination", description: "Centralized mid-term assessments across all departments.", eventType: "EXAMINATION", startDate: "2026-10-12", endDate: "2026-10-18", isPublished: true, createdBy: "Academic In-Charge" },
    { id: "cal_3", title: "National Science & Tech Day", description: "Institution-wide holiday and technical project exhibition.", eventType: "HOLIDAY", startDate: "2026-09-15", endDate: "2026-09-15", isPublished: true, createdBy: "Academic In-Charge" }
  ],
  activities: [
    { id: "act_1", title: "Cloud Native & Microservices Workshop", type: "WORKSHOP", departmentId: "dept_cs", departmentName: "Computer Science & IT", scheduledDate: "2026-08-25", location: "Auditorium Hall A", organizerName: "Dr. Rajesh Sharma", description: "Hands-on training session on Docker, Kubernetes, and Go microservices for final year students.", status: "UPCOMING" },
    { id: "act_2", title: "Industrial Robotics Seminar", type: "GUEST_LECTURE", departmentId: "dept_mech", departmentName: "Mechanical Engineering", scheduledDate: "2026-08-28", location: "Seminar Hall 2", organizerName: "Dr. Vikram Patel", description: "Guest lecture by Siemens Automation specialists on AI in manufacturing.", status: "UPCOMING" }
  ],
  tasks: [
    {
      id: "tsk_1",
      title: "Submit Mid-Term Question Paper Drafts",
      description: "Prepare and upload 2 sets of question papers for Advanced Java Programming with Bloom Taxonomy matrix.",
      createdById: "usr_hod_cs",
      createdByRole: "HOD",
      createdByName: "Dr. Rajesh Sharma (HOD CS)",
      assignedToTeacherId: "usr_tch_java",
      assignedToTeacherName: "Prof. Alan Turing",
      departmentId: "dept_cs",
      priority: "HIGH",
      dueDate: "2026-08-18",
      status: "IN_PROGRESS",
      createdAt: "2026-08-10T08:00:00.000Z"
    },
    {
      id: "tsk_2",
      title: "Consolidate Monthly Attendance Shortage List",
      description: "Verify student attendance records below 75% threshold and notify academic cell.",
      createdById: "usr_academic",
      createdByRole: "ACADEMIC_INCHARGE",
      createdByName: "Prof. Eleanor Vance (Academic In-Charge)",
      assignedToTeacherId: "usr_tch_dbms",
      assignedToTeacherName: "Prof. Ada Lovelace",
      departmentId: "dept_cs",
      priority: "MEDIUM",
      dueDate: "2026-08-22",
      status: "ASSIGNED",
      createdAt: "2026-08-11T09:30:00.000Z"
    }
  ],
  appraisals: [
    {
      id: "apr_1",
      teacherId: "usr_tch_java",
      teacherName: "Prof. Alan Turing",
      teacherEmail: "sub.teacher@sarwms.edu",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      designation: "Assistant Professor",
      academicYear: "2025-2026",
      status: "SUBMITTED",
      categoryICourses: [
        {
          id: "crs_seed_1",
          subjectCode: "CS-401",
          subjectName: "Advanced Java Programming",
          className: "BCA Sem 4 Sec A",
          section: "A",
          lectureHours: 45,
          practicalHours: 15,
          tutorialHours: 0,
          totalClassesScheduled: 45,
          totalClassesConducted: 45,
          percentageConducted: 100,
          teachingMaterialsUsed: "Lecture slides, code samples, lab manuals",
          additionalResourcesProvided: "Practice problem sets, reference ebooks",
          innovativeTeachingMethods: "Problem-based learning, flipped lectures",
          courseImprovementActivities: "Introduced Spring Boot microservice modules",
          apiScore: 50
        }
      ],
      categoryIExamDuties: {
        examinationDuties: "Conducted end-semester invigilation (24 hours logged)",
        valuationDuties: "Evaluated 120 internal & university end-term answer scripts",
        internalExaminerDuties: "Internal Examiner for Java & DBMS Practical Examinations",
        externalExaminerDuties: "External Examiner appointed by University for Practical Viva",
        paperSettingDuties: "Set Question Papers for Mid-Term Assessment and Pre-University Exams",
        apiScore: 30
      },
      categoryIScore: 80,
      categoryIIActivities: [
        {
          id: "act_ii_seed_1",
          activityType: "EXTENSION",
          title: "NSS Digital Outreach Coordinator",
          description: "Organized community computer literacy outreach program",
          role: "Coordinator",
          organizationOrBody: "NSS Unit",
          durationOrDate: "2025-26",
          apiScore: 15
        }
      ],
      categoryIIScore: 15,
      categoryIIIActivities: [
        {
          id: "act_iii_seed_1",
          activityType: "JOURNAL_PAPER",
          title: "Scalable Distributed Architectures for Cloud ERPs",
          details: "IEEE Transactions on Cloud Computing",
          issnIsbn: "ISSN 2168-7161",
          impactFactorOrFunding: "Impact Factor: 6.5",
          indexing: "UGC-CARE / Scopus / SCI Indexed",
          authorshipOrRole: "First Author",
          dateOrYear: "2025",
          apiScore: 25
        }
      ],
      categoryIIIScore: 25,
      totalApiScore: 120,
      scoreBreakdown: {
        categoryI: { coursesScore: 50, examDutiesScore: 30, total: 80 },
        categoryII: { total: 15, cappedTotal: 15 },
        categoryIII: { total: 25 },
        grandTotal: 120
      },
      evidenceDocuments: [
        {
          id: "evi_seed_1",
          fileName: "IEEE_Journal_Proof.pdf",
          fileUrl: "/uploads/pbas/sample_proof.pdf",
          fileSize: "1.2 MB",
          category: "CAT_III",
          activityType: "JOURNAL_PAPER",
          activityTitle: "Scalable Distributed Architectures",
          uploadedAt: "2026-01-10T10:00:00.000Z"
        }
      ],
      verification: {
        status: "PENDING",
        remarks: ""
      },
      submittedAt: "2026-01-10T10:00:00.000Z"
    }
  ],
  teacherRequirements: [
    {
      id: "req_1",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      subjectCode: "CS-403",
      subjectName: "Software Engineering & Agile",
      requiredTeachersCount: 2,
      reason: "Increased student intake in BCA Sem 4 required splitting into 3 sections.",
      submittedById: "usr_hod_cs",
      submittedByName: "Dr. Rajesh Sharma (HOD CS)",
      status: "RECOMMENDED",
      adminNotes: "Reviewed by Academic Cell. Under budget allocation review.",
      createdAt: "2026-08-02T11:00:00.000Z"
    }
  ],
  studyMaterials: [
    {
      id: "mat_1",
      title: "Java Spring Boot Architecture Notes",
      description: "Comprehensive notes covering Spring MVC, Dependency Injection, and REST controllers.",
      subjectId: "sbj_java",
      subjectName: "Advanced Java Programming",
      classSectionId: "cls_bca_4a",
      className: "BCA Sem 4 Sec A",
      teacherId: "usr_tch_java",
      teacherName: "Prof. Alan Turing",
      materialType: "LECTURE_NOTES",
      fileUrl: "/uploads/Java_Spring_Notes.pdf",
      fileName: "Java_Spring_Notes.pdf",
      fileSize: "2.4 MB",
      uploadedAt: "2026-08-06T09:00:00.000Z"
    },
    {
      id: "mat_2",
      title: "DBMS ER Diagrams & Relational Model Worksheet",
      description: "Practice problems for drawing ER diagrams and converting to Relational Schema.",
      subjectId: "sbj_dbms",
      subjectName: "Database Management Systems",
      classSectionId: "cls_bca_4a",
      className: "BCA Sem 4 Sec A",
      teacherId: "usr_tch_dbms",
      teacherName: "Prof. Ada Lovelace",
      materialType: "WORKSHEET",
      fileUrl: "/uploads/DBMS_Worksheet_1.pdf",
      fileName: "DBMS_Worksheet_1.pdf",
      fileSize: "1.1 MB",
      uploadedAt: "2026-08-07T11:30:00.000Z"
    }
  ],
  notices: [
    {
      id: "ntc_1",
      title: "Mid-Semester Exam Schedule Announcement",
      content: "The Mid-Semester examinations for BCA Sem 4 and B.Tech will commence on October 12, 2026. Detailed date sheet is attached.",
      category: "EXAMINATION",
      targetRole: "ALL",
      authorId: "usr_academic",
      authorName: "Prof. Eleanor Vance",
      authorRole: "ACADEMIC_INCHARGE",
      isImportant: true,
      attachmentUrl: "/docs/mid_sem_datesheet.pdf",
      attachmentName: "Mid_Sem_Datesheet.pdf",
      createdAt: "2026-08-10T09:00:00.000Z"
    },
    {
      id: "ntc_2",
      title: "Computer Science Department Research Seminar",
      content: "All faculty members and final year students are requested to attend the guest lecture on Cloud Native Systems on August 25.",
      category: "DEPARTMENT",
      targetRole: "ALL",
      departmentId: "dept_cs",
      departmentName: "Computer Science & IT",
      authorId: "usr_hod_cs",
      authorName: "Dr. Rajesh Sharma",
      authorRole: "HOD",
      isImportant: false,
      createdAt: "2026-08-11T14:00:00.000Z"
    }
  ],
  notifications: [
    {
      id: "notif_1",
      userId: "usr_std_1",
      title: "New Assignment Published",
      message: "Prof. Alan Turing published a new assignment: Spring Boot REST API Implementation.",
      type: "ASSIGNMENT",
      isRead: false,
      createdAt: "2026-08-05T10:01:00.000Z"
    },
    {
      id: "notif_2",
      userId: "usr_tch_java",
      title: "New Task Assigned",
      message: "HOD Dr. Rajesh Sharma assigned you a task: Submit Mid-Term Question Paper Drafts.",
      type: "TASK",
      isRead: true,
      createdAt: "2026-08-10T08:01:00.000Z"
    }
  ],
  auditLogs: [
    {
      id: "aud_1",
      timestamp: "2026-08-12T07:00:00.000Z",
      userId: "usr_admin",
      userEmail: "admin@sarwms.edu",
      userName: "Dr. Arthur Vance",
      userRole: "ADMIN",
      action: "SYSTEM_BOOT",
      entity: "SYSTEM",
      entityId: "sys_1",
      oldValue: void 0,
      newValue: "SARWMS RBAC Architecture initialized with secure authentication.",
      ipAddress: "127.0.0.1",
      userAgent: "SARWMS Server Initialization"
    }
  ],
  teachingPlans: [
    {
      id: "tp_1",
      teacherId: "usr_tch_java",
      teacherName: "Prof. Alan Turing",
      subjectId: "sbj_java",
      subjectName: "Java Programming & OOP",
      classSectionId: "cls_bca_4a",
      className: "BCA Sem 4 Sec A",
      academicYear: "2025-2026",
      totalPlannedHours: 40,
      completedHours: 24,
      syllabusCompletionPercentage: 60,
      topics: [
        { id: "tpt_1", unitNo: 1, topicName: "OOP Concepts & Java Basics", plannedHours: 10, plannedCompletionDate: "2026-08-15", actualCompletionDate: "2026-08-14", status: "COMPLETED" },
        { id: "tpt_2", unitNo: 2, topicName: "Inheritance, Interfaces & Packages", plannedHours: 14, plannedCompletionDate: "2026-08-30", actualCompletionDate: "2026-08-28", status: "COMPLETED" },
        { id: "tpt_3", unitNo: 3, topicName: "Exception Handling & Multithreading", plannedHours: 16, plannedCompletionDate: "2026-09-15", status: "PLANNED" }
      ],
      createdAt: "2026-08-01T00:00:00.000Z",
      updatedAt: "2026-08-12T00:00:00.000Z"
    }
  ],
  lectureExecutions: [
    {
      id: "lex_1",
      timetableEntryId: "tt_1",
      lectureDate: "2026-08-11",
      timeSlot: "09:00 AM - 10:00 AM",
      classSectionId: "cls_bca_4a",
      className: "BCA Sem 4 Sec A",
      subjectId: "sbj_java",
      subjectName: "Java Programming & OOP",
      scheduledTeacherId: "usr_tch_java",
      actualTeacherId: "usr_tch_java",
      isSubstitute: false,
      topicCovered: "Interface Default Methods and Abstract Classes",
      actualStartTime: "09:02 AM",
      actualEndTime: "09:58 AM",
      status: "CONDUCTED",
      recordedAt: "2026-08-11T10:05:00.000Z"
    }
  ],
  courseFileSubmissions: [],
  timetableAmendments: [],
  attendanceCorrectionRequests: [],
  mentoringRecords: [
    {
      id: "ment_1",
      classSectionId: "cls_bca_4a",
      className: "BCA Sem 4 Sec A",
      classTeacherId: "usr_tch_java",
      studentId: "usr_std_2",
      studentName: "Priya Sharma",
      studentRollNo: "CS202402",
      date: "2026-08-10",
      issuesDiscussed: "Low attendance in Data Structures and difficulty in recursion topics.",
      actionPlan: "Assigned peer tutor and extra guidance session on Fridays.",
      followUpDate: "2026-08-25"
    }
  ],
  parentCommunications: [
    {
      id: "pcom_1",
      classSectionId: "cls_bca_4a",
      studentId: "usr_std_2",
      studentName: "Priya Sharma",
      communicationType: "PHONE_CALL",
      details: "Informed parent regarding attendance falling below 75% in Data Structures.",
      date: "2026-08-11",
      conductedBy: "Prof. Alan Turing"
    }
  ],
  remedialActions: [
    {
      id: "rem_1",
      classSectionId: "cls_bca_4a",
      studentId: "usr_std_2",
      studentName: "Priya Sharma",
      subjectId: "sbj_ds",
      subjectName: "Data Structures & Algorithms",
      reason: "LOW_ATTENDANCE",
      actionPlan: "Enrolled in Saturday remedial tutorial class.",
      status: "IN_PROGRESS",
      createdAt: "2026-08-11T12:00:00.000Z"
    }
  ],
  classTeacherReports: [],
  leaveRequests: [
    {
      id: "lvr_1",
      teacherId: "usr_tch_dbms",
      teacherName: "Prof. Ada Lovelace",
      departmentId: "dept_cs",
      startDate: "2026-08-20",
      endDate: "2026-08-20",
      leaveType: "CASUAL",
      reason: "Personal family emergency.",
      status: "PENDING",
      affectedLecturesCount: 2,
      createdAt: "2026-08-12T08:00:00.000Z"
    }
  ],
  substituteAssignments: [],
  resetTokens: []
};
function addAuditLog(user, action, entity, entityId, oldValue, newValue, ipAddress = "127.0.0.1", userAgent = "Browser") {
  const log = {
    id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    userId: user.id,
    userEmail: user.email,
    userName: user.fullName,
    userRole: user.role,
    action,
    entity,
    entityId,
    oldValue,
    newValue,
    ipAddress,
    userAgent
  };
  db.auditLogs.unshift(log);
}
function addNotification(userId, title, message, type, linkUrl) {
  const notif = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    userId,
    title,
    message,
    type,
    linkUrl,
    isRead: false,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.notifications.unshift(notif);
}

// src/server/mongoose.ts
import_dotenv.default.config({ path: import_path.default.resolve(process.cwd(), ".env") });
if (process.env.DNS_SERVERS) {
  try {
    const servers = process.env.DNS_SERVERS.split(",").map((s) => s.trim()).filter(Boolean);
    if (servers.length > 0) {
      import_dns.default.setServers(servers);
    }
  } catch (dnsErr) {
    console.warn("Notice: Could not set custom DNS servers:", dnsErr);
  }
}
function maskMongoUri(uri) {
  if (!uri) return "[not configured]";
  try {
    return uri.replace(/\/\/(.*?)@/, "//***:***@");
  } catch {
    return "mongodb+srv://***:***@...";
  }
}
var globalForMongoose = globalThis;
var cached = globalForMongoose.__sarwmsMongoose ??= {
  conn: null,
  promise: null,
  seeded: false
};
async function connectToDatabase(options) {
  const readyState = import_mongoose18.default.connection.readyState;
  if (readyState === 1) {
    cached.conn = cached.conn || import_mongoose18.default;
    return cached.conn;
  }
  if (readyState === 0 || readyState === 3) {
    cached.promise = null;
    cached.conn = null;
  }
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    throw new Error("FATAL: MONGODB_URI environment variable is missing. Atlas connection requires a valid MONGODB_URI.");
  }
  const connectOptions = {
    dbName: "sarwms",
    serverSelectionTimeoutMS: 1e4,
    socketTimeoutMS: 45e3,
    maxPoolSize: 20
  };
  const connectWithLocalSrvFallback = async () => {
    try {
      return await import_mongoose18.default.connect(MONGODB_URI, connectOptions);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const canFallbackDns = !process.env.VERCEL && msg.includes("querySrv");
      if (!canFallbackDns) {
        throw err;
      }
      console.warn("Local DNS SRV lookup failed; retrying MongoDB connection with fallback DNS (8.8.8.8, 1.1.1.1)...");
      import_dns.default.setServers(["8.8.8.8", "1.1.1.1"]);
      import_dns.default.promises.setServers(["8.8.8.8", "1.1.1.1"]);
      return await import_mongoose18.default.connect(MONGODB_URI, connectOptions);
    }
  };
  try {
    if (!cached.promise) {
      cached.promise = connectWithLocalSrvFallback().then((m) => {
        console.log(`Successfully connected to MongoDB Atlas database "${m.connection.name}" (${maskMongoUri(MONGODB_URI)})`);
        return m;
      }).catch((err) => {
        cached.promise = null;
        cached.conn = null;
        throw err;
      });
    }
    cached.conn = await cached.promise;
    const shouldSeed = options?.seed ?? process.env.AUTO_SEED === "true";
    if (shouldSeed && !cached.seeded) {
      await seedBaselineData();
      cached.seeded = true;
    }
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    cached.conn = null;
    console.error(`FATAL: Failed to connect to MongoDB Atlas database "sarwms": ${error.message || error}`);
    throw error;
  }
}
async function seedBaselineData() {
  const userCount = await UserModel.countDocuments();
  if (userCount === 0) {
    console.log("Seeding initial baseline users to MongoDB...");
    for (const u of db.users) {
      await UserModel.create({
        id: u.id,
        username: u.username.toLowerCase(),
        email: u.email.toLowerCase(),
        fullName: u.fullName,
        role: u.role,
        departmentId: u.departmentId,
        departmentName: u.departmentName,
        classSectionId: u.classSectionId,
        className: u.className,
        studentRollNo: u.studentRollNo,
        permissions: ROLE_PERMISSIONS[u.role] || [],
        isActive: u.isActive !== false,
        employeeId: u.employeeId,
        avatarUrl: u.avatarUrl,
        createdAt: u.createdAt || (/* @__PURE__ */ new Date()).toISOString(),
        passwordHash: u.passwordHash
      });
    }
    console.log("Baseline users seeded into MongoDB.");
  }
  const classCount = await ClassSectionModel.countDocuments();
  if (classCount === 0) {
    console.log("Seeding baseline class sections to MongoDB...");
    for (const c of db.classSections) {
      await ClassSectionModel.create({
        id: c.id,
        programId: c.programId,
        programName: c.programName,
        departmentId: c.departmentId,
        departmentName: c.departmentName,
        semesterNumber: c.semesterNumber,
        section: c.section,
        className: c.className,
        classTeacherId: c.classTeacherId,
        classTeacherName: c.classTeacherName,
        studentCount: c.studentCount || 0
      });
    }
    console.log("Baseline class sections seeded into MongoDB.");
  }
  const subjectCount = await SubjectModel.countDocuments();
  if (subjectCount === 0) {
    console.log("Seeding baseline subjects to MongoDB...");
    for (const s of db.subjects) {
      await SubjectModel.create({
        id: s.id,
        name: s.name,
        code: s.code,
        departmentId: s.departmentId,
        departmentName: s.departmentName,
        classSectionId: s.classSectionId,
        className: s.className,
        section: s.section || "A",
        subjectType: s.subjectType || "Theory",
        status: s.status || "Active",
        isActive: s.isActive !== false,
        credits: s.credits || 4,
        lectureHoursPerWeek: s.lectureHoursPerWeek || 4,
        assignedTeacherId: s.assignedTeacherId,
        assignedTeacherName: s.assignedTeacherName,
        syllabusOverview: s.syllabusOverview || "",
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    console.log("Baseline subjects seeded into MongoDB.");
  }
  const assignCount = await TeacherAssignmentModel.countDocuments();
  if (assignCount === 0) {
    console.log("Seeding baseline teacher assignments to MongoDB...");
    for (const a of db.subjectAllocations) {
      await TeacherAssignmentModel.create({
        id: a.id,
        subjectId: a.subjectId,
        subjectName: a.subjectName,
        subjectCode: a.subjectCode,
        teacherId: a.teacherId,
        teacherName: a.teacherName,
        classSectionId: a.classSectionId,
        className: a.className,
        departmentId: a.departmentId,
        assignedHours: a.assignedHours,
        academicYear: a.academicYear,
        assignedAt: a.assignedAt || (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    console.log("Baseline teacher assignments seeded into MongoDB.");
  }
  const calEventCount = await AcademicCalendarEventModel.countDocuments();
  if (calEventCount === 0) {
    console.log("Seeding Academic Calendar 2026-2027 events to MongoDB...");
    const defaultEvents = [
      {
        id: "cal_2026_01",
        academicYear: "2026-2027",
        title: "Odd Semester Academic Classes Commencement",
        eventType: "Class Commencement",
        startDate: "2026-08-03",
        endDate: "2026-08-03",
        description: "Official commencement of lectures and lab sessions for B.Tech, BCA, and MCA Odd Semesters.",
        programName: "All Programs",
        semester: "Odd Semesters",
        departmentName: "All Departments",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_02",
        academicYear: "2026-2027",
        title: "Fresher Induction & Orientation Programme",
        eventType: "Fresher / Farewell",
        startDate: "2026-08-10",
        endDate: "2026-08-14",
        description: "Orientation week, mentor allocation, curriculum overview, and campus tour for newly admitted students.",
        programName: "All Programs",
        semester: "Sem 1",
        departmentName: "All Departments",
        className: "First Year Sections",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_03",
        academicYear: "2026-2027",
        title: "Independence Day Celebrations",
        eventType: "Holiday",
        startDate: "2026-08-15",
        endDate: "2026-08-15",
        description: "National Holiday and flag hoisting ceremony at main institutional square.",
        programName: "All Programs",
        semester: "All",
        departmentName: "All Departments",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_04",
        academicYear: "2026-2027",
        title: "Unit Test I & Continuous Assessment MCQ Test",
        eventType: "MCQ Test / Unit Test",
        startDate: "2026-09-07",
        endDate: "2026-09-11",
        description: "First continuous evaluation cycle consisting of MCQ and short answer testing.",
        programName: "All Programs",
        semester: "Odd Semesters",
        departmentName: "All Departments",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_05",
        academicYear: "2026-2027",
        title: "National Science & Tech Day Technical Workshop",
        eventType: "Workshop / FDP",
        startDate: "2026-09-15",
        endDate: "2026-09-15",
        description: "Expert talks, technical project exhibition, and robotics demonstrations.",
        programName: "All Programs",
        semester: "All",
        departmentName: "Computer Science & IT",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_06",
        academicYear: "2026-2027",
        title: "Logical Thinking & Algorithmic Problem Solving Test",
        eventType: "Logical Question Test",
        startDate: "2026-09-28",
        endDate: "2026-09-30",
        description: "Analytical assessment and coding logic challenge across CS and IT streams.",
        programName: "BCA & B.Tech CS",
        semester: "Sem 3, Sem 5",
        departmentName: "Computer Science & IT",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_07",
        academicYear: "2026-2027",
        title: "Odd Mid-Semester Centralized Examinations",
        eventType: "MCQ Test / Unit Test",
        startDate: "2026-10-12",
        endDate: "2026-10-17",
        description: "Formal mid-term theory written examinations across all departments.",
        programName: "All Programs",
        semester: "Odd Semesters",
        departmentName: "All Departments",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_08",
        academicYear: "2026-2027",
        title: "Annual Institute 36-Hour Hackathon & Coding Marathon",
        eventType: "Hackathon / Coding Competition",
        startDate: "2026-10-26",
        endDate: "2026-10-27",
        description: "Inter-departmental software hackathon and prototype build competition.",
        programName: "All Programs",
        semester: "All",
        departmentName: "Computer Science & IT",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_09",
        academicYear: "2026-2027",
        title: "Diwali & Mid-Term Autumn Break",
        eventType: "Vacation",
        startDate: "2026-11-02",
        endDate: "2026-11-07",
        description: "Institutional festive vacation for faculty and students.",
        programName: "All Programs",
        semester: "All",
        departmentName: "All Departments",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_10",
        academicYear: "2026-2027",
        title: "Practical Submissions & Term Work Final Sign-Off",
        eventType: "Practical Submission",
        startDate: "2026-11-23",
        endDate: "2026-11-27",
        description: "Continuous assessment file submissions, lab journals, and assignments grading.",
        programName: "All Programs",
        semester: "Odd Semesters",
        departmentName: "All Departments",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_11",
        academicYear: "2026-2027",
        title: "Capstone Project Phase-I Demo & Industry Review",
        eventType: "Project Demo",
        startDate: "2026-11-30",
        endDate: "2026-12-02",
        description: "Project review panel evaluations and live working prototype demonstrations.",
        programName: "BCA & B.Tech",
        semester: "Sem 5, Sem 7",
        departmentName: "All Departments",
        className: "Final Year Sections",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_12",
        academicYear: "2026-2027",
        title: "University Practical Examinations & Viva-Voce",
        eventType: "Practical Examination",
        startDate: "2026-12-07",
        endDate: "2026-12-12",
        description: "External examiner evaluations and laboratory viva examinations.",
        programName: "All Programs",
        semester: "Odd Semesters",
        departmentName: "All Departments",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_13",
        academicYear: "2026-2027",
        title: "End-Semester Theory Preparation Leave",
        eventType: "Preparation Leave",
        startDate: "2026-12-14",
        endDate: "2026-12-18",
        description: "Self-study and exam preparation period for students prior to finals.",
        programName: "All Programs",
        semester: "Odd Semesters",
        departmentName: "All Departments",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_14",
        academicYear: "2026-2027",
        title: "Odd End-Semester Final University Examinations",
        eventType: "End Semester Examination",
        startDate: "2026-12-21",
        endDate: "2027-01-05",
        description: "Centralized semester terminal examinations across all programs.",
        programName: "All Programs",
        semester: "Odd Semesters",
        departmentName: "All Departments",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_15",
        academicYear: "2026-2027",
        title: "Even Semester Academic Classes Commencement",
        eventType: "Class Commencement",
        startDate: "2027-01-18",
        endDate: "2027-01-18",
        description: "Commencement of regular lectures for Even Semesters (Sem 2, 4, 6, 8).",
        programName: "All Programs",
        semester: "Even Semesters",
        departmentName: "All Departments",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      },
      {
        id: "cal_2026_16",
        academicYear: "2026-2027",
        title: "Vibrance 2027 - Annual Sports & Cultural Fest",
        eventType: "Sports / Cultural Program",
        startDate: "2027-02-18",
        endDate: "2027-02-20",
        description: "Inter-college sports tournaments, cultural performances, and celebrity night.",
        programName: "All Programs",
        semester: "All",
        departmentName: "All Departments",
        className: "All Classes",
        status: "Published",
        createdBy: "Prof. Eleanor Vance (Academic Incharge)",
        createdByRole: "ACADEMIC_INCHARGE"
      }
    ];
    for (const ev of defaultEvents) {
      await AcademicCalendarEventModel.create(ev);
    }
    console.log(`Seeded ${defaultEvents.length} Academic Calendar 2026-2027 events into MongoDB.`);
  }
}

// src/server/auth.ts
var import_jsonwebtoken = __toESM(require("jsonwebtoken"), 1);
var DEV_FALLBACK_JWT_SECRET = "sarwms_dev_secret_key_2026_do_not_use_in_prod";
var MissingJwtSecretError = class extends Error {
  constructor() {
    super("FATAL: JWT_SECRET environment variable is missing in production environment.");
    this.name = "MissingJwtSecretError";
  }
};
function getJwtSecret() {
  const configuredSecret = process.env.JWT_SECRET?.trim();
  if (configuredSecret) {
    return configuredSecret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new MissingJwtSecretError();
  }
  return DEV_FALLBACK_JWT_SECRET;
}
var TOKEN_EXPIRY = "12h";
function generateToken(user) {
  return import_jsonwebtoken.default.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      permissions: user.permissions,
      departmentId: user.departmentId,
      departmentName: user.departmentName,
      employeeId: user.employeeId,
      studentRollNo: user.studentRollNo,
      classSectionId: user.classSectionId,
      className: user.className,
      studentRoles: user.studentRoles,
      teacherRoles: user.teacherRoles,
      isImpersonating: user.isImpersonating,
      originalAdminId: user.originalAdminId
    },
    getJwtSecret(),
    { expiresIn: TOKEN_EXPIRY }
  );
}
function tryGenerateToken(user, res) {
  try {
    return generateToken(user);
  } catch (err) {
    if (err instanceof MissingJwtSecretError) {
      console.error(err.message);
      res.status(500).json({ success: false, message: "Server authentication configuration error." });
      return null;
    }
    throw err;
  }
}
function verifyToken(token) {
  const secret = getJwtSecret();
  try {
    const decoded = import_jsonwebtoken.default.verify(token, secret);
    return decoded;
  } catch (err) {
    return null;
  }
}
async function authMiddleware(req, res, next) {
  let token = "";
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  } else if (req.cookies && req.cookies.sarwms_token) {
    token = req.cookies.sarwms_token;
  }
  if (!token) {
    return res.status(401).json({ success: false, message: "Authentication required. Please sign in." });
  }
  let user = null;
  try {
    user = verifyToken(token);
  } catch (err) {
    if (err instanceof MissingJwtSecretError) {
      console.error(err.message);
      return res.status(500).json({ success: false, message: "Server authentication configuration error." });
    }
    throw err;
  }
  if (!user) {
    return res.status(401).json({ success: false, message: "Your session has expired. Please sign in again." });
  }
  let isActive = false;
  const dbUser = db.users.find((u) => u.id === user.id);
  if (dbUser) {
    isActive = dbUser.isActive;
  } else {
    try {
      const mongoUser = await UserModel.findOne({ id: user.id });
      if (mongoUser) {
        isActive = mongoUser.isActive;
      }
    } catch (e) {
      console.error("Error fetching user from Mongo in authMiddleware:", e);
    }
  }
  if (!isActive) {
    return res.status(401).json({ success: false, message: "Account is deactivated or invalid." });
  }
  if (dbUser) {
    user.classSectionId = dbUser.classSectionId || user.classSectionId;
    user.className = dbUser.className || user.className;
    user.departmentId = dbUser.departmentId || user.departmentId;
    user.departmentName = dbUser.departmentName || user.departmentName;
  } else {
    try {
      const mongoUser = await UserModel.findOne({ id: user.id }).lean();
      if (mongoUser) {
        user.classSectionId = mongoUser.classSectionId || user.classSectionId;
        user.className = mongoUser.className || user.className;
        user.departmentId = mongoUser.departmentId || user.departmentId;
        user.departmentName = mongoUser.departmentName || user.departmentName;
      }
    } catch (e) {
    }
  }
  req.user = user;
  next();
}
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }
    if (!allowedRoles.includes(req.user.role)) {
      addAuditLog(
        req.user,
        "UNAUTHORIZED_ACCESS_ATTEMPT",
        "API_ENDPOINT",
        req.originalUrl,
        void 0,
        `Attempted role ${req.user.role} on route requiring [${allowedRoles.join(", ")}]`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.status(403).json({
        success: false,
        message: `403 Forbidden: Your role (${req.user.role}) is not authorized to access this resource.`
      });
    }
    next();
  };
}

// src/server/app.ts
function createApp() {
  const app2 = (0, import_express.default)();
  app2.use(import_express.default.json());
  app2.use((0, import_cookie_parser.default)());
  const uploadRoot = process.env.VERCEL ? import_path2.default.join(import_os.default.tmpdir(), "uploads") : import_path2.default.join(process.cwd(), "uploads");
  if (!process.env.VERCEL) {
    app2.use("/uploads", import_express.default.static(import_path2.default.join(process.cwd(), "uploads")));
  }
  app2.get("/api/health", async (req, res) => {
    try {
      await connectToDatabase();
      return res.json({
        success: true,
        status: "ok",
        database: import_mongoose19.default.connection.readyState === 1 ? "connected" : "disconnected",
        environment: process.env.VERCEL ? "vercel" : process.env.NODE_ENV || "development"
      });
    } catch (err) {
      return res.status(503).json({
        success: false,
        status: "error",
        database: "disconnected",
        message: err?.message || "Database connection unavailable."
      });
    }
  });
  app2.use("/api", async (req, res, next) => {
    try {
      await connectToDatabase();
      next();
    } catch (err) {
      return res.status(503).json({
        success: false,
        message: "Unable to establish database connection."
      });
    }
  });
  const syllabusUploadDir = import_path2.default.join(uploadRoot, "syllabus");
  const syllabusStorage = import_multer.default.diskStorage({
    destination: (req, file, cb) => {
      try {
        if (!import_fs.default.existsSync(syllabusUploadDir)) {
          import_fs.default.mkdirSync(syllabusUploadDir, { recursive: true });
        }
        cb(null, syllabusUploadDir);
      } catch (err) {
        cb(err, syllabusUploadDir);
      }
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const ext = import_path2.default.extname(file.originalname) || ".pdf";
      cb(null, "syllabus-" + uniqueSuffix + ext);
    }
  });
  const uploadSyllabus = (0, import_multer.default)({
    storage: syllabusStorage,
    limits: { fileSize: 10 * 1024 * 1024 },
    // 10MB limit
    fileFilter: (req, file, cb) => {
      if (file.mimetype === "application/pdf") {
        cb(null, true);
      } else {
        cb(new Error("Only PDF files are allowed for syllabus uploads."));
      }
    }
  });
  const pbasUploadDir = import_path2.default.join(uploadRoot, "pbas");
  const pbasStorage = import_multer.default.diskStorage({
    destination: (req, file, cb) => {
      try {
        if (!import_fs.default.existsSync(pbasUploadDir)) {
          import_fs.default.mkdirSync(pbasUploadDir, { recursive: true });
        }
        cb(null, pbasUploadDir);
      } catch (err) {
        cb(err, pbasUploadDir);
      }
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const ext = import_path2.default.extname(file.originalname) || ".pdf";
      const cleanOriginal = import_path2.default.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, "_");
      cb(null, `pbas-${cleanOriginal}-${uniqueSuffix}${ext}`);
    }
  });
  const uploadPbasEvidence = (0, import_multer.default)({
    storage: pbasStorage,
    limits: { fileSize: 10 * 1024 * 1024 },
    // 10MB limit
    fileFilter: (req, file, cb) => {
      const allowed = [".pdf", ".png", ".jpg", ".jpeg", ".doc", ".docx"];
      const ext = import_path2.default.extname(file.originalname).toLowerCase();
      if (allowed.includes(ext)) {
        cb(null, true);
      } else {
        cb(new Error("Only PDF, JPG, PNG, DOC, and DOCX files are allowed for PBAS evidence uploads."));
      }
    }
  });
  app2.post("/api/auth/login", async (req, res) => {
    const { username, password, rememberMe } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: "Username/Email and password are required." });
    }
    const cleanInput = username.trim().toLowerCase();
    let dbUser = await UserModel.findOne({
      $or: [
        { username: cleanInput },
        { email: cleanInput }
      ]
    });
    if (!dbUser) {
      const mockUser = db.users.find(
        (u) => u.username.toLowerCase() === cleanInput || u.email.toLowerCase() === cleanInput
      );
      if (mockUser) {
        dbUser = mockUser;
      }
    }
    const invalidMsg = "Invalid credentials or inactive account.";
    if (!dbUser) {
      addAuditLog(
        { id: "guest", email: cleanInput, fullName: "Unknown Guest", role: "STUDENT" },
        "LOGIN_FAILED",
        "USER",
        void 0,
        void 0,
        `Failed login attempt for email: ${cleanInput}`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.status(401).json({ success: false, message: invalidMsg });
    }
    if (!dbUser.isActive) {
      return res.status(401).json({ success: false, message: "Account is inactive. Please contact system admin." });
    }
    const isValidPassword = import_bcryptjs2.default.compareSync(password, dbUser.passwordHash);
    if (!isValidPassword) {
      addAuditLog(
        { id: dbUser.id, email: dbUser.email, fullName: dbUser.fullName, role: dbUser.role },
        "LOGIN_FAILED",
        "USER",
        dbUser.id,
        void 0,
        "Incorrect password entered",
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.status(401).json({ success: false, message: invalidMsg });
    }
    if (dbUser.save) {
      dbUser.lastLogin = (/* @__PURE__ */ new Date()).toISOString();
      await dbUser.save();
    } else {
      dbUser.lastLogin = (/* @__PURE__ */ new Date()).toISOString();
    }
    let studentRoles = [];
    let teacherRoles = [];
    if (dbUser.role === "STUDENT") {
      try {
        const assignments = await StudentRoleAssignmentModel.find({
          studentId: dbUser.id,
          status: "ACTIVE"
        }).lean();
        studentRoles = assignments.map((a) => a.role);
      } catch (e) {
        console.error("Error fetching student role assignments:", e);
      }
    } else if (dbUser.role === "TEACHER" || dbUser.role === "CLASS_TEACHER") {
      try {
        const tAssignments = await TeacherRoleAssignmentModel.find({
          teacherId: dbUser.id,
          status: "ACTIVE",
          isActive: true
        }).lean();
        teacherRoles = tAssignments.map((a) => a.roleName);
      } catch (e) {
        console.error("Error fetching teacher role assignments:", e);
      }
    }
    const sessionUser = {
      id: dbUser.id,
      username: dbUser.username,
      email: dbUser.email,
      fullName: dbUser.fullName,
      role: dbUser.role,
      permissions: dbUser.permissions || ROLE_PERMISSIONS[dbUser.role],
      studentRoles,
      teacherRoles,
      departmentId: dbUser.departmentId,
      departmentName: dbUser.departmentName,
      employeeId: dbUser.employeeId,
      studentRollNo: dbUser.studentRollNo,
      classSectionId: dbUser.classSectionId,
      className: dbUser.className
    };
    const token = tryGenerateToken(sessionUser, res);
    if (!token) return;
    res.cookie("sarwms_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: rememberMe ? 7 * 24 * 3600 * 1e3 : 12 * 3600 * 1e3
    });
    addAuditLog(
      sessionUser,
      "LOGIN_SUCCESS",
      "USER",
      dbUser.id,
      void 0,
      `User ${dbUser.email} signed in successfully with role ${dbUser.role}${studentRoles.length > 0 ? ` (Student Roles: ${studentRoles.join(", ")})` : ""}${teacherRoles.length > 0 ? ` (Teacher Roles: ${teacherRoles.join(", ")})` : ""}`,
      req.ip || "127.0.0.1",
      req.headers["user-agent"] || "Browser"
    );
    return res.json({
      success: true,
      token,
      user: sessionUser
    });
  });
  app2.get("/api/auth/me", authMiddleware, async (req, res) => {
    const user = { ...req.user };
    if (user.role === "STUDENT") {
      try {
        const assignments = await StudentRoleAssignmentModel.find({
          studentId: user.id,
          status: "ACTIVE"
        }).lean();
        user.studentRoles = assignments.map((a) => a.role);
      } catch (e) {
        console.error("Error refreshing student role assignments:", e);
      }
    } else if (user.role === "TEACHER" || user.role === "CLASS_TEACHER") {
      try {
        const tAssignments = await TeacherRoleAssignmentModel.find({
          teacherId: user.id,
          status: "ACTIVE",
          isActive: true
        }).lean();
        user.teacherRoles = tAssignments.map((a) => a.roleName);
      } catch (e) {
        console.error("Error refreshing teacher role assignments:", e);
      }
    }
    return res.json({
      success: true,
      user
    });
  });
  app2.post("/api/auth/logout", authMiddleware, (req, res) => {
    if (req.user) {
      addAuditLog(
        req.user,
        "LOGOUT",
        "USER",
        req.user.id,
        void 0,
        `User ${req.user.email} signed out`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
    }
    res.clearCookie("sarwms_token");
    return res.json({ success: true, message: "Signed out successfully." });
  });
  app2.post("/api/auth/forgot-password", (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email address is required." });
    }
    const cleanEmail = email.trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
    const token = `rst_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    if (user) {
      db.resetTokens.push({
        token,
        email: user.email,
        expiresAt: Date.now() + 3600 * 1e3
        // 1 hour
      });
      addAuditLog(
        { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
        "PASSWORD_RESET_REQUESTED",
        "USER",
        user.id,
        void 0,
        `Password reset token generated: ${token}`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
    }
    return res.json({
      success: true,
      message: "If an account exists with that email, a password reset authorization code has been generated.",
      devToken: user ? token : void 0
      // Safe dev hint
    });
  });
  app2.post("/api/auth/reset-password", (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ success: false, message: "Token and new password are required." });
    }
    const record = db.resetTokens.find((r) => r.token === token && r.expiresAt > Date.now());
    if (!record) {
      return res.status(400).json({ success: false, message: "Invalid or expired password reset token." });
    }
    const user = db.users.find((u) => u.email.toLowerCase() === record.email.toLowerCase());
    if (!user) {
      return res.status(400).json({ success: false, message: "Associated account not found." });
    }
    user.passwordHash = import_bcryptjs2.default.hashSync(newPassword, 10);
    db.resetTokens = db.resetTokens.filter((r) => r.token !== token);
    addAuditLog(
      { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
      "PASSWORD_RESET_COMPLETED",
      "USER",
      user.id,
      void 0,
      "Password successfully reset via token",
      req.ip || "127.0.0.1",
      req.headers["user-agent"] || "Browser"
    );
    return res.json({ success: true, message: "Password reset successful. Please sign in with your new password." });
  });
  app2.get("/api/public/departments", async (req, res) => {
    let list = db.departments.map((d) => ({ id: d.id, name: d.name, code: d.code }));
    try {
      const mongoDepts = await DepartmentModel.find({}).lean();
      if (mongoDepts && mongoDepts.length > 0) {
        list = mongoDepts.map((d) => ({ id: d.id, name: d.name, code: d.code }));
      }
    } catch (e) {
    }
    return res.json({ success: true, departments: list });
  });
  app2.get("/api/public/classes", async (req, res) => {
    let list = db.classSections.map((c) => ({ id: c.id, className: c.className, departmentId: c.departmentId, semesterNumber: c.semesterNumber }));
    try {
      const mongoClasses = await ClassSectionModel.find({}).lean();
      if (mongoClasses && mongoClasses.length > 0) {
        list = mongoClasses.map((c) => ({ id: c.id, className: c.className, departmentId: c.departmentId, semesterNumber: c.semesterNumber }));
      }
    } catch (e) {
    }
    return res.json({ success: true, classSections: list });
  });
  app2.post("/api/auth/register-student", async (req, res) => {
    const { fullName, email, username, password, departmentId, classSectionId, studentRollNo, phone } = req.body;
    if (!fullName || !email || !password || !departmentId || !classSectionId) {
      return res.status(400).json({ success: false, message: "Full name, email, password, department, and class section are required." });
    }
    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = (username || cleanEmail.split("@")[0]).trim().toLowerCase();
    const existing = db.users.find((u) => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanUsername);
    if (existing) {
      return res.status(400).json({ success: false, message: "An account with this email or username already exists." });
    }
    let dept = db.departments.find((d) => d.id === departmentId);
    if (!dept) {
      try {
        dept = await DepartmentModel.findOne({ id: departmentId }).lean();
      } catch (e) {
      }
    }
    let cls = db.classSections.find((c) => c.id === classSectionId);
    if (!cls) {
      try {
        cls = await ClassSectionModel.findOne({ id: classSectionId }).lean();
      } catch (e) {
      }
    }
    const newUser = {
      id: `usr_std_${Date.now()}`,
      username: cleanUsername,
      email: cleanEmail,
      fullName: fullName.trim(),
      passwordHash: import_bcryptjs2.default.hashSync(password, 10),
      role: "STUDENT",
      permissions: ROLE_PERMISSIONS["STUDENT"],
      departmentId: dept?.id || departmentId,
      departmentName: dept?.name || "",
      classSectionId: cls?.id || classSectionId,
      className: cls?.className || "",
      studentRollNo: studentRollNo || `CS2026${Math.floor(100 + Math.random() * 900)}`,
      isActive: true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.users.push(newUser);
    try {
      await UserModel.create(newUser);
    } catch (e) {
      console.error("Failed to save student to MongoDB", e);
    }
    addAuditLog(
      { id: newUser.id, email: newUser.email, fullName: newUser.fullName, role: newUser.role },
      "STUDENT_SELF_REGISTERED",
      "USER",
      newUser.id,
      void 0,
      `Student ${newUser.fullName} registered for ${cls?.className || "Class"} (${dept?.name || "Dept"})`,
      req.ip || "127.0.0.1",
      req.headers["user-agent"] || "Browser"
    );
    return res.json({
      success: true,
      message: "Student account successfully registered. You can now log in.",
      user: {
        id: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role,
        studentRollNo: newUser.studentRollNo,
        className: newUser.className
      }
    });
  });
  app2.post("/api/auth/impersonate", authMiddleware, requireRole("ADMIN"), (req, res) => {
    const { targetUserId } = req.body;
    if (!targetUserId) {
      return res.status(400).json({ success: false, message: "Target user ID is required." });
    }
    const targetUser = db.users.find((u) => u.id === targetUserId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: "Target user not found." });
    }
    const adminUser = req.user;
    const impersonatedSession = {
      id: targetUser.id,
      username: targetUser.username,
      email: targetUser.email,
      fullName: targetUser.fullName,
      role: targetUser.role,
      permissions: targetUser.permissions || ROLE_PERMISSIONS[targetUser.role],
      departmentId: targetUser.departmentId,
      departmentName: targetUser.departmentName,
      employeeId: targetUser.employeeId,
      studentRollNo: targetUser.studentRollNo,
      classSectionId: targetUser.classSectionId,
      className: targetUser.className,
      isImpersonating: true,
      originalAdminId: adminUser.id
    };
    const token = tryGenerateToken(impersonatedSession, res);
    if (!token) return;
    addAuditLog(
      adminUser,
      "ADMIN_IMPERSONATION_STARTED",
      "USER",
      targetUser.id,
      adminUser.role,
      `Admin ${adminUser.email} started impersonating ${targetUser.email} (${targetUser.role}) for demo inspection`,
      req.ip || "127.0.0.1",
      req.headers["user-agent"] || "Browser"
    );
    res.cookie("sarwms_token", token, { httpOnly: true, sameSite: "lax" });
    return res.json({
      success: true,
      token,
      user: impersonatedSession
    });
  });
  app2.post("/api/auth/stop-impersonate", authMiddleware, (req, res) => {
    if (!req.user || !req.user.isImpersonating || !req.user.originalAdminId) {
      return res.status(400).json({ success: false, message: "Not currently in impersonation mode." });
    }
    const adminUser = db.users.find((u) => u.id === req.user.originalAdminId);
    if (!adminUser) {
      return res.status(404).json({ success: false, message: "Original admin account not found." });
    }
    const adminSession = {
      id: adminUser.id,
      username: adminUser.username,
      email: adminUser.email,
      fullName: adminUser.fullName,
      role: adminUser.role,
      permissions: adminUser.permissions || ROLE_PERMISSIONS[adminUser.role],
      employeeId: adminUser.employeeId
    };
    const token = tryGenerateToken(adminSession, res);
    if (!token) return;
    addAuditLog(
      adminSession,
      "ADMIN_IMPERSONATION_ENDED",
      "USER",
      req.user.id,
      req.user.role,
      `Admin returned from impersonating ${req.user.email}`,
      req.ip || "127.0.0.1",
      req.headers["user-agent"] || "Browser"
    );
    res.cookie("sarwms_token", token, { httpOnly: true, sameSite: "lax" });
    return res.json({
      success: true,
      token,
      user: adminSession
    });
  });
  app2.get("/api/users", authMiddleware, requireRole("ADMIN", "HOD", "ACADEMIC_INCHARGE", "CLASS_TEACHER", "TEACHER"), async (req, res) => {
    try {
      let usersList = [];
      try {
        const mongoUsers = await UserModel.find({}).lean();
        if (mongoUsers && mongoUsers.length > 0) {
          usersList = mongoUsers;
        }
      } catch (e) {
      }
      if (!usersList || usersList.length === 0) {
        usersList = db.users.map(({ passwordHash, ...u }) => u);
      } else {
        usersList = usersList.map(({ passwordHash, _id, __v, ...u }) => u);
      }
      if (req.user.role === "HOD" && req.user.departmentId) {
        usersList = usersList.filter((u) => u.departmentId === req.user.departmentId);
      }
      return res.json({ success: true, users: usersList });
    } catch (err) {
      console.error("Error fetching users:", err);
      return res.status(500).json({ success: false, message: err.message || "Error fetching users" });
    }
  });
  app2.post("/api/users", authMiddleware, requireRole("ADMIN"), async (req, res) => {
    const { username, email, fullName, role, departmentId, employeeId, studentRollNo, classSectionId, initialPassword } = req.body;
    if (!username || !email || !fullName || !role || !initialPassword) {
      return res.status(400).json({ success: false, message: "Missing required user fields." });
    }
    const cleanEmail = email.trim().toLowerCase();
    let existing;
    try {
      existing = await UserModel.findOne({ email: cleanEmail }).lean();
    } catch (e) {
    }
    if (!existing) {
      existing = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
    }
    if (existing) {
      return res.status(400).json({ success: false, message: "User with this email already exists." });
    }
    let dept;
    try {
      dept = await DepartmentModel.findOne({ id: departmentId }).lean();
    } catch (e) {
    }
    if (!dept) dept = db.departments.find((d) => d.id === departmentId);
    let cls;
    try {
      cls = await ClassSectionModel.findOne({ id: classSectionId }).lean();
    } catch (e) {
    }
    if (!cls) cls = db.classSections.find((c) => c.id === classSectionId);
    const newUser = {
      id: `usr_${Date.now()}`,
      username: username.trim().toLowerCase(),
      email: cleanEmail,
      fullName,
      role,
      permissions: ROLE_PERMISSIONS[role] || [],
      departmentId,
      departmentName: dept?.name,
      employeeId,
      studentRollNo,
      classSectionId,
      className: cls?.className,
      isActive: true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      passwordHash: import_bcryptjs2.default.hashSync(initialPassword, 10)
    };
    try {
      await UserModel.create(newUser);
    } catch (e) {
      console.warn("Notice: UserModel MongoDB write fallback:", e);
      return res.status(500).json({ success: false, message: "Database save failed." });
    }
    db.users.push(newUser);
    addAuditLog(
      req.user,
      "USER_CREATED",
      "USER",
      newUser.id,
      void 0,
      `Created user ${newUser.email} with role ${newUser.role}`,
      req.ip || "127.0.0.1",
      req.headers["user-agent"] || "Browser"
    );
    const { passwordHash, ...safeUser } = newUser;
    return res.json({ success: true, user: safeUser });
  });
  app2.patch("/api/users/:id", authMiddleware, requireRole("ADMIN"), async (req, res) => {
    const { id } = req.params;
    let user = db.users.find((u) => u.id === id);
    let mongoUser;
    try {
      mongoUser = await UserModel.findOne({ id });
    } catch (e) {
    }
    if (!user && !mongoUser) return res.status(404).json({ success: false, message: "User not found." });
    const { fullName, role, isActive, departmentId } = req.body;
    if (req.user.id === id && typeof isActive === "boolean" && !isActive) {
      return res.status(400).json({ success: false, message: "You cannot deactivate your own account." });
    }
    const oldRole = user ? user.role : mongoUser?.role;
    if (mongoUser) {
      if (fullName) mongoUser.fullName = fullName;
      if (typeof isActive === "boolean") mongoUser.isActive = isActive;
      if (role) {
        mongoUser.role = role;
        mongoUser.permissions = ROLE_PERMISSIONS[role] || [];
      }
      if (departmentId) {
        let dept;
        try {
          dept = await DepartmentModel.findOne({ id: departmentId }).lean();
        } catch (e) {
        }
        if (!dept) dept = db.departments.find((d) => d.id === departmentId);
        mongoUser.departmentId = departmentId;
        mongoUser.departmentName = dept?.name;
      }
      await mongoUser.save();
    }
    if (user) {
      if (fullName) user.fullName = fullName;
      if (typeof isActive === "boolean") user.isActive = isActive;
      if (role) {
        user.role = role;
        user.permissions = ROLE_PERMISSIONS[role] || [];
      }
      if (departmentId) {
        const dept = db.departments.find((d) => d.id === departmentId);
        user.departmentId = departmentId;
        user.departmentName = dept?.name;
      }
    }
    const updatedUser = user || mongoUser.toObject();
    addAuditLog(
      req.user,
      "USER_UPDATED",
      "USER",
      id,
      `Role: ${oldRole}`,
      `Role: ${updatedUser.role}, Active: ${updatedUser.isActive}`,
      req.ip || "127.0.0.1",
      req.headers["user-agent"] || "Browser"
    );
    const { passwordHash, _id, __v, ...safeUser } = updatedUser;
    return res.json({ success: true, user: safeUser });
  });
  app2.delete("/api/users/:id", authMiddleware, requireRole("ADMIN"), async (req, res) => {
    const { id } = req.params;
    if (req.user.id === id) {
      return res.status(400).json({ success: false, message: "You cannot delete your own account." });
    }
    try {
      const isValidObjectId = (idStr) => /^[0-9a-fA-F]{24}$/.test(idStr);
      const query = isValidObjectId(id) ? { $or: [{ _id: id }, { id }] } : { id };
      let mongoUser = null;
      try {
        mongoUser = await UserModel.findOne(query);
      } catch (e) {
      }
      const memUser = db.users.find((u) => u.id === id || u._id?.toString() === id);
      if (!mongoUser && !memUser) {
        return res.status(404).json({ success: false, message: "User not found." });
      }
      try {
        await UserModel.deleteOne(query);
      } catch (e) {
      }
      db.users = db.users.filter((u) => u.id !== id && u._id?.toString() !== id);
      addAuditLog(req.user, "USER_DELETED", "USER", id, void 0, `Deleted user ${id}`, req.ip || "127.0.0.1", req.headers["user-agent"] || "Browser");
      return res.json({ success: true, message: "User deleted successfully" });
    } catch (e) {
      console.error("Failed to delete user:", e);
      return res.status(500).json({ success: false, message: "Failed to delete user." });
    }
  });
  app2.get("/api/departments", authMiddleware, async (req, res) => {
    try {
      let list = [];
      try {
        const mongoDepts = await DepartmentModel.find({}).lean();
        if (mongoDepts && mongoDepts.length > 0) {
          list = mongoDepts;
        }
      } catch (e) {
      }
      if (!list || list.length === 0) {
        list = db.departments;
      } else {
        list = list.map((d) => {
          const obj = { ...d };
          if (obj._id) obj._id = obj._id.toString();
          delete obj.__v;
          return obj;
        });
      }
      return res.json({ success: true, departments: list });
    } catch (err) {
      console.error("Error fetching departments:", err);
      return res.status(500).json({ success: false, message: err.message || "Error fetching departments" });
    }
  });
  app2.post("/api/departments", authMiddleware, requireRole("ADMIN"), async (req, res) => {
    const { code, name, hodId } = req.body;
    if (!code || !name) return res.status(400).json({ success: false, message: "Code and Name required." });
    let hod;
    try {
      hod = await UserModel.findOne({ id: hodId }).lean();
    } catch (e) {
    }
    if (!hod) {
      hod = db.users.find((u) => u.id === hodId);
    }
    const dept = {
      id: `dept_${Date.now()}`,
      code: code.toUpperCase(),
      name,
      hodId,
      hodName: hod?.fullName || "Vacant",
      teacherCount: 0,
      studentCount: 0,
      isActive: true
    };
    try {
      await DepartmentModel.create(dept);
    } catch (e) {
      console.warn("Notice: DepartmentModel MongoDB write fallback:", e);
      return res.status(500).json({ success: false, message: "Database save failed." });
    }
    db.departments.push(dept);
    addAuditLog(req.user, "DEPARTMENT_CREATED", "DEPARTMENT", dept.id, void 0, `Created department ${dept.name}`);
    return res.json({ success: true, department: dept });
  });
  app2.delete("/api/departments/:id", authMiddleware, requireRole("ADMIN"), async (req, res) => {
    const deptId = req.params.id;
    try {
      const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(id);
      const query = isValidObjectId(deptId) ? { $or: [{ _id: deptId }, { id: deptId }] } : { id: deptId };
      await DepartmentModel.deleteOne(query);
      db.departments = db.departments.filter((d) => d.id !== deptId && d._id?.toString() !== deptId);
      addAuditLog(req.user, "DEPARTMENT_DELETED", "DEPARTMENT", deptId, void 0, `Deleted department ${deptId}`);
      return res.json({ success: true, message: "Department deleted successfully" });
    } catch (e) {
      console.error("Failed to delete department:", e);
      return res.status(500).json({ success: false, message: "Failed to delete department." });
    }
  });
  app2.get("/api/programs", authMiddleware, (req, res) => res.json({ success: true, programs: db.programs }));
  app2.post("/api/programs", authMiddleware, requireRole("ADMIN"), (req, res) => {
    const { code, name, departmentId, durationYears } = req.body;
    const dept = db.departments.find((d) => d.id === departmentId);
    const prg = {
      id: `prg_${Date.now()}`,
      code,
      name,
      departmentId,
      departmentName: dept?.name || "",
      durationYears: durationYears || 3
    };
    db.programs.push(prg);
    addAuditLog(req.user, "PROGRAM_CREATED", "PROGRAM", prg.id, void 0, prg.name);
    return res.json({ success: true, program: prg });
  });
  app2.get("/api/academic-years", authMiddleware, (req, res) => res.json({ success: true, academicYears: db.academicYears }));
  app2.get("/api/classes", authMiddleware, async (req, res) => {
    try {
      let list = [];
      try {
        const mongoClasses = await ClassSectionModel.find({}).lean();
        if (mongoClasses && mongoClasses.length > 0) {
          list = mongoClasses.map((c) => ({
            id: c.id,
            programId: c.programId,
            programName: c.programName,
            departmentId: c.departmentId,
            departmentName: c.departmentName,
            semesterNumber: c.semesterNumber,
            section: c.section,
            className: c.className,
            classTeacherId: c.classTeacherId,
            classTeacherName: c.classTeacherName,
            studentCount: c.studentCount || 0
          }));
        }
      } catch (e) {
      }
      if (!list || list.length === 0) {
        list = db.classSections;
      }
      return res.json({ success: true, classSections: list });
    } catch (err) {
      console.error("Error fetching classes:", err);
      return res.status(500).json({ success: false, message: err.message || "Error fetching classes" });
    }
  });
  app2.post("/api/classes", authMiddleware, requireRole("ADMIN", "ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const { programName: inputProgramName, programId, semesterNumber, section, classTeacherId, departmentId, studentCount } = req.body;
      let resolvedProgramName = (inputProgramName || "").trim();
      let resolvedProgramId = programId;
      let matchedProgram = programId ? db.programs.find((p) => p.id === programId) : null;
      if (!resolvedProgramName && matchedProgram) {
        resolvedProgramName = matchedProgram.name;
      }
      if (!resolvedProgramName) {
        return res.status(400).json({
          success: false,
          message: "Validation error: Program Name is required and cannot be empty."
        });
      }
      if (!resolvedProgramId) {
        resolvedProgramId = matchedProgram ? matchedProgram.id : `prg_${resolvedProgramName.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
      }
      let dept = departmentId ? db.departments.find((d) => d.id === departmentId) : null;
      if (!dept && matchedProgram) {
        dept = db.departments.find((d) => d.id === matchedProgram.departmentId) || null;
      }
      if (!dept && db.departments.length > 0) {
        dept = db.departments[0];
      }
      const cleanSection = (section || "A").toString().trim().toUpperCase() || "A";
      const semNum = Number(semesterNumber) || 1;
      const className = `${resolvedProgramName} Sem ${semNum} Sec ${cleanSection}`;
      let teacherName = void 0;
      if (classTeacherId) {
        const teacher = db.users.find((u) => u.id === classTeacherId);
        teacherName = teacher?.fullName;
      }
      const cls = {
        id: `cls_${Date.now()}`,
        programId: resolvedProgramId,
        programName: resolvedProgramName,
        departmentId: dept?.id || "dept_cs",
        departmentName: dept?.name || "General Department",
        semesterNumber: semNum,
        section: cleanSection,
        className,
        classTeacherId: classTeacherId || void 0,
        classTeacherName: teacherName,
        studentCount: Number(studentCount) || 0
      };
      try {
        await ClassSectionModel.create({
          id: cls.id,
          programId: cls.programId,
          programName: cls.programName,
          departmentId: cls.departmentId,
          departmentName: cls.departmentName,
          semesterNumber: cls.semesterNumber,
          section: cls.section,
          className: cls.className,
          classTeacherId: cls.classTeacherId,
          classTeacherName: cls.classTeacherName,
          studentCount: cls.studentCount
        });
      } catch (e) {
        console.warn("Notice: ClassSectionModel MongoDB write fallback:", e);
      }
      db.classSections.push(cls);
      addAuditLog(
        req.user,
        "CLASS_CREATED",
        "CLASS_SECTION",
        cls.id,
        void 0,
        `Created class section ${cls.className} with program "${cls.programName}"`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.status(201).json({
        success: true,
        classSection: cls,
        message: `Class Section "${cls.className}" created successfully.`
      });
    } catch (err) {
      console.error("Error creating class section:", err);
      return res.status(500).json({ success: false, message: err.message || "Error creating class section" });
    }
  });
  app2.put("/api/classes/:id", authMiddleware, requireRole("ADMIN", "ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const { id } = req.params;
      const { programName: inputProgramName, semesterNumber, section, classTeacherId, departmentId, studentCount } = req.body;
      let cls = db.classSections.find((c) => c.id === id);
      if (!cls) {
        try {
          const doc = await ClassSectionModel.findOne({ id }).lean();
          if (doc) {
            cls = {
              id: doc.id,
              programId: doc.programId,
              programName: doc.programName,
              departmentId: doc.departmentId,
              departmentName: doc.departmentName,
              semesterNumber: doc.semesterNumber,
              section: doc.section,
              className: doc.className,
              classTeacherId: doc.classTeacherId,
              classTeacherName: doc.classTeacherName,
              studentCount: doc.studentCount || 0
            };
            db.classSections.push(cls);
          }
        } catch (e) {
        }
      }
      if (!cls) {
        return res.status(404).json({ success: false, message: "Class section not found." });
      }
      const oldClassName = cls.className;
      const oldProgramName = cls.programName;
      if (inputProgramName !== void 0) {
        const trimmedProgram = inputProgramName.trim();
        if (!trimmedProgram) {
          return res.status(400).json({
            success: false,
            message: "Validation error: Program Name cannot be empty."
          });
        }
        cls.programName = trimmedProgram;
        cls.programId = `prg_${trimmedProgram.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
      }
      if (semesterNumber !== void 0) {
        cls.semesterNumber = Number(semesterNumber) || cls.semesterNumber;
      }
      if (section !== void 0) {
        cls.section = section.toString().trim().toUpperCase() || cls.section;
      }
      if (departmentId) {
        const dept = db.departments.find((d) => d.id === departmentId);
        if (dept) {
          cls.departmentId = dept.id;
          cls.departmentName = dept.name;
        }
      }
      if (classTeacherId !== void 0) {
        if (classTeacherId) {
          const teacher = db.users.find((u) => u.id === classTeacherId);
          cls.classTeacherId = teacher?.id || classTeacherId;
          cls.classTeacherName = teacher?.fullName;
        } else {
          cls.classTeacherId = void 0;
          cls.classTeacherName = void 0;
        }
      }
      if (studentCount !== void 0) {
        cls.studentCount = Number(studentCount) || 0;
      }
      cls.className = `${cls.programName} Sem ${cls.semesterNumber} Sec ${cls.section}`;
      try {
        await ClassSectionModel.findOneAndUpdate(
          { id: cls.id },
          {
            programId: cls.programId,
            programName: cls.programName,
            departmentId: cls.departmentId,
            departmentName: cls.departmentName,
            semesterNumber: cls.semesterNumber,
            section: cls.section,
            className: cls.className,
            classTeacherId: cls.classTeacherId,
            classTeacherName: cls.classTeacherName,
            studentCount: cls.studentCount
          },
          { upsert: true }
        );
      } catch (e) {
        console.warn("Notice: ClassSectionModel MongoDB update fallback:", e);
      }
      if (oldClassName !== cls.className) {
        db.subjects.forEach((s) => {
          if (s.classSectionId === cls.id) {
            s.className = cls.className;
            s.section = cls.section;
          }
        });
        db.subjectAllocations.forEach((a) => {
          if (a.classSectionId === cls.id) {
            a.className = cls.className;
          }
        });
        db.timetables.forEach((t) => {
          if (t.classSectionId === cls.id) {
            t.className = cls.className;
          }
        });
        db.users.forEach((u) => {
          if (u.classSectionId === cls.id) {
            u.className = cls.className;
          }
        });
      }
      addAuditLog(
        req.user,
        "CLASS_UPDATED",
        "CLASS_SECTION",
        cls.id,
        `Old: ${oldClassName} (${oldProgramName})`,
        `New: ${cls.className} (${cls.programName})`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({
        success: true,
        classSection: cls,
        message: `Class section updated to "${cls.className}".`
      });
    } catch (err) {
      console.error("Error updating class section:", err);
      return res.status(500).json({ success: false, message: err.message || "Error updating class section" });
    }
  });
  app2.delete("/api/classes/:id", authMiddleware, requireRole("ADMIN", "ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const { id } = req.params;
      const index = db.classSections.findIndex((c) => c.id === id);
      const deletedClass = index !== -1 ? db.classSections[index] : null;
      if (index !== -1) {
        db.classSections.splice(index, 1);
      }
      try {
        await ClassSectionModel.deleteOne({ id });
      } catch (e) {
      }
      addAuditLog(
        req.user,
        "CLASS_DELETED",
        "CLASS_SECTION",
        id,
        deletedClass?.className,
        void 0,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({ success: true, message: "Class section deleted successfully." });
    } catch (err) {
      console.error("Error deleting class section:", err);
      return res.status(500).json({ success: false, message: err.message || "Error deleting class section" });
    }
  });
  app2.post("/api/classes/:id/assign-teacher", authMiddleware, requireRole("ADMIN", "ACADEMIC_INCHARGE", "HOD"), async (req, res) => {
    try {
      const cls = db.classSections.find((c) => c.id === req.params.id);
      if (!cls) return res.status(404).json({ success: false, message: "Class section not found." });
      if (req.user.role === "HOD" && req.user.departmentId !== cls.departmentId) {
        return res.status(403).json({ success: false, message: "403 Forbidden: Cannot manage classes of another department." });
      }
      const { teacherId } = req.body;
      const teacher = db.users.find((u) => u.id === teacherId);
      if (!teacher) return res.status(404).json({ success: false, message: "Teacher not found." });
      const oldTeacher = cls.classTeacherName || "None";
      cls.classTeacherId = teacher.id;
      cls.classTeacherName = teacher.fullName;
      try {
        await ClassSectionModel.findOneAndUpdate(
          { id: cls.id },
          { classTeacherId: teacher.id, classTeacherName: teacher.fullName }
        );
      } catch (e) {
      }
      addAuditLog(req.user, "CLASS_TEACHER_ASSIGNED", "CLASS_SECTION", cls.id, `Teacher: ${oldTeacher}`, `Teacher: ${teacher.fullName}`);
      return res.json({ success: true, classSection: cls });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message || "Error assigning class teacher" });
    }
  });
  app2.get("/api/subjects", authMiddleware, async (req, res) => {
    try {
      const { departmentId, classSectionId, teacherId, search, status, assignedOnly } = req.query;
      let subjects = [];
      try {
        const mongoQuery = {};
        if (departmentId) mongoQuery.departmentId = departmentId;
        if (classSectionId) mongoQuery.classSectionId = classSectionId;
        if (status) mongoQuery.status = status;
        let dbSubjects = await SubjectModel.find(mongoQuery).lean();
        if (dbSubjects && dbSubjects.length > 0) {
          subjects = dbSubjects;
        }
      } catch (mErr) {
        console.warn("SubjectModel.find failed, using in-memory db.subjects fallback");
      }
      if (!subjects || subjects.length === 0) {
        subjects = [...db.subjects];
      }
      let allAllocations = [];
      try {
        const mongoAllocs = await TeacherAssignmentModel.find({}).lean();
        if (mongoAllocs && mongoAllocs.length > 0) {
          allAllocations = mongoAllocs;
        }
      } catch (aErr) {
      }
      if (allAllocations.length === 0) {
        allAllocations = db.subjectAllocations;
      }
      subjects = subjects.map((s) => {
        const matchAlloc = allAllocations.find(
          (a) => a.subjectId === s.id || a.subjectCode === s.code && (!s.classSectionId || a.classSectionId === s.classSectionId)
        );
        if (matchAlloc) {
          return {
            ...s,
            assignedTeacherId: matchAlloc.teacherId,
            assignedTeacherName: matchAlloc.teacherName
          };
        }
        return s;
      });
      const user = req.user;
      if (user.role === "HOD" && user.departmentId && !departmentId) {
        subjects = subjects.filter((s) => s.departmentId === user.departmentId);
      } else if ((user.role === "TEACHER" || user.role === "CLASS_TEACHER") && (assignedOnly === "true" || teacherId === user.id)) {
        subjects = subjects.filter((s) => s.assignedTeacherId === user.id);
      }
      if (departmentId) {
        subjects = subjects.filter((s) => s.departmentId === departmentId);
      }
      if (classSectionId) {
        subjects = subjects.filter((s) => s.classSectionId === classSectionId);
      }
      if (teacherId) {
        subjects = subjects.filter((s) => s.assignedTeacherId === teacherId);
      }
      if (status) {
        subjects = subjects.filter((s) => (s.status || "Active").toLowerCase() === status.toLowerCase());
      }
      if (search && typeof search === "string" && search.trim()) {
        const q = search.trim().toLowerCase();
        subjects = subjects.filter(
          (s) => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q) || s.departmentName && s.departmentName.toLowerCase().includes(q) || s.className && s.className.toLowerCase().includes(q) || s.assignedTeacherName && s.assignedTeacherName.toLowerCase().includes(q)
        );
      }
      return res.json({ success: true, subjects });
    } catch (error) {
      console.error("Error fetching subjects:", error);
      return res.status(500).json({ success: false, message: error.message || "Server error fetching subjects." });
    }
  });
  app2.post("/api/subjects", authMiddleware, requireRole("ADMIN", "ACADEMIC_INCHARGE", "HOD"), async (req, res) => {
    try {
      const {
        name,
        code,
        departmentId,
        classSectionId,
        subjectType,
        status,
        credits,
        lectureHoursPerWeek,
        syllabusOverview,
        teacherId
      } = req.body;
      if (!name || !code || !departmentId) {
        return res.status(400).json({
          success: false,
          message: "Subject Name, Subject Code, and Department are required."
        });
      }
      const cleanCode = code.trim().toUpperCase();
      const cleanName = name.trim();
      let dept = db.departments.find((d) => d.id === departmentId || d._id?.toString() === departmentId);
      if (!dept) {
        try {
          const isObjectId = /^[0-9a-fA-F]{24}$/.test(departmentId);
          const query = isObjectId ? { $or: [{ id: departmentId }, { _id: departmentId }] } : { id: departmentId };
          dept = await DepartmentModel.findOne(query).lean();
        } catch (e) {
          console.error("Error fetching department from Mongo:", e);
        }
      }
      if (!dept) {
        return res.status(400).json({ success: false, message: "Invalid Department selected." });
      }
      if (req.user.role === "HOD" && req.user.departmentId !== departmentId) {
        return res.status(403).json({ success: false, message: "403 Forbidden: Cannot create subjects outside your department." });
      }
      let cls = null;
      if (classSectionId) {
        cls = db.classSections.find((c) => c.id === classSectionId || c._id?.toString() === classSectionId);
        if (!cls) {
          try {
            const isObjectId = /^[0-9a-fA-F]{24}$/.test(classSectionId);
            const query = isObjectId ? { $or: [{ id: classSectionId }, { _id: classSectionId }] } : { id: classSectionId };
            cls = await ClassSectionModel.findOne(query).lean();
          } catch (e) {
            console.error("Error fetching class section from Mongo:", e);
          }
        }
        if (!cls) return res.status(400).json({ success: false, message: "Invalid Class Section." });
      }
      let duplicateFound = false;
      try {
        const existingInMongo = await SubjectModel.findOne({
          departmentId,
          ...classSectionId ? { classSectionId } : {},
          code: { $regex: new RegExp(`^${cleanCode}$`, "i") }
        });
        if (existingInMongo) duplicateFound = true;
      } catch (err) {
      }
      if (!duplicateFound) {
        const existingInMem = db.subjects.find(
          (s) => s.departmentId === departmentId && (classSectionId ? s.classSectionId === classSectionId : true) && s.code.toUpperCase() === cleanCode
        );
        if (existingInMem) duplicateFound = true;
      }
      if (duplicateFound) {
        return res.status(409).json({
          success: false,
          message: `Subject with code "${cleanCode}" already exists in ${dept.name}${cls ? ` for ${cls.className}` : ""}.`
        });
      }
      let assignedTeacher = null;
      if (teacherId) {
        try {
          assignedTeacher = await UserModel.findOne({ id: teacherId, role: { $in: ["TEACHER", "CLASS_TEACHER", "HOD"] } });
        } catch (err) {
        }
        if (!assignedTeacher) {
          assignedTeacher = db.users.find((u) => u.id === teacherId && (u.role === "TEACHER" || u.role === "CLASS_TEACHER" || u.role === "HOD"));
        }
      }
      const sbjId = `sbj_${Date.now()}`;
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const newSubject = {
        id: sbjId,
        code: cleanCode,
        name: cleanName,
        departmentId: dept.id,
        departmentName: dept.name,
        classSectionId: cls?.id,
        className: cls?.className,
        programId: cls?.programId,
        programName: cls?.programName,
        section: cls?.section,
        subjectType: subjectType || "Theory",
        status: status || "Active",
        isActive: status !== "Inactive",
        credits: Number(credits) || 4,
        lectureHoursPerWeek: Number(lectureHoursPerWeek) || 4,
        assignedTeacherId: assignedTeacher ? assignedTeacher.id : void 0,
        assignedTeacherName: assignedTeacher ? assignedTeacher.fullName : void 0,
        syllabusOverview: syllabusOverview || "",
        createdAt: now,
        updatedAt: now
      };
      try {
        await SubjectModel.create(newSubject);
      } catch (mErr) {
        console.warn("Could not persist subject to MongoDB, keeping in-memory:", mErr);
      }
      db.subjects.push(newSubject);
      if (assignedTeacher) {
        const allocId = `alloc_${Date.now()}`;
        const allocData = {
          id: allocId,
          subjectId: newSubject.id,
          subjectName: newSubject.name,
          subjectCode: newSubject.code,
          teacherId: assignedTeacher.id,
          teacherName: assignedTeacher.fullName,
          classSectionId: cls?.id || "",
          className: cls?.className || "",
          departmentId: dept.id,
          assignedHours: newSubject.lectureHoursPerWeek,
          academicYear: "2025-2026",
          assignedAt: now
        };
        try {
          await TeacherAssignmentModel.create(allocData);
        } catch (aErr) {
          console.warn("Could not persist teacher assignment to MongoDB:", aErr);
        }
        db.subjectAllocations.push(allocData);
      }
      addAuditLog(req.user, "SUBJECT_CREATED", "SUBJECT", newSubject.id, void 0, `${newSubject.code} - ${newSubject.name}${cls ? ` (${cls.className})` : ""}`);
      return res.status(201).json({ success: true, subject: newSubject });
    } catch (error) {
      console.error("Error creating subject:", error);
      return res.status(500).json({ success: false, message: error.message || "Server error creating subject." });
    }
  });
  app2.put("/api/subjects/:id", authMiddleware, requireRole("ADMIN", "ACADEMIC_INCHARGE", "HOD"), async (req, res) => {
    try {
      const { id } = req.params;
      const { name, code, subjectType, status, credits, lectureHoursPerWeek, syllabusOverview, classSectionId, departmentId } = req.body;
      let existingSubject = null;
      try {
        existingSubject = await SubjectModel.findOne({ id });
      } catch (err) {
      }
      if (!existingSubject) {
        existingSubject = db.subjects.find((s) => s.id === id);
      }
      if (!existingSubject) {
        return res.status(404).json({ success: false, message: "Subject not found." });
      }
      if (req.user.role === "HOD" && req.user.departmentId !== existingSubject.departmentId) {
        return res.status(403).json({ success: false, message: "403 Forbidden: Cannot modify subjects outside your department." });
      }
      const cleanCode = code ? code.trim().toUpperCase() : existingSubject.code;
      const cleanName = name ? name.trim() : existingSubject.name;
      const targetClassSectionId = classSectionId || existingSubject.classSectionId;
      const targetDeptId = departmentId || existingSubject.departmentId;
      if (cleanCode !== existingSubject.code || targetClassSectionId !== existingSubject.classSectionId) {
        let duplicateFound = false;
        try {
          const dup = await SubjectModel.findOne({
            id: { $ne: id },
            departmentId: targetDeptId,
            classSectionId: targetClassSectionId,
            code: { $regex: new RegExp(`^${cleanCode}$`, "i") }
          });
          if (dup) duplicateFound = true;
        } catch (err) {
        }
        if (!duplicateFound) {
          const dupMem = db.subjects.find(
            (s) => s.id !== id && s.departmentId === targetDeptId && s.classSectionId === targetClassSectionId && s.code.toUpperCase() === cleanCode
          );
          if (dupMem) duplicateFound = true;
        }
        if (duplicateFound) {
          return res.status(409).json({ success: false, message: `Subject code "${cleanCode}" is already in use for this class section.` });
        }
      }
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const updatedFields = {
        name: cleanName,
        code: cleanCode,
        updatedAt: now
      };
      if (subjectType) updatedFields.subjectType = subjectType;
      if (status) {
        updatedFields.status = status;
        updatedFields.isActive = status !== "Inactive";
      }
      if (credits !== void 0) updatedFields.credits = Number(credits);
      if (lectureHoursPerWeek !== void 0) updatedFields.lectureHoursPerWeek = Number(lectureHoursPerWeek);
      if (syllabusOverview !== void 0) updatedFields.syllabusOverview = syllabusOverview;
      if (classSectionId !== void 0) {
        let cls = db.classSections.find((c) => c.id === classSectionId || c._id?.toString() === classSectionId);
        if (!cls) {
          try {
            const isObjectId = /^[0-9a-fA-F]{24}$/.test(classSectionId);
            const query = isObjectId ? { $or: [{ id: classSectionId }, { _id: classSectionId }] } : { id: classSectionId };
            cls = await ClassSectionModel.findOne(query).lean();
          } catch (e) {
            console.error("Error fetching class section from Mongo:", e);
          }
        }
        updatedFields.classSectionId = cls?.id;
        updatedFields.className = cls?.className;
        updatedFields.programId = cls?.programId;
        updatedFields.programName = cls?.programName;
        updatedFields.section = cls?.section;
      }
      try {
        await SubjectModel.findOneAndUpdate({ id }, updatedFields, { new: true });
      } catch (err) {
        console.warn("SubjectModel.findOneAndUpdate error:", err);
      }
      const memIndex = db.subjects.findIndex((s) => s.id === id);
      if (memIndex !== -1) {
        db.subjects[memIndex] = { ...db.subjects[memIndex], ...updatedFields };
      }
      try {
        await TeacherAssignmentModel.updateMany({ subjectId: id }, { subjectName: cleanName, subjectCode: cleanCode });
      } catch (err) {
      }
      db.subjectAllocations.forEach((a) => {
        if (a.subjectId === id) {
          a.subjectName = cleanName;
          a.subjectCode = cleanCode;
        }
      });
      const finalSubject = { ...existingSubject.toObject ? existingSubject.toObject() : existingSubject, ...updatedFields };
      addAuditLog(req.user, "SUBJECT_UPDATED", "SUBJECT", id, void 0, `Updated ${cleanCode} - ${cleanName}`);
      return res.json({ success: true, subject: finalSubject });
    } catch (error) {
      console.error("Error updating subject:", error);
      return res.status(500).json({ success: false, message: error.message || "Server error updating subject." });
    }
  });
  app2.patch("/api/subjects/:id/status", authMiddleware, requireRole("ADMIN", "ACADEMIC_INCHARGE", "HOD"), async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      let subject = null;
      try {
        subject = await SubjectModel.findOne({ id });
      } catch (err) {
      }
      if (!subject) {
        subject = db.subjects.find((s) => s.id === id);
      }
      if (!subject) {
        return res.status(404).json({ success: false, message: "Subject not found." });
      }
      const newStatus = status || (subject.status === "Active" ? "Inactive" : "Active");
      const isActive = newStatus === "Active";
      const now = (/* @__PURE__ */ new Date()).toISOString();
      try {
        await SubjectModel.findOneAndUpdate({ id }, { status: newStatus, isActive, updatedAt: now });
      } catch (err) {
      }
      const memIndex = db.subjects.findIndex((s) => s.id === id);
      if (memIndex !== -1) {
        db.subjects[memIndex].status = newStatus;
        db.subjects[memIndex].isActive = isActive;
        db.subjects[memIndex].updatedAt = now;
      }
      addAuditLog(req.user, "SUBJECT_STATUS_CHANGED", "SUBJECT", id, `Status: ${subject.status}`, `Status: ${newStatus}`);
      return res.json({ success: true, subject: { ...subject, status: newStatus, isActive } });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  });
  app2.delete("/api/subjects/:id", authMiddleware, requireRole("ADMIN", "ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const { id } = req.params;
      try {
        await SubjectModel.findOneAndDelete({ id });
        await TeacherAssignmentModel.deleteMany({ subjectId: id });
      } catch (err) {
      }
      const idx = db.subjects.findIndex((s) => s.id === id);
      if (idx !== -1) {
        const deleted = db.subjects.splice(idx, 1)[0];
        db.subjectAllocations = db.subjectAllocations.filter((a) => a.subjectId !== id);
        addAuditLog(req.user, "SUBJECT_DELETED", "SUBJECT", id, void 0, `Deleted subject: ${deleted.code} - ${deleted.name}`);
      }
      return res.json({ success: true, message: "Subject deleted successfully." });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  });
  app2.post(["/api/subjects/:id/assign-teacher", "/api/subjects/assign-teacher"], authMiddleware, requireRole("ADMIN", "ACADEMIC_INCHARGE", "HOD"), async (req, res) => {
    try {
      const subjectId = req.params.id || req.body.subjectId;
      const { teacherId, classSectionId, assignedHours, academicYear } = req.body;
      if (!subjectId || !teacherId) {
        return res.status(400).json({ success: false, message: "Subject ID and Teacher ID are required." });
      }
      let subject = null;
      try {
        subject = await SubjectModel.findOne({ id: subjectId });
      } catch (err) {
      }
      if (!subject) {
        subject = db.subjects.find((s) => s.id === subjectId);
      }
      if (!subject) {
        return res.status(404).json({ success: false, message: "Subject not found." });
      }
      if (req.user.role === "HOD" && req.user.departmentId !== subject.departmentId) {
        return res.status(403).json({ success: false, message: "403 Forbidden: HOD cannot assign subjects for another department." });
      }
      let teacher = null;
      try {
        teacher = await UserModel.findOne({ id: teacherId, role: { $in: ["TEACHER", "CLASS_TEACHER", "HOD"] } });
      } catch (err) {
      }
      if (!teacher) {
        teacher = db.users.find((u) => u.id === teacherId && (u.role === "TEACHER" || u.role === "CLASS_TEACHER" || u.role === "HOD"));
      }
      if (!teacher) {
        return res.status(404).json({ success: false, message: "Selected faculty member not found." });
      }
      const targetClassSectionId = classSectionId || subject.classSectionId;
      const cls = db.classSections.find((c) => c.id === targetClassSectionId);
      const className = cls?.className || subject.className || "General Section";
      const now = (/* @__PURE__ */ new Date()).toISOString();
      let existingAlloc = null;
      try {
        existingAlloc = await TeacherAssignmentModel.findOne({ subjectId, classSectionId: targetClassSectionId });
      } catch (err) {
      }
      if (!existingAlloc) {
        existingAlloc = db.subjectAllocations.find((a) => a.subjectId === subjectId && a.classSectionId === targetClassSectionId);
      }
      let allocResult = null;
      if (existingAlloc) {
        const allocId = existingAlloc.id;
        try {
          allocResult = await TeacherAssignmentModel.findOneAndUpdate(
            { id: allocId },
            {
              teacherId: teacher.id,
              teacherName: teacher.fullName,
              subjectName: subject.name,
              subjectCode: subject.code,
              assignedHours: assignedHours || subject.lectureHoursPerWeek || 4,
              academicYear: academicYear || "2025-2026",
              assignedAt: now
            },
            { new: true }
          );
        } catch (err) {
        }
        const memAllocIdx = db.subjectAllocations.findIndex((a) => a.id === allocId);
        if (memAllocIdx !== -1) {
          db.subjectAllocations[memAllocIdx].teacherId = teacher.id;
          db.subjectAllocations[memAllocIdx].teacherName = teacher.fullName;
          db.subjectAllocations[memAllocIdx].assignedHours = assignedHours || subject.lectureHoursPerWeek || 4;
          allocResult = db.subjectAllocations[memAllocIdx];
        }
      } else {
        const allocId = `alloc_${Date.now()}`;
        const newAlloc = {
          id: allocId,
          subjectId: subject.id,
          subjectName: subject.name,
          subjectCode: subject.code,
          teacherId: teacher.id,
          teacherName: teacher.fullName,
          classSectionId: targetClassSectionId,
          className,
          departmentId: subject.departmentId,
          assignedHours: assignedHours || subject.lectureHoursPerWeek || 4,
          academicYear: academicYear || "2025-2026",
          assignedAt: now
        };
        try {
          allocResult = await TeacherAssignmentModel.create(newAlloc);
        } catch (err) {
        }
        db.subjectAllocations.push(newAlloc);
        allocResult = newAlloc;
      }
      try {
        await SubjectModel.findOneAndUpdate(
          { id: subjectId },
          { assignedTeacherId: teacher.id, assignedTeacherName: teacher.fullName, updatedAt: now }
        );
      } catch (err) {
      }
      const memSbjIdx = db.subjects.findIndex((s) => s.id === subjectId);
      if (memSbjIdx !== -1) {
        db.subjects[memSbjIdx].assignedTeacherId = teacher.id;
        db.subjects[memSbjIdx].assignedTeacherName = teacher.fullName;
        db.subjects[memSbjIdx].updatedAt = now;
      }
      addAuditLog(req.user, "SUBJECT_TEACHER_ALLOCATED", "SUBJECT_ALLOCATION", allocResult?.id || subjectId, void 0, `${subject.code} assigned to ${teacher.fullName} for ${className}`);
      return res.json({
        success: true,
        message: `Successfully assigned ${teacher.fullName} to ${subject.name} (${className})`,
        allocation: allocResult,
        subject: {
          ...subject.toObject ? subject.toObject() : subject,
          assignedTeacherId: teacher.id,
          assignedTeacherName: teacher.fullName
        }
      });
    } catch (error) {
      console.error("Error assigning teacher:", error);
      return res.status(500).json({ success: false, message: error.message || "Server error assigning teacher." });
    }
  });
  app2.delete("/api/subjects/:id/assign-teacher", authMiddleware, requireRole("ADMIN", "ACADEMIC_INCHARGE", "HOD"), async (req, res) => {
    try {
      const { id } = req.params;
      const { classSectionId } = req.query;
      let subject = null;
      try {
        subject = await SubjectModel.findOne({ id });
      } catch (err) {
      }
      if (!subject) {
        subject = db.subjects.find((s) => s.id === id);
      }
      if (!subject) {
        return res.status(404).json({ success: false, message: "Subject not found." });
      }
      const targetClassSectionId = classSectionId || subject.classSectionId;
      try {
        await TeacherAssignmentModel.deleteMany({
          subjectId: id,
          ...targetClassSectionId ? { classSectionId: targetClassSectionId } : {}
        });
      } catch (err) {
      }
      db.subjectAllocations = db.subjectAllocations.filter(
        (a) => !(a.subjectId === id && (!targetClassSectionId || a.classSectionId === targetClassSectionId))
      );
      const now = (/* @__PURE__ */ new Date()).toISOString();
      try {
        await SubjectModel.findOneAndUpdate(
          { id },
          { $unset: { assignedTeacherId: 1, assignedTeacherName: 1 }, updatedAt: now }
        );
      } catch (err) {
      }
      const memSbjIdx = db.subjects.findIndex((s) => s.id === id);
      if (memSbjIdx !== -1) {
        delete db.subjects[memSbjIdx].assignedTeacherId;
        delete db.subjects[memSbjIdx].assignedTeacherName;
        db.subjects[memSbjIdx].updatedAt = now;
      }
      addAuditLog(req.user, "SUBJECT_TEACHER_REMOVED", "SUBJECT_ALLOCATION", id, void 0, `Removed teacher assignment for ${subject.code} - ${subject.name}`);
      return res.json({ success: true, message: "Teacher assignment removed successfully." });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  });
  app2.get(["/api/subjects/allocations", "/api/teacher-assignments"], authMiddleware, async (req, res) => {
    try {
      let allocations = [];
      try {
        const mongoAllocs = await TeacherAssignmentModel.find({}).lean();
        if (mongoAllocs && mongoAllocs.length > 0) {
          allocations = mongoAllocs;
        }
      } catch (err) {
      }
      if (allocations.length === 0) {
        allocations = [...db.subjectAllocations];
      }
      try {
        let subjectFilter = {};
        if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
          subjectFilter = { assignedTeacherId: req.user.id };
        } else if (req.user.role === "HOD" && req.user.departmentId) {
          subjectFilter = { departmentId: req.user.departmentId };
        }
        const subjectsAssigned = await SubjectModel.find(subjectFilter).lean();
        for (const sbj of subjectsAssigned) {
          if (sbj.assignedTeacherId) {
            const hasAlloc = allocations.some((a) => a.subjectId === sbj.id && (a.classSectionId === sbj.classSectionId || !sbj.classSectionId));
            if (!hasAlloc) {
              allocations.push({
                id: `alloc_${sbj.id}_${sbj.classSectionId || "gen"}`,
                subjectId: sbj.id,
                subjectName: sbj.name,
                subjectCode: sbj.code,
                teacherId: sbj.assignedTeacherId,
                teacherName: sbj.assignedTeacherName || "Faculty",
                classSectionId: sbj.classSectionId || "",
                className: sbj.className || "",
                departmentId: sbj.departmentId,
                assignedHours: sbj.lectureHoursPerWeek || 4,
                academicYear: "2025-2026",
                assignedAt: sbj.updatedAt || (/* @__PURE__ */ new Date()).toISOString()
              });
            }
          }
        }
      } catch (err) {
      }
      if (req.user.role === "HOD" && req.user.departmentId) {
        allocations = allocations.filter((a) => a.departmentId === req.user.departmentId);
      } else if (req.user.role === "TEACHER") {
        allocations = allocations.filter((a) => a.teacherId === req.user.id);
      } else if (req.user.role === "CLASS_TEACHER") {
        let myClassIds = /* @__PURE__ */ new Set();
        try {
          const myClassSections = await ClassSectionModel.find({
            $or: [
              { classTeacherId: req.user.id },
              { classTeacherName: req.user.fullName },
              ...req.user.classSectionId ? [{ id: req.user.classSectionId }] : []
            ]
          }).select("id").lean();
          myClassSections.forEach((c) => myClassIds.add(c.id));
        } catch (e) {
        }
        if (req.user.classSectionId) {
          myClassIds.add(req.user.classSectionId);
        }
        db.classSections.forEach((c) => {
          if (c.classTeacherId === req.user.id || req.user.classSectionId && c.id === req.user.classSectionId) {
            myClassIds.add(c.id);
          }
        });
        try {
          const classSubjects = await SubjectModel.find({ classSectionId: { $in: Array.from(myClassIds) } }).lean();
          for (const sbj of classSubjects) {
            const hasAlloc = allocations.some((a) => a.subjectId === sbj.id && a.classSectionId === sbj.classSectionId);
            if (!hasAlloc) {
              allocations.push({
                id: `alloc_${sbj.id}_${sbj.classSectionId || "gen"}`,
                subjectId: sbj.id,
                subjectName: sbj.name,
                subjectCode: sbj.code,
                teacherId: sbj.assignedTeacherId || req.user.id,
                teacherName: sbj.assignedTeacherName || "Subject Teacher",
                classSectionId: sbj.classSectionId || "",
                className: sbj.className || "",
                departmentId: sbj.departmentId,
                assignedHours: sbj.lectureHoursPerWeek || 4,
                academicYear: "2025-2026",
                assignedAt: sbj.updatedAt || (/* @__PURE__ */ new Date()).toISOString()
              });
            }
          }
        } catch (e) {
        }
        allocations = allocations.filter((a) => a.teacherId === req.user.id || myClassIds.has(a.classSectionId));
      }
      try {
        const validClasses = await ClassSectionModel.find({}).select("id").lean();
        const validClassIds = new Set(validClasses.map((c) => c.id));
        db.classSections.forEach((c) => validClassIds.add(c.id));
        allocations = allocations.filter((a) => !a.classSectionId || validClassIds.has(a.classSectionId));
      } catch (err) {
      }
      return res.json({ success: true, allocations, assignments: allocations });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  });
  app2.post("/api/upload", authMiddleware, (req, res) => {
    const { fileName, fileData, fileType } = req.body;
    if (!fileName) {
      return res.status(400).json({ success: false, message: "File name is required." });
    }
    const cleanName = fileName.replace(/[^a-zA-Z0-9_.-]/g, "_");
    const timestamp = Date.now();
    const virtualPath = `/uploads/${timestamp}_${cleanName}`;
    return res.json({
      success: true,
      fileUrl: virtualPath,
      fileName: cleanName,
      uploadedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  app2.get("/api/materials", authMiddleware, (req, res) => {
    let list = db.studyMaterials || [];
    if (req.user.role === "STUDENT" && req.user.classSectionId) {
      list = list.filter((m) => !m.classSectionId || m.classSectionId === req.user.classSectionId);
    } else if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
      list = list.filter((m) => m.teacherId === req.user.id);
    } else if (req.user.role === "HOD" && req.user.departmentId) {
      const deptSubjectIds = db.subjects.filter((s) => s.departmentId === req.user.departmentId).map((s) => s.id);
      list = list.filter((m) => deptSubjectIds.includes(m.subjectId));
    }
    return res.json({ success: true, materials: list });
  });
  app2.post("/api/materials", authMiddleware, requireRole("TEACHER", "ADMIN", "HOD", "CLASS_TEACHER"), (req, res) => {
    const schema = import_zod.z.object({
      title: import_zod.z.string().min(2, "Title must be at least 2 characters"),
      description: import_zod.z.string().optional(),
      subjectId: import_zod.z.string().min(1, "Subject is required"),
      classSectionId: import_zod.z.string().optional(),
      materialType: import_zod.z.enum(["LECTURE_NOTES", "PDF", "WORKSHEET", "PRACTICAL_SHEET", "REFERENCE_MATERIAL", "QUESTION_PAPER", "OTHER"]),
      fileUrl: import_zod.z.string().min(1, "File URL is required"),
      fileName: import_zod.z.string().min(1, "File name is required"),
      fileSize: import_zod.z.string().optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
    }
    const data = parsed.data;
    const subject = db.subjects.find((s) => s.id === data.subjectId);
    if (!subject) return res.status(404).json({ success: false, message: "Subject not found." });
    let clsName = void 0;
    if (data.classSectionId) {
      const cls = db.classSections.find((c) => c.id === data.classSectionId);
      clsName = cls?.className;
    }
    const material = {
      id: `mat_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: data.title,
      description: data.description,
      subjectId: subject.id,
      subjectName: subject.name,
      classSectionId: data.classSectionId,
      className: clsName,
      teacherId: req.user.id,
      teacherName: req.user.fullName,
      materialType: data.materialType,
      fileUrl: data.fileUrl,
      fileName: data.fileName,
      fileSize: data.fileSize || "1.5 MB",
      uploadedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    if (!db.studyMaterials) db.studyMaterials = [];
    db.studyMaterials.unshift(material);
    if (data.classSectionId) {
      const students = db.users.filter((u) => u.classSectionId === data.classSectionId && u.role === "STUDENT");
      for (const std of students) {
        addNotification(
          std.id,
          "New Study Material Uploaded",
          `New ${data.materialType.replace("_", " ")} uploaded for ${subject.name}: ${data.title}`,
          "SYSTEM"
        );
      }
    }
    addAuditLog(req.user, "STUDY_MATERIAL_UPLOADED", "STUDY_MATERIAL", material.id, void 0, `${material.title} (${material.materialType})`);
    return res.json({ success: true, material });
  });
  app2.delete("/api/materials/:id", authMiddleware, (req, res) => {
    const idx = (db.studyMaterials || []).findIndex((m) => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: "Material not found." });
    const mat = db.studyMaterials[idx];
    if (req.user.role !== "ADMIN" && mat.teacherId !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized to delete this material." });
    }
    db.studyMaterials.splice(idx, 1);
    addAuditLog(req.user, "STUDY_MATERIAL_DELETED", "STUDY_MATERIAL", req.params.id, mat.title, void 0);
    return res.json({ success: true, message: "Study material deleted." });
  });
  app2.get("/api/notices", authMiddleware, (req, res) => {
    let list = db.notices || [];
    if (req.user.role === "STUDENT") {
      list = list.filter(
        (n) => (!n.targetRole || n.targetRole === "ALL" || n.targetRole === "STUDENT") && (!n.departmentId || n.departmentId === req.user.departmentId) && (!n.classSectionId || n.classSectionId === req.user.classSectionId)
      );
    } else if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
      list = list.filter(
        (n) => (!n.targetRole || n.targetRole === "ALL" || n.targetRole === "TEACHER") && (!n.departmentId || n.departmentId === req.user.departmentId)
      );
    }
    return res.json({ success: true, notices: list });
  });
  app2.post("/api/notices", authMiddleware, requireRole("ADMIN", "HOD", "ACADEMIC_INCHARGE", "TEACHER", "CLASS_TEACHER"), (req, res) => {
    const schema = import_zod.z.object({
      title: import_zod.z.string().min(3, "Notice title must be at least 3 characters"),
      content: import_zod.z.string().min(5, "Notice content must be at least 5 characters"),
      category: import_zod.z.enum(["ACADEMIC", "ASSIGNMENT", "EXAMINATION", "TIMETABLE", "DEPARTMENT", "ACTIVITY", "GENERAL"]),
      targetRole: import_zod.z.enum(["ADMIN", "HOD", "ACADEMIC_INCHARGE", "TEACHER", "STUDENT", "ALL"]).optional(),
      departmentId: import_zod.z.string().optional(),
      classSectionId: import_zod.z.string().optional(),
      isImportant: import_zod.z.boolean().optional(),
      attachmentUrl: import_zod.z.string().optional(),
      attachmentName: import_zod.z.string().optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
    }
    const data = parsed.data;
    let deptName = void 0;
    if (data.departmentId) {
      const dept = db.departments.find((d) => d.id === data.departmentId);
      deptName = dept?.name;
    }
    let clsName = void 0;
    if (data.classSectionId) {
      const cls = db.classSections.find((c) => c.id === data.classSectionId);
      clsName = cls?.className;
    }
    const notice = {
      id: `ntc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: data.title,
      content: data.content,
      category: data.category,
      targetRole: data.targetRole || "ALL",
      departmentId: data.departmentId,
      departmentName: deptName,
      classSectionId: data.classSectionId,
      className: clsName,
      authorId: req.user.id,
      authorName: req.user.fullName,
      authorRole: req.user.role,
      isImportant: data.isImportant || false,
      attachmentUrl: data.attachmentUrl,
      attachmentName: data.attachmentName,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    if (!db.notices) db.notices = [];
    db.notices.unshift(notice);
    const targetUsers = db.users.filter(
      (u) => (data.targetRole === "ALL" || !data.targetRole || u.role === data.targetRole) && (!data.departmentId || u.departmentId === data.departmentId) && (!data.classSectionId || u.classSectionId === data.classSectionId)
    );
    for (const u of targetUsers) {
      if (u.id !== req.user.id) {
        addNotification(
          u.id,
          notice.isImportant ? "URGENT NOTICE: " + notice.title : "New Notice: " + notice.title,
          notice.content.substring(0, 100) + "...",
          "NOTICE"
        );
      }
    }
    addAuditLog(req.user, "NOTICE_CREATED", "NOTICE", notice.id, void 0, notice.title);
    return res.json({ success: true, notice });
  });
  app2.delete("/api/notices/:id", authMiddleware, (req, res) => {
    const idx = (db.notices || []).findIndex((n) => n.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: "Notice not found." });
    const ntc = db.notices[idx];
    if (req.user.role !== "ADMIN" && req.user.role !== "ACADEMIC_INCHARGE" && ntc.authorId !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized to delete this notice." });
    }
    db.notices.splice(idx, 1);
    addAuditLog(req.user, "NOTICE_DELETED", "NOTICE", req.params.id, ntc.title, void 0);
    return res.json({ success: true, message: "Notice deleted successfully." });
  });
  app2.get("/api/notifications", authMiddleware, (req, res) => {
    const userNotifs = (db.notifications || []).filter((n) => n.userId === req.user.id);
    return res.json({ success: true, notifications: userNotifs });
  });
  app2.patch("/api/notifications/:id/read", authMiddleware, (req, res) => {
    const notif = (db.notifications || []).find((n) => n.id === req.params.id && n.userId === req.user.id);
    if (!notif) return res.status(404).json({ success: false, message: "Notification not found." });
    notif.isRead = true;
    return res.json({ success: true, notification: notif });
  });
  app2.patch("/api/notifications/read-all", authMiddleware, (req, res) => {
    (db.notifications || []).forEach((n) => {
      if (n.userId === req.user.id) n.isRead = true;
    });
    return res.json({ success: true, message: "All notifications marked as read." });
  });
  app2.delete("/api/notifications/:id", authMiddleware, (req, res) => {
    const idx = (db.notifications || []).findIndex((n) => n.id === req.params.id && n.userId === req.user.id);
    if (idx !== -1) {
      db.notifications.splice(idx, 1);
    }
    return res.json({ success: true, message: "Notification removed." });
  });
  app2.get("/api/assignments", authMiddleware, async (req, res) => {
    try {
      const dbAssignments = await AssignmentModel.find({});
      const parsedAssignments = dbAssignments.map((a) => a.toObject());
      let assignments = [...db.assignments, ...parsedAssignments];
      if (req.user.role === "STUDENT") {
        assignments = assignments.filter((a) => a.classSectionId === req.user.classSectionId);
      } else if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
        assignments = assignments.filter((a) => a.teacherId === req.user.id);
      }
      const submissions = db.assignmentSubmissions;
      const result = assignments.map((a) => {
        const sub = req.user.role === "STUDENT" ? submissions.find((s) => s.assignmentId === a.id && s.studentId === req.user.id) : void 0;
        const subCount = submissions.filter((s) => s.assignmentId === a.id).length;
        const evaluatedCount = submissions.filter((s) => s.assignmentId === a.id && s.status === "GRADED").length;
        return {
          ...a,
          mySubmission: sub,
          submissionCount: subCount,
          evaluatedCount,
          pendingCount: subCount - evaluatedCount
        };
      });
      return res.json({ success: true, assignments: result });
    } catch (error) {
      console.error("Error fetching assignments:", error);
      return res.status(500).json({ success: false, message: "Server error fetching assignments." });
    }
  });
  app2.post("/api/assignments", authMiddleware, requireRole("TEACHER", "ADMIN", "CLASS_TEACHER"), async (req, res) => {
    const schema = import_zod.z.object({
      title: import_zod.z.string().min(3, "Assignment title must be at least 3 characters"),
      description: import_zod.z.string().min(5, "Description is required"),
      subjectId: import_zod.z.string().min(1, "Subject selection is required"),
      classSectionId: import_zod.z.string().min(1, "Class section selection is required"),
      assignmentType: import_zod.z.enum(["Homework", "Classwork", "Project", "Practical", "Tutorial", "Worksheet", "Quiz", "Internal Assessment", "Other"]).optional(),
      instructions: import_zod.z.string().optional(),
      startDate: import_zod.z.string().optional(),
      deadline: import_zod.z.string().min(1, "Deadline is required"),
      documentUrl: import_zod.z.string().optional(),
      documentName: import_zod.z.string().optional(),
      totalPoints: import_zod.z.number().positive("Total points must be greater than 0").optional(),
      submissionInstructions: import_zod.z.string().optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
    }
    const data = parsed.data;
    let subject = db.subjects.find((s) => s.id === data.subjectId);
    if (!subject) {
      subject = await SubjectModel.findOne({ id: data.subjectId });
    }
    let cls = db.classSections.find((c) => c.id === data.classSectionId);
    if (!cls) {
      cls = await ClassSectionModel.findOne({ id: data.classSectionId });
    }
    if (!subject || !cls) {
      return res.status(400).json({ success: false, message: "Invalid subject or class section selected." });
    }
    if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
      let isAssigned = db.subjectAllocations.some(
        (a) => a.teacherId === req.user.id && a.subjectId === data.subjectId && a.classSectionId === data.classSectionId
      ) || cls.classTeacherId === req.user.id;
      if (!isAssigned) {
        const mongoAlloc = await TeacherAssignmentModel.findOne({ teacherId: req.user.id, subjectId: data.subjectId, classSectionId: data.classSectionId });
        if (mongoAlloc) isAssigned = true;
      }
      if (!isAssigned) {
        return res.status(403).json({
          success: false,
          message: "403 Forbidden: You can only publish assignments for subjects/classes officially allocated to you."
        });
      }
    }
    const asg = {
      id: `asg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: data.title,
      description: data.description,
      subjectId: subject.id,
      subjectName: subject.name,
      classSectionId: cls.id,
      className: cls.className,
      teacherId: req.user.id,
      teacherName: req.user.fullName,
      assignmentType: data.assignmentType || "Homework",
      instructions: data.instructions,
      startDate: data.startDate || (/* @__PURE__ */ new Date()).toISOString(),
      deadline: data.deadline,
      documentUrl: data.documentUrl,
      documentName: data.documentName,
      totalPoints: data.totalPoints || 100,
      submissionInstructions: data.submissionInstructions,
      status: "PUBLISHED",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    const newAssignment = new AssignmentModel(asg);
    try {
      await newAssignment.save();
    } catch (err) {
      console.error("Save error", err);
      return res.status(500).json({ success: false, message: "Could not save to db" });
    }
    const students = db.users.filter((u) => u.classSectionId === cls.id && u.role === "STUDENT");
    for (const student of students) {
      addNotification(
        student.id,
        "New Assignment: " + asg.title,
        `${req.user.fullName} assigned ${asg.assignmentType} for ${subject.name}. Deadline: ${new Date(asg.deadline).toLocaleDateString()}`,
        "ASSIGNMENT"
      );
    }
    addAuditLog(req.user, "ASSIGNMENT_CREATED", "ASSIGNMENT", asg.id, void 0, `${asg.title} (${asg.assignmentType}) for ${cls.className}`);
    return res.json({ success: true, assignment: asg });
  });
  app2.post("/api/assignments/:id/submit", authMiddleware, requireRole("STUDENT"), async (req, res) => {
    let assignment = db.assignments.find((a) => a.id === req.params.id);
    if (!assignment) {
      const asgDoc = await AssignmentModel.findOne({ id: req.params.id });
      if (asgDoc) assignment = asgDoc.toObject();
    }
    if (!assignment) return res.status(404).json({ success: false, message: "Assignment not found." });
    const schema = import_zod.z.object({
      fileName: import_zod.z.string().optional(),
      fileUrl: import_zod.z.string().optional(),
      notes: import_zod.z.string().optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
    }
    const { fileName, fileUrl, notes } = parsed.data;
    let sub = db.assignmentSubmissions.find((s) => s.assignmentId === assignment.id && s.studentId === req.user.id);
    const isLate = /* @__PURE__ */ new Date() > new Date(assignment.deadline);
    if (sub) {
      if (!sub.history) sub.history = [];
      if (sub.fileUrl) {
        sub.history.push({
          id: `h_${Date.now()}`,
          fileUrl: sub.fileUrl,
          fileName: sub.fileName,
          notes: sub.notes,
          submittedAt: sub.submittedAt
        });
      }
      sub.fileName = fileName || sub.fileName;
      sub.fileUrl = fileUrl || sub.fileUrl;
      sub.notes = notes || sub.notes;
      sub.submittedAt = (/* @__PURE__ */ new Date()).toISOString();
      sub.status = isLate ? "LATE" : "SUBMITTED";
    } else {
      sub = {
        id: `sub_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        assignmentId: assignment.id,
        studentId: req.user.id,
        studentName: req.user.fullName,
        studentRollNo: req.user.studentRollNo || "N/A",
        submittedAt: (/* @__PURE__ */ new Date()).toISOString(),
        fileName,
        fileUrl,
        notes,
        status: isLate ? "LATE" : "SUBMITTED",
        history: []
      };
      db.assignmentSubmissions.push(sub);
    }
    addNotification(
      assignment.teacherId,
      "New Submission Received",
      `${req.user.fullName} submitted ${assignment.title} (${sub.status})`,
      "ASSIGNMENT"
    );
    addAuditLog(req.user, "ASSIGNMENT_SUBMITTED", "ASSIGNMENT_SUBMISSION", sub.id, void 0, `Submitted ${assignment.title} (${sub.status})`);
    return res.json({ success: true, submission: sub });
  });
  app2.post("/api/assignments/submissions/:subId/grade", authMiddleware, requireRole("TEACHER", "ADMIN", "CLASS_TEACHER"), async (req, res) => {
    const sub = db.assignmentSubmissions.find((s) => s.id === req.params.subId);
    if (!sub) return res.status(404).json({ success: false, message: "Submission not found." });
    let assignment = db.assignments.find((a) => a.id === sub.assignmentId);
    if (!assignment) {
      const asgDoc = await AssignmentModel.findOne({ id: sub.assignmentId });
      if (asgDoc) assignment = asgDoc.toObject();
    }
    const schema = import_zod.z.object({
      marksObtained: import_zod.z.number().min(0, "Marks cannot be negative"),
      feedback: import_zod.z.string().optional(),
      status: import_zod.z.enum(["GRADED", "RETURNED"]).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
    }
    const { marksObtained, feedback, status } = parsed.data;
    if (assignment && marksObtained > assignment.totalPoints) {
      return res.status(400).json({
        success: false,
        message: `Marks obtained (${marksObtained}) cannot exceed total assignment points (${assignment.totalPoints}).`
      });
    }
    sub.marksObtained = marksObtained;
    sub.feedback = feedback;
    sub.gradedAt = (/* @__PURE__ */ new Date()).toISOString();
    sub.status = status || "GRADED";
    addNotification(
      sub.studentId,
      "Assignment Evaluated: " + (assignment?.title || "Assignment"),
      `You scored ${marksObtained}/${assignment?.totalPoints || 100} points. Feedback: ${feedback || "Good work!"}`,
      "MARKS"
    );
    addAuditLog(req.user, "ASSIGNMENT_GRADED", "ASSIGNMENT_SUBMISSION", sub.id, void 0, `Graded submission for ${sub.studentName}: ${marksObtained} pts`);
    return res.json({ success: true, submission: sub });
  });
  app2.get("/api/class-tests", authMiddleware, async (req, res) => {
    try {
      let tests;
      if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER" || req.user.role === "ADMIN") {
        tests = await OnlineTestModel.find(req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER" ? { teacherId: req.user.id } : {});
      } else if (req.user.role === "STUDENT") {
        tests = await OnlineTestModel.find({ classSectionId: req.user.classSectionId, isPublished: true });
      } else {
        return res.json({ success: true, classTests: [] });
      }
      let results = [];
      if (req.user.role === "STUDENT") {
        results = await TestAttemptModel.find({ studentId: req.user.id });
      }
      return res.json({ success: true, classTests: tests, results });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Error fetching tests" });
    }
  });
  app2.post("/api/class-tests", authMiddleware, requireRole("TEACHER", "ADMIN", "CLASS_TEACHER"), async (req, res) => {
    try {
      const { title, subjectId, classSectionId, testDate, durationMinutes, maxMarks, negativeMarks, questions } = req.body;
      let subject = db.subjects.find((s) => s.id === subjectId);
      if (!subject) {
        subject = await SubjectModel.findOne({ id: subjectId }).lean();
      }
      let cls = db.classSections.find((c) => c.id === classSectionId);
      if (!cls) {
        cls = await ClassSectionModel.findOne({ id: classSectionId }).lean();
      }
      if (!title || !subject || !cls || !testDate) {
        return res.status(400).json({ success: false, message: "Missing required fields." });
      }
      const testId = `test_${Date.now()}`;
      const test = new OnlineTestModel({
        id: testId,
        title,
        subjectId: subject.id,
        subjectName: subject.name,
        classSectionId: cls.id,
        className: cls.className,
        teacherId: req.user.id,
        teacherName: req.user.fullName,
        testDate,
        durationMinutes: durationMinutes || 60,
        maxMarks,
        negativeMarks: negativeMarks || 0,
        isPublished: false,
        questions: questions || [],
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      await test.save();
      addAuditLog(req.user, "ONLINE_TEST_CREATED", "ONLINE_TEST", test.id, void 0, `${test.title} for ${cls.className}`);
      return res.json({ success: true, classTest: test });
    } catch (err) {
      console.error("Create test error:", err);
      return res.status(500).json({ success: false, message: "Server error" });
    }
  });
  app2.get("/api/class-tests/:id", authMiddleware, async (req, res) => {
    try {
      const test = await OnlineTestModel.findOne({ id: req.params.id });
      if (!test) return res.status(404).json({ success: false, message: "Test not found" });
      if (req.user.role === "STUDENT") {
        const safeTest = test.toObject();
        safeTest.questions.forEach((q) => delete q.correctOption);
        return res.json({ success: true, classTest: safeTest });
      }
      return res.json({ success: true, classTest: test });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
  });
  app2.put("/api/class-tests/:id", authMiddleware, requireRole("TEACHER", "ADMIN", "CLASS_TEACHER"), async (req, res) => {
    try {
      const { title, testDate, durationMinutes, maxMarks, negativeMarks, questions, isPublished } = req.body;
      const test = await OnlineTestModel.findOne({ id: req.params.id });
      if (!test) return res.status(404).json({ success: false, message: "Test not found" });
      if (test.teacherId !== req.user.id && req.user.role !== "ADMIN") {
        return res.status(403).json({ success: false, message: "Forbidden" });
      }
      if (title) test.title = title;
      if (testDate) test.testDate = testDate;
      if (durationMinutes !== void 0) test.durationMinutes = durationMinutes;
      if (maxMarks !== void 0) test.maxMarks = maxMarks;
      if (negativeMarks !== void 0) test.negativeMarks = negativeMarks;
      if (questions) test.questions = questions;
      if (isPublished !== void 0) test.isPublished = isPublished;
      await test.save();
      return res.json({ success: true, classTest: test });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
  });
  app2.post("/api/class-tests/:id/start", authMiddleware, requireRole("STUDENT"), async (req, res) => {
    try {
      const test = await OnlineTestModel.findOne({ id: req.params.id });
      if (!test || !test.isPublished) return res.status(404).json({ success: false, message: "Test not available" });
      const existing = await TestAttemptModel.findOne({ testId: test.id, studentId: req.user.id });
      if (existing) {
        return res.status(400).json({ success: false, message: "Test already attempted", attempt: existing });
      }
      const attempt = new TestAttemptModel({
        id: `att_${Date.now()}_${req.user.id}`,
        testId: test.id,
        studentId: req.user.id,
        studentName: req.user.fullName,
        studentRollNo: req.user.studentRollNo || "N/A",
        startTime: (/* @__PURE__ */ new Date()).toISOString(),
        status: "IN_PROGRESS",
        answers: []
      });
      await attempt.save();
      return res.json({ success: true, attempt });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
  });
  app2.post("/api/class-tests/:id/submit", authMiddleware, requireRole("STUDENT"), async (req, res) => {
    try {
      const { answers } = req.body;
      const test = await OnlineTestModel.findOne({ id: req.params.id });
      const attempt = await TestAttemptModel.findOne({ testId: req.params.id, studentId: req.user.id });
      if (!test || !attempt) return res.status(404).json({ success: false, message: "Test or Attempt not found" });
      if (attempt.status === "SUBMITTED") return res.status(400).json({ success: false, message: "Already submitted" });
      let marksObtained = 0;
      let correctCount = 0;
      let wrongCount = 0;
      let unansweredCount = 0;
      const totalMarks = test.maxMarks;
      const negMarks = test.negativeMarks || 0;
      test.questions.forEach((q) => {
        const studentAns = answers.find((a) => a.questionId === q.id);
        if (!studentAns || !studentAns.selectedOption) {
          unansweredCount++;
        } else if (studentAns.selectedOption === q.correctOption) {
          correctCount++;
          marksObtained += q.marks || 1;
        } else {
          wrongCount++;
          marksObtained -= negMarks;
        }
      });
      attempt.endTime = (/* @__PURE__ */ new Date()).toISOString();
      attempt.status = "SUBMITTED";
      attempt.answers = answers;
      attempt.marksObtained = Number(marksObtained.toFixed(2));
      attempt.totalMarks = totalMarks;
      attempt.correctCount = correctCount;
      attempt.wrongCount = wrongCount;
      attempt.unansweredCount = unansweredCount;
      await attempt.save();
      return res.json({ success: true, attempt });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
  });
  app2.get("/api/class-tests/:id/results", authMiddleware, requireRole("TEACHER", "ADMIN", "CLASS_TEACHER"), async (req, res) => {
    try {
      const test = await OnlineTestModel.findOne({ id: req.params.id });
      if (!test) return res.status(404).json({ success: false, message: "Test not found" });
      if (test.teacherId !== req.user.id && req.user.role !== "ADMIN") {
        return res.status(403).json({ success: false, message: "Forbidden" });
      }
      const results = await TestAttemptModel.find({ testId: req.params.id });
      return res.json({ success: true, results });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
  });
  app2.get("/api/academic-activities", authMiddleware, (req, res) => res.json({ success: true, activities: db.activities }));
  app2.post("/api/academic-activities", authMiddleware, requireRole("ADMIN", "ACADEMIC_INCHARGE", "HOD"), (req, res) => {
    const { title, type, departmentId, scheduledDate, location, description } = req.body;
    const dept = db.departments.find((d) => d.id === departmentId);
    const act = {
      id: `act_${Date.now()}`,
      title,
      type,
      departmentId,
      departmentName: dept?.name,
      scheduledDate,
      location,
      organizerName: req.user.fullName,
      description,
      status: "UPCOMING"
    };
    db.activities.push(act);
    addAuditLog(req.user, "ACADEMIC_ACTIVITY_CREATED", "ACADEMIC_ACTIVITY", act.id, void 0, act.title);
    return res.json({ success: true, activity: act });
  });
  app2.get("/api/pbas/years", authMiddleware, requireRole("TEACHER", "CLASS_TEACHER", "ADMIN"), (req, res) => {
    const years = ["2025-2026", "2026-2027", "2024-2025", "2023-2024"];
    return res.json({ success: true, years, currentYear: "2025-2026" });
  });
  app2.get("/api/pbas/my-record", authMiddleware, requireRole("TEACHER", "CLASS_TEACHER"), async (req, res) => {
    try {
      const user = req.user;
      const academicYear = req.query.academicYear || "2025-2026";
      let appraisal = await PerformanceAppraisalModel.findOne({ teacherId: user.id, academicYear }).lean();
      if (!appraisal) {
        const dbAssignments = await TeacherAssignmentModel.find({ teacherId: user.id }).lean();
        const dbSubjects = await SubjectModel.find({ assignedTeacherId: user.id }).lean();
        const initialCourses = [];
        const seen = /* @__PURE__ */ new Set();
        for (const a of dbAssignments) {
          const key = `${a.subjectCode}_${a.className}`;
          if (!seen.has(key)) {
            seen.add(key);
            initialCourses.push({
              id: `crs_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
              subjectCode: a.subjectCode,
              subjectName: a.subjectName,
              className: a.className,
              section: a.className.includes("Sec ") ? a.className.split("Sec ")[1] : "A",
              lectureHours: a.assignedHours || 45,
              practicalHours: 0,
              tutorialHours: 0,
              totalClassesScheduled: 45,
              totalClassesConducted: 45,
              percentageConducted: 100,
              teachingMaterialsUsed: "Course Slides, Lecture Notes, Code Repositories",
              additionalResourcesProvided: "Practice problem sets, Reference ebooks",
              innovativeTeachingMethods: "Problem-based learning, Flipped classroom",
              courseImprovementActivities: "Updated curriculum with latest industry tools",
              apiScore: 50
            });
          }
        }
        if (initialCourses.length === 0) {
          for (const s of dbSubjects) {
            const key = `${s.code}_${s.className || "General"}`;
            if (!seen.has(key)) {
              seen.add(key);
              initialCourses.push({
                id: `crs_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
                subjectCode: s.code,
                subjectName: s.name,
                className: s.className || "BCA Sem 4 Sec A",
                section: s.section || "A",
                lectureHours: s.lectureHoursPerWeek ? s.lectureHoursPerWeek * 14 : 45,
                practicalHours: s.subjectType === "Practical" ? 30 : 0,
                tutorialHours: 0,
                totalClassesScheduled: 45,
                totalClassesConducted: 45,
                percentageConducted: 100,
                teachingMaterialsUsed: "Study materials, PPT slides, Lab manual",
                additionalResourcesProvided: "Assignment problem sheets, video resources",
                innovativeTeachingMethods: "Interactive coding demonstrations",
                courseImprovementActivities: "Added modern project milestones",
                apiScore: 50
              });
            }
          }
        }
        if (initialCourses.length === 0) {
          initialCourses.push({
            id: `crs_${Date.now()}_1`,
            subjectCode: "CS-401",
            subjectName: "Advanced Java Programming",
            className: "BCA Sem 4 Sec A",
            section: "A",
            lectureHours: 45,
            practicalHours: 15,
            tutorialHours: 5,
            totalClassesScheduled: 45,
            totalClassesConducted: 44,
            percentageConducted: 98,
            teachingMaterialsUsed: "Lecture slides, code samples, lab manuals",
            additionalResourcesProvided: "Past exam papers with solution guides",
            innovativeTeachingMethods: "Live coding walkthroughs and flipped lectures",
            courseImprovementActivities: "Introduced Spring Boot microservice modules",
            apiScore: 50
          });
        }
        const initialExamDuties = {
          examinationDuties: "Conducted end-semester invigilation (24 hours logged)",
          valuationDuties: "Evaluated 120 internal & university end-term answer scripts",
          internalExaminerDuties: "Internal Examiner for Java & DBMS Practical Examinations",
          externalExaminerDuties: "External Examiner appointed by University for Practical Viva",
          paperSettingDuties: "Set Question Papers for Mid-Term Assessment and Pre-University Exams",
          apiScore: 30
        };
        const initialScore = calculateFullPBASScore(initialCourses, initialExamDuties, [], []);
        const newRecord = new PerformanceAppraisalModel({
          id: `pbas_${Date.now()}_${user.id}`,
          teacherId: user.id,
          teacherName: user.fullName,
          teacherEmail: user.email,
          departmentId: user.departmentId || "dept_cs",
          departmentName: user.departmentName || "Computer Science & IT",
          designation: "Assistant Professor",
          academicYear,
          status: "DRAFT",
          categoryICourses: initialCourses,
          categoryIExamDuties: initialExamDuties,
          categoryIScore: initialScore.categoryIScore,
          categoryIIActivities: [],
          categoryIIScore: initialScore.categoryIIScore,
          categoryIIIActivities: [],
          categoryIIIScore: initialScore.categoryIIIScore,
          totalApiScore: initialScore.totalApiScore,
          scoreBreakdown: initialScore.scoreBreakdown,
          evidenceDocuments: [],
          verification: {
            status: "PENDING",
            remarks: ""
          }
        });
        const saved = await newRecord.save();
        appraisal = saved.toObject();
      }
      return res.json({ success: true, appraisal });
    } catch (err) {
      console.error("Error fetching teacher appraisal record:", err);
      return res.status(500).json({ success: false, message: "Failed to retrieve appraisal record" });
    }
  });
  app2.post("/api/pbas/save", authMiddleware, requireRole("TEACHER", "CLASS_TEACHER"), async (req, res) => {
    try {
      const user = req.user;
      const {
        academicYear,
        categoryICourses = [],
        categoryIExamDuties = {},
        categoryIIActivities = [],
        categoryIIIActivities = [],
        evidenceDocuments = []
      } = req.body;
      if (!academicYear) {
        return res.status(400).json({ success: false, message: "Academic year is required" });
      }
      let existing = await PerformanceAppraisalModel.findOne({ teacherId: user.id, academicYear });
      if (existing && existing.status === "SUBMITTED") {
        return res.status(403).json({
          success: false,
          message: "Record is currently submitted and under verification. It cannot be modified unless changes are requested by Class Teacher."
        });
      }
      if (existing && existing.status === "APPROVED") {
        return res.status(403).json({
          success: false,
          message: "This performance appraisal has already been approved and is locked."
        });
      }
      const scoreResult = calculateFullPBASScore(
        categoryICourses,
        categoryIExamDuties,
        categoryIIActivities,
        categoryIIIActivities
      );
      const updateData = {
        teacherName: user.fullName,
        teacherEmail: user.email,
        departmentId: user.departmentId || "dept_cs",
        departmentName: user.departmentName || "Computer Science & IT",
        categoryICourses,
        categoryIExamDuties,
        categoryIScore: scoreResult.categoryIScore,
        categoryIIActivities,
        categoryIIScore: scoreResult.categoryIIScore,
        categoryIIIActivities,
        categoryIIIScore: scoreResult.categoryIIIScore,
        totalApiScore: scoreResult.totalApiScore,
        scoreBreakdown: scoreResult.scoreBreakdown,
        evidenceDocuments
      };
      if (!existing) {
        updateData.id = `pbas_${Date.now()}_${user.id}`;
        updateData.teacherId = user.id;
        updateData.academicYear = academicYear;
        updateData.status = "DRAFT";
        updateData.verification = { status: "PENDING", remarks: "" };
        existing = new PerformanceAppraisalModel(updateData);
      } else {
        Object.assign(existing, updateData);
        if (existing.status === "REJECTED" || existing.status === "CHANGES_REQUESTED") {
          existing.status = "DRAFT";
        }
      }
      const saved = await existing.save();
      addAuditLog(
        user,
        "PBAS_DRAFT_SAVED",
        "PERFORMANCE_APPRAISAL",
        saved.id,
        void 0,
        `Draft PBAS record saved for AY ${academicYear} with total API score: ${saved.totalApiScore}`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({
        success: true,
        message: "PBAS draft record successfully saved permanently.",
        appraisal: saved
      });
    } catch (err) {
      console.error("Error saving PBAS record:", err);
      return res.status(500).json({ success: false, message: err.message || "Failed to save appraisal record" });
    }
  });
  app2.post("/api/pbas/submit", authMiddleware, requireRole("TEACHER", "CLASS_TEACHER"), async (req, res) => {
    try {
      const user = req.user;
      const { academicYear } = req.body;
      if (!academicYear) {
        return res.status(400).json({ success: false, message: "Academic year is required" });
      }
      const appraisal = await PerformanceAppraisalModel.findOne({ teacherId: user.id, academicYear });
      if (!appraisal) {
        return res.status(404).json({ success: false, message: "Appraisal record not found to submit." });
      }
      if (appraisal.status === "APPROVED") {
        return res.status(400).json({ success: false, message: "Appraisal is already approved." });
      }
      appraisal.status = "SUBMITTED";
      appraisal.submittedAt = (/* @__PURE__ */ new Date()).toISOString();
      appraisal.verification.status = "PENDING";
      await appraisal.save();
      const assignments = await TeacherAssignmentModel.find({ teacherId: user.id }).lean();
      const classSectionIds = assignments.map((a) => a.classSectionId);
      const classSections = await ClassSectionModel.find({ id: { $in: classSectionIds } }).lean();
      for (const cs of classSections) {
        if (cs.classTeacherId && cs.classTeacherId !== user.id) {
          addNotification(
            cs.classTeacherId,
            "PBAS Appraisal Submitted for Verification",
            `${user.fullName} has submitted the Annual PBAS Appraisal form for ${academicYear} (Class: ${cs.className}).`,
            "APPRAISAL"
          );
        }
      }
      addAuditLog(
        user,
        "PBAS_SUBMITTED_FOR_VERIFICATION",
        "PERFORMANCE_APPRAISAL",
        appraisal.id,
        void 0,
        `PBAS appraisal submitted for AY ${academicYear} by ${user.fullName}`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({
        success: true,
        message: "PBAS record submitted for verification successfully.",
        appraisal
      });
    } catch (err) {
      console.error("Error submitting PBAS record:", err);
      return res.status(500).json({ success: false, message: "Failed to submit appraisal" });
    }
  });
  app2.post(
    "/api/pbas/upload-evidence",
    authMiddleware,
    requireRole("TEACHER", "CLASS_TEACHER"),
    uploadPbasEvidence.single("file"),
    (req, res) => {
      if (!req.file) {
        return res.status(400).json({ success: false, message: "No file uploaded or file format not supported." });
      }
      const fileUrl = `/uploads/pbas/${req.file.filename}`;
      const fileSize = `${(req.file.size / (1024 * 1024)).toFixed(2)} MB`;
      return res.json({
        success: true,
        message: "Supporting evidence document uploaded successfully.",
        evidence: {
          id: `evi_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          fileName: req.file.originalname,
          fileUrl,
          fileSize,
          category: req.body.category || "CAT_I",
          activityType: req.body.activityType || "GENERAL",
          activityTitle: req.body.activityTitle || req.file.originalname,
          uploadedAt: (/* @__PURE__ */ new Date()).toISOString()
        }
      });
    }
  );
  app2.get("/api/pbas/class-teacher/sub-teachers", authMiddleware, requireRole("CLASS_TEACHER", "ADMIN"), async (req, res) => {
    try {
      const user = req.user;
      const academicYear = req.query.academicYear || "2025-2026";
      let myClassSections = [];
      if (user.role === "ADMIN") {
        myClassSections = await ClassSectionModel.find({}).lean();
        if (myClassSections.length === 0) myClassSections = db.classSections;
      } else {
        myClassSections = await ClassSectionModel.find({ classTeacherId: user.id }).lean();
        if (myClassSections.length === 0) {
          myClassSections = db.classSections.filter((c) => c.classTeacherId === user.id);
        }
      }
      if (myClassSections.length === 0) {
        return res.json({
          success: true,
          classSections: [],
          subTeachers: [],
          message: "No Class Section currently assigned to you as Class Teacher."
        });
      }
      const classSectionIds = myClassSections.map((c) => c.id);
      const departmentIds = Array.from(new Set(myClassSections.map((c) => c.departmentId)));
      const allocations = await TeacherAssignmentModel.find({
        classSectionId: { $in: classSectionIds },
        departmentId: { $in: departmentIds }
      }).lean();
      const subjects = await SubjectModel.find({
        classSectionId: { $in: classSectionIds },
        departmentId: { $in: departmentIds }
      }).lean();
      const teacherMap = /* @__PURE__ */ new Map();
      for (const a of allocations) {
        if (!teacherMap.has(a.teacherId)) {
          teacherMap.set(a.teacherId, {
            teacherId: a.teacherId,
            teacherName: a.teacherName,
            departmentId: a.departmentId,
            departmentName: myClassSections.find((c) => c.departmentId === a.departmentId)?.departmentName || "Computer Science & IT",
            assignedSubjects: []
          });
        }
        teacherMap.get(a.teacherId).assignedSubjects.push({
          subjectCode: a.subjectCode,
          subjectName: a.subjectName,
          className: a.className
        });
      }
      for (const s of subjects) {
        if (s.assignedTeacherId && !teacherMap.has(s.assignedTeacherId)) {
          teacherMap.set(s.assignedTeacherId, {
            teacherId: s.assignedTeacherId,
            teacherName: s.assignedTeacherName || "Faculty Member",
            departmentId: s.departmentId,
            departmentName: s.departmentName,
            assignedSubjects: []
          });
        }
        if (s.assignedTeacherId) {
          teacherMap.get(s.assignedTeacherId).assignedSubjects.push({
            subjectCode: s.code,
            subjectName: s.name,
            className: s.className || "Assigned Section"
          });
        }
      }
      for (const a of db.subjectAllocations) {
        if (classSectionIds.includes(a.classSectionId) && departmentIds.includes(a.departmentId)) {
          if (!teacherMap.has(a.teacherId)) {
            teacherMap.set(a.teacherId, {
              teacherId: a.teacherId,
              teacherName: a.teacherName,
              departmentId: a.departmentId,
              departmentName: "Computer Science & IT",
              assignedSubjects: []
            });
          }
        }
      }
      const subTeachersList = [];
      for (const [tId, tInfo] of teacherMap.entries()) {
        let appraisal = await PerformanceAppraisalModel.findOne({
          teacherId: tId,
          academicYear
        }).lean();
        if (!appraisal) {
          appraisal = {
            id: `pbas_summary_${tId}`,
            teacherId: tId,
            teacherName: tInfo.teacherName,
            departmentName: tInfo.departmentName,
            academicYear,
            status: "DRAFT",
            totalApiScore: 0,
            categoryIScore: 0,
            categoryIIScore: 0,
            categoryIIIScore: 0,
            verification: { status: "PENDING" }
          };
        }
        subTeachersList.push({
          ...tInfo,
          appraisalId: appraisal.id || appraisal._id,
          status: appraisal.status,
          totalApiScore: appraisal.totalApiScore || 0,
          categoryIScore: appraisal.categoryIScore || 0,
          categoryIIScore: appraisal.categoryIIScore || 0,
          categoryIIIScore: appraisal.categoryIIIScore || 0,
          scoreBreakdown: appraisal.scoreBreakdown,
          submittedAt: appraisal.submittedAt,
          verification: appraisal.verification || { status: "PENDING" }
        });
      }
      return res.json({
        success: true,
        classSections: myClassSections,
        subTeachers: subTeachersList
      });
    } catch (err) {
      console.error("Error fetching sub teachers for Class Teacher verification:", err);
      return res.status(500).json({ success: false, message: "Failed to load sub teachers list" });
    }
  });
  app2.get("/api/pbas/class-teacher/appraisal/:id", authMiddleware, requireRole("CLASS_TEACHER", "ADMIN"), async (req, res) => {
    try {
      const user = req.user;
      const id = req.params.id;
      const query = import_mongoose19.default.isValidObjectId(id) ? { $or: [{ id }, { _id: id }] } : { id };
      const appraisal = await PerformanceAppraisalModel.findOne(query).lean();
      if (!appraisal) {
        return res.status(404).json({ success: false, message: "Appraisal record not found" });
      }
      return res.json({ success: true, appraisal });
    } catch (err) {
      console.error("Error fetching appraisal details for verification:", err);
      return res.status(500).json({ success: false, message: "Failed to load appraisal details" });
    }
  });
  app2.post("/api/pbas/class-teacher/verify", authMiddleware, requireRole("CLASS_TEACHER", "ADMIN"), async (req, res) => {
    try {
      const user = req.user;
      const { appraisalId, status, remarks } = req.body;
      if (!appraisalId || !status) {
        return res.status(400).json({ success: false, message: "Appraisal ID and verification status are required" });
      }
      if (!["APPROVED", "REJECTED", "CHANGES_REQUESTED"].includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid verification decision status" });
      }
      const query = import_mongoose19.default.isValidObjectId(appraisalId) ? { $or: [{ id: appraisalId }, { _id: appraisalId }] } : { id: appraisalId };
      const appraisal = await PerformanceAppraisalModel.findOne(query);
      if (!appraisal) {
        return res.status(404).json({ success: false, message: "Appraisal record not found" });
      }
      if (appraisal.teacherId === user.id && user.role !== "ADMIN") {
        return res.status(403).json({
          success: false,
          message: "403 Forbidden: Teachers cannot verify or approve their own appraisal record."
        });
      }
      appraisal.status = status;
      appraisal.verification = {
        verifiedById: user.id,
        verifiedByName: user.fullName,
        verifiedByRole: user.role === "CLASS_TEACHER" ? "Class Teacher" : "Administrator",
        status,
        remarks: remarks || "",
        verifiedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      await appraisal.save();
      const statusTitle = status === "APPROVED" ? "Approved" : status === "CHANGES_REQUESTED" ? "Changes Requested" : "Rejected";
      addNotification(
        appraisal.teacherId,
        `PBAS Performance Appraisal ${statusTitle}`,
        `Your PBAS performance appraisal for ${appraisal.academicYear} was verified by Class Teacher ${user.fullName}. Decision: ${statusTitle}. Remarks: ${remarks || "None"}`,
        "APPRAISAL"
      );
      addAuditLog(
        user,
        "PBAS_VERIFIED_BY_CLASS_TEACHER",
        "PERFORMANCE_APPRAISAL",
        appraisal.id,
        void 0,
        `PBAS record for ${appraisal.teacherName} (AY ${appraisal.academicYear}) verified with status: ${status}`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({
        success: true,
        message: `Appraisal has been successfully marked as ${status}.`,
        appraisal
      });
    } catch (err) {
      console.error("Error during Class Teacher PBAS verification:", err);
      return res.status(500).json({ success: false, message: err.message || "Failed to submit verification" });
    }
  });
  app2.get("/api/academic-calendar", authMiddleware, async (req, res) => {
    try {
      const user = req.user;
      if (user.role === "STUDENT") {
        return res.status(403).json({
          success: false,
          message: "Access Denied: Students do not have permission to view the Academic Calendar."
        });
      }
      const { academicYear, eventType, departmentId, programId, semester, status, search, month } = req.query;
      const filter = {};
      if (user.role !== "ACADEMIC_INCHARGE") {
        filter.status = "Published";
      } else if (status && status !== "ALL") {
        filter.status = status;
      }
      if (academicYear && academicYear !== "ALL") {
        filter.academicYear = academicYear;
      }
      if (eventType && eventType !== "ALL") {
        filter.eventType = eventType;
      }
      if (departmentId && departmentId !== "ALL") {
        filter.$or = [{ departmentId }, { departmentName: "All Departments" }, { departmentId: { $exists: false } }];
      }
      if (programId && programId !== "ALL") {
        filter.programId = programId;
      }
      if (semester && semester !== "ALL") {
        filter.semester = { $in: [semester, "All", "Odd Semesters", "Even Semesters"] };
      }
      if (month) {
        filter.startDate = { $regex: `^${month}` };
      }
      if (search) {
        const regex = new RegExp(String(search), "i");
        filter.$or = [
          { title: regex },
          { description: regex },
          { eventType: regex },
          { programName: regex }
        ];
      }
      let events = await AcademicCalendarEventModel.find(filter).sort({ startDate: 1, createdAt: -1 }).lean();
      if (events.length === 0 && !academicYear && !eventType && !search) {
        const count = await AcademicCalendarEventModel.countDocuments();
        if (count === 0) {
          await connectToDatabase();
          events = await AcademicCalendarEventModel.find(filter).sort({ startDate: 1 }).lean();
        }
      }
      return res.json({
        success: true,
        count: events.length,
        events
      });
    } catch (err) {
      console.error("Error fetching academic calendar events:", err);
      return res.status(500).json({ success: false, message: "Failed to retrieve academic calendar events" });
    }
  });
  app2.get("/api/academic-calendar/:id", authMiddleware, async (req, res) => {
    try {
      const user = req.user;
      if (user.role === "STUDENT") {
        return res.status(403).json({ success: false, message: "Access Denied: Students cannot access calendar events." });
      }
      const id = req.params.id;
      const query = import_mongoose19.default.isValidObjectId(id) ? { $or: [{ id }, { _id: id }] } : { id };
      const event = await AcademicCalendarEventModel.findOne(query).lean();
      if (!event) {
        return res.status(404).json({ success: false, message: "Calendar event not found" });
      }
      if (user.role !== "ACADEMIC_INCHARGE" && event.status === "Draft") {
        return res.status(403).json({ success: false, message: "Access Denied: Event is unpublished draft." });
      }
      return res.json({ success: true, event });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Error retrieving event" });
    }
  });
  app2.post("/api/academic-calendar", authMiddleware, requireRole("ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const user = req.user;
      const {
        academicYear,
        title,
        eventType,
        startDate,
        endDate,
        description,
        programId,
        programName,
        semester,
        departmentId,
        departmentName,
        classSectionId,
        className,
        status
      } = req.body;
      if (!title || !eventType || !startDate) {
        return res.status(400).json({
          success: false,
          message: "Title, Event Type, and Start Date are required."
        });
      }
      const finalEndDate = endDate || startDate;
      if (new Date(startDate) > new Date(finalEndDate)) {
        return res.status(400).json({
          success: false,
          message: "Invalid date range: Start date cannot be after end date."
        });
      }
      const eventId = `cal_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const newEvent = await AcademicCalendarEventModel.create({
        id: eventId,
        academicYear: academicYear || "2026-2027",
        title: title.trim(),
        eventType,
        startDate,
        endDate: finalEndDate,
        description: (description || "").trim(),
        programId: programId || void 0,
        programName: programName || "All Programs",
        semester: semester || "All",
        departmentId: departmentId || void 0,
        departmentName: departmentName || "All Departments",
        classSectionId: classSectionId || void 0,
        className: className || "All Classes",
        status: status === "Draft" ? "Draft" : "Published",
        createdBy: user.fullName,
        createdById: user.id,
        createdByRole: user.role
      });
      addAuditLog(
        user,
        "CREATE_ACADEMIC_CALENDAR_EVENT",
        "ACADEMIC_CALENDAR",
        newEvent.id,
        void 0,
        `Academic Calendar event '${title}' (${eventType}) created for ${newEvent.academicYear}. Status: ${newEvent.status}`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.status(201).json({
        success: true,
        message: "Academic Calendar event created and saved to MongoDB successfully.",
        event: newEvent
      });
    } catch (err) {
      console.error("Error creating academic calendar event:", err);
      return res.status(500).json({ success: false, message: err.message || "Failed to create calendar event" });
    }
  });
  app2.put("/api/academic-calendar/:id", authMiddleware, requireRole("ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const user = req.user;
      const id = req.params.id;
      const {
        academicYear,
        title,
        eventType,
        startDate,
        endDate,
        description,
        programId,
        programName,
        semester,
        departmentId,
        departmentName,
        classSectionId,
        className,
        status
      } = req.body;
      if (!title || !eventType || !startDate) {
        return res.status(400).json({
          success: false,
          message: "Title, Event Type, and Start Date are required."
        });
      }
      const finalEndDate = endDate || startDate;
      if (new Date(startDate) > new Date(finalEndDate)) {
        return res.status(400).json({
          success: false,
          message: "Invalid date range: Start date cannot be after end date."
        });
      }
      const query = import_mongoose19.default.isValidObjectId(id) ? { $or: [{ id }, { _id: id }] } : { id };
      const updated = await AcademicCalendarEventModel.findOneAndUpdate(
        query,
        {
          academicYear: academicYear || "2026-2027",
          title: title.trim(),
          eventType,
          startDate,
          endDate: finalEndDate,
          description: (description || "").trim(),
          programId: programId || void 0,
          programName: programName || "All Programs",
          semester: semester || "All",
          departmentId: departmentId || void 0,
          departmentName: departmentName || "All Departments",
          classSectionId: classSectionId || void 0,
          className: className || "All Classes",
          status: status === "Draft" ? "Draft" : "Published",
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        },
        { new: true }
      );
      if (!updated) {
        return res.status(404).json({ success: false, message: "Event not found in MongoDB" });
      }
      addAuditLog(
        user,
        "UPDATE_ACADEMIC_CALENDAR_EVENT",
        "ACADEMIC_CALENDAR",
        updated.id,
        void 0,
        `Academic Calendar event '${title}' updated. Status: ${updated.status}`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({
        success: true,
        message: "Academic Calendar event updated successfully in MongoDB.",
        event: updated
      });
    } catch (err) {
      console.error("Error updating calendar event:", err);
      return res.status(500).json({ success: false, message: err.message || "Failed to update calendar event" });
    }
  });
  app2.delete("/api/academic-calendar/:id", authMiddleware, requireRole("ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const user = req.user;
      const id = req.params.id;
      const query = import_mongoose19.default.isValidObjectId(id) ? { $or: [{ id }, { _id: id }] } : { id };
      const deleted = await AcademicCalendarEventModel.findOneAndDelete(query);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Event not found in MongoDB" });
      }
      addAuditLog(
        user,
        "DELETE_ACADEMIC_CALENDAR_EVENT",
        "ACADEMIC_CALENDAR",
        deleted.id,
        void 0,
        `Academic Calendar event '${deleted.title}' permanently deleted from MongoDB`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({
        success: true,
        message: "Event permanently deleted from MongoDB.",
        id: deleted.id
      });
    } catch (err) {
      console.error("Error deleting calendar event:", err);
      return res.status(500).json({ success: false, message: err.message || "Failed to delete calendar event" });
    }
  });
  app2.post("/api/academic-calendar/seed-2026-2027", authMiddleware, requireRole("ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const user = req.user;
      await AcademicCalendarEventModel.deleteMany({ academicYear: "2026-2027" });
      const defaultEvents = [
        {
          id: `cal_2026_01_${Date.now()}`,
          academicYear: "2026-2027",
          title: "Odd Semester Academic Classes Commencement",
          eventType: "Class Commencement",
          startDate: "2026-08-03",
          endDate: "2026-08-03",
          description: "Official commencement of lectures and lab sessions for B.Tech, BCA, and MCA Odd Semesters.",
          programName: "All Programs",
          semester: "Odd Semesters",
          departmentName: "All Departments",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_02_${Date.now()}`,
          academicYear: "2026-2027",
          title: "Fresher Induction & Orientation Programme",
          eventType: "Fresher / Farewell",
          startDate: "2026-08-10",
          endDate: "2026-08-14",
          description: "Orientation week, mentor allocation, curriculum overview, and campus tour for newly admitted students.",
          programName: "All Programs",
          semester: "Sem 1",
          departmentName: "All Departments",
          className: "First Year Sections",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_03_${Date.now()}`,
          academicYear: "2026-2027",
          title: "Independence Day Celebrations",
          eventType: "Holiday",
          startDate: "2026-08-15",
          endDate: "2026-08-15",
          description: "National Holiday and flag hoisting ceremony at main institutional square.",
          programName: "All Programs",
          semester: "All",
          departmentName: "All Departments",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_04_${Date.now()}`,
          academicYear: "2026-2027",
          title: "Unit Test I & Continuous Assessment MCQ Test",
          eventType: "MCQ Test / Unit Test",
          startDate: "2026-09-07",
          endDate: "2026-09-11",
          description: "First continuous evaluation cycle consisting of MCQ and short answer testing.",
          programName: "All Programs",
          semester: "Odd Semesters",
          departmentName: "All Departments",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_05_${Date.now()}`,
          academicYear: "2026-2027",
          title: "National Science & Tech Day Technical Workshop",
          eventType: "Workshop / FDP",
          startDate: "2026-09-15",
          endDate: "2026-09-15",
          description: "Expert talks, technical project exhibition, and robotics demonstrations.",
          programName: "All Programs",
          semester: "All",
          departmentName: "Computer Science & IT",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_06_${Date.now()}`,
          academicYear: "2026-2027",
          title: "Logical Thinking & Algorithmic Problem Solving Test",
          eventType: "Logical Question Test",
          startDate: "2026-09-28",
          endDate: "2026-09-30",
          description: "Analytical assessment and coding logic challenge across CS and IT streams.",
          programName: "BCA & B.Tech CS",
          semester: "Sem 3, Sem 5",
          departmentName: "Computer Science & IT",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_07_${Date.now()}`,
          academicYear: "2026-2027",
          title: "Odd Mid-Semester Centralized Examinations",
          eventType: "MCQ Test / Unit Test",
          startDate: "2026-10-12",
          endDate: "2026-10-17",
          description: "Formal mid-term theory written examinations across all departments.",
          programName: "All Programs",
          semester: "Odd Semesters",
          departmentName: "All Departments",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_08_${Date.now()}`,
          academicYear: "2026-2027",
          title: "Annual Institute 36-Hour Hackathon & Coding Marathon",
          eventType: "Hackathon / Coding Competition",
          startDate: "2026-10-26",
          endDate: "2026-10-27",
          description: "Inter-departmental software hackathon and prototype build competition.",
          programName: "All Programs",
          semester: "All",
          departmentName: "Computer Science & IT",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_09_${Date.now()}`,
          academicYear: "2026-2027",
          title: "Diwali & Mid-Term Autumn Break",
          eventType: "Vacation",
          startDate: "2026-11-02",
          endDate: "2026-11-07",
          description: "Institutional festive vacation for faculty and students.",
          programName: "All Programs",
          semester: "All",
          departmentName: "All Departments",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_10_${Date.now()}`,
          academicYear: "2026-2027",
          title: "Practical Submissions & Term Work Final Sign-Off",
          eventType: "Practical Submission",
          startDate: "2026-11-23",
          endDate: "2026-11-27",
          description: "Continuous assessment file submissions, lab journals, and assignments grading.",
          programName: "All Programs",
          semester: "Odd Semesters",
          departmentName: "All Departments",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_11_${Date.now()}`,
          academicYear: "2026-2027",
          title: "Capstone Project Phase-I Demo & Industry Review",
          eventType: "Project Demo",
          startDate: "2026-11-30",
          endDate: "2026-12-02",
          description: "Project review panel evaluations and live working prototype demonstrations.",
          programName: "BCA & B.Tech",
          semester: "Sem 5, Sem 7",
          departmentName: "All Departments",
          className: "Final Year Sections",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_12_${Date.now()}`,
          academicYear: "2026-2027",
          title: "University Practical Examinations & Viva-Voce",
          eventType: "Practical Examination",
          startDate: "2026-12-07",
          endDate: "2026-12-12",
          description: "External examiner evaluations and laboratory viva examinations.",
          programName: "All Programs",
          semester: "Odd Semesters",
          departmentName: "All Departments",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_13_${Date.now()}`,
          academicYear: "2026-2027",
          title: "End-Semester Theory Preparation Leave",
          eventType: "Preparation Leave",
          startDate: "2026-12-14",
          endDate: "2026-12-18",
          description: "Self-study and exam preparation period for students prior to finals.",
          programName: "All Programs",
          semester: "Odd Semesters",
          departmentName: "All Departments",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_14_${Date.now()}`,
          academicYear: "2026-2027",
          title: "Odd End-Semester Final University Examinations",
          eventType: "End Semester Examination",
          startDate: "2026-12-21",
          endDate: "2027-01-05",
          description: "Centralized semester terminal examinations across all programs.",
          programName: "All Programs",
          semester: "Odd Semesters",
          departmentName: "All Departments",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_15_${Date.now()}`,
          academicYear: "2026-2027",
          title: "Even Semester Academic Classes Commencement",
          eventType: "Class Commencement",
          startDate: "2027-01-18",
          endDate: "2027-01-18",
          description: "Commencement of regular lectures for Even Semesters (Sem 2, 4, 6, 8).",
          programName: "All Programs",
          semester: "Even Semesters",
          departmentName: "All Departments",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        },
        {
          id: `cal_2026_16_${Date.now()}`,
          academicYear: "2026-2027",
          title: "Vibrance 2027 - Annual Sports & Cultural Fest",
          eventType: "Sports / Cultural Program",
          startDate: "2027-02-18",
          endDate: "2027-02-20",
          description: "Inter-college sports tournaments, cultural performances, and celebrity night.",
          programName: "All Programs",
          semester: "All",
          departmentName: "All Departments",
          className: "All Classes",
          status: "Published",
          createdBy: user.fullName,
          createdByRole: user.role
        }
      ];
      for (const ev of defaultEvents) {
        await AcademicCalendarEventModel.create(ev);
      }
      return res.json({
        success: true,
        message: `Successfully imported ${defaultEvents.length} Academic Calendar 2026-2027 events into MongoDB.`
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Failed to seed calendar events" });
    }
  });
  app2.get("/api/student-roles/my-roles", authMiddleware, requireRole("STUDENT"), async (req, res) => {
    try {
      const user = req.user;
      const assignments = await StudentRoleAssignmentModel.find({
        studentId: user.id,
        status: "ACTIVE"
      }).lean();
      return res.json({
        success: true,
        roles: assignments.map((a) => a.role),
        assignments
      });
    } catch (err) {
      console.error("Error fetching my student roles:", err);
      return res.status(500).json({ success: false, message: "Failed to fetch student roles" });
    }
  });
  app2.get("/api/student-roles/assignments", authMiddleware, requireRole("CLASS_TEACHER", "HOD", "ACADEMIC_INCHARGE", "ADMIN"), async (req, res) => {
    try {
      const user = req.user;
      const { academicYear, role, departmentId, classSectionId } = req.query;
      const filter = { status: "ACTIVE" };
      if (academicYear && academicYear !== "ALL") {
        filter.academicYear = String(academicYear);
      }
      if (role && role !== "ALL") {
        filter.role = String(role);
      }
      if (user.role === "CLASS_TEACHER") {
        const sections = await ClassSectionModel.find({ classTeacherId: user.id }).lean();
        let sectionIds = sections.map((s) => s.id);
        if (sectionIds.length === 0) {
          const memSections = (db.classSections || db.classes || []).filter((c) => c.classTeacherId === user.id);
          sectionIds = memSections.map((c) => c.id);
        }
        filter.classSectionId = { $in: sectionIds };
      } else if (user.role === "HOD") {
        const hodDeptName = user.departmentName || "Computer Science & IT";
        let deptIds = [user.departmentId, "dept_cs", "dept_1787639804440"].filter(Boolean);
        try {
          const matchingDepts = await DepartmentModel.find({
            $or: [
              { id: user.departmentId },
              { name: new RegExp(`^${hodDeptName.trim()}$`, "i") }
            ]
          }).lean();
          deptIds = [.../* @__PURE__ */ new Set([...deptIds, ...matchingDepts.map((d) => d.id), ...matchingDepts.map((d) => String(d._id))])];
        } catch (e) {
        }
        if (departmentId && departmentId !== "ALL") {
          filter.departmentId = String(departmentId);
        } else {
          filter.$or = [
            { departmentId: { $in: deptIds } },
            { departmentName: new RegExp(`^${hodDeptName.trim()}$`, "i") },
            { assignedById: user.id }
          ];
        }
        if (classSectionId && classSectionId !== "ALL") filter.classSectionId = String(classSectionId);
      } else {
        if (departmentId && departmentId !== "ALL") filter.departmentId = String(departmentId);
        if (classSectionId && classSectionId !== "ALL") filter.classSectionId = String(classSectionId);
      }
      const assignments = await StudentRoleAssignmentModel.find(filter).sort({ createdAt: -1 }).lean();
      return res.json({
        success: true,
        count: assignments.length,
        assignments
      });
    } catch (err) {
      console.error("Error fetching student role assignments:", err);
      return res.status(500).json({ success: false, message: "Failed to retrieve role assignments" });
    }
  });
  app2.get("/api/student-roles/eligible-students", authMiddleware, requireRole("CLASS_TEACHER", "HOD", "ACADEMIC_INCHARGE", "ADMIN"), async (req, res) => {
    try {
      const user = req.user;
      const { departmentId, classSectionId } = req.query;
      const filter = { role: "STUDENT", isActive: true };
      if (user.role === "CLASS_TEACHER") {
        const sections = await ClassSectionModel.find({ classTeacherId: user.id }).lean();
        let sectionIds = sections.map((s) => s.id);
        if (sectionIds.length === 0) {
          const memSections = (db.classSections || db.classes || []).filter((c) => c.classTeacherId === user.id);
          sectionIds = memSections.map((c) => c.id);
        }
        filter.classSectionId = { $in: sectionIds };
      } else if (user.role === "HOD") {
        const hodDeptName = user.departmentName || "Computer Science & IT";
        let deptIds = [user.departmentId, "dept_cs", "dept_1787639804440"].filter(Boolean);
        try {
          const matchingDepts = await DepartmentModel.find({
            $or: [
              { id: user.departmentId },
              { name: new RegExp(`^${hodDeptName.trim()}$`, "i") }
            ]
          }).lean();
          deptIds = [.../* @__PURE__ */ new Set([...deptIds, ...matchingDepts.map((d) => d.id), ...matchingDepts.map((d) => String(d._id))])];
        } catch (e) {
        }
        if (classSectionId && classSectionId !== "ALL") {
          filter.classSectionId = String(classSectionId);
        } else {
          filter.departmentId = { $in: deptIds };
        }
      } else {
        if (departmentId && departmentId !== "ALL") filter.departmentId = String(departmentId);
        if (classSectionId && classSectionId !== "ALL") filter.classSectionId = String(classSectionId);
      }
      let students = await UserModel.find(filter).select("id fullName email studentRollNo departmentId departmentName classSectionId className avatarUrl").lean();
      if (!students || students.length === 0) {
        let memStudents = db.users.filter((u) => u.role === "STUDENT" && u.isActive);
        if (user.role === "CLASS_TEACHER") {
          const memSections = (db.classSections || db.classes || []).filter((c) => c.classTeacherId === user.id);
          const sIds = memSections.map((c) => c.id);
          memStudents = memStudents.filter((u) => sIds.includes(u.classSectionId || ""));
        } else if (user.role === "HOD") {
          memStudents = memStudents.filter((u) => u.departmentId === user.departmentId);
          if (classSectionId && classSectionId !== "ALL") {
            memStudents = memStudents.filter((u) => u.classSectionId === classSectionId);
          }
        } else {
          if (departmentId && departmentId !== "ALL") {
            memStudents = memStudents.filter((u) => u.departmentId === departmentId);
          }
          if (classSectionId && classSectionId !== "ALL") {
            memStudents = memStudents.filter((u) => u.classSectionId === classSectionId);
          }
        }
        students = memStudents;
      }
      const studentIds = students.map((s) => s.id);
      const activeAssignments = await StudentRoleAssignmentModel.find({
        studentId: { $in: studentIds },
        status: "ACTIVE"
      }).lean();
      const studentsWithRoles = students.map((s) => {
        const roles = activeAssignments.filter((a) => a.studentId === s.id).map((a) => a.role);
        return {
          ...s,
          assignedRoles: roles
        };
      });
      return res.json({
        success: true,
        students: studentsWithRoles
      });
    } catch (err) {
      console.error("Error fetching eligible students:", err);
      return res.status(500).json({ success: false, message: "Failed to fetch eligible students" });
    }
  });
  app2.post("/api/student-roles/assign", authMiddleware, requireRole("CLASS_TEACHER", "HOD", "ACADEMIC_INCHARGE", "ADMIN"), async (req, res) => {
    try {
      const user = req.user;
      const { studentId, role, academicYear, departmentId, classSectionId, section, notes } = req.body;
      if (!studentId || !role) {
        return res.status(400).json({ success: false, message: "Student ID and Role are required." });
      }
      if (!["CR", "ACTIVITY_INCHARGE", "PROGRAM_COORDINATOR"].includes(role)) {
        return res.status(400).json({ success: false, message: "Invalid student special role." });
      }
      if (user.role === "CLASS_TEACHER") {
        if (!["CR", "ACTIVITY_INCHARGE"].includes(role)) {
          return res.status(403).json({
            success: false,
            message: "Class Teacher can only assign Class Representative (CR) or Activity Incharge."
          });
        }
      } else if (user.role === "ACADEMIC_INCHARGE") {
        if (role !== "CR") {
          return res.status(403).json({
            success: false,
            message: "Academic Incharge can only assign Class Representative (CR)."
          });
        }
      } else if (user.role === "HOD") {
        if (!["ACTIVITY_INCHARGE", "PROGRAM_COORDINATOR"].includes(role)) {
          return res.status(403).json({
            success: false,
            message: "HOD can only assign Activity Incharge or Program Coordinator."
          });
        }
      }
      let student = await UserModel.findOne({ id: studentId }).lean();
      if (!student) {
        student = db.users.find((u) => u.id === studentId && u.role === "STUDENT");
      }
      if (!student) {
        return res.status(404).json({ success: false, message: "Student record not found in system." });
      }
      if (departmentId && student.departmentId && student.departmentId !== departmentId) {
        return res.status(400).json({
          success: false,
          message: "Validation Error: Student does not belong to the selected Department."
        });
      }
      if (classSectionId && student.classSectionId && student.classSectionId !== classSectionId) {
        return res.status(400).json({
          success: false,
          message: "Validation Error: Student does not belong to the selected Class and Section."
        });
      }
      if (user.role === "CLASS_TEACHER") {
        const sections = await ClassSectionModel.find({ classTeacherId: user.id }).lean();
        let sectionIds = sections.map((s) => s.id);
        if (sectionIds.length === 0) {
          const memSections = (db.classSections || db.classes || []).filter((c) => c.classTeacherId === user.id);
          sectionIds = memSections.map((c) => c.id);
        }
        if (!sectionIds.includes(student.classSectionId || "")) {
          return res.status(403).json({
            success: false,
            message: "Access Denied: You can only assign roles to students in your own class & section."
          });
        }
      } else if (user.role === "HOD") {
        if (user.departmentId && student.departmentId && student.departmentId !== user.departmentId) {
          const userDept = await DepartmentModel.findOne({ id: user.departmentId }).lean();
          const studentDept = await DepartmentModel.findOne({ id: student.departmentId }).lean();
          const userDeptName = userDept?.name || user.departmentName;
          const studentDeptName = studentDept?.name || student.departmentName;
          if (userDeptName && studentDeptName && userDeptName.trim().toLowerCase() !== studentDeptName.trim().toLowerCase()) {
            return res.status(403).json({
              success: false,
              message: "Access Denied: You can only assign roles to students in your own department."
            });
          }
        }
      }
      const targetClassSectionId = classSectionId || student.classSectionId;
      let classSectionInfo = null;
      if (targetClassSectionId) {
        try {
          classSectionInfo = await ClassSectionModel.findOne({ id: targetClassSectionId }).lean();
        } catch (e) {
        }
        if (!classSectionInfo) {
          classSectionInfo = (db.classSections || db.classes || []).find((c) => c.id === targetClassSectionId);
        }
      }
      const targetDepartmentId = departmentId || classSectionInfo?.departmentId || student.departmentId || "dept_cs";
      let deptInfo = null;
      try {
        deptInfo = await DepartmentModel.findOne({ id: targetDepartmentId }).lean();
      } catch (e) {
      }
      if (!deptInfo) {
        deptInfo = db.departments.find((d) => d.id === targetDepartmentId);
      }
      const activeYear = academicYear || "2026-2027";
      const existing = await StudentRoleAssignmentModel.findOne({
        studentId: student.id,
        role,
        academicYear: activeYear,
        status: "ACTIVE"
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `${student.fullName} is already actively assigned as ${role} for ${activeYear}.`
        });
      }
      const assignmentId = `srole_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const newAssignment = await StudentRoleAssignmentModel.create({
        id: assignmentId,
        studentId: student.id,
        studentName: student.fullName,
        studentRollNo: student.studentRollNo || "N/A",
        studentEmail: student.email,
        departmentId: targetDepartmentId,
        departmentName: deptInfo?.name || classSectionInfo?.departmentName || student.departmentName || "Computer Science & IT",
        classSectionId: targetClassSectionId,
        className: classSectionInfo?.className || student.className || "General",
        section: section || classSectionInfo?.section || "A",
        role,
        academicYear: activeYear,
        assignedById: user.id,
        assignedByName: user.fullName,
        assignedByRole: user.role,
        assignedAt: (/* @__PURE__ */ new Date()).toISOString(),
        status: "ACTIVE",
        notes: (notes || "").trim()
      });
      await UserModel.findOneAndUpdate(
        { id: student.id },
        { $addToSet: { studentRoles: role } }
      );
      const roleDisplayNames = {
        CR: "Class Representative (CR)",
        ACTIVITY_INCHARGE: "Activity Incharge",
        PROGRAM_COORDINATOR: "Program Coordinator"
      };
      addNotification(
        student.id,
        `Role Appointment: ${roleDisplayNames[role]}`,
        `Congratulations! You have been appointed as ${roleDisplayNames[role]} by ${user.fullName} (${user.role.replace("_", " ")}). Special features are now unlocked in your Student Portal.`,
        "SYSTEM"
      );
      addAuditLog(
        user,
        "STUDENT_ROLE_ASSIGNED",
        "STUDENT_ROLE",
        newAssignment.id,
        void 0,
        `Assigned ${role} to student ${student.fullName} (${student.studentRollNo || student.id}) for AY ${activeYear}`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.status(201).json({
        success: true,
        message: `${student.fullName} has been successfully assigned as ${roleDisplayNames[role]}.`,
        assignment: newAssignment
      });
    } catch (err) {
      console.error("Error assigning student role:", err);
      return res.status(500).json({ success: false, message: err.message || "Failed to assign role" });
    }
  });
  app2.delete("/api/student-roles/:id", authMiddleware, requireRole("CLASS_TEACHER", "HOD", "ACADEMIC_INCHARGE", "ADMIN"), async (req, res) => {
    try {
      const user = req.user;
      const id = req.params.id;
      const assignment = await StudentRoleAssignmentModel.findOne({
        $or: [{ id }, { _id: import_mongoose19.default.isValidObjectId(id) ? id : void 0 }]
      });
      if (!assignment) {
        return res.status(404).json({ success: false, message: "Role assignment record not found." });
      }
      if (user.role === "CLASS_TEACHER") {
        const sections = await ClassSectionModel.find({ classTeacherId: user.id }).lean();
        let sectionIds = sections.map((s) => s.id);
        if (sectionIds.length === 0) {
          const memSections = (db.classSections || db.classes || []).filter((c) => c.classTeacherId === user.id);
          sectionIds = memSections.map((c) => c.id);
        }
        if (!sectionIds.includes(assignment.classSectionId || "")) {
          return res.status(403).json({ success: false, message: "You can only manage role assignments for your own class section." });
        }
      } else if (user.role === "HOD") {
        if (assignment.departmentId !== user.departmentId) {
          return res.status(403).json({ success: false, message: "You can only manage role assignments for your own department." });
        }
      }
      const prevRole = assignment.role;
      const studentId = assignment.studentId;
      const studentName = assignment.studentName;
      await StudentRoleAssignmentModel.findOneAndDelete({ id: assignment.id });
      const remaining = await StudentRoleAssignmentModel.find({
        studentId,
        status: "ACTIVE"
      }).lean();
      const remainingRoles = remaining.map((r) => r.role);
      await UserModel.findOneAndUpdate(
        { id: studentId },
        { studentRoles: remainingRoles }
      );
      addNotification(
        studentId,
        "Role Update Notice",
        `Your special role assignment as ${prevRole} has been concluded by ${user.fullName}.`,
        "SYSTEM"
      );
      addAuditLog(
        user,
        "STUDENT_ROLE_REVOKED",
        "STUDENT_ROLE",
        assignment.id,
        void 0,
        `Revoked role ${prevRole} from student ${studentName}`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({
        success: true,
        message: `Role assignment for ${studentName} has been revoked successfully.`,
        id: assignment.id
      });
    } catch (err) {
      console.error("Error revoking student role:", err);
      return res.status(500).json({ success: false, message: "Failed to revoke role assignment" });
    }
  });
  app2.post("/api/student-roles/cr/broadcast", authMiddleware, requireRole("STUDENT"), async (req, res) => {
    try {
      const user = req.user;
      const isCR = await StudentRoleAssignmentModel.findOne({
        studentId: user.id,
        role: "CR",
        status: "ACTIVE"
      });
      if (!isCR) {
        return res.status(403).json({ success: false, message: "Forbidden: Only an active Class Representative (CR) can post class broadcasts." });
      }
      const { title, message, priority, category } = req.body;
      if (!title || !message) {
        return res.status(400).json({ success: false, message: "Title and message are required." });
      }
      const broadcast = await CRBroadcastModel.create({
        id: `cr_bc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        classSectionId: user.classSectionId || isCR.classSectionId,
        className: user.className || isCR.className || "Class Section",
        authorId: user.id,
        authorName: user.fullName,
        authorRollNo: user.studentRollNo || "CR",
        title: title.trim(),
        message: message.trim(),
        priority: priority || "NORMAL",
        category: category || "ANNOUNCEMENT"
      });
      return res.status(201).json({
        success: true,
        message: "Class broadcast posted successfully to classmates.",
        broadcast
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Failed to post broadcast" });
    }
  });
  app2.get("/api/student-roles/cr/broadcasts", authMiddleware, async (req, res) => {
    try {
      const user = req.user;
      let classSectionId = user.classSectionId;
      if (!classSectionId) {
        const crRole = await StudentRoleAssignmentModel.findOne({ studentId: user.id, role: "CR", status: "ACTIVE" });
        if (crRole) classSectionId = crRole.classSectionId;
      }
      const broadcasts = await CRBroadcastModel.find({
        $or: [{ classSectionId }, { classSectionId: { $exists: false } }]
      }).sort({ createdAt: -1 }).limit(30).lean();
      return res.json({ success: true, broadcasts });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Failed to fetch broadcasts" });
    }
  });
  app2.post("/api/student-roles/cr/escalate", authMiddleware, requireRole("STUDENT"), async (req, res) => {
    try {
      const user = req.user;
      const isCR = await StudentRoleAssignmentModel.findOne({
        studentId: user.id,
        role: "CR",
        status: "ACTIVE"
      });
      if (!isCR) {
        return res.status(403).json({ success: false, message: "Forbidden: Only an active Class Representative (CR) can raise class escalations." });
      }
      const { issueType, title, description } = req.body;
      if (!title || !description || !issueType) {
        return res.status(400).json({ success: false, message: "Issue type, title, and description are required." });
      }
      const escalation = await CREscalationModel.create({
        id: `cr_esc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        classSectionId: user.classSectionId || isCR.classSectionId,
        className: user.className || isCR.className || "Class Section",
        studentId: user.id,
        studentName: user.fullName,
        studentRollNo: user.studentRollNo || "CR",
        issueType,
        title: title.trim(),
        description: description.trim(),
        status: "PENDING"
      });
      return res.status(201).json({
        success: true,
        message: "Escalation issue reported to Class Teacher successfully.",
        escalation
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Failed to raise escalation" });
    }
  });
  app2.get("/api/student-roles/cr/escalations", authMiddleware, async (req, res) => {
    try {
      const user = req.user;
      let filter = {};
      if (user.role === "STUDENT") {
        filter.studentId = user.id;
      } else if (user.role === "CLASS_TEACHER") {
        const sections = await ClassSectionModel.find({ classTeacherId: user.id }).lean();
        filter.classSectionId = { $in: sections.map((s) => s.id) };
      }
      const escalations = await CREscalationModel.find(filter).sort({ createdAt: -1 }).lean();
      return res.json({ success: true, escalations });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Failed to fetch escalations" });
    }
  });
  app2.put("/api/student-roles/cr/escalations/:id/respond", authMiddleware, requireRole("CLASS_TEACHER", "ADMIN"), async (req, res) => {
    try {
      const user = req.user;
      const { status, remarks } = req.body;
      const updated = await CREscalationModel.findOneAndUpdate(
        { id: req.params.id },
        {
          status: status || "RESOLVED",
          teacherRemarks: remarks || "",
          resolvedAt: (/* @__PURE__ */ new Date()).toISOString()
        },
        { new: true }
      );
      if (!updated) return res.status(404).json({ success: false, message: "Escalation record not found." });
      addNotification(
        updated.studentId,
        `Class Escalation ${status || "Resolved"}`,
        `Class Teacher ${user.fullName} responded to your escalation '${updated.title}': ${remarks || "Resolved"}`,
        "SYSTEM"
      );
      return res.json({ success: true, escalation: updated });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Failed to respond to escalation" });
    }
  });
  app2.post("/api/student-roles/activity-incharge/proposals", authMiddleware, requireRole("STUDENT"), async (req, res) => {
    try {
      const user = req.user;
      const isActivityIncharge = await StudentRoleAssignmentModel.findOne({
        studentId: user.id,
        role: "ACTIVITY_INCHARGE",
        status: "ACTIVE"
      });
      if (!isActivityIncharge) {
        return res.status(403).json({ success: false, message: "Forbidden: Only an active Activity Incharge can submit activity proposals." });
      }
      const { title, activityType, tentativeDate, venue, expectedParticipants, description, volunteers } = req.body;
      if (!title || !activityType || !tentativeDate || !venue) {
        return res.status(400).json({ success: false, message: "Title, activity type, tentative date, and venue are required." });
      }
      const proposal = await ActivityProposalModel.create({
        id: `act_prop_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        studentId: user.id,
        studentName: user.fullName,
        studentRollNo: user.studentRollNo || "AI",
        departmentId: user.departmentId || isActivityIncharge.departmentId,
        departmentName: user.departmentName || isActivityIncharge.departmentName,
        title: title.trim(),
        activityType,
        tentativeDate,
        venue: venue.trim(),
        expectedParticipants: Number(expectedParticipants) || 50,
        description: (description || "").trim(),
        volunteers: volunteers || [],
        status: "SUBMITTED"
      });
      return res.status(201).json({
        success: true,
        message: "Activity proposal submitted for HOD & Incharge review.",
        proposal
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Failed to submit proposal" });
    }
  });
  app2.get("/api/student-roles/activity-incharge/proposals", authMiddleware, async (req, res) => {
    try {
      const user = req.user;
      let filter = {};
      if (user.role === "STUDENT") {
        filter.studentId = user.id;
      } else if (user.role === "HOD") {
        filter.departmentId = user.departmentId;
      }
      const proposals = await ActivityProposalModel.find(filter).sort({ createdAt: -1 }).lean();
      return res.json({ success: true, proposals });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Failed to load proposals" });
    }
  });
  app2.post("/api/student-roles/program-coordinator/study-groups", authMiddleware, requireRole("STUDENT"), async (req, res) => {
    try {
      const user = req.user;
      const isProgCoord = await StudentRoleAssignmentModel.findOne({
        studentId: user.id,
        role: "PROGRAM_COORDINATOR",
        status: "ACTIVE"
      });
      if (!isProgCoord) {
        return res.status(403).json({ success: false, message: "Forbidden: Only an active Program Coordinator can create study groups." });
      }
      const { subjectName, subjectCode, groupTitle, meetingSchedule, peerTutorName, membersCount, objective, semester, programName } = req.body;
      if (!subjectName || !groupTitle || !meetingSchedule || !peerTutorName) {
        return res.status(400).json({ success: false, message: "Subject, Group Title, Meeting Schedule, and Peer Tutor are required." });
      }
      const studyGroup = await StudyGroupModel.create({
        id: `sg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        studentId: user.id,
        studentName: user.fullName,
        studentRollNo: user.studentRollNo || "PC",
        departmentId: user.departmentId || isProgCoord.departmentId,
        departmentName: user.departmentName || isProgCoord.departmentName,
        programName: programName || "BCA / B.Tech",
        semester: semester || "Sem 4",
        subjectName,
        subjectCode: subjectCode || "N/A",
        groupTitle: groupTitle.trim(),
        meetingSchedule: meetingSchedule.trim(),
        peerTutorName: peerTutorName.trim(),
        membersCount: Number(membersCount) || 5,
        objective: (objective || "").trim()
      });
      return res.status(201).json({
        success: true,
        message: "Peer study circle created and published successfully.",
        studyGroup
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Failed to create study group" });
    }
  });
  app2.get("/api/student-roles/program-coordinator/study-groups", authMiddleware, async (req, res) => {
    try {
      const user = req.user;
      let filter = {};
      if (user.departmentId) filter.departmentId = user.departmentId;
      const studyGroups = await StudyGroupModel.find(filter).sort({ createdAt: -1 }).lean();
      return res.json({ success: true, studyGroups });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Failed to fetch study groups" });
    }
  });
  const resolveHodDepartmentIds = async (user) => {
    const hodDeptName = user.departmentName || "";
    let deptIds = [user.departmentId].filter(Boolean);
    try {
      const matchingDepts = await DepartmentModel.find({
        $or: [
          { id: user.departmentId },
          { name: new RegExp(`^${hodDeptName.trim()}$`, "i") }
        ]
      }).lean();
      deptIds = [.../* @__PURE__ */ new Set([...deptIds, ...matchingDepts.map((d) => d.id), ...matchingDepts.map((d) => String(d._id))])];
    } catch (e) {
    }
    return deptIds;
  };
  app2.get("/api/teacher-roles/assignments", authMiddleware, requireRole("ADMIN", "HOD", "ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const user = req.user;
      const { departmentId, teacherType, academicYear, search } = req.query;
      const filter = {};
      if (user.role === "HOD") {
        const hodDeptIds = await resolveHodDepartmentIds(user);
        const hodDeptName = user.departmentName || "";
        if (departmentId && departmentId !== "ALL") {
          if (!hodDeptIds.includes(String(departmentId))) {
            return res.status(403).json({
              success: false,
              message: "Forbidden: You can only view teacher role assignments within your own department."
            });
          }
          filter.departmentId = String(departmentId);
        } else {
          filter.$or = [
            { departmentId: { $in: hodDeptIds } },
            { departmentName: new RegExp(`^${hodDeptName.trim()}$`, "i") },
            { assignedById: user.id }
          ];
        }
      } else {
        if (departmentId && departmentId !== "ALL") {
          filter.departmentId = String(departmentId);
        }
      }
      if (teacherType && teacherType !== "ALL") {
        filter.teacherType = String(teacherType);
      }
      if (academicYear && academicYear !== "ALL") {
        filter.academicYear = String(academicYear);
      }
      if (search && typeof search === "string" && search.trim() !== "") {
        const searchRegex = new RegExp(search.trim(), "i");
        const searchConditions = [
          { teacherName: searchRegex },
          { roleName: searchRegex },
          { departmentName: searchRegex },
          { assignedByName: searchRegex }
        ];
        if (filter.$or) {
          filter.$and = [{ $or: filter.$or }, { $or: searchConditions }];
          delete filter.$or;
        } else {
          filter.$or = searchConditions;
        }
      }
      const assignments = await TeacherRoleAssignmentModel.find(filter).sort({ createdAt: -1 }).lean();
      return res.json({
        success: true,
        count: assignments.length,
        assignments
      });
    } catch (err) {
      console.error("Error fetching teacher role assignments:", err);
      return res.status(500).json({ success: false, message: "Failed to retrieve teacher role assignments" });
    }
  });
  app2.get("/api/teacher-roles/eligible-teachers", authMiddleware, requireRole("ADMIN", "HOD", "ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const user = req.user;
      const { departmentId, teacherType } = req.query;
      if (!departmentId || departmentId === "ALL") {
        return res.status(400).json({ success: false, message: "Please select a specific Department." });
      }
      const deptIdStr = String(departmentId);
      if (user.role === "HOD") {
        const hodDeptIds = await resolveHodDepartmentIds(user);
        if (!hodDeptIds.includes(deptIdStr)) {
          return res.status(403).json({
            success: false,
            message: "Forbidden: You can only view teachers belonging to your own department."
          });
        }
      }
      const deptDoc = await DepartmentModel.findOne({
        $or: [{ id: deptIdStr }, { _id: import_mongoose19.default.isValidObjectId(deptIdStr) ? deptIdStr : void 0 }]
      }).lean() || db.departments.find((d) => d.id === deptIdStr);
      const deptName = deptDoc?.name || "";
      const userFilter = {
        role: { $in: ["TEACHER", "CLASS_TEACHER"] },
        isActive: { $ne: false },
        $or: [
          { departmentId: deptIdStr },
          ...deptName ? [{ departmentName: new RegExp(`^${deptName.trim()}$`, "i") }] : []
        ]
      };
      let teachers = await UserModel.find(userFilter).select("id fullName email role employeeId departmentId departmentName avatarUrl").sort({ fullName: 1 }).lean();
      if (!teachers || teachers.length === 0) {
        let memTeachers = db.users.filter(
          (u) => (u.role === "TEACHER" || u.role === "CLASS_TEACHER") && u.isActive !== false && (u.departmentId === deptIdStr || deptName && u.departmentName?.toLowerCase() === deptName.toLowerCase())
        );
        teachers = memTeachers.map((u) => ({
          id: u.id,
          fullName: u.fullName,
          email: u.email,
          role: u.role,
          employeeId: u.employeeId,
          departmentId: u.departmentId,
          departmentName: u.departmentName,
          avatarUrl: u.avatarUrl
        }));
      }
      const classSectionsInDept = await ClassSectionModel.find({
        $or: [{ departmentId: deptIdStr }, ...deptName ? [{ departmentName: new RegExp(`^${deptName.trim()}$`, "i") }] : []]
      }).lean();
      const classTeacherIdSet = /* @__PURE__ */ new Set();
      classSectionsInDept.forEach((cs) => {
        if (cs.classTeacherId) classTeacherIdSet.add(cs.classTeacherId);
      });
      db.classSections.filter((c) => c.departmentId === deptIdStr && c.classTeacherId).forEach((c) => {
        classTeacherIdSet.add(c.classTeacherId);
      });
      let filteredTeachers = teachers;
      if (teacherType === "Class Teacher") {
        filteredTeachers = teachers.filter((t) => t.role === "CLASS_TEACHER" || classTeacherIdSet.has(t.id));
      } else if (teacherType === "Subject Teacher") {
        filteredTeachers = teachers.filter((t) => t.role === "TEACHER" || !classTeacherIdSet.has(t.id));
      }
      const teacherIds = filteredTeachers.map((t) => t.id);
      const activeRoleAssignments = await TeacherRoleAssignmentModel.find({
        teacherId: { $in: teacherIds },
        status: "ACTIVE",
        isActive: true
      }).lean();
      const teachersWithRoles = filteredTeachers.map((t) => {
        const assignedRoles = activeRoleAssignments.filter((a) => a.teacherId === t.id).map((a) => a.roleName);
        const isClassTeacher = t.role === "CLASS_TEACHER" || classTeacherIdSet.has(t.id);
        const resolvedType = isClassTeacher ? "Class Teacher" : "Subject Teacher";
        return {
          ...t,
          resolvedTeacherType: resolvedType,
          assignedCustomRoles: assignedRoles
        };
      });
      return res.json({
        success: true,
        count: teachersWithRoles.length,
        department: deptDoc,
        teachers: teachersWithRoles
      });
    } catch (err) {
      console.error("Error fetching eligible teachers:", err);
      return res.status(500).json({ success: false, message: "Failed to fetch eligible teachers" });
    }
  });
  app2.post("/api/teacher-roles/assign", authMiddleware, requireRole("ADMIN", "HOD", "ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const user = req.user;
      const { teacherId, teacherType, departmentId, roleName, academicYear, notes } = req.body;
      if (!teacherId || !roleName || !roleName.trim()) {
        return res.status(400).json({ success: false, message: "Teacher and Role/Responsibility are required." });
      }
      if (!departmentId) {
        return res.status(400).json({ success: false, message: "Department is required." });
      }
      const cleanRoleName = roleName.trim();
      const cleanTeacherType = teacherType === "Class Teacher" ? "Class Teacher" : "Subject Teacher";
      const activeYear = academicYear || "2026-2027";
      const deptIdStr = String(departmentId);
      if (user.role === "HOD") {
        const hodDeptIds = await resolveHodDepartmentIds(user);
        if (!hodDeptIds.includes(deptIdStr)) {
          return res.status(403).json({
            success: false,
            message: "Forbidden: You can only assign roles to teachers in your own department."
          });
        }
      }
      let teacher = await UserModel.findOne({ id: teacherId }).lean();
      if (!teacher) {
        teacher = db.users.find((u) => u.id === teacherId && (u.role === "TEACHER" || u.role === "CLASS_TEACHER"));
      }
      if (!teacher) {
        return res.status(404).json({ success: false, message: "Teacher not found in system." });
      }
      const deptDoc = await DepartmentModel.findOne({
        $or: [{ id: deptIdStr }, { _id: import_mongoose19.default.isValidObjectId(deptIdStr) ? deptIdStr : void 0 }]
      }).lean() || db.departments.find((d) => d.id === deptIdStr);
      const deptName = deptDoc?.name || teacher.departmentName || "General Department";
      if (teacher.departmentId && teacher.departmentId !== deptIdStr) {
        if (teacher.departmentName && deptName && teacher.departmentName.trim().toLowerCase() !== deptName.trim().toLowerCase()) {
          return res.status(400).json({
            success: false,
            message: `Validation Error: Teacher ${teacher.fullName} does not belong to the selected Department (${deptName}).`
          });
        }
      }
      const duplicate = await TeacherRoleAssignmentModel.findOne({
        teacherId: teacher.id,
        roleName: { $regex: new RegExp(`^${cleanRoleName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
        academicYear: activeYear,
        status: "ACTIVE",
        isActive: true
      });
      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: `Duplicate assignment: "${teacher.fullName}" is already actively assigned as "${duplicate.roleName}" for ${activeYear}.`
        });
      }
      const assignmentId = `trole_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const newAssignment = await TeacherRoleAssignmentModel.create({
        id: assignmentId,
        teacherId: teacher.id,
        teacherName: teacher.fullName,
        teacherEmail: teacher.email || "",
        teacherType: cleanTeacherType,
        departmentId: deptIdStr,
        departmentName: deptName,
        roleName: cleanRoleName,
        academicYear: activeYear,
        assignedById: user.id,
        assignedByName: user.fullName,
        assignedByRole: user.role,
        assignedAt: (/* @__PURE__ */ new Date()).toISOString(),
        status: "ACTIVE",
        isActive: true,
        notes: (notes || "").trim()
      });
      addNotification(
        teacher.id,
        `New Role Assigned: ${cleanRoleName}`,
        `You have been assigned the additional responsibility of "${cleanRoleName}" (${cleanTeacherType}) by ${user.fullName} (${user.role.replace("_", " ")}).`,
        "SYSTEM"
      );
      addAuditLog(
        user,
        "TEACHER_ROLE_ASSIGNED",
        "TEACHER",
        newAssignment.id,
        void 0,
        `Assigned additional role "${cleanRoleName}" to ${cleanTeacherType} ${teacher.fullName} (${deptName})`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.status(201).json({
        success: true,
        message: `Successfully assigned role "${cleanRoleName}" to ${teacher.fullName}.`,
        assignment: newAssignment
      });
    } catch (err) {
      console.error("Error assigning teacher role:", err);
      return res.status(500).json({ success: false, message: err.message || "Failed to assign teacher role" });
    }
  });
  app2.put("/api/teacher-roles/:id", authMiddleware, requireRole("ADMIN", "HOD", "ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const user = req.user;
      const id = req.params.id;
      const { roleName, notes, status, isActive } = req.body;
      const assignment = await TeacherRoleAssignmentModel.findOne({
        $or: [{ id }, { _id: import_mongoose19.default.isValidObjectId(id) ? id : void 0 }]
      });
      if (!assignment) {
        return res.status(404).json({ success: false, message: "Teacher role assignment record not found." });
      }
      if (user.role === "HOD") {
        const hodDeptIds = await resolveHodDepartmentIds(user);
        if (!hodDeptIds.includes(assignment.departmentId)) {
          return res.status(403).json({
            success: false,
            message: "Forbidden: You can only edit role assignments within your own department."
          });
        }
      }
      const oldRoleName = assignment.roleName;
      if (roleName && roleName.trim() && roleName.trim().toLowerCase() !== assignment.roleName.toLowerCase()) {
        const cleanRoleName = roleName.trim();
        const duplicate = await TeacherRoleAssignmentModel.findOne({
          id: { $ne: assignment.id },
          teacherId: assignment.teacherId,
          roleName: { $regex: new RegExp(`^${cleanRoleName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
          academicYear: assignment.academicYear,
          status: "ACTIVE",
          isActive: true
        });
        if (duplicate) {
          return res.status(400).json({
            success: false,
            message: `Duplicate assignment: "${assignment.teacherName}" already has active role "${duplicate.roleName}".`
          });
        }
        assignment.roleName = cleanRoleName;
      }
      if (notes !== void 0) {
        assignment.notes = String(notes).trim();
      }
      if (status !== void 0 && ["ACTIVE", "REVOKED"].includes(status)) {
        assignment.status = status;
        assignment.isActive = status === "ACTIVE";
      }
      if (isActive !== void 0) {
        assignment.isActive = Boolean(isActive);
        assignment.status = assignment.isActive ? "ACTIVE" : "REVOKED";
      }
      await assignment.save();
      addAuditLog(
        user,
        "TEACHER_ROLE_UPDATED",
        "TEACHER",
        assignment.id,
        `Old: ${oldRoleName}`,
        `New: ${assignment.roleName} (Status: ${assignment.status})`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({
        success: true,
        message: "Teacher role assignment updated successfully.",
        assignment
      });
    } catch (err) {
      console.error("Error updating teacher role assignment:", err);
      return res.status(500).json({ success: false, message: err.message || "Failed to update role assignment" });
    }
  });
  app2.delete("/api/teacher-roles/:id", authMiddleware, requireRole("ADMIN", "HOD", "ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const user = req.user;
      const id = req.params.id;
      const assignment = await TeacherRoleAssignmentModel.findOne({
        $or: [{ id }, { _id: import_mongoose19.default.isValidObjectId(id) ? id : void 0 }]
      });
      if (!assignment) {
        return res.status(404).json({ success: false, message: "Teacher role assignment not found." });
      }
      if (user.role === "HOD") {
        const hodDeptIds = await resolveHodDepartmentIds(user);
        if (!hodDeptIds.includes(assignment.departmentId)) {
          return res.status(403).json({
            success: false,
            message: "Forbidden: You can only delete role assignments within your own department."
          });
        }
      }
      const roleName = assignment.roleName;
      const teacherName = assignment.teacherName;
      const teacherId = assignment.teacherId;
      await TeacherRoleAssignmentModel.findOneAndDelete({
        $or: [{ id: assignment.id }, { _id: assignment._id }]
      });
      addNotification(
        teacherId,
        "Role Assignment Removed",
        `Your additional responsibility as "${roleName}" has been removed by ${user.fullName}.`,
        "SYSTEM"
      );
      addAuditLog(
        user,
        "TEACHER_ROLE_DELETED",
        "TEACHER",
        assignment.id,
        `${teacherName} - ${roleName}`,
        void 0,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({
        success: true,
        message: `Role assignment "${roleName}" for ${teacherName} has been removed successfully.`,
        id: assignment.id
      });
    } catch (err) {
      console.error("Error deleting teacher role assignment:", err);
      return res.status(500).json({ success: false, message: err.message || "Failed to delete role assignment" });
    }
  });
  app2.get("/api/teacher-roles/my-roles", authMiddleware, async (req, res) => {
    try {
      const user = req.user;
      const assignments = await TeacherRoleAssignmentModel.find({
        teacherId: user.id,
        status: "ACTIVE",
        isActive: true
      }).sort({ createdAt: -1 }).lean();
      return res.json({
        success: true,
        count: assignments.length,
        roles: assignments.map((a) => a.roleName),
        assignments
      });
    } catch (err) {
      console.error("Error fetching my teacher roles:", err);
      return res.status(500).json({ success: false, message: "Failed to retrieve assigned roles" });
    }
  });
  app2.get("/api/teacher-requirements", authMiddleware, (req, res) => {
    let list = db.teacherRequirements;
    if (req.user.role === "HOD" && req.user.departmentId) {
      list = list.filter((r) => r.departmentId === req.user.departmentId);
    }
    return res.json({ success: true, requirements: list });
  });
  app2.post("/api/teacher-requirements", authMiddleware, requireRole("HOD", "ADMIN"), (req, res) => {
    const { subjectCode, subjectName, requiredTeachersCount, reason } = req.body;
    const reqItem = {
      id: `req_${Date.now()}`,
      departmentId: req.user.departmentId || "dept_cs",
      departmentName: req.user.departmentName || "Computer Science",
      subjectCode,
      subjectName,
      requiredTeachersCount: Number(requiredTeachersCount) || 1,
      reason,
      submittedById: req.user.id,
      submittedByName: `${req.user.fullName} (${req.user.role})`,
      status: "PENDING",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.teacherRequirements.push(reqItem);
    addAuditLog(req.user, "TEACHER_REQUIREMENT_SUBMITTED", "TEACHER_REQUIREMENT", reqItem.id, void 0, `Requirement for ${requiredTeachersCount} teacher(s) in ${subjectName}`);
    return res.json({ success: true, requirement: reqItem });
  });
  app2.patch("/api/teacher-requirements/:id/status", authMiddleware, requireRole("ADMIN", "ACADEMIC_INCHARGE"), (req, res) => {
    const reqItem = db.teacherRequirements.find((r) => r.id === req.params.id);
    if (!reqItem) return res.status(404).json({ success: false, message: "Requirement not found." });
    const { status, adminNotes } = req.body;
    reqItem.status = status;
    if (adminNotes) reqItem.adminNotes = adminNotes;
    addAuditLog(req.user, "TEACHER_REQUIREMENT_STATUS_UPDATED", "TEACHER_REQUIREMENT", reqItem.id, void 0, `Requirement updated to ${status}`);
    return res.json({ success: true, requirement: reqItem });
  });
  app2.get("/api/user-role-scopes", authMiddleware, (req, res) => {
    let list = db.userRoleScopes;
    const { userId } = req.query;
    if (userId) {
      list = list.filter((r) => r.userId === String(userId));
    } else if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
      list = list.filter((r) => r.userId === req.user.id);
    }
    return res.json({ success: true, roleScopes: list });
  });
  app2.post("/api/user-role-scopes", authMiddleware, requireRole("ADMIN", "HOD"), (req, res) => {
    const { userId, role, scopeType, scopeId, scopeName, effectiveFrom, effectiveTo, isTemporaryDelegation, delegatedFromUserId } = req.body;
    const targetUser = db.users.find((u) => u.id === userId);
    if (!targetUser || !role || !scopeType || !effectiveFrom) {
      return res.status(400).json({ success: false, message: "Target user, role, scope type, and effective-from date are required." });
    }
    const newScope = {
      id: `urs_${Date.now()}`,
      userId: targetUser.id,
      role,
      scopeType,
      scopeId,
      scopeName,
      effectiveFrom,
      effectiveTo,
      status: "ACTIVE",
      isTemporaryDelegation: Boolean(isTemporaryDelegation),
      delegatedFromUserId,
      delegatedFromUserName: delegatedFromUserId ? db.users.find((u) => u.id === delegatedFromUserId)?.fullName : void 0,
      assignedBy: req.user.fullName,
      assignedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.userRoleScopes.push(newScope);
    if (!targetUser.roleScopes) targetUser.roleScopes = [];
    targetUser.roleScopes.push(newScope);
    addAuditLog(req.user, "ROLE_SCOPE_ASSIGNED", "USER_ROLE_SCOPE", newScope.id, void 0, `Assigned ${role} (${scopeType}: ${scopeName || scopeId}) to ${targetUser.fullName}`);
    addNotification(targetUser.id, "New Role/Scope Assigned", `You have been assigned role ${role} for scope ${scopeName || scopeType}.`, "SYSTEM");
    return res.json({ success: true, roleScope: newScope });
  });
  app2.patch("/api/user-role-scopes/:id/revoke", authMiddleware, requireRole("ADMIN", "HOD"), (req, res) => {
    const scopeItem = db.userRoleScopes.find((s) => s.id === req.params.id);
    if (!scopeItem) return res.status(404).json({ success: false, message: "Role scope record not found." });
    scopeItem.status = "REVOKED";
    addAuditLog(req.user, "ROLE_SCOPE_REVOKED", "USER_ROLE_SCOPE", scopeItem.id, void 0, `Revoked role ${scopeItem.role} for user ${scopeItem.userId}`);
    return res.json({ success: true, roleScope: scopeItem });
  });
  app2.get("/api/tasks", authMiddleware, (req, res) => {
    const nowISO = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    db.tasks.forEach((task) => {
      if (task.dueDate < nowISO && task.status !== "APPROVED" && task.status !== "CLOSED") {
        task.status = "OVERDUE";
        if (task.assignees) {
          task.assignees.forEach((asg) => {
            if (asg.status !== "APPROVED" && asg.status !== "CLOSED") {
              asg.status = "OVERDUE";
            }
          });
        }
      }
    });
    let tasks = db.tasks;
    if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
      tasks = tasks.filter((t) => t.assignedToTeacherId === req.user.id || t.assignees?.some((a) => a.assigneeUserId === req.user.id));
    } else if (req.user.role === "HOD" && req.user.departmentId) {
      tasks = tasks.filter((t) => t.departmentId === req.user.departmentId || t.createdById === req.user.id);
    }
    return res.json({ success: true, tasks });
  });
  app2.post("/api/tasks", authMiddleware, requireRole("ADMIN", "HOD", "ACADEMIC_INCHARGE"), (req, res) => {
    const { title, description, assignedToTeacherId, targetTeacherIds, assignmentMode, priority, dueDate, departmentId, classSectionId } = req.body;
    if (!title || !dueDate) {
      return res.status(400).json({ success: false, message: "Task title and due date are required." });
    }
    let targetUsers = [];
    if (Array.isArray(targetTeacherIds) && targetTeacherIds.length > 0) {
      targetUsers = db.users.filter((u) => targetTeacherIds.includes(u.id));
    } else if (assignedToTeacherId) {
      const singleUser = db.users.find((u) => u.id === assignedToTeacherId);
      if (singleUser) targetUsers = [singleUser];
    } else if (assignmentMode === "DEPARTMENT_WIDE" && departmentId) {
      targetUsers = db.users.filter((u) => u.departmentId === departmentId && u.role === "TEACHER");
    }
    if (targetUsers.length === 0) {
      return res.status(400).json({ success: false, message: "At least one valid target assignee must be selected." });
    }
    const primaryAssignee = targetUsers[0];
    const taskId = `tsk_${Date.now()}`;
    const assignees = targetUsers.map((u) => ({
      id: `asg_${Date.now()}_${u.id}`,
      taskId,
      assigneeUserId: u.id,
      assigneeName: u.fullName,
      assigneeRole: u.role,
      departmentId: u.departmentId,
      status: "ASSIGNED",
      evidenceHistory: []
    }));
    const task = {
      id: taskId,
      title,
      description,
      createdById: req.user.id,
      createdByRole: req.user.role,
      createdByName: `${req.user.fullName} (${req.user.role})`,
      assignedToTeacherId: primaryAssignee.id,
      assignedToTeacherName: primaryAssignee.fullName,
      assignmentMode: assignmentMode || (targetUsers.length > 1 ? "BULK" : "INDIVIDUAL"),
      departmentId: departmentId || primaryAssignee.departmentId,
      classSectionId,
      priority: priority || "MEDIUM",
      dueDate,
      status: "ASSIGNED",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      assignees,
      checkerUserId: req.user.id,
      checkerUserName: req.user.fullName,
      auditHistory: [
        {
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          action: "CREATED",
          changedBy: req.user.fullName,
          details: `Task created and assigned to ${targetUsers.length} employee(s).`
        }
      ]
    };
    db.tasks.push(task);
    targetUsers.forEach((u) => {
      addNotification(u.id, "New Duty Task Assigned", `You have been assigned task: "${title}". Due: ${dueDate}`, "TASK");
    });
    addAuditLog(req.user, "TASK_CREATED", "TASK", task.id, void 0, `Assigned task "${task.title}" to ${targetUsers.length} employee(s)`);
    return res.json({ success: true, task });
  });
  app2.patch("/api/tasks/:id/status", authMiddleware, (req, res) => {
    const task = db.tasks.find((t) => t.id === req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
      const isAssigned = task.assignedToTeacherId === req.user.id || task.assignees?.some((a) => a.assigneeUserId === req.user.id);
      if (!isAssigned) {
        return res.status(403).json({ success: false, message: "403 Forbidden: Cannot modify tasks assigned to another teacher." });
      }
    }
    const { status, submissionNotes, submissionAttachment, feedback } = req.body;
    if (status) task.status = status;
    if (submissionNotes) task.submissionNotes = submissionNotes;
    if (submissionAttachment) task.submissionAttachment = submissionAttachment;
    if (feedback) task.feedback = feedback;
    addAuditLog(req.user, "TASK_STATUS_UPDATED", "TASK", task.id, void 0, `Task "${task.title}" updated to status ${task.status}`);
    return res.json({ success: true, task });
  });
  app2.patch("/api/tasks/:taskId/assignees/:assigneeId/status", authMiddleware, (req, res) => {
    const task = db.tasks.find((t) => t.id === req.params.taskId);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    if (!task.assignees) task.assignees = [];
    let assignee = task.assignees.find((a) => a.id === req.params.assigneeId || a.assigneeUserId === req.params.assigneeId);
    if (!assignee) {
      return res.status(404).json({ success: false, message: "Assignee record not found for this task." });
    }
    const { status, evidenceUrl, evidenceName, evidenceNotes, returnComments } = req.body;
    if ((status === "APPROVED" || status === "CLOSED") && task.createdById === req.user.id) {
      if (req.user.role !== "ADMIN" && req.user.role !== "HOD") {
        return res.status(403).json({ success: false, message: "Maker-Checker Violation: Task creator cannot be the final checker for sensitive tasks." });
      }
    }
    if (status === "RETURNED" && (!returnComments || !returnComments.trim())) {
      return res.status(400).json({ success: false, message: "Required Comments: Detailed return comments are required when returning work for correction." });
    }
    assignee.status = status;
    if (status === "ACCEPTED") {
      assignee.acceptanceDate = (/* @__PURE__ */ new Date()).toISOString();
    } else if (status === "SUBMITTED") {
      assignee.submittedAt = (/* @__PURE__ */ new Date()).toISOString();
      if (evidenceUrl) {
        assignee.evidenceUrl = evidenceUrl;
        assignee.evidenceName = evidenceName || "Evidence_File";
        assignee.evidenceNotes = evidenceNotes;
        assignee.evidenceVersion = (assignee.evidenceVersion || 0) + 1;
        if (!assignee.evidenceHistory) assignee.evidenceHistory = [];
        assignee.evidenceHistory.push({
          version: assignee.evidenceVersion,
          fileUrl: evidenceUrl,
          fileName: assignee.evidenceName,
          notes: evidenceNotes,
          uploadedAt: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
    } else if (status === "APPROVED" || status === "CLOSED") {
      assignee.checkedByUserId = req.user.id;
      assignee.checkedByName = `${req.user.fullName} (${req.user.role})`;
      assignee.checkedAt = (/* @__PURE__ */ new Date()).toISOString();
      addNotification(assignee.assigneeUserId, "Task Approved", `Your submission for "${task.title}" has been approved by ${req.user.fullName}.`, "TASK");
    } else if (status === "RETURNED") {
      assignee.returnComments = returnComments;
      assignee.checkedByUserId = req.user.id;
      assignee.checkedByName = `${req.user.fullName} (${req.user.role})`;
      addNotification(assignee.assigneeUserId, "Task Returned for Correction", `Your task "${task.title}" was returned. Comment: ${returnComments}`, "TASK");
    }
    const allApproved = task.assignees.every((a) => a.status === "APPROVED" || a.status === "CLOSED");
    if (allApproved) {
      task.status = "APPROVED";
    } else if (task.assignees.some((a) => a.status === "SUBMITTED")) {
      task.status = "SUBMITTED";
    } else if (task.assignees.some((a) => a.status === "RETURNED")) {
      task.status = "RETURNED";
    } else if (task.assignees.some((a) => a.status === "IN_PROGRESS" || a.status === "ACCEPTED")) {
      task.status = "IN_PROGRESS";
    }
    if (!task.auditHistory) task.auditHistory = [];
    task.auditHistory.push({
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      action: `ASSIGNEE_STATUS_${status}`,
      changedBy: req.user.fullName,
      details: `Assignee ${assignee.assigneeName} status updated to ${status}.${returnComments ? ` Comment: ${returnComments}` : ""}`
    });
    addAuditLog(req.user, `TASK_ASSIGNEE_${status}`, "TASK_ASSIGNEE", assignee.id, void 0, `Updated ${assignee.assigneeName} task status to ${status}`);
    return res.json({ success: true, task, assignee });
  });
  app2.get("/api/teaching-plans", authMiddleware, (req, res) => {
    let plans = db.teachingPlans;
    if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
      plans = plans.filter((p) => p.teacherId === req.user.id);
    } else if (req.user.role === "HOD" && req.user.departmentId) {
      const deptSubjects = db.subjects.filter((s) => s.departmentId === req.user.departmentId).map((s) => s.id);
      plans = plans.filter((p) => deptSubjects.includes(p.subjectId));
    }
    return res.json({ success: true, teachingPlans: plans });
  });
  app2.post("/api/teaching-plans", authMiddleware, requireRole("TEACHER", "HOD", "ADMIN", "CLASS_TEACHER"), (req, res) => {
    const { subjectId, classSectionId, academicYear, topics } = req.body;
    const subject = db.subjects.find((s) => s.id === subjectId);
    const cls = db.classSections.find((c) => c.id === classSectionId);
    if (!subject || !cls) {
      return res.status(400).json({ success: false, message: "Valid subject and class section selection required." });
    }
    const totalHours = Array.isArray(topics) ? topics.reduce((sum, t) => sum + (Number(t.plannedHours) || 1), 0) : 0;
    const plan = {
      id: `tp_${Date.now()}`,
      teacherId: req.user.id,
      teacherName: req.user.fullName,
      subjectId: subject.id,
      subjectName: subject.name,
      classSectionId: cls.id,
      className: cls.className,
      academicYear: academicYear || "2025-2026",
      totalPlannedHours: totalHours || subject.lectureHoursPerWeek * 10,
      completedHours: 0,
      syllabusCompletionPercentage: 0,
      topics: Array.isArray(topics) ? topics : [],
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.teachingPlans.push(plan);
    addAuditLog(req.user, "TEACHING_PLAN_CREATED", "TEACHING_PLAN", plan.id, void 0, `Created teaching plan for ${subject.name} - ${cls.className}`);
    return res.json({ success: true, teachingPlan: plan });
  });
  app2.patch("/api/teaching-plans/:id/topics/:topicId", authMiddleware, requireRole("TEACHER", "HOD", "ADMIN", "CLASS_TEACHER"), (req, res) => {
    const plan = db.teachingPlans.find((p) => p.id === req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: "Teaching plan not found." });
    const topic = plan.topics.find((t) => t.id === req.params.topicId);
    if (!topic) return res.status(404).json({ success: false, message: "Topic item not found in teaching plan." });
    const { status, actualCompletionDate, notes } = req.body;
    topic.status = status || topic.status;
    if (actualCompletionDate) topic.actualCompletionDate = actualCompletionDate;
    if (notes) topic.notes = notes;
    const completedTopics = plan.topics.filter((t) => t.status === "COMPLETED");
    plan.completedHours = completedTopics.reduce((sum, t) => sum + (t.plannedHours || 1), 0);
    plan.syllabusCompletionPercentage = Math.round(completedTopics.length / Math.max(plan.topics.length, 1) * 100);
    plan.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    addAuditLog(req.user, "TEACHING_PLAN_TOPIC_UPDATED", "TEACHING_PLAN", plan.id, void 0, `Topic "${topic.topicName}" marked ${status}. Syllabus completion: ${plan.syllabusCompletionPercentage}%`);
    return res.json({ success: true, teachingPlan: plan });
  });
  app2.get("/api/lecture-executions", authMiddleware, async (req, res) => {
    let records = db.lectureExecutions;
    const user = req.user;
    if (user.role === "CLASS_TEACHER" && req.query.viewAsClassTeacher === "true") {
      const classSections = await ClassSectionModel.find({ classTeacherId: user.id });
      const classSectionIds = classSections.map((c) => c.id);
      const dbClassSections = db.classSections.filter((c) => c.classTeacherId === user.id).map((c) => c.id);
      const allClassSectionIds = [.../* @__PURE__ */ new Set([...classSectionIds, ...dbClassSections])];
      records = records.filter((r) => allClassSectionIds.includes(r.classSectionId));
      if (req.query.subjectId) {
        records = records.filter((r) => r.subjectId === req.query.subjectId);
      }
      if (req.query.classSectionId) {
        if (allClassSectionIds.includes(req.query.classSectionId)) {
          records = records.filter((r) => r.classSectionId === req.query.classSectionId);
        } else {
          return res.status(403).json({ success: false, message: "Forbidden: You are not the class teacher for this section." });
        }
      }
    } else if (user.role === "TEACHER" || user.role === "CLASS_TEACHER") {
      records = records.filter((r) => r.scheduledTeacherId === user.id || r.actualTeacherId === user.id);
    }
    return res.json({ success: true, lectureExecutions: records });
  });
  app2.post("/api/lecture-executions", authMiddleware, requireRole("TEACHER", "HOD", "ACADEMIC_INCHARGE", "CLASS_TEACHER"), (req, res) => {
    const { timetableEntryId, lectureDate, timeSlot, topicCovered, actualStartTime, actualEndTime, isSubstitute, substituteReason, status, cancellationReason } = req.body;
    const ttEntry = db.timetables.find((t) => t.id === timetableEntryId);
    if (!ttEntry) return res.status(404).json({ success: false, message: "Associated timetable slot not found." });
    const record = {
      id: `lex_${Date.now()}`,
      timetableEntryId: ttEntry.id,
      lectureDate: lectureDate || (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
      timeSlot: timeSlot || ttEntry.timeSlot,
      classSectionId: ttEntry.classSectionId,
      className: ttEntry.className,
      subjectId: ttEntry.subjectId,
      subjectName: ttEntry.subjectName,
      scheduledTeacherId: ttEntry.teacherId,
      actualTeacherId: req.user.id,
      isSubstitute: Boolean(isSubstitute),
      substituteReason,
      topicCovered: topicCovered || "Lecture Execution Topic",
      actualStartTime: actualStartTime || "09:00 AM",
      actualEndTime: actualEndTime || "10:00 AM",
      status: status || "CONDUCTED",
      cancellationReason,
      recordedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.lectureExecutions.push(record);
    addAuditLog(req.user, "LECTURE_EXECUTED", "LECTURE_EXECUTION", record.id, void 0, `Logged lecture execution for ${ttEntry.subjectName} (${ttEntry.className}) - ${status}`);
    return res.json({ success: true, lectureExecution: record });
  });
  app2.get("/api/course-files", authMiddleware, (req, res) => {
    let files = db.courseFileSubmissions;
    if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
      files = files.filter((f) => f.teacherId === req.user.id);
    }
    return res.json({ success: true, courseFiles: files });
  });
  app2.post("/api/course-files", authMiddleware, requireRole("TEACHER", "CLASS_TEACHER"), (req, res) => {
    const { subjectId, classSectionId, fileUrl, fileName, academicYear } = req.body;
    const subject = db.subjects.find((s) => s.id === subjectId);
    const cls = db.classSections.find((c) => c.id === classSectionId);
    if (!subject || !cls || !fileUrl) {
      return res.status(400).json({ success: false, message: "Subject, class section, and course file URL are required." });
    }
    const submission = {
      id: `cfs_${Date.now()}`,
      teacherId: req.user.id,
      teacherName: req.user.fullName,
      subjectId: subject.id,
      subjectName: subject.name,
      classSectionId: cls.id,
      className: cls.className,
      academicYear: academicYear || "2025-2026",
      fileUrl,
      fileName: fileName || "Course_File.pdf",
      status: "SUBMITTED",
      submittedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.courseFileSubmissions.push(submission);
    addAuditLog(req.user, "COURSE_FILE_SUBMITTED", "COURSE_FILE", submission.id, void 0, `Course file submitted for ${subject.name} (${cls.className})`);
    return res.json({ success: true, courseFile: submission });
  });
  app2.patch("/api/timetables/workflow-status", authMiddleware, requireRole("ADMIN", "HOD", "ACADEMIC_INCHARGE"), (req, res) => {
    const { status, departmentId } = req.body;
    if (status === "PUBLISHED") {
      const approvedCount = db.timetables.filter((t) => (!departmentId || t.departmentId === departmentId) && t.status === "SCHEDULED").length;
      if (approvedCount === 0) {
        return res.status(400).json({ success: false, message: "Cannot publish timetable: No approved draft timetable slots found." });
      }
    }
    addAuditLog(req.user, `TIMETABLE_WORKFLOW_${status}`, "TIMETABLE", void 0, void 0, `Timetable workflow state set to ${status}`);
    return res.json({ success: true, message: `Timetable workflow successfully set to ${status}.` });
  });
  app2.get("/api/timetables/amendments", authMiddleware, (req, res) => res.json({ success: true, amendments: db.timetableAmendments }));
  app2.post("/api/attendance/correction-request", authMiddleware, requireRole("TEACHER", "CLASS_TEACHER"), (req, res) => {
    const { attendanceRecordId, studentId, requestedStatus, reason } = req.body;
    const rec = db.attendanceRecords.find((r) => r.id === attendanceRecordId);
    if (!rec || !requestedStatus || !reason) {
      return res.status(400).json({ success: false, message: "Valid attendance record, target status, and reason are required." });
    }
    const reqItem = {
      id: `attcor_${Date.now()}`,
      attendanceRecordId: rec.id,
      studentId: rec.studentId,
      studentName: rec.studentName,
      timetableEntryId: rec.timetableEntryId,
      lectureDate: rec.lectureDate,
      requestedByTeacherId: req.user.id,
      requestedByTeacherName: req.user.fullName,
      currentStatus: rec.status,
      requestedStatus,
      reason,
      status: "PENDING",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.attendanceCorrectionRequests.push(reqItem);
    addAuditLog(req.user, "ATTENDANCE_CORRECTION_REQUESTED", "ATTENDANCE", reqItem.id, rec.status, requestedStatus);
    return res.json({ success: true, correctionRequest: reqItem });
  });
  app2.get("/api/attendance/correction-requests", authMiddleware, (req, res) => {
    let list = db.attendanceCorrectionRequests;
    if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
      list = list.filter((r) => r.requestedByTeacherId === req.user.id);
    }
    return res.json({ success: true, correctionRequests: list });
  });
  app2.patch("/api/attendance/correction-requests/:id/approve", authMiddleware, requireRole("ADMIN", "HOD", "ACADEMIC_INCHARGE"), (req, res) => {
    const reqItem = db.attendanceCorrectionRequests.find((r) => r.id === req.params.id);
    if (!reqItem) return res.status(404).json({ success: false, message: "Correction request not found." });
    const { status } = req.body;
    reqItem.status = status;
    reqItem.approvedBy = `${req.user.fullName} (${req.user.role})`;
    reqItem.approvedAt = (/* @__PURE__ */ new Date()).toISOString();
    if (status === "APPROVED") {
      const rec = db.attendanceRecords.find((r) => r.id === reqItem.attendanceRecordId);
      if (rec) rec.status = reqItem.requestedStatus;
    }
    addAuditLog(req.user, `ATTENDANCE_CORRECTION_${status}`, "ATTENDANCE", reqItem.id, reqItem.currentStatus, reqItem.requestedStatus);
    return res.json({ success: true, correctionRequest: reqItem });
  });
  app2.get("/api/class-teacher/dashboard/:classSectionId", authMiddleware, (req, res) => {
    const cls = db.classSections.find((c) => c.id === req.params.classSectionId);
    if (!cls) return res.status(404).json({ success: false, message: "Class section not found." });
    const classStudents = db.users.filter((u) => u.classSectionId === cls.id && u.role === "STUDENT");
    const classAttendance = db.attendanceRecords.filter((r) => r.classSectionId === cls.id);
    const studentStats = classStudents.map((std) => {
      const stdRecs = classAttendance.filter((r) => r.studentId === std.id);
      const present = stdRecs.filter((r) => r.status === "PRESENT" || r.status === "LATE").length;
      const pct = stdRecs.length > 0 ? Math.round(present / stdRecs.length * 100) : 100;
      return {
        student: std,
        attendancePct: pct,
        isLowAttendance: pct < 75
      };
    });
    const lowAttendanceStudents = studentStats.filter((s) => s.isLowAttendance);
    return res.json({
      success: true,
      classSection: cls,
      studentCount: classStudents.length,
      averageAttendancePct: studentStats.length > 0 ? Math.round(studentStats.reduce((s, a) => s + a.attendancePct, 0) / studentStats.length) : 85,
      lowAttendanceCount: lowAttendanceStudents.length,
      students: studentStats,
      mentoringRecords: db.mentoringRecords.filter((m) => m.classSectionId === cls.id),
      parentCommunications: db.parentCommunications.filter((p) => p.classSectionId === cls.id),
      remedialActions: db.remedialActions.filter((r) => r.classSectionId === cls.id)
    });
  });
  app2.post("/api/class-teacher/mentoring", authMiddleware, requireRole("TEACHER", "HOD", "ADMIN", "CLASS_TEACHER"), (req, res) => {
    const { classSectionId, studentId, issuesDiscussed, actionPlan, followUpDate } = req.body;
    const student = db.users.find((u) => u.id === studentId);
    const cls = db.classSections.find((c) => c.id === classSectionId);
    if (!student || !cls) return res.status(400).json({ success: false, message: "Student and class section are required." });
    const ment = {
      id: `ment_${Date.now()}`,
      classSectionId: cls.id,
      className: cls.className,
      classTeacherId: req.user.id,
      studentId: student.id,
      studentName: student.fullName,
      studentRollNo: student.studentRollNo || "N/A",
      date: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
      issuesDiscussed,
      actionPlan,
      followUpDate
    };
    db.mentoringRecords.push(ment);
    addAuditLog(req.user, "MENTORING_RECORDED", "MENTORING", ment.id, void 0, `Mentoring logged for ${student.fullName}`);
    return res.json({ success: true, mentoringRecord: ment });
  });
  app2.post("/api/class-teacher/parent-communication", authMiddleware, requireRole("TEACHER", "HOD", "ADMIN", "CLASS_TEACHER"), (req, res) => {
    const { classSectionId, studentId, communicationType, details } = req.body;
    const student = db.users.find((u) => u.id === studentId);
    if (!student) return res.status(400).json({ success: false, message: "Student selection required." });
    const pcom = {
      id: `pcom_${Date.now()}`,
      classSectionId,
      studentId: student.id,
      studentName: student.fullName,
      communicationType: communicationType || "PHONE_CALL",
      details,
      date: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
      conductedBy: req.user.fullName
    };
    db.parentCommunications.push(pcom);
    addAuditLog(req.user, "PARENT_COMMUNICATION_LOGGED", "PARENT_COMMUNICATION", pcom.id, void 0, `Log parent comms for ${student.fullName}`);
    return res.json({ success: true, parentCommunication: pcom });
  });
  app2.post("/api/class-teacher/remedial", authMiddleware, requireRole("TEACHER", "HOD", "ADMIN", "CLASS_TEACHER"), (req, res) => {
    const { classSectionId, studentId, subjectId, reason, actionPlan } = req.body;
    const student = db.users.find((u) => u.id === studentId);
    const subject = db.subjects.find((s) => s.id === subjectId);
    if (!student || !subject) return res.status(400).json({ success: false, message: "Student and subject selection required." });
    const rem = {
      id: `rem_${Date.now()}`,
      classSectionId,
      studentId: student.id,
      studentName: student.fullName,
      subjectId: subject.id,
      subjectName: subject.name,
      reason: reason || "LOW_ATTENDANCE",
      actionPlan,
      status: "IN_PROGRESS",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.remedialActions.push(rem);
    addAuditLog(req.user, "REMEDIAL_ACTION_CREATED", "REMEDIAL_ACTION", rem.id, void 0, `Remedial action assigned to ${student.fullName} for ${subject.name}`);
    return res.json({ success: true, remedialAction: rem });
  });
  app2.get("/api/leave-requests", authMiddleware, (req, res) => {
    let list = db.leaveRequests;
    if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
      list = list.filter((l) => l.teacherId === req.user.id);
    }
    return res.json({ success: true, leaveRequests: list });
  });
  app2.post("/api/leave-requests", authMiddleware, requireRole("TEACHER", "HOD", "CLASS_TEACHER"), (req, res) => {
    const { startDate, endDate, leaveType, reason } = req.body;
    if (!startDate || !endDate || !reason) {
      return res.status(400).json({ success: false, message: "Start date, end date, and reason are required." });
    }
    const teacherSlots = db.timetables.filter((t) => t.teacherId === req.user.id);
    const leaveReq = {
      id: `lvr_${Date.now()}`,
      teacherId: req.user.id,
      teacherName: req.user.fullName,
      departmentId: req.user.departmentId || "dept_cs",
      startDate,
      endDate,
      leaveType: leaveType || "CASUAL",
      reason,
      status: "PENDING",
      affectedLecturesCount: teacherSlots.length,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.leaveRequests.push(leaveReq);
    addAuditLog(req.user, "LEAVE_REQUESTED", "LEAVE_REQUEST", leaveReq.id, void 0, `Leave requested from ${startDate} to ${endDate}`);
    return res.json({ success: true, leaveRequest: leaveReq });
  });
  app2.patch("/api/leave-requests/:id/status", authMiddleware, requireRole("ADMIN", "HOD", "ACADEMIC_INCHARGE"), (req, res) => {
    const leaveReq = db.leaveRequests.find((l) => l.id === req.params.id);
    if (!leaveReq) return res.status(404).json({ success: false, message: "Leave request not found." });
    const { status } = req.body;
    leaveReq.status = status;
    leaveReq.approvedBy = `${req.user.fullName} (${req.user.role})`;
    leaveReq.approvedAt = (/* @__PURE__ */ new Date()).toISOString();
    addAuditLog(req.user, `LEAVE_REQUEST_${status}`, "LEAVE_REQUEST", leaveReq.id, void 0, `Leave request for ${leaveReq.teacherName} ${status}`);
    return res.json({ success: true, leaveRequest: leaveReq });
  });
  app2.get("/api/substitute-assignments", authMiddleware, (req, res) => res.json({ success: true, substituteAssignments: db.substituteAssignments }));
  app2.post("/api/substitute-assignments", authMiddleware, requireRole("ADMIN", "HOD", "ACADEMIC_INCHARGE"), (req, res) => {
    const { leaveRequestId, timetableEntryId, lectureDate, substituteTeacherId } = req.body;
    const ttEntry = db.timetables.find((t) => t.id === timetableEntryId);
    const substituteTeacher = db.users.find((u) => u.id === substituteTeacherId);
    if (!ttEntry || !substituteTeacher) {
      return res.status(400).json({ success: false, message: "Valid timetable slot and substitute teacher selection required." });
    }
    const subAsg = {
      id: `subasg_${Date.now()}`,
      leaveRequestId: leaveRequestId || `lvr_${Date.now()}`,
      timetableEntryId: ttEntry.id,
      lectureDate: lectureDate || (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
      timeSlot: ttEntry.timeSlot,
      classSectionId: ttEntry.classSectionId,
      className: ttEntry.className,
      subjectId: ttEntry.subjectId,
      subjectName: ttEntry.subjectName,
      originalTeacherId: ttEntry.teacherId,
      originalTeacherName: ttEntry.teacherName,
      substituteTeacherId: substituteTeacher.id,
      substituteTeacherName: substituteTeacher.fullName,
      status: "ASSIGNED",
      assignedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.substituteAssignments.push(subAsg);
    addNotification(substituteTeacher.id, "Substitute Lecture Assigned", `You are assigned as substitute for ${ttEntry.subjectName} (${ttEntry.className}) on ${subAsg.lectureDate} ${subAsg.timeSlot}.`, "TIMETABLE");
    addAuditLog(req.user, "SUBSTITUTE_TEACHER_ASSIGNED", "SUBSTITUTE_ASSIGNMENT", subAsg.id, void 0, `Assigned ${substituteTeacher.fullName} as substitute for ${ttEntry.teacherName}`);
    return res.json({ success: true, substituteAssignment: subAsg });
  });
  app2.post("/api/academic-years/:id/close", authMiddleware, requireRole("ADMIN"), (req, res) => {
    const ay = db.academicYears.find((a) => a.id === req.params.id);
    if (!ay) return res.status(404).json({ success: false, message: "Academic year record not found." });
    ay.isClosed = true;
    ay.closedAt = (/* @__PURE__ */ new Date()).toISOString();
    ay.closedBy = req.user.fullName;
    addAuditLog(req.user, "ACADEMIC_YEAR_CLOSED", "ACADEMIC_YEAR", ay.id, void 0, `Academic year ${ay.yearCode} closed and marked read-only.`);
    return res.json({ success: true, academicYear: ay, message: `Academic Year ${ay.yearCode} is now CLOSED and historical records are read-only.` });
  });
  app2.post("/api/academic-years/:id/reopen", authMiddleware, requireRole("ADMIN"), (req, res) => {
    const ay = db.academicYears.find((a) => a.id === req.params.id);
    if (!ay) return res.status(404).json({ success: false, message: "Academic year record not found." });
    ay.isClosed = false;
    ay.closedAt = void 0;
    ay.closedBy = void 0;
    addAuditLog(req.user, "ACADEMIC_YEAR_REOPENED", "ACADEMIC_YEAR", ay.id, void 0, `Academic year ${ay.yearCode} reopened by Admin.`);
    return res.json({ success: true, academicYear: ay, message: `Academic Year ${ay.yearCode} has been REOPENED.` });
  });
  app2.get("/api/reports/export", authMiddleware, requireRole("ADMIN", "HOD", "ACADEMIC_INCHARGE"), (req, res) => {
    const { reportType, format, departmentId } = req.query;
    let exportData = [];
    const deptFilter = departmentId || (req.user.role === "HOD" ? req.user.departmentId : void 0);
    if (reportType === "department_compliance" || reportType === "kpi") {
      exportData = db.departments.map((d) => ({
        DepartmentCode: d.code,
        DepartmentName: d.name,
        HOD: d.hodName || "N/A",
        TeacherCount: d.teacherCount,
        StudentCount: d.studentCount,
        AllocatedSubjectsCount: db.subjectAllocations.filter((sa) => sa.departmentId === d.id).length,
        ScheduledTimetablesCount: db.timetables.filter((t) => t.departmentId === d.id).length,
        ComplianceStatus: "100% Compliant"
      }));
    } else if (reportType === "faculty_workload") {
      exportData = db.users.filter((u) => u.role === "TEACHER").map((t) => {
        const allocs = db.subjectAllocations.filter((a) => a.teacherId === t.id);
        const totalHrs = allocs.reduce((sum, a) => sum + (a.assignedHours || 4), 0);
        return {
          EmployeeID: t.employeeId || t.id,
          FacultyName: t.fullName,
          Department: t.departmentName || "N/A",
          SubjectAllocationsCount: allocs.length,
          TotalWeeklyWorkloadHours: totalHrs,
          WorkloadStatus: totalHrs > 18 ? "OVERLOAD" : totalHrs < 12 ? "UNDERLOAD" : "NORMAL"
        };
      });
    } else {
      exportData = db.auditLogs.map((l) => ({
        Timestamp: l.timestamp,
        User: l.userName,
        Role: l.userRole,
        Action: l.action,
        Entity: l.entity,
        EntityID: l.entityId || "",
        NewValue: l.newValue || "",
        IPAddress: l.ipAddress
      }));
    }
    if (deptFilter) {
      exportData = exportData.filter((row) => !row.Department || row.Department.includes(deptFilter));
    }
    if (format === "csv") {
      if (exportData.length === 0) return res.send("No data available");
      const headers = Object.keys(exportData[0]).join(",");
      const rows = exportData.map((obj) => Object.values(obj).map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="${reportType || "report"}_export.csv"`);
      return res.send([headers, ...rows].join("\n"));
    }
    return res.json({
      success: true,
      reportType: reportType || "audit_logs",
      recordCount: exportData.length,
      data: exportData
    });
  });
  app2.post("/api/auth/reset-demo", authMiddleware, requireRole("ADMIN"), (req, res) => {
    addAuditLog(req.user, "CONTROLLED_DEMO_RESET", "SYSTEM", "sys_1", void 0, "System state reset to baseline seed");
    return res.json({ success: true, message: "System state reset to initial demonstration baseline." });
  });
  app2.post("/api/syllabus", authMiddleware, requireRole("TEACHER", "HOD", "ADMIN", "CLASS_TEACHER"), uploadSyllabus.single("file"), async (req, res) => {
    try {
      const { title, description, course, semester, section, subjectId, subjectName } = req.body;
      const file = req.file;
      if (!file) {
        return res.status(400).json({ success: false, message: "PDF file is required." });
      }
      if (!title || !course || !semester || !section || !subjectId || !subjectName) {
        import_fs.default.unlinkSync(file.path);
        return res.status(400).json({ success: false, message: "All fields are required." });
      }
      let cls = db.classSections.find((c) => c.programName === course && c.semesterNumber.toString() === semester && c.section === section);
      if (!cls) {
        cls = await ClassSectionModel.findOne({ programName: course, semesterNumber: Number(semester), section });
      }
      if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
        if (!cls) {
          import_fs.default.unlinkSync(file.path);
          return res.status(400).json({ success: false, message: "Invalid class section details." });
        }
        let hasAssignment = await TeacherAssignmentModel.exists({ teacherId: req.user.id, subjectId, classSectionId: cls.id });
        if (!hasAssignment) {
          hasAssignment = db.subjectAllocations.some((a) => a.teacherId === req.user.id && a.subjectId === subjectId && a.classSectionId === cls.id);
        }
        if (!hasAssignment) {
          import_fs.default.unlinkSync(file.path);
          return res.status(403).json({ success: false, message: "403 Forbidden: You are not authorized to upload syllabus for this subject and class." });
        }
      }
      const fileUrl = `/uploads/syllabus/${file.filename}`;
      const newSyllabus = await SyllabusModel.create({
        id: `syl_${Date.now()}`,
        title,
        description,
        course,
        semester,
        section,
        subjectId,
        subjectName,
        fileName: file.originalname,
        fileUrl,
        uploadedBy: req.user.fullName,
        uploadedByTeacherId: req.user.id,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      addAuditLog(req.user, "SYLLABUS_UPLOADED", "SYLLABUS", newSyllabus.id, void 0, `Syllabus uploaded for ${subjectName}`);
      res.status(201).json({ success: true, syllabus: newSyllabus });
    } catch (error) {
      console.error("Syllabus upload error:", error);
      res.status(500).json({ success: false, message: error.message || "Server error" });
    }
  });
  app2.get("/api/syllabus", authMiddleware, requireRole("TEACHER", "HOD", "ADMIN", "CLASS_TEACHER"), async (req, res) => {
    try {
      let query = {};
      if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
        query = { uploadedByTeacherId: req.user.id };
      }
      const syllabi = await SyllabusModel.find(query).sort({ createdAt: -1 });
      res.json({ success: true, syllabi });
    } catch (error) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  });
  app2.get("/api/syllabus/student", authMiddleware, requireRole("STUDENT"), async (req, res) => {
    try {
      const studentClassId = req.user.classSectionId;
      if (!studentClassId) {
        return res.json({ success: true, syllabi: [] });
      }
      let classSection = db.classSections.find((c) => c.id === studentClassId);
      if (!classSection) {
        classSection = await ClassSectionModel.findOne({ id: studentClassId });
      }
      if (!classSection) {
        return res.json({ success: true, syllabi: [] });
      }
      const syllabi = await SyllabusModel.find({
        course: classSection.programName,
        semester: classSection.semesterNumber.toString(),
        section: classSection.section
      }).sort({ createdAt: -1 });
      res.json({ success: true, syllabi });
    } catch (error) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  });
  app2.delete("/api/syllabus/:id", authMiddleware, requireRole("TEACHER", "HOD", "ADMIN", "CLASS_TEACHER"), async (req, res) => {
    try {
      const { id } = req.params;
      const syllabus = await SyllabusModel.findOne({ id });
      if (!syllabus) {
        return res.status(404).json({ success: false, message: "Syllabus not found." });
      }
      if ((req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") && syllabus.uploadedByTeacherId !== req.user.id) {
        return res.status(403).json({ success: false, message: "Not authorized to delete this syllabus." });
      }
      const normalizedUrl = (syllabus.fileUrl || "").replace(/^\/+/, "");
      const relativeFromUploads = normalizedUrl.replace(/^uploads[\\/]/, "");
      const filePath = import_path2.default.join(uploadRoot, relativeFromUploads);
      try {
        if (import_fs.default.existsSync(filePath)) {
          import_fs.default.unlinkSync(filePath);
        }
      } catch (fsErr) {
        console.warn("Notice: Could not remove syllabus file from disk:", fsErr);
      }
      await SyllabusModel.deleteOne({ id });
      addAuditLog(req.user, "SYLLABUS_DELETED", "SYLLABUS", id, void 0, `Syllabus deleted: ${syllabus.title}`);
      res.json({ success: true, message: "Syllabus deleted successfully." });
    } catch (error) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  });
  app2.get("/api/timetables", authMiddleware, async (req, res) => {
    try {
      let query = {};
      const user = req.user;
      if (user.role === "STUDENT") {
        if (!user.classSectionId) return res.json({ success: true, timetables: [] });
        query = { classSectionId: user.classSectionId };
      } else if (user.role === "TEACHER" || user.role === "CLASS_TEACHER") {
        query = { teacherId: user.id };
      } else if (user.role === "HOD") {
        if (!user.departmentId) return res.json({ success: true, timetables: [] });
        query = { departmentId: user.departmentId };
      }
      const timetables = await TimetableModel.find(query).sort({ day: 1, startTime: 1 });
      res.json({ success: true, timetables });
    } catch (error) {
      console.error("Fetch timetables error:", error);
      res.status(500).json({ success: false, message: "Server error" });
    }
  });
  app2.post("/api/timetables", authMiddleware, requireRole("ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const data = req.body;
      const { day, timeSlot, teacherId, classSectionId, roomNo, subjectId } = data;
      const existingLectures = await TimetableModel.find({ day, timeSlot });
      for (const lecture of existingLectures) {
        if (lecture.teacherId === teacherId) {
          return res.status(409).json({ success: false, hasConflict: true, message: "Schedule conflict: This teacher already has a lecture during this time." });
        }
        if (lecture.classSectionId === classSectionId) {
          return res.status(409).json({ success: false, hasConflict: true, message: "Schedule conflict: This class already has a lecture during this time." });
        }
        if (lecture.roomNo === roomNo) {
          return res.status(409).json({ success: false, hasConflict: true, message: "Schedule conflict: This room is already occupied during this time." });
        }
      }
      const teacherIsAssigned = await TeacherAssignmentModel.exists({ teacherId, subjectId, classSectionId });
      if (!teacherIsAssigned) {
        return res.status(403).json({ success: false, message: "The selected teacher is not authorized to teach this subject and class." });
      }
      const times = timeSlot.split(" - ");
      const startTime = times[0] || "";
      const endTime = times[1] || "";
      let cls = db.classSections.find((c) => c.id === classSectionId);
      if (!cls) {
        try {
          cls = await ClassSectionModel.findOne({ id: classSectionId }).lean();
        } catch (e) {
        }
      }
      let sub = db.subjects.find((s) => s.id === subjectId);
      if (!sub) {
        try {
          sub = await SubjectModel.findOne({ id: subjectId }).lean();
        } catch (e) {
        }
      }
      let tch = db.users.find((u) => u.id === teacherId);
      if (!tch) {
        try {
          tch = await UserModel.findOne({ id: teacherId }).lean();
        } catch (e) {
        }
      }
      const newTimetable = await TimetableModel.create({
        ...data,
        id: `tt_${Date.now()}`,
        startTime,
        endTime,
        className: cls?.className || "Unknown Class",
        departmentId: cls?.departmentId || "Unknown Dept",
        departmentName: cls?.departmentName || "Unknown Dept",
        subjectName: sub?.name || "Unknown Subject",
        subjectCode: sub?.code || "UNKNOWN",
        teacherName: tch?.fullName || "Unknown Teacher",
        createdBy: req.user.fullName,
        createdByRole: req.user.role,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      addAuditLog(req.user, "TIMETABLE_CREATED", "TIMETABLE", newTimetable.id, void 0, `Lecture scheduled for ${newTimetable.className}`);
      res.status(201).json({ success: true, timetable: newTimetable });
    } catch (error) {
      console.error("Create timetable error:", error);
      res.status(500).json({ success: false, message: error.message || "Server error" });
    }
  });
  app2.put("/api/timetables/:id", authMiddleware, requireRole("ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const { id } = req.params;
      const data = req.body;
      const { day, timeSlot, teacherId, classSectionId, roomNo, subjectId } = data;
      const existingLectures = await TimetableModel.find({ day, timeSlot, id: { $ne: id } });
      for (const lecture of existingLectures) {
        if (lecture.teacherId === teacherId) {
          return res.status(409).json({ success: false, hasConflict: true, message: "Schedule conflict: This teacher already has a lecture during this time." });
        }
        if (lecture.classSectionId === classSectionId) {
          return res.status(409).json({ success: false, hasConflict: true, message: "Schedule conflict: This class already has a lecture during this time." });
        }
        if (lecture.roomNo === roomNo) {
          return res.status(409).json({ success: false, hasConflict: true, message: "Schedule conflict: This room is already occupied during this time." });
        }
      }
      const teacherIsAssigned = await TeacherAssignmentModel.exists({ teacherId, subjectId, classSectionId });
      if (!teacherIsAssigned) {
        return res.status(403).json({ success: false, message: "The selected teacher is not authorized to teach this subject and class." });
      }
      const times = timeSlot.split(" - ");
      data.startTime = times[0] || "";
      data.endTime = times[1] || "";
      data.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      if (classSectionId) {
        let cls = db.classSections.find((c) => c.id === classSectionId);
        if (!cls) {
          try {
            cls = await ClassSectionModel.findOne({ id: classSectionId }).lean();
          } catch (e) {
          }
        }
        data.className = cls?.className || "Unknown Class";
        data.departmentId = cls?.departmentId || "Unknown Dept";
        data.departmentName = cls?.departmentName || "Unknown Dept";
      }
      if (subjectId) {
        let sub = db.subjects.find((s) => s.id === subjectId);
        if (!sub) {
          try {
            sub = await SubjectModel.findOne({ id: subjectId }).lean();
          } catch (e) {
          }
        }
        data.subjectName = sub?.name || "Unknown Subject";
        data.subjectCode = sub?.code || "UNKNOWN";
      }
      if (teacherId) {
        let tch = db.users.find((u) => u.id === teacherId);
        if (!tch) {
          try {
            tch = await UserModel.findOne({ id: teacherId }).lean();
          } catch (e) {
          }
        }
        data.teacherName = tch?.fullName || "Unknown Teacher";
      }
      const updatedTimetable = await TimetableModel.findOneAndUpdate({ id }, data, { new: true });
      if (!updatedTimetable) {
        return res.status(404).json({ success: false, message: "Timetable not found" });
      }
      addAuditLog(req.user, "TIMETABLE_UPDATED", "TIMETABLE", id, void 0, `Lecture updated for ${data.className}`);
      res.json({ success: true, timetable: updatedTimetable });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message || "Server error" });
    }
  });
  app2.delete("/api/timetables/:id", authMiddleware, requireRole("ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await TimetableModel.findOneAndDelete({ id });
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Timetable not found" });
      }
      addAuditLog(req.user, "TIMETABLE_DELETED", "TIMETABLE", id, void 0, `Lecture deleted for ${deleted.className}`);
      res.json({ success: true, message: "Timetable deleted successfully" });
    } catch (error) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  });
  app2.get("/api/teachers", authMiddleware, async (req, res) => {
    try {
      const teachers = await UserModel.find({ role: "TEACHER" }).select("-passwordHash");
      res.json({ success: true, teachers });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  });
  app2.post("/api/teachers", authMiddleware, requireRole("ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const { fullName, email, employeeId, departmentId, departmentName, password, isActive } = req.body;
      if (!fullName || !email || !password) {
        return res.status(400).json({ success: false, message: "Name, email, and password are required" });
      }
      const existing = await UserModel.findOne({ $or: [{ email }, { username: email }] });
      if (existing) {
        return res.status(400).json({ success: false, message: "Teacher with this email already exists" });
      }
      const salt = await import_bcryptjs2.default.genSalt(10);
      const passwordHash = await import_bcryptjs2.default.hash(password, salt);
      const id = `t_${Date.now()}`;
      const cleanEmail = email.toLowerCase().trim();
      const newTeacher = new UserModel({
        id,
        username: cleanEmail,
        // Use lowercased email as username
        email: cleanEmail,
        fullName,
        role: "TEACHER",
        employeeId,
        departmentId,
        departmentName,
        isActive: isActive !== false,
        passwordHash,
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      await newTeacher.save();
      addAuditLog(req.user, "TEACHER_CREATED", "USER", id, void 0, `Teacher created: ${fullName}`);
      const teacherObj = newTeacher.toObject();
      delete teacherObj.passwordHash;
      res.json({ success: true, teacher: teacherObj });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  });
  app2.put("/api/teachers/:id", authMiddleware, requireRole("ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const { fullName, email, employeeId, departmentId, departmentName, isActive } = req.body;
      const { id } = req.params;
      const cleanEmail = email.toLowerCase().trim();
      const updated = await UserModel.findOneAndUpdate(
        { id, role: "TEACHER" },
        { fullName, email: cleanEmail, username: cleanEmail, employeeId, departmentId, departmentName, isActive },
        { new: true }
      ).select("-passwordHash");
      if (!updated) return res.status(404).json({ success: false, message: "Teacher not found" });
      res.json({ success: true, teacher: updated });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  });
  app2.post("/api/teachers/:id/reset-password", authMiddleware, requireRole("ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const { id } = req.params;
      const { newPassword } = req.body;
      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
      }
      const salt = await import_bcryptjs2.default.genSalt(10);
      const passwordHash = await import_bcryptjs2.default.hash(newPassword, salt);
      const updated = await UserModel.findOneAndUpdate({ id, role: "TEACHER" }, { passwordHash });
      if (!updated) return res.status(404).json({ success: false, message: "Teacher not found" });
      addAuditLog(req.user, "TEACHER_PASSWORD_RESET", "USER", id, void 0, `Password reset for teacher: ${updated.fullName}`);
      res.json({ success: true, message: "Password reset successfully" });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  });
  app2.get("/api/teacher-assignments", authMiddleware, async (req, res) => {
    try {
      let query = {};
      if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") {
        query.teacherId = req.user.id;
      } else if (req.user.role === "HOD" && req.user.departmentId) {
        query.departmentId = req.user.departmentId;
      }
      let assignments = [];
      try {
        assignments = await TeacherAssignmentModel.find(query);
      } catch (err) {
      }
      if (assignments.length === 0) {
        assignments = db.subjectAllocations;
        if (req.user.role === "TEACHER" || req.user.role === "CLASS_TEACHER") assignments = assignments.filter((a) => a.teacherId === req.user.id);
        if (req.user.role === "HOD" && req.user.departmentId) assignments = assignments.filter((a) => a.departmentId === req.user.departmentId);
      }
      res.json({ success: true, assignments, allocations: assignments });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  });
  app2.post("/api/teacher-assignments", authMiddleware, requireRole("ACADEMIC_INCHARGE", "ADMIN", "HOD"), async (req, res) => {
    try {
      const { teacherId, teacherName, subjectId, subjectName, subjectCode, classSectionId, className, departmentId } = req.body;
      if (!teacherId || !subjectId) {
        return res.status(400).json({ success: false, message: "Teacher and Subject are required" });
      }
      let existing = null;
      try {
        existing = await TeacherAssignmentModel.findOne({ teacherId, subjectId, classSectionId });
      } catch (err) {
      }
      if (!existing) {
        existing = db.subjectAllocations.find((a) => a.teacherId === teacherId && a.subjectId === subjectId && a.classSectionId === classSectionId);
      }
      if (existing) {
        return res.status(400).json({ success: false, message: "This teacher is already assigned to this subject and class" });
      }
      const id = `asg_${Date.now()}`;
      const newAssignment = new TeacherAssignmentModel({
        id,
        teacherId,
        teacherName,
        subjectId,
        subjectName,
        subjectCode,
        classSectionId,
        className,
        departmentId,
        assignedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      try {
        await newAssignment.save();
      } catch (err) {
      }
      db.subjectAllocations.push({
        id,
        teacherId,
        teacherName,
        subjectId,
        subjectName,
        subjectCode,
        classSectionId,
        className,
        departmentId: departmentId || "",
        assignedHours: 4,
        academicYear: "2025-2026",
        assignedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      addAuditLog(req.user, "TEACHER_ASSIGNMENT_CREATED", "ASSIGNMENT", id, void 0, `Assigned ${teacherName} to ${subjectName} in ${className}`);
      res.json({ success: true, assignment: newAssignment });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  });
  app2.delete(["/api/teacher-assignments/:id", "/api/assignments/teacher/:id"], authMiddleware, requireRole("ACADEMIC_INCHARGE", "ADMIN", "HOD"), async (req, res) => {
    try {
      const { id } = req.params;
      try {
        await TeacherAssignmentModel.findOneAndDelete({ id });
      } catch (err) {
      }
      const idx = db.subjectAllocations.findIndex((a) => a.id === id);
      if (idx !== -1) {
        db.subjectAllocations.splice(idx, 1);
      }
      res.json({ success: true, message: "Assignment removed" });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  });
  app2.get("/api/attendance", authMiddleware, async (req, res) => {
    try {
      const user = req.user;
      const { subjectId, classSectionId, departmentId, lectureDate, studentId, teacherId, timetableEntryId } = req.query;
      let query = {};
      if (user.role === "STUDENT") {
        query.studentId = user.id;
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (lectureDate) query.lectureDate = lectureDate;
      } else if (user.role === "TEACHER") {
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (lectureDate) query.lectureDate = lectureDate;
        if (studentId) query.studentId = studentId;
        if (timetableEntryId) query.timetableEntryId = timetableEntryId;
        if (!subjectId && !classSectionId && !studentId && !timetableEntryId) {
          query.teacherId = user.id;
        }
      } else if (user.role === "CLASS_TEACHER") {
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (lectureDate) query.lectureDate = lectureDate;
        if (studentId) query.studentId = studentId;
        if (timetableEntryId) query.timetableEntryId = timetableEntryId;
        if (!subjectId && !classSectionId && !studentId && !timetableEntryId) {
          const classSections = await ClassSectionModel.find({
            $or: [
              { classTeacherId: user.id },
              { classTeacherName: user.fullName },
              ...user.classSectionId ? [{ id: user.classSectionId }] : []
            ]
          }).select("id").lean();
          const classIds = classSections.map((c) => c.id);
          if (user.classSectionId) classIds.push(user.classSectionId);
          if (classIds.length > 0) {
            query.$or = [{ teacherId: user.id }, { classSectionId: { $in: classIds } }];
          } else {
            query.teacherId = user.id;
          }
        }
      } else if (user.role === "HOD") {
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (lectureDate) query.lectureDate = lectureDate;
        if (departmentId) {
          query.departmentId = departmentId;
        } else if (user.departmentId) {
          const deptClasses = await ClassSectionModel.find({ departmentId: user.departmentId }).select("id").lean();
          const deptClassIds = deptClasses.map((c) => c.id);
          query.$or = [{ departmentId: user.departmentId }, { classSectionId: { $in: deptClassIds } }];
        }
      } else {
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (departmentId) query.departmentId = departmentId;
        if (lectureDate) query.lectureDate = lectureDate;
        if (studentId) query.studentId = studentId;
        if (teacherId) query.teacherId = teacherId;
        if (timetableEntryId) query.timetableEntryId = timetableEntryId;
      }
      let records = await AttendanceModel.find(query).sort({ lectureDate: -1, studentRollNo: 1, studentName: 1 }).lean();
      if ((!records || records.length === 0) && db.attendanceRecords.length > 0) {
        let memRecords = [...db.attendanceRecords];
        if (query.studentId) memRecords = memRecords.filter((r) => r.studentId === query.studentId);
        if (query.subjectId) memRecords = memRecords.filter((r) => r.subjectId === query.subjectId);
        if (query.classSectionId) memRecords = memRecords.filter((r) => r.classSectionId === query.classSectionId);
        if (query.lectureDate) memRecords = memRecords.filter((r) => r.lectureDate === query.lectureDate);
        if (query.teacherId) memRecords = memRecords.filter((r) => r.teacherId === query.teacherId);
        records = memRecords;
      }
      return res.json({ success: true, attendanceRecords: records });
    } catch (error) {
      console.error("Error fetching attendance:", error);
      return res.status(500).json({ success: false, message: error.message || "Error fetching attendance" });
    }
  });
  app2.post("/api/attendance", authMiddleware, requireRole("TEACHER", "ADMIN", "HOD", "ACADEMIC_INCHARGE", "CLASS_TEACHER"), async (req, res) => {
    try {
      let { subjectId, classSectionId, departmentId, lectureDate, studentStatusMap, timetableEntryId, isEdit } = req.body;
      const user = req.user;
      if (!subjectId && timetableEntryId) {
        const tt = await TimetableModel.findOne({ id: timetableEntryId }) || db.timetables.find((t) => t.id === timetableEntryId);
        if (tt) {
          subjectId = tt.subjectId;
          classSectionId = tt.classSectionId;
          departmentId = tt.departmentId;
        }
      }
      if (!subjectId || !classSectionId || !lectureDate || !studentStatusMap) {
        return res.status(400).json({
          success: false,
          message: "Subject, Class Section, Lecture Date, and Student Status Map are required."
        });
      }
      if (user.role === "TEACHER" || user.role === "CLASS_TEACHER") {
        let isAuthorized = false;
        const alloc = await TeacherAssignmentModel.findOne({
          teacherId: user.id,
          subjectId,
          classSectionId
        });
        if (alloc) isAuthorized = true;
        if (!isAuthorized) {
          const sbj = await SubjectModel.findOne({ id: subjectId, assignedTeacherId: user.id });
          if (sbj) isAuthorized = true;
        }
        if (!isAuthorized) {
          const memAlloc = db.subjectAllocations.find(
            (a) => a.teacherId === user.id && a.subjectId === subjectId && (!a.classSectionId || a.classSectionId === classSectionId)
          );
          if (memAlloc) isAuthorized = true;
        }
        if (!isAuthorized && timetableEntryId) {
          const tt = await TimetableModel.findOne({ id: timetableEntryId, teacherId: user.id });
          if (tt) isAuthorized = true;
        }
        if (!isAuthorized && !["ADMIN", "ACADEMIC_INCHARGE"].includes(user.role)) {
          return res.status(403).json({
            success: false,
            message: "403 Forbidden: Only the assigned Subject Teacher can record or update attendance for this subject."
          });
        }
      } else if (user.role === "HOD") {
        return res.status(403).json({
          success: false,
          message: "403 Forbidden: HODs can view attendance but cannot record or edit it."
        });
      }
      let subjectName = "Subject";
      const sbjDoc = await SubjectModel.findOne({ id: subjectId }).lean() || db.subjects.find((s) => s.id === subjectId);
      if (sbjDoc) {
        subjectName = sbjDoc.name || sbjDoc.subjectName;
        if (!departmentId) departmentId = sbjDoc.departmentId;
      }
      let className = "Class Section";
      const clsDoc = await ClassSectionModel.findOne({ id: classSectionId }).lean() || db.classSections.find((c) => c.id === classSectionId);
      if (clsDoc) {
        className = clsDoc.className;
        if (!departmentId) departmentId = clsDoc.departmentId;
      }
      const studentIds = Object.keys(studentStatusMap);
      const studentDocs = await UserModel.find({ id: { $in: studentIds } }).lean();
      const studentMap = {};
      studentDocs.forEach((s) => {
        studentMap[s.id] = s;
      });
      db.users.filter((u) => studentIds.includes(u.id)).forEach((u) => {
        if (!studentMap[u.id]) studentMap[u.id] = u;
      });
      const savedRecords = [];
      for (const sId of studentIds) {
        const status = studentStatusMap[sId] || "PRESENT";
        const sInfo = studentMap[sId] || {};
        const sName = sInfo.fullName || sInfo.name || "Student";
        const sRoll = sInfo.studentRollNo || sInfo.rollNumber || sInfo.rollNo || "N/A";
        const recordId = `att_${subjectId}_${classSectionId}_${lectureDate}_${sId}`;
        const doc = await AttendanceModel.findOneAndUpdate(
          { subjectId, classSectionId, lectureDate, studentId: sId },
          {
            $set: {
              id: recordId,
              timetableEntryId: timetableEntryId || "",
              lectureDate,
              departmentId: departmentId || "",
              classSectionId,
              className,
              subjectId,
              subjectName,
              teacherId: user.id,
              teacherName: user.fullName || "Subject Teacher",
              studentId: sId,
              studentName: sName,
              studentRollNo: sRoll,
              status,
              recordedAt: (/* @__PURE__ */ new Date()).toISOString()
            }
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        savedRecords.push(doc);
        const memIdx = db.attendanceRecords.findIndex(
          (r) => r.subjectId === subjectId && r.classSectionId === classSectionId && r.lectureDate === lectureDate && r.studentId === sId
        );
        const memRecord = {
          id: recordId,
          timetableEntryId: timetableEntryId || "",
          lectureDate,
          departmentId: departmentId || "",
          classSectionId,
          className,
          subjectId,
          subjectName,
          teacherId: user.id,
          teacherName: user.fullName || "Subject Teacher",
          studentId: sId,
          studentName: sName,
          studentRollNo: sRoll,
          status,
          recordedAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        if (memIdx !== -1) {
          db.attendanceRecords[memIdx] = memRecord;
        } else {
          db.attendanceRecords.push(memRecord);
        }
      }
      addAuditLog(
        user,
        isEdit ? "ATTENDANCE_UPDATED" : "ATTENDANCE_RECORDED",
        "ATTENDANCE",
        `${subjectId}_${classSectionId}_${lectureDate}`,
        void 0,
        `Saved attendance for ${savedRecords.length} students in ${className} (${subjectName}) on ${lectureDate}`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({
        success: true,
        count: savedRecords.length,
        records: savedRecords,
        message: "Attendance saved successfully."
      });
    } catch (error) {
      console.error("Error saving attendance:", error);
      return res.status(500).json({ success: false, message: error.message || "Error saving attendance" });
    }
  });
  app2.get("/api/attendance/stats", authMiddleware, async (req, res) => {
    try {
      const { classSectionId, subjectId, studentId } = req.query;
      let query = {};
      if (classSectionId) query.classSectionId = classSectionId;
      if (subjectId) query.subjectId = subjectId;
      if (studentId) query.studentId = studentId;
      if (req.user.role === "STUDENT") {
        query.studentId = req.user.id;
      }
      const records = await AttendanceModel.find(query).lean();
      const studentMap = {};
      records.forEach((r) => {
        if (!studentMap[r.studentId]) {
          studentMap[r.studentId] = {
            studentId: r.studentId,
            studentName: r.studentName,
            studentRollNo: r.studentRollNo,
            totalClasses: 0,
            presentCount: 0,
            absentCount: 0,
            lateCount: 0,
            percentage: 0
          };
        }
        studentMap[r.studentId].totalClasses += 1;
        if (r.status === "PRESENT") {
          studentMap[r.studentId].presentCount += 1;
        } else if (r.status === "LATE") {
          studentMap[r.studentId].presentCount += 1;
          studentMap[r.studentId].lateCount += 1;
        } else {
          studentMap[r.studentId].absentCount += 1;
        }
      });
      const stats = Object.values(studentMap).map((s) => ({
        ...s,
        percentage: s.totalClasses > 0 ? Math.round(s.presentCount / s.totalClasses * 100) : 0
      }));
      return res.json({ success: true, stats });
    } catch (error) {
      console.error("Error fetching attendance stats:", error);
      return res.status(500).json({ success: false, message: error.message || "Error fetching attendance stats" });
    }
  });
  app2.post("/api/attendance/correction-request", authMiddleware, async (req, res) => {
    try {
      res.json({ success: true, message: "Correction request submitted successfully" });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  });
  app2.get("/api/marks", authMiddleware, async (req, res) => {
    try {
      const user = req.user;
      const { subjectId, classSectionId, departmentId } = req.query;
      let query = {};
      if (user.role === "CLASS_TEACHER" && req.query.viewAsClassTeacher === "true") {
        const classSections = await ClassSectionModel.find({
          $or: [
            { classTeacherId: user.id },
            { classTeacherName: user.fullName },
            ...user.classSectionId ? [{ id: user.classSectionId }] : []
          ]
        });
        const classSectionIds = classSections.map((c) => c.id);
        const dbClassSections = db.classSections.filter((c) => c.classTeacherId === user.id || user.classSectionId && c.id === user.classSectionId).map((c) => c.id);
        const allClassSectionIds = [.../* @__PURE__ */ new Set([...classSectionIds, ...dbClassSections])];
        if (classSectionId) {
          query.classSectionId = classSectionId;
        } else if (allClassSectionIds.length > 0) {
          query.classSectionId = { $in: allClassSectionIds };
        }
        if (subjectId) query.subjectId = subjectId;
      } else if (user.role === "STUDENT") {
        query.studentId = user.id;
        if (subjectId) query.subjectId = subjectId;
      } else if (user.role === "TEACHER" || user.role === "CLASS_TEACHER") {
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (!subjectId && !classSectionId) {
          if (user.role === "CLASS_TEACHER") {
            const classSections = await ClassSectionModel.find({
              $or: [
                { classTeacherId: user.id },
                { classTeacherName: user.fullName },
                ...user.classSectionId ? [{ id: user.classSectionId }] : []
              ]
            });
            const allClassSectionIds = [.../* @__PURE__ */ new Set([...classSections.map((c) => c.id), ...user.classSectionId ? [user.classSectionId] : []])];
            if (allClassSectionIds.length > 0) {
              query.$or = [{ teacherId: user.id }, { classSectionId: { $in: allClassSectionIds } }];
            } else {
              query.teacherId = user.id;
            }
          } else {
            query.teacherId = user.id;
          }
        }
      } else {
        if (subjectId) query.subjectId = subjectId;
        if (classSectionId) query.classSectionId = classSectionId;
        if (departmentId) query.departmentId = departmentId;
      }
      const records = await MarksModel.find(query).sort({ studentName: 1, rollNumber: 1 });
      return res.json({ success: true, marks: records });
    } catch (error) {
      console.error("Error fetching marks:", error);
      return res.status(500).json({ success: false, message: error.message || "Error fetching marks" });
    }
  });
  const isTeacherAllocatedToClass = async (userId, userRole, classSectionId) => {
    if (["ADMIN", "ACADEMIC_INCHARGE"].includes(userRole)) return true;
    const alloc = await TeacherAssignmentModel.findOne({ teacherId: userId, classSectionId });
    if (alloc) return true;
    const sbj = await SubjectModel.findOne({ assignedTeacherId: userId, classSectionId });
    if (sbj) return true;
    const cls = await ClassSectionModel.findOne({
      id: classSectionId,
      $or: [{ classTeacherId: userId }]
    });
    if (cls) return true;
    const memAlloc = db.subjectAllocations.some((a) => a.teacherId === userId && a.classSectionId === classSectionId);
    if (memAlloc) return true;
    const memClass = db.classSections.some((c) => c.id === classSectionId && c.classTeacherId === userId);
    if (memClass) return true;
    return false;
  };
  app2.get("/api/teacher/students", authMiddleware, requireRole("TEACHER", "CLASS_TEACHER", "ADMIN", "HOD", "ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const user = req.user;
      const rawClassSectionId = req.query.classSectionId;
      const classSectionId = typeof rawClassSectionId === "string" ? rawClassSectionId.trim() : "";
      if (!classSectionId) {
        return res.status(400).json({ success: false, message: "classSectionId is required." });
      }
      if (user.role === "TEACHER" || user.role === "CLASS_TEACHER") {
        const authorized = await isTeacherAllocatedToClass(user.id, user.role, classSectionId);
        if (!authorized) {
          return res.status(403).json({
            success: false,
            message: "403 Forbidden: You can only view students from your assigned classes and sections."
          });
        }
      } else if (user.role === "HOD" && user.departmentId) {
        const cls = await ClassSectionModel.findOne({ id: classSectionId });
        if (cls && cls.departmentId && cls.departmentId !== user.departmentId) {
          return res.status(403).json({
            success: false,
            message: "403 Forbidden: You can only view students from your department."
          });
        }
      }
      let students = await UserModel.find({
        role: "STUDENT",
        classSectionId,
        isActive: { $ne: false }
      }).select("id fullName studentRollNo username email classSectionId className departmentId departmentName createdAt").sort({ studentRollNo: 1, fullName: 1 }).lean();
      if (!students || students.length === 0) {
        const memStudents = db.users.filter((u) => u.role === "STUDENT" && u.classSectionId === classSectionId && u.isActive !== false);
        if (memStudents.length > 0) {
          students = memStudents.map((u) => ({
            id: u.id,
            fullName: u.fullName,
            studentRollNo: u.studentRollNo,
            username: u.username,
            email: u.email,
            classSectionId: u.classSectionId,
            className: u.className,
            departmentId: u.departmentId,
            departmentName: u.departmentName,
            createdAt: u.createdAt
          }));
        }
      }
      return res.json({ success: true, students });
    } catch (error) {
      console.error("Error fetching teacher students:", error);
      return res.status(500).json({ success: false, message: error.message || "Error fetching students" });
    }
  });
  app2.post("/api/teacher/students", authMiddleware, requireRole("TEACHER", "CLASS_TEACHER", "ADMIN", "HOD", "ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const user = req.user;
      let { classSectionId, departmentId, students } = req.body;
      if (!classSectionId) {
        return res.status(400).json({ success: false, message: "Class Section is required." });
      }
      if (user.role === "TEACHER" || user.role === "CLASS_TEACHER") {
        const authorized = await isTeacherAllocatedToClass(user.id, user.role, classSectionId);
        if (!authorized) {
          return res.status(403).json({
            success: false,
            message: "403 Forbidden: You can only add students to your assigned Department, Class and Section."
          });
        }
      }
      const clsDoc = await ClassSectionModel.findOne({ id: classSectionId }).lean() || db.classSections.find((c) => c.id === classSectionId);
      if (!clsDoc) {
        return res.status(404).json({ success: false, message: "Class Section not found." });
      }
      const className = clsDoc.className;
      const deptId = departmentId || clsDoc.departmentId || "";
      let deptName = clsDoc.departmentName || "";
      if (deptId && !deptName) {
        const deptDoc = await DepartmentModel.findOne({ id: deptId }).lean() || db.departments.find((d) => d.id === deptId);
        if (deptDoc) deptName = deptDoc.name;
      }
      const rawList = Array.isArray(students) ? students : req.body.fullName && req.body.studentRollNo ? [{ fullName: req.body.fullName, studentRollNo: req.body.studentRollNo, email: req.body.email, username: req.body.username }] : [];
      if (rawList.length === 0) {
        return res.status(400).json({ success: false, message: "Please provide at least one student with Full Name and Roll Number." });
      }
      const existingInClass = await UserModel.find({ classSectionId, role: "STUDENT", isActive: { $ne: false } }).lean();
      const existingRollSet = new Set(existingInClass.map((s) => (s.studentRollNo || "").trim().toLowerCase()));
      db.users.filter((u) => u.classSectionId === classSectionId && u.role === "STUDENT" && u.isActive !== false).forEach((u) => {
        if (u.studentRollNo) existingRollSet.add(u.studentRollNo.trim().toLowerCase());
      });
      const defaultPasswordHash = await import_bcryptjs2.default.hash("Student@123", 10);
      const createdStudents = [];
      for (let i = 0; i < rawList.length; i++) {
        const entry = rawList[i];
        const fullName = (entry.fullName || "").trim();
        const studentRollNo = (entry.studentRollNo || entry.rollNo || "").trim();
        if (!fullName || !studentRollNo) {
          return res.status(400).json({
            success: false,
            message: `Student #${i + 1} is missing Name or Roll Number.`
          });
        }
        const normalizedRoll = studentRollNo.toLowerCase();
        if (existingRollSet.has(normalizedRoll)) {
          return res.status(400).json({
            success: false,
            message: `Student with Roll Number "${studentRollNo}" already exists in ${className}. Duplicate roll numbers are not allowed.`
          });
        }
        existingRollSet.add(normalizedRoll);
        const timestamp = Date.now();
        const randStr = Math.random().toString(36).substring(2, 6);
        const studentId = `usr_std_${timestamp}_${randStr}`;
        const sanitizedRoll = studentRollNo.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || `stu${timestamp}`;
        const username = entry.username?.trim() || `${sanitizedRoll}_${randStr}`;
        const email = entry.email?.trim() || `${sanitizedRoll}_${randStr}@student.sarwms.edu`;
        const newStudentDoc = new UserModel({
          id: studentId,
          username,
          email,
          fullName,
          role: "STUDENT",
          permissions: [...ROLE_PERMISSIONS.STUDENT],
          departmentId: deptId,
          departmentName: deptName,
          studentRollNo,
          classSectionId,
          className,
          isActive: true,
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          passwordHash: defaultPasswordHash
        });
        await newStudentDoc.save();
        const studentObj = {
          id: studentId,
          username,
          email,
          fullName,
          role: "STUDENT",
          permissions: [...ROLE_PERMISSIONS.STUDENT],
          departmentId: deptId,
          departmentName: deptName,
          studentRollNo,
          classSectionId,
          className,
          isActive: true,
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        const existingMemIdx = db.users.findIndex((u) => u.id === studentId);
        if (existingMemIdx !== -1) {
          db.users[existingMemIdx] = { ...studentObj, passwordHash: defaultPasswordHash };
        } else {
          db.users.push({ ...studentObj, passwordHash: defaultPasswordHash });
        }
        createdStudents.push(studentObj);
      }
      try {
        const totalCount = await UserModel.countDocuments({ classSectionId, role: "STUDENT", isActive: { $ne: false } });
        await ClassSectionModel.findOneAndUpdate({ id: classSectionId }, { studentCount: totalCount });
        const memCls = db.classSections.find((c) => c.id === classSectionId);
        if (memCls) memCls.studentCount = totalCount;
      } catch (cErr) {
      }
      addAuditLog(
        user,
        "STUDENT_ADDED",
        "USER",
        classSectionId,
        void 0,
        `Added ${createdStudents.length} student(s) to ${className} (${createdStudents.map((s) => `${s.fullName} - ${s.studentRollNo}`).join(", ")})`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({
        success: true,
        count: createdStudents.length,
        students: createdStudents,
        message: `Successfully added ${createdStudents.length} student(s) to ${className}.`
      });
    } catch (error) {
      console.error("Error adding students:", error);
      return res.status(500).json({ success: false, message: error.message || "Error adding students" });
    }
  });
  app2.put("/api/teacher/students/:id", authMiddleware, requireRole("TEACHER", "CLASS_TEACHER", "ADMIN", "HOD", "ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const user = req.user;
      const studentId = req.params.id;
      const { fullName, studentRollNo } = req.body;
      if (!fullName || !studentRollNo) {
        return res.status(400).json({ success: false, message: "Full Name and Roll Number are required." });
      }
      const studentDoc = await UserModel.findOne({ id: studentId, role: "STUDENT" });
      if (!studentDoc) {
        return res.status(404).json({ success: false, message: "Student record not found." });
      }
      if (user.role === "TEACHER" || user.role === "CLASS_TEACHER") {
        const authorized = await isTeacherAllocatedToClass(user.id, user.role, studentDoc.classSectionId || "");
        if (!authorized) {
          return res.status(403).json({
            success: false,
            message: "403 Forbidden: You can only edit students in your assigned classes and sections."
          });
        }
      }
      const trimmedRoll = studentRollNo.trim();
      const duplicate = await UserModel.findOne({
        id: { $ne: studentId },
        classSectionId: studentDoc.classSectionId,
        studentRollNo: trimmedRoll,
        role: "STUDENT",
        isActive: { $ne: false }
      });
      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: `Another student with Roll Number "${trimmedRoll}" already exists in this class.`
        });
      }
      const oldName = studentDoc.fullName;
      const oldRoll = studentDoc.studentRollNo;
      studentDoc.fullName = fullName.trim();
      studentDoc.studentRollNo = trimmedRoll;
      await studentDoc.save();
      const memUser = db.users.find((u) => u.id === studentId);
      if (memUser) {
        memUser.fullName = studentDoc.fullName;
        memUser.studentRollNo = studentDoc.studentRollNo;
      }
      try {
        await MarksModel.updateMany(
          { studentId },
          { $set: { studentName: studentDoc.fullName, rollNumber: studentDoc.studentRollNo } }
        );
        await AttendanceModel.updateMany(
          { studentId },
          { $set: { studentName: studentDoc.fullName, studentRollNo: studentDoc.studentRollNo } }
        );
      } catch (syncErr) {
      }
      addAuditLog(
        user,
        "STUDENT_UPDATED",
        "USER",
        studentId,
        `Old: ${oldName} (${oldRoll})`,
        `New: ${studentDoc.fullName} (${studentDoc.studentRollNo})`,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({
        success: true,
        student: studentDoc,
        message: "Student updated successfully."
      });
    } catch (error) {
      console.error("Error updating student:", error);
      return res.status(500).json({ success: false, message: error.message || "Error updating student" });
    }
  });
  app2.delete("/api/teacher/students/:id", authMiddleware, requireRole("TEACHER", "CLASS_TEACHER", "ADMIN", "HOD", "ACADEMIC_INCHARGE"), async (req, res) => {
    try {
      const user = req.user;
      const studentId = req.params.id;
      const studentDoc = await UserModel.findOne({ id: studentId, role: "STUDENT" });
      if (!studentDoc) {
        return res.status(404).json({ success: false, message: "Student record not found." });
      }
      if (user.role === "TEACHER" || user.role === "CLASS_TEACHER") {
        const authorized = await isTeacherAllocatedToClass(user.id, user.role, studentDoc.classSectionId || "");
        if (!authorized) {
          return res.status(403).json({
            success: false,
            message: "403 Forbidden: You can only remove students from your assigned classes and sections."
          });
        }
      }
      const classSectionId = studentDoc.classSectionId;
      const studentName = studentDoc.fullName;
      const studentRollNo = studentDoc.studentRollNo;
      await UserModel.deleteOne({ id: studentId });
      const memIdx = db.users.findIndex((u) => u.id === studentId);
      if (memIdx !== -1) db.users.splice(memIdx, 1);
      if (classSectionId) {
        try {
          const totalCount = await UserModel.countDocuments({ classSectionId, role: "STUDENT", isActive: { $ne: false } });
          await ClassSectionModel.findOneAndUpdate({ id: classSectionId }, { studentCount: totalCount });
          const memCls = db.classSections.find((c) => c.id === classSectionId);
          if (memCls) memCls.studentCount = totalCount;
        } catch (cErr) {
        }
      }
      addAuditLog(
        user,
        "STUDENT_DELETED",
        "USER",
        studentId,
        `${studentName} (${studentRollNo})`,
        void 0,
        req.ip || "127.0.0.1",
        req.headers["user-agent"] || "Browser"
      );
      return res.json({ success: true, message: `Student ${studentName} removed successfully.` });
    } catch (error) {
      console.error("Error deleting student:", error);
      return res.status(500).json({ success: false, message: error.message || "Error deleting student" });
    }
  });
  app2.get("/api/marks/students", authMiddleware, requireRole("TEACHER", "ADMIN", "HOD", "ACADEMIC_INCHARGE", "CLASS_TEACHER"), async (req, res) => {
    try {
      const rawClassSectionId = req.query.classSectionId;
      const classSectionId = typeof rawClassSectionId === "string" ? rawClassSectionId.trim() : "";
      if (!classSectionId) return res.status(400).json({ success: false, message: "classSectionId is required" });
      let students = await UserModel.find({
        role: "STUDENT",
        classSectionId,
        isActive: { $ne: false }
      }).select("id fullName studentRollNo classSectionId className departmentId").sort({ studentRollNo: 1, fullName: 1 }).lean();
      if (!students || students.length === 0) {
        const memStudents = db.users.filter((u) => u.role === "STUDENT" && u.classSectionId === classSectionId && u.isActive !== false);
        if (memStudents.length > 0) {
          students = memStudents.map((u) => ({
            id: u.id,
            fullName: u.fullName,
            studentRollNo: u.studentRollNo,
            classSectionId: u.classSectionId,
            className: u.className,
            departmentId: u.departmentId
          }));
        }
      }
      return res.json({ success: true, students });
    } catch (error) {
      console.error("Error fetching students for marks:", error);
      return res.status(500).json({ success: false, message: error.message || "Error fetching students" });
    }
  });
  app2.post("/api/marks", authMiddleware, requireRole("TEACHER", "ADMIN", "HOD", "ACADEMIC_INCHARGE", "CLASS_TEACHER"), async (req, res) => {
    try {
      const user = req.user;
      const entriesToProcess = Array.isArray(req.body) ? req.body : Array.isArray(req.body?.marks) ? req.body.marks : [req.body];
      if (!entriesToProcess || entriesToProcess.length === 0 || !entriesToProcess[0]) {
        return res.status(400).json({ success: false, message: "Missing marks data" });
      }
      const savedRecords = [];
      for (const entry of entriesToProcess) {
        const {
          studentId,
          studentName,
          rollNumber,
          subjectId,
          subjectName,
          classSectionId,
          className,
          departmentId,
          classId,
          sectionId,
          internalMarks,
          academicYear
        } = entry;
        if (!studentId || !subjectId) {
          continue;
        }
        const targetClassSectionId = classSectionId || classId || "";
        if (user.role === "TEACHER" || user.role === "CLASS_TEACHER") {
          const isAllocated = await TeacherAssignmentModel.exists({ teacherId: user.id, subjectId }) || await SubjectModel.exists({ id: subjectId, assignedTeacherId: user.id }) || targetClassSectionId && await ClassSectionModel.exists({ id: targetClassSectionId, classTeacherId: user.id }) || db.subjectAllocations.some((a) => a.teacherId === user.id && a.subjectId === subjectId) || targetClassSectionId && db.classSections.some((c) => c.id === targetClassSectionId && c.classTeacherId === user.id);
          if (!isAllocated) {
            return res.status(403).json({ success: false, message: `You are not assigned to subject ${subjectId}` });
          }
        }
        let finalSubjectName = subjectName;
        let finalDepartmentId = departmentId;
        if (!finalSubjectName || !finalDepartmentId) {
          const sbj = await SubjectModel.findOne({ id: subjectId }).lean() || db.subjects.find((s) => s.id === subjectId);
          if (sbj) {
            finalSubjectName = finalSubjectName || sbj.name;
            finalDepartmentId = finalDepartmentId || sbj.departmentId;
          }
        }
        let finalClassName = className;
        let finalSectionId = sectionId;
        let finalClassId = classId || targetClassSectionId;
        if (targetClassSectionId) {
          const cls = await ClassSectionModel.findOne({ id: targetClassSectionId }).lean() || db.classSections.find((c) => c.id === targetClassSectionId);
          if (cls) {
            finalClassName = finalClassName || cls.className;
            finalDepartmentId = finalDepartmentId || cls.departmentId;
            finalSectionId = finalSectionId || cls.section;
            finalClassId = finalClassId || cls.id;
          }
        }
        let finalStudentName = studentName;
        let finalRollNumber = rollNumber;
        if (!finalStudentName || !finalRollNumber) {
          const std = await UserModel.findOne({ id: studentId }).lean() || db.users.find((u) => u.id === studentId);
          if (std) {
            finalStudentName = finalStudentName || std.fullName;
            finalRollNumber = finalRollNumber || std.studentRollNo || "N/A";
          }
        }
        const safeInternal = Math.max(0, Math.min(20, Number(internalMarks) || 0));
        const totalMarks = safeInternal;
        const recordData = {
          studentId,
          studentName: finalStudentName || "Unknown Student",
          rollNumber: finalRollNumber || "N/A",
          subjectId,
          subjectName: finalSubjectName || "Subject",
          classSectionId: targetClassSectionId,
          className: finalClassName || "Class Section",
          departmentId: finalDepartmentId || user.departmentId || "",
          classId: finalClassId || "",
          sectionId: finalSectionId || "",
          teacherId: user.id,
          teacherName: user.fullName || user.username,
          internalMarks: safeInternal,
          totalMarks,
          academicYear: academicYear || "2025-2026"
        };
        const existingRecord = await MarksModel.findOne({ studentId, subjectId });
        let savedRecord;
        if (existingRecord) {
          let history = existingRecord.history || [];
          if (existingRecord.internalMarks !== recordData.internalMarks) {
            history.push({
              internalMarks: recordData.internalMarks,
              totalMarks: recordData.totalMarks,
              updatedAt: /* @__PURE__ */ new Date(),
              updatedBy: user.fullName || user.username || user.id
            });
          }
          recordData.history = history;
          savedRecord = await MarksModel.findOneAndUpdate(
            { studentId, subjectId },
            { $set: recordData },
            { new: true, upsert: true }
          );
          addAuditLog(user, "MARKS_UPDATED", "MARKS", String(savedRecord?._id), void 0, `Updated marks for ${finalStudentName} in ${finalSubjectName}`, req.ip || "127.0.0.1", req.headers["user-agent"] || "Browser");
        } else {
          recordData.history = [{
            internalMarks: recordData.internalMarks,
            totalMarks: recordData.totalMarks,
            updatedAt: /* @__PURE__ */ new Date(),
            updatedBy: user.fullName || user.username || user.id
          }];
          const newRecord = new MarksModel(recordData);
          savedRecord = await newRecord.save();
          addAuditLog(user, "MARKS_CREATED", "MARKS", String(savedRecord._id), void 0, `Created marks for ${finalStudentName} in ${finalSubjectName}`, req.ip || "127.0.0.1", req.headers["user-agent"] || "Browser");
        }
        if (savedRecord) {
          savedRecords.push(savedRecord);
        }
      }
      const isSingle = !Array.isArray(req.body) && !Array.isArray(req.body?.marks);
      return res.json({
        success: true,
        message: savedRecords.length > 1 ? `Successfully saved marks for ${savedRecords.length} students` : "Marks saved successfully",
        marks: isSingle ? savedRecords[0] : savedRecords,
        count: savedRecords.length
      });
    } catch (error) {
      console.error("Error saving marks:", error);
      return res.status(500).json({ success: false, message: error.message || "Failed to save marks in MongoDB" });
    }
  });
  app2.delete("/api/marks", authMiddleware, requireRole("TEACHER", "ADMIN", "HOD", "ACADEMIC_INCHARGE", "CLASS_TEACHER"), async (req, res) => {
    try {
      const studentId = String(req.query.studentId || "");
      const subjectId = String(req.query.subjectId || "");
      const user = req.user;
      if (!studentId || !subjectId) {
        return res.status(400).json({ success: false, message: "Missing required query parameters (studentId, subjectId)" });
      }
      const existingRecord = await MarksModel.findOne({ studentId, subjectId });
      if (!existingRecord) {
        return res.json({ success: true, message: "Marks record already deleted or not found" });
      }
      if (user.role === "TEACHER" || user.role === "CLASS_TEACHER") {
        const isAllocated = await TeacherAssignmentModel.exists({ teacherId: user.id, subjectId }) || await SubjectModel.exists({ id: subjectId, assignedTeacherId: user.id }) || existingRecord.classSectionId && await ClassSectionModel.exists({ id: existingRecord.classSectionId, classTeacherId: user.id }) || db.subjectAllocations.some((a) => a.teacherId === user.id && a.subjectId === subjectId);
        if (!isAllocated && user.role !== "ADMIN" && user.role !== "HOD") {
          return res.status(403).json({ success: false, message: "You are not assigned to this subject" });
        }
      }
      await MarksModel.findOneAndDelete({ studentId, subjectId });
      addAuditLog(user, "MARKS_DELETED", "MARKS", String(existingRecord._id), void 0, `Deleted marks for student ${studentId} in ${subjectId}`, req.ip || "127.0.0.1", req.headers["user-agent"] || "Browser");
      return res.json({ success: true, message: "Marks record deleted successfully" });
    } catch (error) {
      console.error("Error deleting marks:", error);
      return res.status(500).json({ success: false, message: error.message || "Failed to delete marks" });
    }
  });
  app2.get("/api/v2/teaching-plans", authMiddleware, async (req, res) => {
    try {
      const { subjectId, classSectionId, teacherId } = req.query;
      const user = req.user;
      const query = {};
      if (subjectId) query.subjectId = subjectId;
      if (classSectionId) query.classSectionId = classSectionId;
      if (user.role === "TEACHER" || user.role === "CLASS_TEACHER") {
        query.teacherId = user.id;
      } else if (teacherId) {
        query.teacherId = teacherId;
      }
      const plans = await TeachingPlanModel.find(query).sort({ date: 1 }).lean();
      return res.json({ success: true, plans });
    } catch (err) {
      console.error("Error fetching teaching plans:", err);
      return res.status(500).json({ success: false, message: "Failed to fetch teaching plans" });
    }
  });
  app2.post("/api/v2/teaching-plans", authMiddleware, requireRole("TEACHER", "CLASS_TEACHER"), async (req, res) => {
    try {
      const { id, subjectId, subjectName, classSectionId, className, date, topic, activity, status, executionDate, remarks } = req.body;
      const user = req.user;
      const assignment = await TeacherAssignmentModel.findOne({ teacherId: user.id, subjectId, classSectionId });
      if (!assignment) {
        return res.status(403).json({ success: false, message: "You are not assigned to this subject/class section" });
      }
      if (id) {
        const plan = await TeachingPlanModel.findOneAndUpdate(
          { _id: id, teacherId: user.id },
          { date, topic, activity, status, executionDate, remarks },
          { new: true }
        );
        if (!plan) return res.status(404).json({ success: false, message: "Plan not found or unauthorized" });
        addAuditLog(user, "TEACHING_PLAN_UPDATED", "TEACHING_PLAN", plan._id.toString(), void 0, `Updated teaching plan for ${subjectName} in ${className}`, req.ip || "127.0.0.1", req.headers["user-agent"] || "Browser");
        return res.json({ success: true, plan });
      } else {
        const newPlan = new TeachingPlanModel({
          teacherId: user.id,
          subjectId,
          subjectName,
          classSectionId,
          className,
          date,
          topic,
          activity,
          status: status || "Pending",
          executionDate,
          remarks
        });
        const savedPlan = await newPlan.save();
        addAuditLog(user, "TEACHING_PLAN_CREATED", "TEACHING_PLAN", savedPlan._id.toString(), void 0, `Created teaching plan for ${subjectName} in ${className}`, req.ip || "127.0.0.1", req.headers["user-agent"] || "Browser");
        return res.json({ success: true, plan: savedPlan });
      }
    } catch (err) {
      console.error("Error saving teaching plan:", err);
      return res.status(500).json({ success: false, message: "Failed to save teaching plan" });
    }
  });
  app2.delete("/api/v2/teaching-plans/:id", authMiddleware, requireRole("TEACHER", "ADMIN", "CLASS_TEACHER"), async (req, res) => {
    try {
      const planId = req.params.id;
      const user = req.user;
      const query = { _id: planId };
      if (user.role === "TEACHER" || user.role === "CLASS_TEACHER") {
        query.teacherId = user.id;
      }
      const deletedPlan = await TeachingPlanModel.findOneAndDelete(query);
      if (!deletedPlan) {
        return res.status(404).json({ success: false, message: "Plan not found or unauthorized" });
      }
      addAuditLog(user, "TEACHING_PLAN_DELETED", "TEACHING_PLAN", planId, void 0, `Deleted teaching plan`, req.ip || "127.0.0.1", req.headers["user-agent"] || "Browser");
      return res.json({ success: true, message: "Teaching plan deleted" });
    } catch (err) {
      console.error("Error deleting teaching plan:", err);
      return res.status(500).json({ success: false, message: "Failed to delete teaching plan" });
    }
  });
  app2.all("/api/*", (req, res) => {
    return res.status(404).json({
      success: false,
      message: `API endpoint ${req.method} ${req.originalUrl} not found.`
    });
  });
  app2.use((err, req, res, next) => {
    console.error("Express Global API Error:", err);
    if (res.headersSent) {
      return next(err);
    }
    return res.status(err?.status || 500).json({
      success: false,
      message: err?.message || "An internal server error occurred."
    });
  });
  return app2;
}
var app = createApp();
var app_default = app;

// src/server/vercelHandler.ts
async function handler(req, res) {
  try {
    await connectToDatabase();
  } catch (err) {
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        success: false,
        message: "Unable to connect to database."
      })
    );
    return;
  }
  await new Promise((resolve) => {
    const done = () => {
      res.removeListener("finish", done);
      res.removeListener("close", done);
      res.removeListener("error", done);
      resolve();
    };
    res.once("finish", done);
    res.once("close", done);
    res.once("error", done);
    app_default(req, res);
  });
}
//# sourceMappingURL=_server.cjs.map
