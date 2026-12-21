import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
import RootLayout from "./layouts/RootLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import LoginLayout from "./layouts/LoginLayout";
// import LoginLayout from "./layouts/LoginLayout";
// import Student from "./pages/dashboard/student/StudentOverview";
// import Tuition from "./pages/dashboard/Tuition";
// import Timetable from "./pages/dashboard/Timetable";
// import Profile from "./pages/guardian-dashboard/ProfileGuardian";
// import StudentLayout from "./layouts/StudentAdminLayout";
// import StudentOverview from "./pages/admin-dashboard/student/StudentAdminOverview";
// import StudentNames from "./pages/admin-dashboard/student/StudentAdminNames";
// import Login from "./pages/Login";

// STYLES/CSS
import "./style/profile.css";
import "./style/staff.css";
import "./style/student.css";
import "./style/results.css";
import "./style/calendar.css";
import "./style/tuition.css";
// STYLES/CSS ENDS

// import Student from "./pages/staff-dashboard/StudentStaff";
// import Profile from "./pages/staff-dashboard/ProfileStaff";
// import { useState } from "react";
// import StudentAdminNamesOverview from "./pages/admin-dashboard/student/StudentAdminNamesOverviewMobile";
// import { useState } from "react";
// import { useUser } from "./hooks/UseUserContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import Loader from "./shared/Loader";
// import { getRole } from "./utils/authTokens";

import ProfileLayout from "./layouts/role/ProfileLayout";
import StaffLayout from "./layouts/role/StaffLayout";
import TuitionLayout from "./layouts/role/TuitionLayout";
import ToastNotification from "./shared/ToastNotification";
import PWAInstallPrompt from "./shared/PWAInstallPrompt";
import PWAUpdateBanner from "./shared/PWAUpdateBanner";
import UserProvider from "./hooks/UseUserContext";
import ProtectedRoute from "./pages/ProtectedRoute";
import { getRole } from "./utils/authTokens";
import ErrorBoundary from "./shared/ErrorBoundary";

// Pages that were still eagerly loaded — now lazy for code splitting
const Results = lazy(() => import("./pages/dashboard/Results"));
const ClassesPage = lazy(() => import("./pages/dashboard/Classes"));
const ResultNames = lazy(() => import("./pages/dashboard/ResultNames"));
const ResultNamesMobile = lazy(() => import("./pages/dashboard/ResultNamesMobile"));
const ResultGuardian = lazy(() => import("./pages/guardian-dashboard/ResultGuardian"));

const LandingPage = lazy(() => import("./pages/LandingPage"));
const Enroll = lazy(() => import("./pages/Enroll"));
const ForgotPassword = lazy(() => import("./pages/login/ForgotPassword"));
const Login = lazy(() => import("./pages/login/Login"));
const AdminLogin = lazy(() => import("./pages/login/AdminLogin"));
const StaffLogin = lazy(() => import("./pages/login/StaffLogin"));
const GuardianLogin = lazy(() => import("./pages/login/GuardianLogin"));
const Overview = lazy(() => import("./pages/dashboard/Overview"));
const Calendar = lazy(() => import("./pages/dashboard/Calendar"));
const PasswordResetPage = lazy(() => import("./pages/dashboard/PasswordReset"));
const AdminManagementPage = lazy(() => import("./pages/dashboard/AdminManagement"));
const Subjects = lazy(() => import("./pages/dashboard/Subjects"));
const Attendance = lazy(() => import("./pages/dashboard/Attendance"));
const Assignments = lazy(() => import("./pages/dashboard/Assignments"));
const Quizzes = lazy(() => import("./pages/dashboard/Quizzes"));
const WeeklyReviews = lazy(() => import("./pages/dashboard/WeeklyReviews"));
const WeeklyReviewsGuardian = lazy(() => import("./pages/guardian-dashboard/WeeklyReviewsGuardian"));
const ResultsLayout = lazy(() => import("./layouts/role/ResultsLayout"));
const Chat = lazy(() => import("./pages/dashboard/Chat"));
// const Certificates = lazy(() => import("./pages/dashboard/Certificates"));
const ErrorPage = lazy(() => import("./shared/ErrorPage"));
const StudentAdminLayout = lazy(() => import("./layouts/StudentAdminLayout"));
const StudentAdminOverview = lazy(
  () => import("./pages/admin-dashboard/student/StudentAdminOverview")
);
const StudentAdminNames = lazy(
  () => import("./pages/admin-dashboard/student/StudentAdminNames")
);
const StudentAdminNamesOverviewMobile = lazy(
  () =>
    import("./pages/admin-dashboard/student/StudentAdminNamesOverviewMobile")
);
const StudentAdminDatabase = lazy(
  () => import("./pages/admin-dashboard/student/StudentAdminDatabase")
);
const StudentAdminAll = lazy(
  () => import("./pages/admin-dashboard/student/StudentAdminAll")
);
const TimetablesGuardian = lazy(
  () => import("./pages/guardian-dashboard/TimetableGuardian")
);
const AdminTimetable = lazy(
  () => import("./pages/dashboard/Timetable")
);
const TimetablesStaff = lazy(
  () => import("./pages/staff-dashboard/TimetableStaff")
);
const AcademicSessionPage = lazy(
  () => import("./pages/dashboard/AcademicSession")
);
const ClassFeesPage = lazy(
  () => import("./pages/dashboard/ClassFees")
);
const StudentPromotionPage = lazy(
  () => import("./pages/dashboard/StudentPromotion")
);
const ChangePasswordPage = lazy(
  () => import("./pages/dashboard/ChangePassword")
);
const ContactMessagesPage = lazy(
  () => import("./pages/dashboard/ContactMessages")
);
const EnrollmentApplicationsPage = lazy(
  () => import("./pages/dashboard/EnrollmentApplications")
);

// Created OUTSIDE App so they are never recreated on re-renders
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,       // 1 min — reduce redundant refetches
      retry: 1,
    },
  },
});

const TimetablePage = () => {
  const role = getRole();
  if (role === "admin") return <AdminTimetable />;
  if (role === "staff") return <TimetablesStaff />;
  return <TimetablesGuardian />;
};

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route>
      <Route path="/" element={<RootLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="enroll" element={<Enroll />} />
        <Route path="login" element={<Login />} />
        <Route element={<LoginLayout />}>
          <Route path="login/admin" element={<AdminLogin />} />
          <Route path="login/staff" element={<StaffLogin />} />
          <Route path="login/guardian" element={<GuardianLogin />} />
        </Route>
        <Route path={`forgot-password/:id`} element={<ForgotPassword />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="dashboard" element={<DashboardLayout />}>
          <Route index element={<Overview />} />
          <Route path="student" element={<StudentAdminLayout />}>
            <Route index element={<StudentAdminOverview />} />
            <Route path="all" element={<StudentAdminAll />} />
            <Route path=":id" element={<StudentAdminNames />}>
              <Route index element={<StudentAdminNamesOverviewMobile />} />
              <Route path=":id" element={<StudentAdminDatabase />} />
            </Route>
          </Route>
          <Route path="profile" element={<ProfileLayout />} />
          <Route path="staff" element={<StaffLayout />} />
          <Route path="subjects" element={<Subjects />} />
          <Route path="classes" element={<ClassesPage />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="tuition" element={<TuitionLayout />} />
          <Route path="timetable" element={<TimetablePage />} />
          <Route path="academic-session" element={<AcademicSessionPage />} />
          <Route path="class-fees" element={<ClassFeesPage />} />
          <Route path="student-promotion" element={<StudentPromotionPage />} />
          <Route path="password-reset" element={<PasswordResetPage />} />
          <Route path="admin-management" element={<AdminManagementPage />} />
          <Route path="change-password" element={<ChangePasswordPage />} />
          <Route path="guardian-result/:id" element={<ResultGuardian />} />
          <Route path="results" element={<ResultsLayout />}>
            <Route index element={<Results />} />
            <Route path=":id" element={<ResultNames />}>
              <Route index element={<ResultNamesMobile />} />
            </Route>
          </Route>
          <Route path="chat" element={<Chat />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="quizzes" element={<Quizzes />} />
          <Route path="weekly-reviews" element={<WeeklyReviews />} />
          <Route path="weekly-reviews-guardian" element={<WeeklyReviewsGuardian />} />
          <Route path="contact-messages" element={<ContactMessagesPage />} />
          <Route path="enrollment-applications" element={<EnrollmentApplicationsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<ErrorPage />} />
    </Route>
  )
);

function App() {
  return (
    <div className="min-h-screen">
      <ToastNotification />
      <PWAInstallPrompt />
      <PWAUpdateBanner />
      {/* <h1 className="text-purple-700 text-2xl">Hello World</h1> */}
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <UserProvider>
            <Suspense fallback={<Loader />}>
              <RouterProvider router={router} />
            </Suspense>
          </UserProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </div>
  );
}

export default App;
