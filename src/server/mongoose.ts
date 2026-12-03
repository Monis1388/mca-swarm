import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import path from 'path';
import dns from 'dns';
import { UserModel } from './models/User';
import { SubjectModel } from './models/Subject';
import { TeacherAssignmentModel } from './models/TeacherAssignment';
import { ClassSectionModel } from './models/ClassSection';
import {
  AcademicCalendarEventModel,
  AcademicCalendarEventInput
} from './models/AcademicCalendarEvent';
import { db, ROLE_PERMISSIONS } from './db';

// Ensure .env is loaded from project root
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

// Configure custom DNS servers if explicitly specified in environment
if (process.env.DNS_SERVERS) {
  try {
    const servers = process.env.DNS_SERVERS.split(',').map(s => s.trim()).filter(Boolean);
    if (servers.length > 0) {
      dns.setServers(servers);
    }
  } catch (dnsErr) {
    console.warn('Notice: Could not set custom DNS servers:', dnsErr);
  }
}

/** Mask credentials from MongoDB URI for safe logging */
export function maskMongoUri(uri?: string): string {
  if (!uri) return '[not configured]';
  try {
    return uri.replace(/\/\/(.*?)@/, '//***:***@');
  } catch {
    return 'mongodb+srv://***:***@...';
  }
}

const globalForMongoose = globalThis as typeof globalThis & {
  __sarwmsMongoose?: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
    seeded?: boolean;
  };
};

const cached = globalForMongoose.__sarwmsMongoose ??= {
  conn: null,
  promise: null,
  seeded: false
};

export async function connectToDatabase(options?: { seed?: boolean }) {
  const readyState = mongoose.connection.readyState;

  if (readyState === 1) {
    cached.conn = cached.conn || mongoose;
    return cached.conn;
  }

  // Clear stale cached state if the warm instance dropped or is disconnecting
  if (readyState === 0 || readyState === 3) {
    cached.promise = null;
    cached.conn = null;
  }

  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    throw new Error('FATAL: MONGODB_URI environment variable is missing. Atlas connection requires a valid MONGODB_URI.');
  }

  const connectOptions = {
    dbName: 'sarwms',
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    maxPoolSize: 20
  };

  const connectWithLocalSrvFallback = async (): Promise<typeof mongoose> => {
    try {
      return await mongoose.connect(MONGODB_URI, connectOptions);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const canFallbackDns = !process.env.VERCEL && msg.includes('querySrv');
      if (!canFallbackDns) {
        throw err;
      }
      console.warn('Local DNS SRV lookup failed; retrying MongoDB connection with fallback DNS (8.8.8.8, 1.1.1.1)...');
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      dns.promises.setServers(['8.8.8.8', '1.1.1.1']);
      return await mongoose.connect(MONGODB_URI, connectOptions);
    }
  };

  try {
    if (!cached.promise) {
      cached.promise = connectWithLocalSrvFallback()
        .then((m) => {
          console.log(`Successfully connected to MongoDB Atlas database "${m.connection.name}" (${maskMongoUri(MONGODB_URI)})`);
          return m;
        })
        .catch((err) => {
          cached.promise = null;
          cached.conn = null;
          throw err;
        });
    }

    cached.conn = await cached.promise;

    // Only run baseline seeding if explicitly enabled via options or AUTO_SEED='true'
    // Preserves all seeding logic while preventing premature execution
    const shouldSeed = options?.seed ?? (process.env.AUTO_SEED === 'true');
    if (shouldSeed && !cached.seeded) {
      await seedBaselineData();
      cached.seeded = true;
    }

    return cached.conn;
  } catch (error: any) {
    cached.promise = null;
    cached.conn = null;
    console.error(`FATAL: Failed to connect to MongoDB Atlas database "sarwms": ${error.message || error}`);
    // Do not silently fall back to local or in-memory store; fail loudly
    throw error;
  }
}

export async function seedBaselineData() {
    // Seed initial users if collection is empty
    const userCount = await UserModel.countDocuments();
    if (userCount === 0) {
      console.log('Seeding initial baseline users to MongoDB...');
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
          createdAt: u.createdAt || new Date().toISOString(),
          passwordHash: u.passwordHash
        });
      }
      console.log('Baseline users seeded into MongoDB.');
    }

    // Seed initial class sections if collection is empty
    const classCount = await ClassSectionModel.countDocuments();
    if (classCount === 0) {
      console.log('Seeding baseline class sections to MongoDB...');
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
      console.log('Baseline class sections seeded into MongoDB.');
    }

    // Seed initial subjects if collection is empty
    const subjectCount = await SubjectModel.countDocuments();
    if (subjectCount === 0) {
      console.log('Seeding baseline subjects to MongoDB...');
      for (const s of db.subjects) {
        await SubjectModel.create({
          id: s.id,
          name: s.name,
          code: s.code,
          departmentId: s.departmentId,
          departmentName: s.departmentName,
          classSectionId: s.classSectionId,
          className: s.className,
          section: s.section || 'A',
          subjectType: s.subjectType || 'Theory',
          status: s.status || 'Active',
          isActive: s.isActive !== false,
          credits: s.credits || 4,
          lectureHoursPerWeek: s.lectureHoursPerWeek || 4,
          assignedTeacherId: s.assignedTeacherId,
          assignedTeacherName: s.assignedTeacherName,
          syllabusOverview: s.syllabusOverview || '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
      console.log('Baseline subjects seeded into MongoDB.');
    }

    // Seed initial teacher assignments if collection is empty
    const assignCount = await TeacherAssignmentModel.countDocuments();
    if (assignCount === 0) {
      console.log('Seeding baseline teacher assignments to MongoDB...');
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
          assignedAt: a.assignedAt || new Date().toISOString()
        });
      }
      console.log('Baseline teacher assignments seeded into MongoDB.');
    }

    // Seed baseline 2026-2027 Academic Calendar events if empty
    const calEventCount = await AcademicCalendarEventModel.countDocuments();
    if (calEventCount === 0) {
      console.log('Seeding Academic Calendar 2026-2027 events to MongoDB...');
      const defaultEvents: AcademicCalendarEventInput[] = [
        {
          id: 'cal_2026_01',
          academicYear: '2026-2027',
          title: 'Odd Semester Academic Classes Commencement',
          eventType: 'Class Commencement',
          startDate: '2026-08-03',
          endDate: '2026-08-03',
          description: 'Official commencement of lectures and lab sessions for B.Tech, BCA, and MCA Odd Semesters.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_02',
          academicYear: '2026-2027',
          title: 'Fresher Induction & Orientation Programme',
          eventType: 'Fresher / Farewell',
          startDate: '2026-08-10',
          endDate: '2026-08-14',
          description: 'Orientation week, mentor allocation, curriculum overview, and campus tour for newly admitted students.',
          programName: 'All Programs',
          semester: 'Sem 1',
          departmentName: 'All Departments',
          className: 'First Year Sections',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_03',
          academicYear: '2026-2027',
          title: 'Independence Day Celebrations',
          eventType: 'Holiday',
          startDate: '2026-08-15',
          endDate: '2026-08-15',
          description: 'National Holiday and flag hoisting ceremony at main institutional square.',
          programName: 'All Programs',
          semester: 'All',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_04',
          academicYear: '2026-2027',
          title: 'Unit Test I & Continuous Assessment MCQ Test',
          eventType: 'MCQ Test / Unit Test',
          startDate: '2026-09-07',
          endDate: '2026-09-11',
          description: 'First continuous evaluation cycle consisting of MCQ and short answer testing.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_05',
          academicYear: '2026-2027',
          title: 'National Science & Tech Day Technical Workshop',
          eventType: 'Workshop / FDP',
          startDate: '2026-09-15',
          endDate: '2026-09-15',
          description: 'Expert talks, technical project exhibition, and robotics demonstrations.',
          programName: 'All Programs',
          semester: 'All',
          departmentName: 'Computer Science & IT',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_06',
          academicYear: '2026-2027',
          title: 'Logical Thinking & Algorithmic Problem Solving Test',
          eventType: 'Logical Question Test',
          startDate: '2026-09-28',
          endDate: '2026-09-30',
          description: 'Analytical assessment and coding logic challenge across CS and IT streams.',
          programName: 'BCA & B.Tech CS',
          semester: 'Sem 3, Sem 5',
          departmentName: 'Computer Science & IT',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_07',
          academicYear: '2026-2027',
          title: 'Odd Mid-Semester Centralized Examinations',
          eventType: 'MCQ Test / Unit Test',
          startDate: '2026-10-12',
          endDate: '2026-10-17',
          description: 'Formal mid-term theory written examinations across all departments.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_08',
          academicYear: '2026-2027',
          title: 'Annual Institute 36-Hour Hackathon & Coding Marathon',
          eventType: 'Hackathon / Coding Competition',
          startDate: '2026-10-26',
          endDate: '2026-10-27',
          description: 'Inter-departmental software hackathon and prototype build competition.',
          programName: 'All Programs',
          semester: 'All',
          departmentName: 'Computer Science & IT',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_09',
          academicYear: '2026-2027',
          title: 'Diwali & Mid-Term Autumn Break',
          eventType: 'Vacation',
          startDate: '2026-11-02',
          endDate: '2026-11-07',
          description: 'Institutional festive vacation for faculty and students.',
          programName: 'All Programs',
          semester: 'All',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_10',
          academicYear: '2026-2027',
          title: 'Practical Submissions & Term Work Final Sign-Off',
          eventType: 'Practical Submission',
          startDate: '2026-11-23',
          endDate: '2026-11-27',
          description: 'Continuous assessment file submissions, lab journals, and assignments grading.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_11',
          academicYear: '2026-2027',
          title: 'Capstone Project Phase-I Demo & Industry Review',
          eventType: 'Project Demo',
          startDate: '2026-11-30',
          endDate: '2026-12-02',
          description: 'Project review panel evaluations and live working prototype demonstrations.',
          programName: 'BCA & B.Tech',
          semester: 'Sem 5, Sem 7',
          departmentName: 'All Departments',
          className: 'Final Year Sections',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_12',
          academicYear: '2026-2027',
          title: 'University Practical Examinations & Viva-Voce',
          eventType: 'Practical Examination',
          startDate: '2026-12-07',
          endDate: '2026-12-12',
          description: 'External examiner evaluations and laboratory viva examinations.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_13',
          academicYear: '2026-2027',
          title: 'End-Semester Theory Preparation Leave',
          eventType: 'Preparation Leave',
          startDate: '2026-12-14',
          endDate: '2026-12-18',
          description: 'Self-study and exam preparation period for students prior to finals.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_14',
          academicYear: '2026-2027',
          title: 'Odd End-Semester Final University Examinations',
          eventType: 'End Semester Examination',
          startDate: '2026-12-21',
          endDate: '2027-01-05',
          description: 'Centralized semester terminal examinations across all programs.',
          programName: 'All Programs',
          semester: 'Odd Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_15',
          academicYear: '2026-2027',
          title: 'Even Semester Academic Classes Commencement',
          eventType: 'Class Commencement',
          startDate: '2027-01-18',
          endDate: '2027-01-18',
          description: 'Commencement of regular lectures for Even Semesters (Sem 2, 4, 6, 8).',
          programName: 'All Programs',
          semester: 'Even Semesters',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        },
        {
          id: 'cal_2026_16',
          academicYear: '2026-2027',
          title: 'Vibrance 2027 - Annual Sports & Cultural Fest',
          eventType: 'Sports / Cultural Program',
          startDate: '2027-02-18',
          endDate: '2027-02-20',
          description: 'Inter-college sports tournaments, cultural performances, and celebrity night.',
          programName: 'All Programs',
          semester: 'All',
          departmentName: 'All Departments',
          className: 'All Classes',
          status: 'Published',
          createdBy: 'Prof. Eleanor Vance (Academic Incharge)',
          createdByRole: 'ACADEMIC_INCHARGE'
        }
      ];

      for (const ev of defaultEvents) {
        await AcademicCalendarEventModel.create(ev);
      }
      console.log(`Seeded ${defaultEvents.length} Academic Calendar 2026-2027 events into MongoDB.`);
    }
}
