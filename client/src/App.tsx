import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { PublicLayout } from './components/layout/Navbar';
import { UserLayout } from './components/layout/UserLayout';
import { AdminLayout } from './components/layout/AdminSidebar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';

import HomePage from './pages/public/Home';
import BooksPage from './pages/public/Books';
import BookDetailsPage from './pages/public/BookDetails';
import LoginPage from './pages/public/Login';
import RegisterPage from './pages/public/Register';
import { ForgotPasswordPage, ResetPasswordPage, VerifyEmailPage } from './pages/public/AuthExtra';
import { CategoriesPage, SearchPage } from './pages/public/StaticPages';
import AboutPage from './pages/public/About';
import ContactPage from './pages/public/Contact';
import PrivacyPolicyPage from './pages/public/PrivacyPolicy';
import TermsPage from './pages/public/Terms';
import DisclaimerPage from './pages/public/Disclaimer';

import DashboardPage from './pages/user/Dashboard';
import LibraryPage from './pages/user/Library';
import WishlistPage from './pages/user/Wishlist';
import OrdersPage from './pages/user/Orders';
import ProfilePage from './pages/user/Profile';
import ReaderPage from './pages/user/ReaderPage';

import AdminDashboardPage, { AdminAnalyticsPage } from './pages/admin/AdminDashboard';
import AdminBooksPage from './pages/admin/AdminBooks';
import AdminCategoriesPage, { AdminUsersPage, AdminOrdersPage } from './pages/admin/AdminManage';
import AdminCouponsPage from './pages/admin/AdminCoupons';
import AdminUsersDirectoryPage from './pages/admin/AdminUsersDirectory';
import AdminBannersPage from './pages/admin/AdminBanners';

function AnimatedPage({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
    >
      {children}
    </motion.div>
  );
}

function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route element={<PublicLayout />}>
          <Route index element={<AnimatedPage><HomePage /></AnimatedPage>} />
          <Route path="books" element={<AnimatedPage><BooksPage /></AnimatedPage>} />
          <Route path="books/:slug" element={<AnimatedPage><BookDetailsPage /></AnimatedPage>} />
          <Route path="categories" element={<AnimatedPage><CategoriesPage /></AnimatedPage>} />
          <Route path="search" element={<AnimatedPage><SearchPage /></AnimatedPage>} />
          <Route path="about" element={<AnimatedPage><AboutPage /></AnimatedPage>} />
          <Route path="contact" element={<AnimatedPage><ContactPage /></AnimatedPage>} />
          <Route path="privacy-policy" element={<AnimatedPage><PrivacyPolicyPage /></AnimatedPage>} />
          <Route path="terms" element={<AnimatedPage><TermsPage /></AnimatedPage>} />
          <Route path="disclaimer" element={<AnimatedPage><DisclaimerPage /></AnimatedPage>} />
          <Route path="login" element={<AnimatedPage><LoginPage /></AnimatedPage>} />
          <Route path="register" element={<AnimatedPage><RegisterPage /></AnimatedPage>} />
          <Route path="forgot-password" element={<AnimatedPage><ForgotPasswordPage /></AnimatedPage>} />
          <Route path="reset-password" element={<AnimatedPage><ResetPasswordPage /></AnimatedPage>} />
          <Route path="verify-email" element={<AnimatedPage><VerifyEmailPage /></AnimatedPage>} />
        </Route>

        <Route
          element={
            <ProtectedRoute>
              <PublicLayout />
            </ProtectedRoute>
          }
        >
          <Route element={<UserLayout />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="library" element={<LibraryPage />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="reader/:id" element={<ReaderPage />} />
          </Route>
        </Route>

        <Route
          path="admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="books" element={<AdminBooksPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="users-directory" element={<AdminUsersDirectoryPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="coupons" element={<AdminCouponsPage />} />
          <Route path="banners" element={<AdminBannersPage />} />
          <Route path="analytics" element={<AdminAnalyticsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
