import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';
import ErrorBoundary from './components/common/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import { PortfolioProvider } from './context/PortfolioContext';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import MainLayout from './layouts/MainLayout';
import { ProtectedRoute, PublicOnlyRoute } from './routes/ProtectedRoute';

import Home from './pages/public/Home';
import Features from './pages/public/Features';
import Templates from './pages/public/Templates';
import Pricing from './pages/public/Pricing';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import { ForgotPassword, ResetPassword } from './pages/public/PasswordReset';
import { PrivacyPolicy, TermsOfService } from './pages/public/Legal';

const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const PortfolioEditor = lazy(() => import('./pages/dashboard/PortfolioEditor'));
const PortfolioFullPreview = lazy(() => import('./pages/dashboard/PortfolioFullPreview'));
const Projects = lazy(() => import('./pages/dashboard/Projects'));
const DashboardTemplates = lazy(() => import('./pages/dashboard/Templates'));
const Analytics = lazy(() => import('./pages/dashboard/Analytics'));
const Publish = lazy(() => import('./pages/dashboard/Publish'));
const Settings = lazy(() => import('./pages/dashboard/Settings'));

function PageFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-accent-primary border-t-transparent" />
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <AuthProvider>
          <PortfolioProvider>
            <BrowserRouter>
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  {/* Public Marketing Routes */}
                  <Route element={<MainLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/features" element={<Features />} />
                    <Route path="/templates" element={<Templates />} />
                    <Route path="/pricing" element={<Pricing />} />
                    <Route path="/privacy" element={<PrivacyPolicy />} />
                    <Route path="/terms" element={<TermsOfService />} />
                  </Route>

                  {/* Auth Routes */}
                  <Route element={<PublicOnlyRoute />}>
                    <Route element={<AuthLayout />}>
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                    </Route>
                  </Route>
                  <Route element={<AuthLayout />}>
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                  </Route>

                  {/* Protected Dashboard Routes */}
                  <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard/preview" element={<PortfolioFullPreview />} />
                    <Route element={<DashboardLayout />}>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/dashboard/portfolio" element={<PortfolioEditor />} />
                      <Route path="/dashboard/projects" element={<Projects />} />
                      <Route path="/dashboard/templates" element={<DashboardTemplates />} />
                      <Route path="/dashboard/analytics" element={<Analytics />} />
                      <Route path="/dashboard/publish" element={<Publish />} />
                      <Route path="/dashboard/settings" element={<Settings />} />
                    </Route>
                  </Route>

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>

            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: '#18181B',
                  color: '#FAFAFA',
                  border: '1px solid #27272A',
                  fontSize: '0.875rem',
                },
              }}
            />
          </PortfolioProvider>
        </AuthProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

export default App;
