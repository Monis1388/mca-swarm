import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './components/auth/LoginPage';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';

// Import All Feature Modules
import { DashboardModule } from './components/modules/DashboardModule';
import { UsersModule } from './components/modules/UsersModule';
import { TeacherManagementModule } from './components/modules/TeacherManagementModule';
import { DepartmentsModule } from './components/modules/DepartmentsModule';
import { ProgramsModule } from './components/modules/ProgramsModule';
import { ClassesModule } from './components/modules/ClassesModule';
import { SubjectsModule } from './components/modules/SubjectsModule';
import { SubjectManagementModule } from './components/modules/SubjectManagementModule';
import { TimetableModule } from './components/modules/TimetableModule';
import { AcademicCalendarModule } from './components/modules/AcademicCalendarModule';
import { AcademicActivitiesModule } from './components/modules/AcademicActivitiesModule';
import { TasksModule } from './components/modules/TasksModule';
import { PerformanceAppraisalModule } from './components/modules/pbas/PerformanceAppraisalModule';
import { ClassTeacherPerformanceModule } from './components/modules/pbas/ClassTeacherPerformanceModule';
import { StaffRequirementsModule } from './components/modules/StaffRequirementsModule';
import { WorkloadModule } from './components/modules/WorkloadModule';
import { AttendanceModule } from './components/modules/AttendanceModule';
import { AssignmentsModule } from './components/modules/AssignmentsModule';
import { ClassTestsModule } from './components/modules/ClassTestsModule';
import { MarksModule } from './components/modules/MarksModule';
import { ReportsModule } from './components/modules/ReportsModule';
import { FeedbackModule } from './components/modules/FeedbackModule';
import { ProfileModule } from './components/modules/ProfileModule';
import { SettingsModule } from './components/modules/SettingsModule';
import { AuditTrailModule } from './components/modules/AuditTrailModule';
import { StudyMaterialsModule } from './components/modules/StudyMaterialsModule';
import { NoticesModule } from './components/modules/NoticesModule';
import { SyllabusTeacherModule } from './components/modules/SyllabusTeacherModule';
import { SyllabusStudentModule } from './components/modules/SyllabusStudentModule';
import { TeachingPlanModule } from './components/modules/TeachingPlanModule';
import { SubactivitiesModule } from './components/modules/SubactivitiesModule';
import { AddStudentsModule } from './components/modules/AddStudentsModule';
import { StudentRoleAssignmentModule } from './components/modules/StudentRoleAssignmentModule';
import { TeacherRoleAssignmentModule } from './components/modules/TeacherRoleAssignmentModule';
import { StudentCRPortal } from './components/modules/student/StudentCRPortal';
import { StudentActivityInchargePortal } from './components/modules/student/StudentActivityInchargePortal';
import { StudentProgramCoordinatorPortal } from './components/modules/student/StudentProgramCoordinatorPortal';

const MainLayout: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-indigo-300">Authenticating session security...</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <LoginPage />;
  }

  const renderActiveModule = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardModule onTabChange={setActiveTab} />;
      case 'users':
        return <UsersModule />;
      case 'teachers':
      case 'teacher_management':
        return <TeacherManagementModule />;
      case 'departments':
      case 'department':
        return <DepartmentsModule />;
      case 'programs':
        return <ProgramsModule />;
      case 'classes':
        return <ClassesModule />;
      case 'subject_management':
        return <SubjectManagementModule />;
      case 'subjects':
      case 'allocations':
        return <SubjectsModule />;
      case 'timetable':
        return <TimetableModule />;
      case 'calendar':
        return <AcademicCalendarModule />;
      case 'activities':
        return <AcademicActivitiesModule />;
      case 'teaching_plan':
        return <TeachingPlanModule />;
      case 'tasks':
      case 'my_tasks':
        return <TasksModule />;
      case 'appraisals':
      case 'appraisal':
        return <PerformanceAppraisalModule />;
      case 'teacher_performance':
        return <ClassTeacherPerformanceModule />;
      case 'teacher_reqs':
        return <StaffRequirementsModule />;
      case 'workload':
        return <WorkloadModule />;
      case 'attendance':
        return <AttendanceModule />;
      case 'assignments':
        return <AssignmentsModule />;
      case 'syllabus_teacher':
        return <SyllabusTeacherModule />;
      case 'syllabus_student':
        return <SyllabusStudentModule />;
      case 'materials':
        return <StudyMaterialsModule />;
      case 'notices':
        return <NoticesModule />;
      case 'class_tests':
        return <ClassTestsModule />;
      case 'marks':
        return <MarksModule />;
      case 'add_students':
        return <AddStudentsModule />;
      case 'subactivities':
        return <SubactivitiesModule />;
      case 'reports':
        return <ReportsModule />;
      case 'feedback':
        return <FeedbackModule />;
      case 'profile':
        return <ProfileModule />;
      case 'settings':
        return <SettingsModule />;
      case 'teacher_roles':
        return <TeacherRoleAssignmentModule />;
      case 'student_roles':
        return <StudentRoleAssignmentModule />;
      case 'cr_portal':
        return <StudentCRPortal />;
      case 'activity_incharge_portal':
        return <StudentActivityInchargePortal />;
      case 'program_coordinator_portal':
        return <StudentProgramCoordinatorPortal />;
      case 'audit_logs':
        return <AuditTrailModule />;
      default:
        return <DashboardModule onTabChange={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans overflow-hidden">
      {/* Sidebar Navigation (Desktop persistent + Mobile slide-over drawer) */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setIsMobileMenuOpen(false);
        }}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header Navigation */}
        <Header
          activeTab={activeTab}
          onToggleMobileMenu={() => setIsMobileMenuOpen(prev => !prev)}
        />

        {/* Dynamic Module Content Viewport */}
        <main className="flex-1 p-3.5 sm:p-5 md:p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
            {renderActiveModule()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}
