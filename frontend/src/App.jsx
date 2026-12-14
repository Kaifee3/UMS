import React from "react";

import {
  Routes,
  Route,
  Navigate,
  useLocation
} from "react-router-dom";

import {
  AuthProvider,
  useAuth
} from "./context/AuthContext";

// =====================================================
// COMPONENTS
// =====================================================

import Layout from "./components/Layout";

// =====================================================
// PAGES
// =====================================================

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Results from "./pages/Results";
import StudentProfile from "./pages/StudentProfile";
import BankDetails from "./pages/BankDetails";
import StudentAcademic from "./pages/StudentAcademic";

import AdminUsers from "./pages/AdminUsers";
import CreateStudent from "./pages/CreateStudent";
import Students from "./pages/Students";
import AdminStudentDetails from "./pages/AdminStudentDetails";

import ResultEntry from "./pages/ResultEntry";

import AdminFees from "./pages/AdminFees";
import StudentFees from "./pages/StudentFees";

import Readmission from "./pages/Readmission";
import AdminReadmission from "./pages/AdminReadmission";

import AdminTimetable from "./pages/AdminTimetable";
import Timetable from "./pages/Timetable";

import StudentFeedback from "./pages/StudentFeedback";
import FeedbackManagement from "./pages/FeedbackManagement";

// =====================================================
// NOTIFICATIONS
// =====================================================

import Notifications from "./pages/Notifications";
import NotificationManagement from "./pages/NotificationManagement";


// =====================================================
// PROTECTED ROUTE
// =====================================================

function Protected({
  children,
  roles
}) {

  const {
    user,
    loading
  } = useAuth();

  const location =
    useLocation();


  // ===================================================
  // AUTH LOADING
  // ===================================================

  if (loading) {
    return (
      <div className="loading-screen">
        Loading portal...
      </div>
    );
  }


  // ===================================================
  // NOT LOGGED IN
  // ===================================================

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{
          from: location.pathname
        }}
        replace
      />
    );
  }


  // ===================================================
  // ROLE CHECK
  // ===================================================

  if (
    roles &&
    !roles.includes(user.role)
  ) {
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }


  return children;
}


// =====================================================
// APPLICATION ROUTES
// =====================================================

function AppRoutes() {

  return (
    <Routes>

      {/* =================================================
          LOGIN
      ================================================= */}

      <Route
        path="/login"
        element={<Login />}
      />


      {/* =================================================
          PROTECTED APPLICATION
          Layout wraps ALL protected pages
      ================================================= */}

      <Route
        path="/*"
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >

        {/* =================================================
            DASHBOARD
        ================================================= */}

        <Route
          index
          element={<Dashboard />}
        />


        {/* =================================================
            STUDENT RESULTS
        ================================================= */}

        <Route
          path="results"
          element={
            <Protected
              roles={[
                "student"
              ]}
            >
              <Results />
            </Protected>
          }
        />


        {/* =================================================
            STUDENT PROFILE
        ================================================= */}

        <Route
          path="profile"
          element={
            <Protected
              roles={[
                "student"
              ]}
            >
              <StudentProfile />
            </Protected>
          }
        />


        {/* =================================================
            STUDENT BANK DETAILS
        ================================================= */}

        <Route
          path="student/bank-details"
          element={
            <Protected
              roles={[
                "student"
              ]}
            >
              <BankDetails />
            </Protected>
          }
        />


        {/* =================================================
            STUDENT ACADEMIC
        ================================================= */}

        <Route
          path="student/academic"
          element={
            <Protected
              roles={[
                "student"
              ]}
            >
              <StudentAcademic />
            </Protected>
          }
        />


        {/* =================================================
            STUDENT FEES
        ================================================= */}

        <Route
          path="student/fees"
          element={
            <Protected
              roles={[
                "student"
              ]}
            >
              <StudentFees />
            </Protected>
          }
        />


        {/* =================================================
            STUDENT READMISSION
        ================================================= */}

        <Route
          path="student/readmission"
          element={
            <Protected
              roles={[
                "student"
              ]}
            >
              <Readmission />
            </Protected>
          }
        />


        {/* =================================================
            STUDENT TIMETABLE
        ================================================= */}

        <Route
          path="student/timetable"
          element={
            <Protected
              roles={[
                "student"
              ]}
            >
              <Timetable />
            </Protected>
          }
        />


        {/* =================================================
            STUDENT FEEDBACK
        ================================================= */}

        <Route
          path="student/feedback"
          element={
            <Protected
              roles={[
                "student"
              ]}
            >
              <StudentFeedback />
            </Protected>
          }
        />


        {/* =================================================
            STUDENT NOTIFICATIONS
        ================================================= */}

        <Route
          path="student/notifications"
          element={
            <Protected
              roles={[
                "student"
              ]}
            >
              <Notifications />
            </Protected>
          }
        />


        {/* =================================================
            TEACHER TIMETABLE
        ================================================= */}

        <Route
          path="teacher/timetable"
          element={
            <Protected
              roles={[
                "teacher"
              ]}
            >
              <Timetable />
            </Protected>
          }
        />


        {/* =================================================
            TEACHER FEEDBACK
        ================================================= */}

        <Route
          path="teacher/feedback"
          element={
            <Protected
              roles={[
                "teacher"
              ]}
            >
              <FeedbackManagement />
            </Protected>
          }
        />


        {/* =================================================
            TEACHER NOTIFICATIONS
        ================================================= */}

        <Route
          path="teacher/notifications"
          element={
            <Protected
              roles={[
                "teacher"
              ]}
            >
              <NotificationManagement />
            </Protected>
          }
        />


        {/* =================================================
            ADMIN TIMETABLE
        ================================================= */}

        <Route
          path="admin/timetable"
          element={
            <Protected
              roles={[
                "admin"
              ]}
            >
              <AdminTimetable />
            </Protected>
          }
        />


        {/* =================================================
            ADMIN FEES
        ================================================= */}

        <Route
          path="admin/fees"
          element={
            <Protected
              roles={[
                "admin"
              ]}
            >
              <AdminFees />
            </Protected>
          }
        />


        {/* =================================================
            ADMIN READMISSION
        ================================================= */}

        <Route
          path="admin/readmission"
          element={
            <Protected
              roles={[
                "admin"
              ]}
            >
              <AdminReadmission />
            </Protected>
          }
        />


        {/* =================================================
            ADMIN FEEDBACK
        ================================================= */}

        <Route
          path="admin/feedback"
          element={
            <Protected
              roles={[
                "admin"
              ]}
            >
              <FeedbackManagement />
            </Protected>
          }
        />


        {/* =================================================
            ADMIN NOTIFICATIONS
        ================================================= */}

        <Route
          path="admin/notifications"
          element={
            <Protected
              roles={[
                "admin"
              ]}
            >
              <NotificationManagement />
            </Protected>
          }
        />


        {/* =================================================
            STUDENTS
        ================================================= */}

        <Route
          path="students"
          element={
            <Protected
              roles={[
                "admin",
                "teacher",
                "counselor"
              ]}
            >
              <Students />
            </Protected>
          }
        />


        {/* =================================================
            STUDENT DETAILS
        ================================================= */}

        <Route
          path="students/:studentId"
          element={
            <Protected
              roles={[
                "admin",
                "teacher",
                "counselor"
              ]}
            >
              <AdminStudentDetails />
            </Protected>
          }
        />


        {/* =================================================
            CREATE STUDENT
        ================================================= */}

        <Route
          path="students/create"
          element={
            <Protected
              roles={[
                "admin",
                "counselor"
              ]}
            >
              <CreateStudent />
            </Protected>
          }
        />


        {/* =================================================
            ADD RESULT
        ================================================= */}

        <Route
          path="results/add"
          element={
            <Protected
              roles={[
                "admin",
                "teacher"
              ]}
            >
              <ResultEntry />
            </Protected>
          }
        />


        {/* =================================================
            ADMIN STAFF MANAGEMENT
        ================================================= */}

        <Route
          path="admin/users"
          element={
            <Protected
              roles={[
                "admin"
              ]}
            >
              <AdminUsers />
            </Protected>
          }
        />

      </Route>


      {/* =================================================
          FALLBACK
      ================================================= */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />

    </Routes>
  );
}


// =====================================================
// APP
// =====================================================

export default function App() {

  return (
    <AuthProvider>

      <AppRoutes />

    </AuthProvider>
  );
}