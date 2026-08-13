import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Home
import HomePage from "./features/home/pages/HomePage";

// Auth
import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";

// Layouts
import DashboardLayout from "./layouts/DashboardLayout";

// Dashboard / Profile
import Dashboard from "./features/dashboard/pages/Dashboard";
import Profile from "./features/profile/pages/Profile";
import CompleteProfilePage from "./features/profile/pages/CompleteProfilePage";
import EditProfile from "./features/profile/pages/EditProfile";

// Avatar
import CreateAvatar from "./features/avatar/pages/CreateAvatar";

// Posts
import PostsPage from "./features/posts/pages/PostsPage";
import { FeedProvider } from "./features/posts/context/FeedContext";

// Countries
import CountriesPage from "./features/countries/pages/CountriesPage";
import CountryDetailsPage from "./features/countries/pages/CountryDetailsPage";

// Universities
import UniversitiesPage from "./features/universities/pages/UniversitiesPage";
import UniversityDetailsPage from "./features/universities/pages/UniversityDetailsPage";

// Academic
import Faculties from "./features/faculties/pages/Faculties";
import FacultySpacePage from "./features/faculties/pages/FacultySpacePage";
import LevelsPage from "./features/levels/pages/LevelsPage";
import Semesters from "./features/semesters/pages/Semesters";
import SemesterSpacePage from "./features/semesters/pages/SemesterSpacePage";
import Modules from "./features/modules/pages/Modules";
import Subjects from "./features/subjects/pages/Subjects";

// Admin
import AdminRoutes from "./features/admin/routes/adminRoutes";

export default function App() {
  return (
    <BrowserRouter>
      <FeedProvider>
        <Routes>

          {/* =====================================================
              PUBLIC
          ===================================================== */}

          <Route
            path="/"
            element={<HomePage />}
          />

          <Route
            path="/login"
            element={<LoginPage />}
          />

          <Route
            path="/register"
            element={<RegisterPage />}
          />

          <Route
            path="/complete-profile"
            element={<CompleteProfilePage />}
          />

          <Route
            path="/create-avatar"
            element={<CreateAvatar />}
          />


          {/* =====================================================
              ADMIN
          ===================================================== */}

          <Route
            path="/admin/*"
            element={<AdminRoutes />}
          />


          {/* =====================================================
              PROTECTED AREA
          ===================================================== */}

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>

              {/* =================================================
                  DASHBOARD
              ================================================= */}

              <Route
                path="/dashboard"
                element={<Dashboard />}
              />


              {/* =================================================
                  PROFILE
              ================================================= */}

              <Route
                path="/profile"
                element={<Profile />}
              />

              <Route
                path="/profile/edit"
                element={<EditProfile />}
              />


              {/* =================================================
                  GLOBAL POSTS
              ================================================= */}

              <Route
                path="/posts"
                element={<PostsPage />}
              />


              {/* =================================================
                  COUNTRIES
              ================================================= */}

              <Route
                path="/countries"
                element={<CountriesPage />}
              />

              <Route
                path="/countries/:countryId"
                element={<CountryDetailsPage />}
              />


              {/* =================================================
                  UNIVERSITIES
              ================================================= */}

              <Route
                path="/universities"
                element={<UniversitiesPage />}
              />

              <Route
                path="/universities/:slug"
                element={<UniversityDetailsPage />}
              />


              {/* =================================================
                  FACULTIES
              ================================================= */}

              <Route
                path="/faculties"
                element={<Faculties />}
              />


              {/* =================================================
                  FACULTY SPACE
              ================================================= */}

              <Route
                path="/faculties/:id/specialties"
                element={<FacultySpacePage />}
              />


              {/* =================================================
                  SPECIALTY → LEVELS
              ================================================= */}

              <Route
                path="/specialties/:id/levels"
                element={<LevelsPage />}
              />


              {/* =================================================
                  LEVEL → SEMESTERS
              ================================================= */}

              <Route
                path="/levels/:levelId/semesters"
                element={<Semesters />}
              />


              {/* =================================================
                  SEMESTER SPACE
                  
                  عند اختيار السداسي:
                  /semesters/:semesterId

                  هذه هي الصفحة الرئيسية للسداسي.
              ================================================= */}

              <Route
                path="/semesters/:semesterId"
                element={<SemesterSpacePage />}
              />


              {/* =================================================
                  SEMESTER → MODULES
                  
                  مسار منفصل لعرض الوحدات فقط.
              ================================================= */}

              <Route
                path="/semesters/:semesterId/modules"
                element={<Modules />}
              />


              {/* =================================================
                  MODULE → SUBJECTS
              ================================================= */}

              <Route
                path="/modules/:moduleId/subjects"
                element={<Subjects />}
              />

            </Route>
          </Route>


          {/* =====================================================
              FALLBACK
          ===================================================== */}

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
      </FeedProvider>
    </BrowserRouter>
  );
}