# MongoDB Atlas Migration Analysis & Implementation Report

**Project:** SARWMS (Student Academic Record & Workflow Management System)  
**Stack:** React 19 + TypeScript + Vite + Tailwind CSS | Node.js + Express + Mongoose (MERN)  
**Date of Analysis:** November 2026  
**Target Environment:** MongoDB Atlas (Cloud)  

---

## Executive Summary

This report provides a comprehensive technical audit of the MongoDB configuration and data layer across the SARWMS project. The objective is to evaluate readiness and outline the migration from the current local MongoDB instance (`mongodb://localhost:27017/sarwms`) to **MongoDB Atlas Cloud**.

### Key Architectural Findings:
1. **ODM & Driver:** The project uniformly uses **Mongoose (v9.9.3)** as its Object Document Mapper. The native `mongodb` driver is installed as a transitive dependency of Mongoose and is not called directly in application code.
2. **Data Layer Architecture:** The application does not maintain decoupled `controllers/` or `services/` directories; instead, **all database interactions and business logic reside directly in the monolithic `server.ts` (~7,837 lines)** and support modules (`src/server/mongoose.ts`, `src/server/auth.ts`, and `src/server/db.ts`).
3. **Hybrid In-Memory & MongoDB Persistence:** SARWMS implements a hybrid fallback mechanism. If MongoDB is unreachable, the system catches the error in `src/server/mongoose.ts` and falls back to an in-memory store (`dbStore` in `src/server/db.ts`). Several legacy endpoints continue to interact exclusively with this in-memory store, while 21 collections have dedicated Mongoose models.
4. **Current Local Data Footprint:** An active inspection of the local database `sarwms` revealed **41 total documents** across 5 populated collections (`users`: 9, `classsections`: 3, `subjects`: 7, `teacherassignments`: 6, `academiccalendarevents`: 16). The remaining 16 collections currently contain 0 documents.
5. **Hardcoded Scripts:** 10 standalone maintenance, seed, and diagnostic scripts in the root directory hardcode `127.0.0.1:27017` and bypass `.env`.

---

## 1. Current MongoDB Local Database Connection Configuration

### Configuration Details

| Parameter | Configuration Value | Defined In |
| :--- | :--- | :--- |
| **Connection String** | `mongodb://localhost:27017/sarwms` | `.env` (Line 15) |
| **Fallback URI** | `mongodb://localhost:27017/sarwms` | `src/server/mongoose.ts` (Line 13) |
| **Target Database Name** | `sarwms` | Appended in URI path |
| **Host & Port** | `localhost` / `127.0.0.1`, Port `27017` | Local default loopback |
| **Local Service Name** | `MongoDB Server (MongoDB)` | Windows Service (Active / Running) |
| **Connection Options** | *None specified* (uses Mongoose 9 defaults) | `mongoose.connect(MONGODB_URI)` |
| **Connection Timing** | Initialized at server startup (`server.ts` line 7830) | `await connectToDatabase()` |
| **Secondary Call** | Dynamic re-seed fallback (`server.ts` line 3486) | In `/api/academic-calendar` route |

### Connection Code snippet (`src/server/mongoose.ts`)

```typescript
// src/server/mongoose.ts (Lines 11-19, 390-392)
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sarwms';

export async function connectToDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log(`Successfully connected to MongoDB at ${MONGODB_URI}`);
    // Auto-seeding routines...
  } catch (error) {
    console.warn('Notice: Could not connect to MongoDB, running with in-memory store:', error);
  }
}
```

---

## 2. All MongoDB Connection Files & Connection Strings

The following table catalogs every file in the repository that initiates a MongoDB connection or specifies a connection string:

| File Path | Line(s) | Connection String / Method | Description / Role |
| :--- | :--- | :--- | :--- |
| `.env` | Line 15 | `MONGODB_URI="mongodb://localhost:27017/sarwms"` | Primary runtime environment variable loaded by `dotenv` |
| `.env.example` | Missing | *Not present* | **Gap:** Needs `MONGODB_URI` placeholder for template parity |
| `src/server/mongoose.ts` | Line 13, 17 | `process.env.MONGODB_URI \|\| 'mongodb://localhost:27017/sarwms'` <br> `await mongoose.connect(MONGODB_URI)` | Core application database connection & baseline auto-seeder |
| `server.ts` | Line 7830 | `await connectToDatabase()` | Server entry point; triggers database initialization before Express starts listening |
| `server.ts` | Line 3486 | `await connectToDatabase()` | Triggered in `/api/academic-calendar` if collections are empty |
| `check_data.cjs` | Line 4 | `mongoose.connect('mongodb://127.0.0.1:27017/sarwms')` | Diagnostic script checking student records and timetables |
| `check_class_assignments.cjs` | Line 4 | `mongoose.connect('mongodb://127.0.0.1:27017/academic_erp')` | **Anomaly:** Queries outdated `academic_erp` database name |
| `fix-admin.cjs` | Line 2 | `mongoose.connect('mongodb://localhost:27017/sarwms')` | Direct update script setting `isActive: true` on Admin user |
| `fix-admin.js` | Line 2 | `mongoose.connect('mongodb://localhost:27017/sarwms')` | Duplicate ES module variant of `fix-admin.cjs` |
| `fix-student.cjs` | Line 5 | `mongoose.connect('mongodb://127.0.0.1:27017/sarwms')` | Data fix script assigning students missing `classSectionId` |
| `fix.cjs` | Line 4 | `mongoose.connect('mongodb://127.0.0.1:27017/sarwms')` | Diagnostic script updating class teacher assignments |
| `fix.js` | Line 1 | `mongoose.connect('mongodb://127.0.0.1:27017/sarwms')` | Minified variant of `fix.cjs` |
| `fix2.cjs` | Line 3 | `mongoose.connect('mongodb://127.0.0.1:27017/sarwms')` | Diagnostic script patching class teacher IDs |
| `seed_students.cjs` | Line 25 | `mongoose.connect('mongodb://127.0.0.1:27017/sarwms')` | Manual seed script generating 3 BCA student accounts |
| `test.ts` | Line 5 | `mongoose.connect('mongodb://127.0.0.1:27017/sarwms')` | Standalone TypeScript test script verifying Marks model save |

---

## 3. Mongoose Models & Schemas

The SARWMS backend defines **21 Mongoose models** distributed across **17 schema files** located in `src/server/models/`:

| # | Model Identifier | Collection Name | Source File | Key Schema Fields | Indexes & Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `UserModel` | `users` | `User.ts` | `id`, `username`, `email`, `fullName`, `role`, `departmentId`, `classSectionId`, `studentRollNo`, `studentRoles`, `passwordHash`, `isActive`, `lastLogin` | `id` (unique), `username` (unique), `email` (unique) |
| 2 | `DepartmentModel` | `departments` | `Department.ts` | `id`, `code`, `name`, `hodId`, `hodName`, `teacherCount`, `studentCount`, `isActive` | `id` (unique), `code` (unique) |
| 3 | `ClassSectionModel` | `classsections` | `ClassSection.ts` | `id`, `programId`, `programName`, `departmentId`, `departmentName`, `semesterNumber`, `section`, `className`, `classTeacherId`, `classTeacherName`, `studentCount` | `id` (unique, indexed) |
| 4 | `SubjectModel` | `subjects` | `Subject.ts` | `id`, `name`, `code`, `departmentId`, `departmentName`, `classSectionId`, `className`, `subjectType`, `status`, `credits`, `lectureHoursPerWeek`, `assignedTeacherId` | `id` (unique) |
| 5 | `TeacherAssignmentModel` | `teacherassignments` | `TeacherAssignment.ts` | `id`, `subjectId`, `subjectName`, `subjectCode`, `teacherId`, `teacherName`, `classSectionId`, `className`, `departmentId`, `assignedHours`, `academicYear` | `id` (unique) |
| 6 | `TimetableModel` | `timetables` | `Timetable.ts` | `id`, `departmentId`, `departmentName`, `day`, `timeSlot`, `startTime`, `endTime`, `classSectionId`, `className`, `subjectId`, `teacherId`, `roomNo`, `status` | `id` (unique) |
| 7 | `AttendanceModel` | `attendances` | `Attendance.ts` | `id`, `timetableEntryId`, `lectureDate`, `classSectionId`, `className`, `subjectId`, `subjectName`, `teacherId`, `studentId`, `studentRollNo`, `status`, `recordedAt` | Compound unique index: `{ subjectId: 1, classSectionId: 1, lectureDate: 1, studentId: 1 }`; query indexes on `classSectionId`, `teacherId`, `lectureDate` |
| 8 | `MarksModel` | `marks` | `Marks.ts` | `studentId`, `studentName`, `rollNumber`, `subjectId`, `subjectName`, `classSectionId`, `className`, `teacherId`, `internalMarks`, `totalMarks`, `academicYear`, `history` | Compound unique index: `{ studentId: 1, subjectId: 1 }` |
| 9 | `AssignmentModel` | `assignments` | `Assignment.ts` | `id`, `title`, `description`, `subjectId`, `classSectionId`, `teacherId`, `assignmentType`, `startDate`, `deadline`, `totalPoints`, `status` | `id` (unique) |
| 10 | `OnlineTestModel` | `onlinetests` | `OnlineTest.ts` | `id`, `title`, `subjectId`, `classSectionId`, `teacherId`, `testDate`, `durationMinutes`, `maxMarks`, `negativeMarks`, `isPublished`, `questions` (subdocs) | `id` (unique) |
| 11 | `TestAttemptModel` | `testattempts` | `TestAttempt.ts` | `id`, `testId`, `studentId`, `studentName`, `studentRollNo`, `startTime`, `endTime`, `status`, `answers` (subdocs), `marksObtained`, `totalMarks` | `id` (unique) |
| 12 | `AcademicCalendarEventModel` | `academiccalendarevents` | `AcademicCalendarEvent.ts` | `id`, `academicYear`, `title`, `eventType`, `startDate`, `endDate`, `description`, `programName`, `departmentId`, `status`, `createdBy` | `id` (unique); compound indexes: `{ academicYear: 1, startDate: 1 }`, `{ departmentId: 1, academicYear: 1 }` |
| 13 | `PerformanceAppraisalModel` | `performanceappraisals` | `PerformanceAppraisal.ts` | `id`, `teacherId`, `teacherName`, `departmentId`, `academicYear`, `categoryICourses`, `categoryIExamDuties`, `categoryIIActivities`, `categoryIIIActivities`, `totalApiScore`, `verification` | Compound unique index: `{ teacherId: 1, academicYear: 1 }`; `{ departmentId: 1, academicYear: 1 }` |
| 14 | `StudentRoleAssignmentModel` | `studentroleassignments` | `StudentRoleAssignment.ts` | `id`, `studentId`, `studentName`, `studentRollNo`, `departmentId`, `classSectionId`, `role` (`CR`, `ACTIVITY_INCHARGE`, `PROGRAM_COORDINATOR`), `academicYear`, `status` | Compound unique: `{ studentId: 1, role: 1, academicYear: 1, status: 1 }`; `{ classSectionId: 1, role: 1 }` |
| 15 | `CRBroadcastModel` | `crbroadcasts` | `StudentRoleAssignment.ts` | `id`, `classSectionId`, `className`, `authorId`, `authorName`, `authorRollNo`, `title`, `message`, `priority`, `category` | `id` (unique, indexed), `classSectionId` (indexed) |
| 16 | `CREscalationModel` | `crescalations` | `StudentRoleAssignment.ts` | `id`, `classSectionId`, `className`, `studentId`, `studentName`, `issueType`, `title`, `description`, `status`, `teacherRemarks`, `resolvedAt` | `id` (unique, indexed), `classSectionId` (indexed), `status` (indexed) |
| 17 | `ActivityProposalModel` | `activityproposals` | `StudentRoleAssignment.ts` | `id`, `studentId`, `departmentId`, `title`, `activityType`, `tentativeDate`, `venue`, `expectedParticipants`, `description`, `volunteers`, `status` | `id` (unique, indexed), `studentId` (indexed), `departmentId` (indexed) |
| 18 | `StudyGroupModel` | `studygroups` | `StudentRoleAssignment.ts` | `id`, `studentId`, `departmentId`, `programName`, `semester`, `subjectName`, `groupTitle`, `meetingSchedule`, `peerTutorName`, `membersCount`, `objective` | `id` (unique, indexed), `studentId` (indexed), `departmentId` (indexed) |
| 19 | `TeacherRoleAssignmentModel` | `teacherroleassignments` | `TeacherRoleAssignment.ts` | `id`, `teacherId`, `teacherName`, `teacherType`, `departmentId`, `roleName`, `academicYear`, `status`, `isActive` | Compound unique: `{ teacherId: 1, roleName: 1, academicYear: 1, status: 1 }`; `{ departmentId: 1, teacherType: 1 }` |
| 20 | `TeachingPlanModel` | `teachingplans` | `TeachingPlan.ts` | `teacherId`, `subjectId`, `classSectionId`, `date`, `topic`, `activity`, `status`, `executionDate`, `remarks` | Compound: `{ teacherId: 1, date: -1 }`, `{ classSectionId: 1, subjectId: 1 }` |
| 21 | `SyllabusModel` | `syllabuses` | `Syllabus.ts` | `id`, `title`, `description`, `course`, `semester`, `section`, `subjectId`, `fileName`, `fileUrl`, `uploadedByTeacherId` | `id` (unique) |

---

## 4. Database-Related Routes, Controllers, and Services

All API endpoints are implemented directly inside `server.ts` using Express routing. Middleware (`authMiddleware`, `requireRole`) protects routes via session JWT verification.

```
       [ HTTP Client: React Vite Frontend ]
                         │
                         ▼
        [ Express Server: server.ts (Port 3000) ]
                         │
       ┌─────────────────┴─────────────────┐
       ▼                                   ▼
[ Mongoose ODM Models ]            [ In-Memory Store: db.ts ]
(21 Models -> MongoDB)             (Fallback & unmigrated entities)
       │                                   │
       ▼                                   ▼
[ MongoDB Database: sarwms ]       [ In-Memory RAM Container ]
```

### Complete Endpoint & Database Dependency Mapping

#### 1. Authentication & User Management
- `POST /api/auth/login` — Queries `UserModel.findOne()`, falls back to `db.users`, queries `StudentRoleAssignmentModel` and `TeacherRoleAssignmentModel`.
- `GET /api/auth/me` — Reads `UserModel` or `db.users` to re-verify session identity and scopes.
- `POST /api/auth/logout` — Clears HTTP-only cookies and in-memory session markers.
- `POST /api/auth/forgot-password` & `POST /api/auth/reset-password` — Updates password hashes in `UserModel` and `db.users`.
- `POST /api/auth/register-student` — Creates new student in `UserModel` and updates counts in `ClassSectionModel` & `DepartmentModel`.
- `GET /api/users` — Queries `UserModel.find()` with role filtering, falls back to `db.users`.
- `POST /api/users` — Creates new administrative/teaching/student user in `UserModel` and pushes to `db.users`.
- `PATCH /api/users/:id` & `DELETE /api/users/:id` — Modifies or removes user in `UserModel` and `db.users`.
- `POST /api/auth/impersonate` & `POST /api/auth/stop-impersonate` — Scopes temporary authentication token against `UserModel`.

#### 2. Academic Hierarchy (Departments, Classes, Programs)
- `GET /api/public/departments` & `GET /api/departments` — Queries `DepartmentModel.find()`, falls back to `db.departments`.
- `POST /api/departments` & `DELETE /api/departments/:id` — Persists or deletes department in `DepartmentModel`.
- `GET /api/public/classes` & `GET /api/classes` — Queries `ClassSectionModel.find()`, falls back to `db.classSections`.
- `POST /api/classes`, `PUT /api/classes/:id`, `DELETE /api/classes/:id` — Manages class sections in `ClassSectionModel`.
- `POST /api/classes/:id/assign-teacher` — Updates `classTeacherId` and `classTeacherName` in `ClassSectionModel`.
- `GET /api/programs` & `POST /api/programs` — Operates on in-memory `db.programs` (candidate for future MongoDB migration).
- `GET /api/academic-years`, `POST /api/academic-years/:id/close`, `POST /api/academic-years/:id/reopen` — Operates on in-memory `db.academicYears`.

#### 3. Subjects & Faculty Allocations
- `GET /api/subjects` — Queries `SubjectModel.find()`, falls back to `db.subjects`.
- `POST /api/subjects`, `PUT /api/subjects/:id`, `DELETE /api/subjects/:id`, `PATCH /api/subjects/:id/status` — Persists in `SubjectModel`.
- `POST /api/subjects/:id/assign-teacher` & `POST /api/subjects/assign-teacher` — Creates `TeacherAssignmentModel` and updates `SubjectModel.assignedTeacherId`.
- `DELETE /api/subjects/:id/assign-teacher` — Deletes allocations from `TeacherAssignmentModel` and unsets teacher fields in `SubjectModel`.
- `GET /api/subjects/allocations` & `GET /api/teacher-assignments` — Queries `TeacherAssignmentModel.find()`, supplements from `SubjectModel`.
- `POST /api/teacher-assignments` & `DELETE /api/teacher-assignments/:id` — Manages records in `TeacherAssignmentModel`.

#### 4. Attendance Management
- `GET /api/attendance` — Queries `AttendanceModel.find(query)` with role filtering (Student, Teacher, Class Teacher, HOD, Admin); falls back to `db.attendanceRecords`.
- `POST /api/attendance` — Performs bulk upsert/save into `AttendanceModel` keyed by `{ subjectId, classSectionId, lectureDate, studentId }`.
- `GET /api/attendance/stats` — Runs aggregation over `AttendanceModel` to calculate lecture percentages per student.
- `POST /api/attendance/correction-request` — Operates on `db.attendanceCorrectionRequests`.
- `GET /api/attendance/correction-requests` & `PATCH /api/attendance/correction-requests/:id/approve` — Updates status in `AttendanceModel` upon approval.

#### 5. Internal Marks & Grading
- `GET /api/marks` — Queries `MarksModel.find({ subjectId, classSectionId })` and returns student marks.
- `GET /api/marks/students` — Queries `UserModel.find({ classSectionId, role: 'STUDENT' })` to build grade sheets.
- `POST /api/marks` — Performs atomic upserts into `MarksModel` with audit history.
- `DELETE /api/marks` — Removes marks records from `MarksModel`.

#### 6. Online Tests & Assessments
- `GET /api/class-tests` — Queries `OnlineTestModel.find()` and `TestAttemptModel.find()`.
- `POST /api/class-tests`, `GET /api/class-tests/:id`, `PUT /api/class-tests/:id` — Creates and manages tests in `OnlineTestModel`.
- `POST /api/class-tests/:id/start` & `POST /api/class-tests/:id/submit` — Records student test submissions in `TestAttemptModel`.
- `GET /api/class-tests/:id/results` — Fetches graded submissions from `TestAttemptModel`.

#### 7. Academic Calendar
- `GET /api/academic-calendar` — Queries `AcademicCalendarEventModel.find().sort({ startDate: 1 })`.
- `GET /api/academic-calendar/:id` — Queries single event from `AcademicCalendarEventModel`.
- `POST /api/academic-calendar`, `PUT /api/academic-calendar/:id`, `DELETE /api/academic-calendar/:id` — Manages calendar events in MongoDB.
- `POST /api/academic-calendar/seed-2026-2027` — Triggers automated re-seeding of standard academic calendar milestones.

#### 8. Performance Appraisal (PBAS)
- `GET /api/pbas/years` — Queries distinct academic years in `PerformanceAppraisalModel`.
- `GET /api/pbas/my-record` — Retrieves teacher appraisal from `PerformanceAppraisalModel` and computes API scores.
- `POST /api/pbas/save` & `POST /api/pbas/submit` — Persists Category I, II, III metrics and evidence documents in `PerformanceAppraisalModel`.
- `GET /api/pbas/class-teacher/sub-teachers` — Joins `ClassSectionModel`, `TeacherAssignmentModel`, and `PerformanceAppraisalModel`.
- `GET /api/pbas/class-teacher/appraisal/:id` & `POST /api/pbas/class-teacher/verify` — Class teacher / Admin verification and approval.

#### 9. Student Special Roles & Governance
- `GET /api/student-roles/my-roles` & `GET /api/student-roles/assignments` — Queries `StudentRoleAssignmentModel`.
- `GET /api/student-roles/eligible-students` — Queries `UserModel` for student eligibility.
- `POST /api/student-roles/assign` & `DELETE /api/student-roles/:id` — Modifies `StudentRoleAssignmentModel` and updates `UserModel.studentRoles`.
- `POST /api/student-roles/cr/broadcast` & `GET /api/student-roles/cr/broadcasts` — Manages broadcasts in `CRBroadcastModel`.
- `POST /api/student-roles/cr/escalate`, `GET /api/student-roles/cr/escalations`, `PUT /api/student-roles/cr/escalations/:id/respond` — Manages issues in `CREscalationModel`.
- `POST /api/student-roles/activity-incharge/proposals` & `GET /api/student-roles/activity-incharge/proposals` — Manages proposals in `ActivityProposalModel`.
- `POST /api/student-roles/program-coordinator/study-groups` & `GET /api/student-roles/program-coordinator/study-groups` — Manages groups in `StudyGroupModel`.

#### 10. Teacher Special Roles
- `GET /api/teacher-roles/assignments`, `GET /api/teacher-roles/my-roles`, `POST /api/teacher-roles/assign`, `PUT /api/teacher-roles/:id`, `DELETE /api/teacher-roles/:id` — Manages faculty designations in `TeacherRoleAssignmentModel`.

#### 11. Teaching Plans (v2) & Syllabus
- `GET /api/v2/teaching-plans`, `POST /api/v2/teaching-plans`, `DELETE /api/v2/teaching-plans/:id` — Persists lesson plans in `TeachingPlanModel`.
- `POST /api/syllabus` — Uploads PDF via Multer to disk (`/uploads/syllabus/`) and saves metadata to `SyllabusModel`.
- `GET /api/syllabus`, `GET /api/syllabus/student`, `DELETE /api/syllabus/:id` — Queries and deletes records in `SyllabusModel`.

#### 12. In-Memory Entities (Operating on `src/server/db.ts`)
- `GET /api/materials`, `POST /api/materials`, `DELETE /api/materials/:id` — `db.studyMaterials`
- `GET /api/notices`, `POST /api/notices`, `DELETE /api/notices/:id` — `db.notices`
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all` — `db.notifications`
- `GET /api/tasks`, `POST /api/tasks`, `PATCH /api/tasks/:id/status` — `db.tasks`
- `GET /api/teacher-requirements`, `POST /api/teacher-requirements` — `db.teacherRequirements`
- `GET /api/user-role-scopes`, `POST /api/user-role-scopes` — `db.userRoleScopes`
- `GET /api/leave-requests`, `POST /api/leave-requests` — `db.leaveRequests`
- `GET /api/substitute-assignments`, `POST /api/substitute-assignments` — `db.substituteAssignments`
- `GET /api/reports/export` — `db.auditLogs`

---

## 5. Collections & Their Entity Relationships

```mermaid
erDiagram
    DEPARTMENTS ||--o{ CLASS_SECTIONS : "contains"
    DEPARTMENTS ||--o{ SUBJECTS : "offers"
    DEPARTMENTS ||--o{ USERS : "employs / enrolls"
    CLASS_SECTIONS ||--o{ USERS : "has students"
    CLASS_SECTIONS ||--o{ SUBJECTS : "schedules"
    CLASS_SECTIONS ||--o{ TIMETABLES : "scheduled in"
    CLASS_SECTIONS ||--o{ ATTENDANCES : "records"
    USERS ||--o{ TEACHER_ASSIGNMENTS : "assigned to"
    SUBJECTS ||--o{ TEACHER_ASSIGNMENTS : "assigned with"
    SUBJECTS ||--o{ ATTENDANCES : "tracked in"
    USERS ||--o{ ATTENDANCES : "attends / marks"
    USERS ||--o{ MARKS : "awarded to"
    SUBJECTS ||--o{ MARKS : "graded in"
    SUBJECTS ||--o{ ASSIGNMENTS : "issued under"
    SUBJECTS ||--o{ ONLINE_TESTS : "assessed by"
    ONLINE_TESTS ||--o{ TEST_ATTEMPTS : "attempted via"
    USERS ||--o{ TEST_ATTEMPTS : "submitted by"
    USERS ||--o{ PERFORMANCE_APPRAISALS : "submits"
    USERS ||--o{ STUDENT_ROLE_ASSIGNMENTS : "granted"
    CLASS_SECTIONS ||--o{ CR_BROADCASTS : "broadcasts to"
    CLASS_SECTIONS ||--o{ CR_ESCALATIONS : "escalates from"
    USERS ||--o{ TEACHER_ROLE_ASSIGNMENTS : "designated"
    USERS ||--o{ TEACHING_PLANS : "authors"
    SUBJECTS ||--o{ SYLLABUSES : "documents"
```

### Foreign Key & Referential Dependency Details

| Parent Entity | Primary Key | Child Entity | Foreign Key Field | Cardinality | Cascade Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Department` | `id` (e.g. `dept_cs`) | `ClassSection` | `departmentId` | 1 to Many | Manual application cleanup |
| `Department` | `id` | `Subject` | `departmentId` | 1 to Many | Manual application cleanup |
| `Department` | `id` | `User` | `departmentId` | 1 to Many | Set to null on delete |
| `ClassSection` | `id` (e.g. `cls_bca_4a`) | `User` (Students) | `classSectionId` | 1 to Many | Restricted deletion |
| `ClassSection` | `id` | `Attendance` | `classSectionId` | 1 to Many | Historical persistence |
| `ClassSection` | `id` | `Marks` | `classSectionId` | 1 to Many | Historical persistence |
| `User` (Teacher) | `id` (e.g. `usr_tch_java`) | `ClassSection` | `classTeacherId` | 1 to 1 | Unset on reallocation |
| `Subject` | `id` (e.g. `sbj_java`) | `TeacherAssignment`| `subjectId` | 1 to Many | Cascade delete in route |
| `User` (Teacher) | `id` | `TeacherAssignment`| `teacherId` | 1 to Many | Cascade delete in route |
| `Subject` + `ClassSection` | `id` + `id` | `Attendance` | `subjectId`, `classSectionId` | 1 to Many | Composite index `{ subjectId, classSectionId, lectureDate, studentId }` |
| `User` (Student) | `id` | `Marks` | `studentId` | 1 to Many | Composite index `{ studentId, subjectId }` |
| `OnlineTest` | `id` | `TestAttempt` | `testId` | 1 to Many | Submissions preserved |
| `User` (Teacher) | `id` | `PerformanceAppraisal` | `teacherId` | 1 to Many | Composite index `{ teacherId, academicYear }` |
| `User` (Student) | `id` | `StudentRoleAssignment` | `studentId` | 1 to Many | Unique `{ studentId, role, academicYear, status }` |

---

## 6. Environment Variables Related to MongoDB

### Existing State

| Variable Name | Present in `.env`? | Present in `.env.example`? | Current Value / Note |
| :--- | :---: | :---: | :--- |
| `MONGODB_URI` | **Yes** | **No (Missing)** | Local connection string: `mongodb://localhost:27017/sarwms` |

### Required Updates for MongoDB Atlas

In order to support robust cloud deployment, `.env.example` and `.env` must define the Atlas standard URI along with optional connection tuning parameters:

```bash
# ==============================================================================
# MONGODB ATLAS CONFIGURATION
# ==============================================================================
# Standard SRV Connection String provided by MongoDB Atlas Dashboard
# Format: mongodb+srv://<username>:<password>@<cluster-address>/<database>?retryWrites=true&w=majority
MONGODB_URI="mongodb+srv://<ATLAS_USERNAME>:<ATLAS_PASSWORD>@cluster0.abcde.mongodb.net/sarwms?retryWrites=true&w=majority"

# Optional Cloud Tuning Parameters (Configured in src/server/mongoose.ts)
MONGODB_MAX_POOL_SIZE=20
MONGODB_MIN_POOL_SIZE=5
MONGODB_SERVER_SELECTION_TIMEOUT_MS=5000
MONGODB_SOCKET_TIMEOUT_MS=45000
```

---

## 7. Mongoose vs Native MongoDB Driver Usage

- **Primary ODM:** **Mongoose (v9.9.3)** is used exclusively in the backend runtime.
  - All models import `mongoose, { Schema, Document } from 'mongoose'`.
  - Server initialization calls `mongoose.connect()`.
  - Queries utilize Mongoose idioms: `.find().lean()`, `.findOne()`, `.findOneAndUpdate()`, `.countDocuments()`, `.insertMany()`.
- **Native Driver:**
  - The native `mongodb` package is **not** declared as a direct dependency in `package.json`.
  - It exists as an internal dependency under `node_modules/mongoose/node_modules/mongodb`.
  - In three standalone utility scripts (`check_class_assignments.cjs`, `fix-admin.cjs`, `fix2.cjs`), low-level collection operations are executed via the Mongoose connection handle (`mongoose.connection.db.collection('users')`). These remain 100% compatible with MongoDB Atlas.

---

## 8. All Occurrences of the Local MongoDB URI

Every hardcoded reference to the local MongoDB URI across the codebase is cataloged below:

| Location | Line | Exact Code Snippet |
| :--- | :--- | :--- |
| `.env` | 15 | `MONGODB_URI="mongodb://localhost:27017/sarwms"` |
| `src/server/mongoose.ts` | 13 | `const MONGODB_URI = process.env.MONGODB_URI \|\| 'mongodb://localhost:27017/sarwms';` |
| `check_class_assignments.cjs` | 4 | `await mongoose.connect('mongodb://127.0.0.1:27017/academic_erp');` |
| `check_data.cjs` | 4 | `await mongoose.connect('mongodb://127.0.0.1:27017/sarwms');` |
| `fix-admin.cjs` | 2 | `mongoose.connect('mongodb://localhost:27017/sarwms').then(...)` |
| `fix-admin.js` | 2 | `mongoose.connect('mongodb://localhost:27017/sarwms').then(...)` |
| `fix-student.cjs` | 5 | `mongoose.connect('mongodb://127.0.0.1:27017/sarwms').then(...)` |
| `fix.cjs` | 4 | `await mongoose.connect('mongodb://127.0.0.1:27017/sarwms');` |
| `fix.js` | 1 | `mongoose.connect('mongodb://127.0.0.1:27017/sarwms');` |
| `fix2.cjs` | 3 | `await mongoose.connect('mongodb://127.0.0.1:27017/sarwms');` |
| `seed_students.cjs` | 25 | `await mongoose.connect('mongodb://127.0.0.1:27017/sarwms');` |
| `test.ts` | 5 | `await mongoose.connect('mongodb://127.0.0.1:27017/sarwms');` |

---

## 9. Potential Issues When Switching to MongoDB Atlas

Migrating from a local developer instance to MongoDB Atlas introduces specific operational differences:

### 1. Connection String Parsing & Special Characters (High Risk)
- **Problem:** Atlas generates passwords containing symbols (e.g. `@`, `:`, `/`, `?`, `#`, `%`). If placed directly into the URI, the Mongoose URI parser fails with:  
  `MongoParseError: URI does not have hostname, domain name and tld`.
- **Solution:** Passwords containing special characters must be percent-encoded using standard URL encoding (e.g. `@` becomes `%40`, `#` becomes `%23`).

### 2. Network IP Access Whitelist / Firewall Restrictions (High Risk)
- **Problem:** MongoDB Atlas enforces an IP access list. Any request originating from an unauthorized IP is terminated with `MongoServerSelectionError: connection timed out`.
- **Solution:** Add current public IP address or development IP range in the Atlas "Network Access" tab. For development or serverless environments, temporarily enable `0.0.0.0/0` (Allow Access from Anywhere) with strong database user credentials.

### 3. Silent Fallback to In-Memory Store Trap (Critical Architecture Risk)
- **Problem:** In `src/server/mongoose.ts` (lines 390-392):
  ```typescript
  } catch (error) {
    console.warn('Notice: Could not connect to MongoDB, running with in-memory store:', error);
  }
  ```
  If Atlas credentials or network connection fail during server startup, **the server will NOT crash**. Instead, it silently runs with the in-memory store (`db.ts`). Users will interact with the application thinking changes are saved, but **all newly created data will vanish whenever the server restarts**.
- **Mitigation:** In production environments, throw the error or exit the process if `connectToDatabase()` fails, rather than silently degrading to RAM.

### 4. Network Latency in Sequential Baseline Seeding Loops (Medium Risk)
- **Problem:** In `src/server/mongoose.ts`, initial seeding loops iterate one document at a time:
  ```typescript
  // Example from src/server/mongoose.ts line 24:
  for (const u of db.users) {
    await UserModel.create({ ... }); // 9 sequential network round-trips!
  }
  // Line 384:
  for (const ev of defaultEvents) {
    await AcademicCalendarEventModel.create(ev); // 16 sequential round-trips!
  }
  ```
  On `localhost`, round-trip latency is <1ms. Over the internet to Atlas, each round-trip takes 40-100ms. 40+ sequential operations could add 3-5 seconds of blocking delay during cold start.
- **Solution:** Refactor seeding logic to use `insertMany()` batches.

### 5. Idle Socket Disconnects & KeepAlive (Medium Risk)
- **Problem:** Cloud load balancers and Atlas proxies terminate idle TCP sockets after 300 seconds. If an Express worker stays idle, subsequent queries can throw `MongoNetworkTimeoutError`.
- **Solution:** Supply explicit connection pool options: `socketTimeoutMS: 45000`, `serverSelectionTimeoutMS: 5000`, and `maxPoolSize: 20` in `mongoose.connect()`.

### 6. Out-of-Sync Standalone Utility Scripts (Maintenance Risk)
- **Problem:** If a developer runs `seed_students.cjs` or `fix-admin.cjs` after migration, those scripts will modify the local database, leaving Atlas untouched.
- **Solution:** Update all root scripts to load `.env` via `dotenv` and read `process.env.MONGODB_URI`.

---

## 10. Existing Local Database Data Migration Assessment

### Census of Local Database (`sarwms`)

A live diagnostic scan of `mongodb://127.0.0.1:27017/sarwms` established the following document counts:

```
Total Collections: 21
Populated Collections: 5
Empty Collections (0 docs): 16
Total Documents in Local DB: 41
```

| Collection Name | Local Document Count | Description of Records |
| :--- | :---: | :--- |
| `users` | **9** | Baseline accounts: Admin, 2 HODs, Academic Incharge, 2 Teachers, 1 Class Teacher, 2 Students |
| `classsections` | **3** | BCA Sem 4 Sec A, BCA Sem 4 Sec B, B.Tech Mech Sem 6 Sec A |
| `subjects` | **7** | Adv Java, Java Sec B, DBMS, DBMS Sec B, SE, Java Lab, Thermo |
| `teacherassignments` | **6** | Faculty allocations matching subjects to Alan Turing & Ada Lovelace |
| `academiccalendarevents` | **16** | 2026-2027 Academic schedule (Commencement, Induction, Exams, etc.) |
| *All other 16 collections* | **0** | Empty in current local database |

### Does Local Data Need Manual Migration?

- **Option A (Automatic Cloud Seeding - Recommended for Clean Start):**  
  Because `src/server/mongoose.ts` contains built-in seeding hooks that detect when collections have a count of 0, **pointing `MONGODB_URI` to a completely new MongoDB Atlas database will automatically seed these 41 baseline records on the very first server launch**.
- **Option B (Full `mongodump` & `mongorestore` - Recommended if Local Edits Exist):**  
  If any local test accounts, passwords, or custom assignments were altered locally that differ from `src/server/db.ts`, executing a 2-minute `mongodump` / `mongorestore` preserves all `_id` ObjectIds, timestamps, and bcrypt hashes.

---

## 11. Files Requiring Modification During Atlas Migration

| Priority | File Path | Line(s) | Required Modification |
| :--- | :--- | :---: | :--- |
| **High** | `.env` | 15 | Replace local URI with Atlas connection string: `MONGODB_URI="mongodb+srv://..."` |
| **High** | `.env.example` | End of file | Add documented `MONGODB_URI` placeholder template |
| **High** | `src/server/mongoose.ts` | 17 | Pass connection options (`maxPoolSize`, `serverSelectionTimeoutMS`, `socketTimeoutMS`) to `mongoose.connect()` |
| **Medium** | `src/server/mongoose.ts` | 390-392 | Improve error visibility so connection failures to Atlas are immediately diagnosed |
| **Medium** | `check_data.cjs` | 4 | Add `require('dotenv').config()` and use `process.env.MONGODB_URI` |
| **Medium** | `check_class_assignments.cjs` | 4 | Add `require('dotenv').config()`, fix database name from `academic_erp` to `process.env.MONGODB_URI` |
| **Medium** | `fix-admin.cjs` | 2 | Add `require('dotenv').config()` and use `process.env.MONGODB_URI` |
| **Medium** | `fix-student.cjs` | 5 | Change hardcoded string to `process.env.MONGODB_URI` |
| **Medium** | `seed_students.cjs` | 25 | Add `require('dotenv').config()` and use `process.env.MONGODB_URI` |
| **Low** | `test.ts` | 5 | Load from `process.env.MONGODB_URI` |
| **Low** | `fix.cjs`, `fix.js`, `fix2.cjs` | 3-4 | Replace hardcoded string with environment fallback |

---

## 12. Step-by-Step Migration Plan

```
[ Step 1: Atlas Setup ] ──► [ Step 2: Network & User ] ──► [ Step 3: Local Backup ]
                                                                   │
                                                                   ▼
[ Step 6: Verify APIs ] ◄── [ Step 5: Start Server ] ◄── [ Step 4: Update Config ]
```

### Step 1: Create MongoDB Atlas Cluster
1. Log in to [MongoDB Atlas](https://cloud.mongodb.com).
2. Create a new Project (e.g. `SARWMS-Production` or `SARWMS-Dev`).
3. Deploy a cluster (e.g. **M0 Free Tier** or **M10 Dedicated** depending on requirements).
4. Choose an AWS / GCP / Azure region closest to your server deployment location (e.g., `ap-south-1` Mumbai if located in India).

### Step 2: Configure Database User & Network Access
1. Under **Security > Database Access**:
   - Create a database user (e.g., `sarwms_app_user`).
   - Select **Password Authentication**. Generate a strong password (save it securely).
   - Set Database User Privileges to **Read and write to any database** (or specifically to database `sarwms`).
2. Under **Security > Network Access**:
   - Click **Add IP Address**.
   - Add your current server / developer IP, or select `0.0.0.0/0` for initial configuration and testing.

### Step 3: Retrieve Cloud SRV Connection String
1. In the Atlas Dashboard, click **Connect** on your cluster.
2. Select **Drivers** (Node.js, version 6.7 or later).
3. Copy the SRV connection URI:
   ```
   mongodb+srv://sarwms_app_user:<password>@cluster0.xxxxx.mongodb.net/sarwms?retryWrites=true&w=majority
   ```
4. Replace `<password>` with the URL-encoded user password and ensure `/sarwms` is the target database name.

### Step 4: (Optional) Export Local Data & Restore to Atlas
If you want to preserve exact local database records:

```powershell
# 1. Export local database to a dump folder
mongodump --host="127.0.0.1:27017" --db="sarwms" --out="./backup_local_sarwms"

# 2. Restore dump into MongoDB Atlas
mongorestore --uri="mongodb+srv://sarwms_app_user:<password>@cluster0.xxxxx.mongodb.net/sarwms" ./backup_local_sarwms/sarwms
```

*(Note: If skipping manual dump, `src/server/mongoose.ts` will automatically seed the baseline datasets into Atlas on first launch).*

### Step 5: Update Application Configuration
1. Open `.env` and update the connection URI:
   ```env
   MONGODB_URI="mongodb+srv://sarwms_app_user:<encoded_password>@cluster0.xxxxx.mongodb.net/sarwms?retryWrites=true&w=majority"
   ```
2. Update `src/server/mongoose.ts` to include recommended production options:
   ```typescript
   await mongoose.connect(MONGODB_URI, {
     serverSelectionTimeoutMS: 5000,
     socketTimeoutMS: 45000,
     maxPoolSize: 20
   });
   ```

### Step 6: Launch Backend & Inspect Logs
1. Start the backend:
   ```powershell
   npm run dev:backend
   ```
2. Confirm the startup log message:
   ```
   Successfully connected to MongoDB at mongodb+srv://sarwms_app_user:***@cluster0...
   ```
3. Verify that no `Notice: Could not connect to MongoDB` warning appears.

### Step 7: Rollback Strategy
If any issues arise during Atlas deployment:
1. Revert `.env` line 15 back to `MONGODB_URI="mongodb://localhost:27017/sarwms"`.
2. Ensure the local Windows service `MongoDB Server (MongoDB)` is running (`Start-Service MongoDB`).
3. Restart the backend. Service is immediately restored to the local database with zero downtime.

---

## 13. Comprehensive API Testing Checklist

Execute the following checklist to verify complete data layer integrity following Atlas migration:

### Connectivity & System Health
- [ ] Backend starts without timeout errors or `MongoServerSelectionError`.
- [ ] Atlas dashboard shows incoming connection count incrementing from 0 to 1+ under "Metrics".
- [ ] Confirm `sarwms` database is visible in Atlas under **Browse Collections**.

### Authentication & Authorization (`/api/auth/*`)
- [ ] `POST /api/auth/login` with `admin@sarwms.edu` — Verifies authentication against `UserModel` in Atlas.
- [ ] `POST /api/auth/login` with `hod.cs@sarwms.edu` — Verifies HOD login.
- [ ] `POST /api/auth/login` with `sub.teacher@sarwms.edu` — Verifies Teacher login.
- [ ] `POST /api/auth/login` with `class.teacher@sarwms.edu` — Verifies Class Teacher login.
- [ ] `POST /api/auth/login` with `student.bca1@sarwms.edu` — Verifies Student login.
- [ ] `GET /api/auth/me` with Bearer token — Confirms token decoding and user document lookup in Atlas.
- [ ] `POST /api/auth/register-student` — Creates a new student; verify document appears in Atlas `users` collection.

### Academic Configuration (`/api/*`)
- [ ] `GET /api/departments` — Returns departments from Atlas `departments` collection.
- [ ] `GET /api/classes` — Returns class sections from Atlas `classsections` collection.
- [ ] `POST /api/classes` — Creates new test section; check Atlas `classsections` collection.
- [ ] `GET /api/subjects` — Returns 7 baseline subjects from Atlas `subjects`.
- [ ] `GET /api/subjects/allocations` — Returns teacher allocations from Atlas `teacherassignments`.
- [ ] `POST /api/subjects/assign-teacher` — Updates allocation; verify write in Atlas.

### Attendance Module (`/api/attendance/*`)
- [ ] `GET /api/attendance` — Retrieves records from Atlas `attendances` collection.
- [ ] `POST /api/attendance` — Submits full lecture attendance for a section; verify write in Atlas `attendances`.
- [ ] Verify that compound unique index `{ subjectId: 1, classSectionId: 1, lectureDate: 1, studentId: 1 }` prevents duplicates.
- [ ] `GET /api/attendance/stats` — Verifies aggregate lecture percentage calculation.

### Internal Marks Module (`/api/marks/*`)
- [ ] `GET /api/marks/students?classSectionId=cls_bca_4a` — Retrieves enrolled students.
- [ ] `POST /api/marks` — Submits internal marks for student; verify record created in Atlas `marks` collection.
- [ ] Verify that updating marks appends a record to the `history` array.

### Online Tests & Examinations (`/api/class-tests/*`)
- [ ] `POST /api/class-tests` — Creates a new online MCQ test; verify write in Atlas `onlinetests`.
- [ ] `GET /api/class-tests` — Fetches test list as a student.
- [ ] `POST /api/class-tests/:id/start` — Initializes test attempt in Atlas `testattempts`.
- [ ] `POST /api/class-tests/:id/submit` — Submits responses; verifies auto-grading and score persistence.

### Academic Calendar (`/api/academic-calendar/*`)
- [ ] `GET /api/academic-calendar` — Verifies retrieval of all 16 milestone events from Atlas `academiccalendarevents`.
- [ ] `POST /api/academic-calendar` — Creates a new event; confirm immediate persistence in Atlas.
- [ ] `DELETE /api/academic-calendar/:id` — Removes event; confirms document removal in Atlas.

### PBAS (Performance Appraisal) Module (`/api/pbas/*`)
- [ ] `GET /api/pbas/years` — Returns available academic years.
- [ ] `GET /api/pbas/my-record?academicYear=2026-2027` — Fetches appraisal from Atlas `performanceappraisals`.
- [ ] `POST /api/pbas/save` — Saves Category I & II activities; verifies score breakdown persistence.
- [ ] `POST /api/pbas/submit` — Submits appraisal for verification.
- [ ] `GET /api/pbas/class-teacher/sub-teachers` — Verifies cross-collection aggregation of sub-teacher records.

### Student Roles & Governance (`/api/student-roles/*`)
- [ ] `GET /api/student-roles/assignments` — Fetches role assignments from Atlas `studentroleassignments`.
- [ ] `POST /api/student-roles/assign` — Assigns a student as CR; confirms write and user role update.
- [ ] `POST /api/student-roles/cr/broadcast` — Publishes class announcement; verifies write to Atlas `crbroadcasts`.
- [ ] `POST /api/student-roles/cr/escalate` — Raises escalation to class teacher; verifies write to Atlas `crescalations`.

### Teaching Plans & Syllabus
- [ ] `GET /api/v2/teaching-plans` — Retrieves lesson plans from Atlas `teachingplans`.
- [ ] `POST /api/v2/teaching-plans` — Adds a topic; verifies write.
- [ ] `POST /api/syllabus` — Uploads syllabus document; checks file in `/uploads/` and metadata in Atlas `syllabuses`.

### Data Persistence Test (Crucial)
- [ ] Stop the backend process (`Ctrl + C`).
- [ ] Restart the backend (`npm run dev:backend`).
- [ ] Query newly created records to guarantee they persist across server lifecycles, proving that data is residing in MongoDB Atlas and not in transient memory.

---

*Report prepared autonomously by Antigravity Agent for SARWMS Engineering Team.*

