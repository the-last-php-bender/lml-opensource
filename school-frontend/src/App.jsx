import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterStudent from './pages/RegisterStudent';
import ResultEntry from './pages/ResultEntry';
import PayFees from './pages/PayFees';
import Dashboard from './pages/Dashboard';
import BatchEnrollment from './pages/BatchEnrollment';
import StaffManagement from './pages/StaffManagement';
import ResultCollation from './pages/ResultCollation';
import CourseManagement from './pages/CourseManagement';
import CoursewareManagement from './pages/CoursewareManagement';
import Profile from './pages/Profile';
import DepartmentManagement from './pages/DepartmentManagement';
import CourseRegistration from './pages/CourseRegistration';
import CoursewareViewer from './pages/CoursewareViewer';
import AIChatBox from './components/AIChatBox';
import MainLayout from './components/MainLayout';
import { ThemeProvider } from './context/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="min-h-screen transition-colors duration-300">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            
            {/* Protected Academic Routes */}
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/register" element={<RegisterStudent />} />
              <Route path="/results" element={<ResultEntry />} />
              <Route path="/pay-fees" element={<PayFees />} />
              <Route path="/batch-enroll" element={<BatchEnrollment />} />
              <Route path="/staff-management" element={<StaffManagement />} />
              <Route path="/course-management" element={<CourseManagement />} />
              <Route path="/department-management" element={<DepartmentManagement />} />
              <Route path="/course-registration" element={<CourseRegistration />} />
              <Route path="/collation" element={<ResultCollation />} />
              <Route path="/collation/:studentId" element={<ResultCollation />} />
              <Route path="/staff/courseware" element={<CoursewareManagement />} />
              <Route path="/student/courseware" element={<CoursewareViewer />} />
              <Route path="/profile" element={<Profile />} />
            </Route>

            <Route path="/" element={<Navigate to="/login" />} />
          </Routes>
          
          {/* Global AI Assistant */}
          <AIChatBox />
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
