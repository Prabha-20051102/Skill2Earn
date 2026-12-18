import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { SocketProvider } from './context/SocketContext';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import ExploreTasksPage from './pages/public/ExploreTasksPage';
import FindTalentPage from './pages/public/FindTalentPage';
import TaskDetailsPage from './pages/public/TaskDetailsPage';
import PublicProfilePage from './pages/public/PublicProfilePage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import AboutPage from './pages/public/AboutPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import ForgotPasswordPage from './pages/public/ForgotPasswordPage';
import TermsPage from './pages/public/TermsPage';

// User Dashboard Pages
import DashboardOverview from './pages/dashboard/DashboardOverview';
import MyProfilePage from './pages/dashboard/MyProfilePage';
import PostTaskPage from './pages/dashboard/PostTaskPage';
import MyApplicationsPage from './pages/dashboard/MyApplicationsPage';
import MyWorkPage from './pages/dashboard/MyWorkPage';
import MessagesPage from './pages/dashboard/MessagesPage';
import NotificationsPage from './pages/dashboard/NotificationsPage';
import PaymentsPage from './pages/dashboard/PaymentsPage';
import PaymentDetailsPage from './pages/dashboard/PaymentDetailsPage';
import ReviewsPage from './pages/dashboard/ReviewsPage';
import VerificationSubmissionPage from './pages/dashboard/VerificationSubmissionPage';
import SettingsPage from './pages/dashboard/SettingsPage';

// Admin Pages
import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminVerificationPage from './pages/admin/AdminVerificationPage';
import AdminTasksPage from './pages/admin/AdminTasksPage';
import AdminApplicationsPage from './pages/admin/AdminApplicationsPage';
import AdminPaymentsPage from './pages/admin/AdminPaymentsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';
import AdminSuspiciousPage from './pages/admin/AdminSuspiciousPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface dark:bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const AdminRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface dark:bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
};

const App = () => {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <SocketProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/explore" element={<ExploreTasksPage />} />
                <Route path="/talent" element={<FindTalentPage />} />
                <Route path="/tasks/:id" element={<TaskDetailsPage />} />
                <Route path="/profile/:userId" element={<PublicProfilePage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/terms" element={<TermsPage />} />

                {/* Protected User Dashboard Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DashboardOverview />} />
                  <Route path="profile" element={<MyProfilePage />} />
                  <Route path="post-task" element={<PostTaskPage />} />
                  <Route path="applications" element={<MyApplicationsPage />} />
                  <Route path="work" element={<MyWorkPage />} />
                  <Route path="messages" element={<MessagesPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="payments" element={<PaymentsPage />} />
                  <Route path="payments/:id" element={<PaymentDetailsPage />} />
                  <Route path="earnings" element={<PaymentsPage defaultView="worker" />} />
                  <Route path="reviews" element={<ReviewsPage />} />
                  <Route path="verification" element={<VerificationSubmissionPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>

                {/* Protected Admin Dashboard Routes */}
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminLayout />
                    </AdminRoute>
                  }
                >
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="verifications" element={<AdminVerificationPage />} />
                  <Route path="tasks" element={<AdminTasksPage />} />
                  <Route path="applications" element={<AdminApplicationsPage />} />
                  <Route path="payments" element={<AdminPaymentsPage />} />
                  <Route path="reports" element={<AdminReportsPage />} />
                  <Route path="reviews" element={<AdminReviewsPage />} />
                  <Route path="suspicious" element={<AdminSuspiciousPage />} />
                  <Route path="analytics" element={<AdminAnalyticsPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </SocketProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
};

export default App;
