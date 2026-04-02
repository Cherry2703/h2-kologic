import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthProvider, { useAuth } from './context/AuthContext';
import Header from './components/Navbar';
import Dashboard from './pages/Dashboard';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import PayslipsPage from './pages/PayslipsPage';
import CompanyInfoPage from './pages/CompanyInfoPage';
import EmployeesPage from './pages/EmployeesPage';
import AttendancePage from './pages/AttendancePage';
import CalendarPage from './pages/CalendarPage';
import LeavesPage from './pages/LeavesPage';
import TeamPage from './pages/TeamPage';
import PayrollPage from './pages/PayrollPage';
import AdminAnalyticsPage from './pages/AdminAnalyticsPage';

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-500 flex flex-col">
      <Header />
      <main className="flex-1 w-full max-w-[2560px] mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-8 lg:py-12">
        {children}
      </main>
    </div>
  );
};

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  
  return <MainLayout>{children}</MainLayout>;
};

function App() {
  return (
    <AuthProvider>
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />

          <Route path="/profile" element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } />

          <Route path="/payslips" element={
            <ProtectedRoute roles={['Employee', 'Manager', 'HR']}>
              <PayslipsPage />
            </ProtectedRoute>
          } />

          <Route path="/company-info" element={
            <ProtectedRoute>
              <CompanyInfoPage />
            </ProtectedRoute>
          } />

          <Route path="/employees" element={
            <ProtectedRoute roles={['Admin', 'HR', 'Manager']}>
              <EmployeesPage />
            </ProtectedRoute>
          } />

          <Route path="/attendance" element={
            <ProtectedRoute>
              <AttendancePage />
            </ProtectedRoute>
          } />

          <Route path="/calendar" element={
            <ProtectedRoute>
              <CalendarPage />
            </ProtectedRoute>
          } />

          <Route path="/leaves" element={
            <ProtectedRoute>
              <LeavesPage />
            </ProtectedRoute>
          } />

          <Route path="/team" element={
            <ProtectedRoute roles={['Admin', 'HR', 'Manager']}>
              <TeamPage />
            </ProtectedRoute>
          } />

          <Route path="/payroll" element={
            <ProtectedRoute roles={['Admin', 'HR']}>
              <PayrollPage />
            </ProtectedRoute>
          } />

          <Route path="/analytics" element={
            <ProtectedRoute roles={['Admin']}>
              <AdminAnalyticsPage />
            </ProtectedRoute>
          } />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}

export default App;
