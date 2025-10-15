import React, { Suspense, lazy } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Navigate, 
  useLocation 
} from 'react-router-dom';
import { motion } from 'framer-motion';

// Contexts and Providers
import {
  ThemeProvider,
  AIProvider,
  ToastProvider,
  LoadingProvider,
  UserProvider,
  AnalyticsProvider,
  ErrorBoundary
} from './contexts/PremiumContexts';

// Components
import { Loading } from './components/ui/PremiumComponents';
import ThemeToggle from './components/ThemeToggle';
import TeacherManagement from './components/admin/TeacherManagement';
import StudentManagement from './components/admin/StudentManagement';
import ParentManagement from './components/admin/ParentManagement';
import AcademicContentControl from './screens/AcademicContentControl';

// Styles
import './styles/premium-design-system.css';

// Lazy loaded components
const LandingPage = lazy(() => import('./components/LandingPage'));
const LoginPage = lazy(() => import('./components/LoginPageNew'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
// New Teacher Dashboard
const TeacherDashboard = lazy(() => import('./screens/NewTeacherDashboard'));
const ParentDashboard = lazy(() => import('./screens/ParentDashboard'));
const StudentDashboard = lazy(() => import('./screens/StudentDashboard'));
const StudentCourses = lazy(() => import('./screens/StudentCourses'));
const StudentAssignments = lazy(() => import('./screens/StudentAssignments'));
const StudentGrades = lazy(() => import('./screens/StudentGrades'));
const StudentCalendar = lazy(() => import('./screens/StudentCalendar'));
const StudentMessages = lazy(() => import('./screens/StudentMessages'));
const StudentProfile = lazy(() => import('./screens/StudentProfile'));
const ClassManagement = lazy(() => import('./screens/ClassManagement'));
const CourseManagement = lazy(() => import('./screens/CourseManagement'));
const Communication = lazy(() => import('./screens/Communication'));
const ReportsTracking = lazy(() => import('./screens/ReportsTrackingScheduling'));
const AnalyticsInsights = lazy(() => import('./screens/AnalyticsInsights'));

// Premium Loading Component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
    <div className="text-center">
      <p className="text-gray-600 dark:text-gray-300 text-lg font-medium">
        Loading...
      </p>
    </div>
  </div>
);

// Animated Route Component
const AnimatedRoute = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
);

// Conditional Theme Toggle Component
const ConditionalThemeToggle = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isLoginPage = location.pathname === '/login';
  
  if (isAdminRoute || isLoginPage) {
    return null;
  }
  
  return <ThemeToggle />;
};

// Main App Component
const App = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <UserProvider>
          <AIProvider>
            <AnalyticsProvider>
              <ToastProvider>
                <LoadingProvider>
                  <Router>
                    <ConditionalThemeToggle />
                    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-blue-900 transition-all duration-300">
                      <Suspense fallback={<PageLoader />}>
                        <Routes>
                          {/* Public Routes */}
                          <Route path="/" element={<LandingPage />} />
                          <Route path="/login" element={<LoginPage />} />

                          {/* Admin Routes */}
                          <Route path="/admin/dashboard" element={<AdminDashboard />} />
                          <Route path="/admin/class-management" element={<ClassManagement />} />
                          <Route path="/admin/teacher-management" element={<TeacherManagement />} />
                          <Route path="/admin/student-management" element={<StudentManagement />} />
                          <Route path="/admin/parent-management" element={<ParentManagement />} />
                          <Route path="/admin/course-management" element={<CourseManagement />} />
                          <Route path="/admin/communication" element={<Communication />} />
                          <Route path="/admin/content-management" element={<AcademicContentControl />} />
                          <Route path="/admin/reports-tracking-scheduling" element={<ReportsTracking />} />
                          <Route path="/admin/analytics-insights" element={<AnalyticsInsights />} />

                          {/* Teacher Routes */}
                          <Route path="/teacher/dashboard" element={<TeacherDashboard />} />

                          {/* Parent Routes */}
                          <Route path="/parent/dashboard" element={<ParentDashboard />} />

                          {/* Student Routes */}
                          <Route path="/student/dashboard" element={<StudentDashboard />} />
                          <Route path="/student/courses" element={<StudentCourses />} />
                          <Route path="/student/assignments" element={<StudentAssignments />} />
                          <Route path="/student/grades" element={<StudentGrades />} />
                          <Route path="/student/calendar" element={<StudentCalendar />} />
                          <Route path="/student/messages" element={<StudentMessages />} />
                          <Route path="/student/profile" element={<StudentProfile />} />

                          {/* Catch all route */}
                          <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                      </Suspense>
                    </div>
                  </Router>
                </LoadingProvider>
              </ToastProvider>
            </AnalyticsProvider>
          </AIProvider>
        </UserProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;