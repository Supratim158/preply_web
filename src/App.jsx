import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import AnimatedBackground from './components/common/AnimatedBackground';
import SplashScreen from './components/common/SplashScreen';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ATSCheckerPage from './pages/ATSCheckerPage';
import ResumeOptimizerPage from './pages/ResumeOptimizerPage';
import MockInterviewPage from './pages/MockInterviewPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import InstallAppPage from './pages/InstallAppPage';

function AppRoutes() {
  const { loading } = useAuth();
  const [minSplashDone, setMinSplashDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinSplashDone(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const showSplash = loading || !minSplashDone;

  return (
    <>
      <AnimatePresence>
        {showSplash && (
          <SplashScreen message="Syncing your Preply AI workspace..." />
        )}
      </AnimatePresence>

      {!showSplash && (
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/install-app" element={<InstallAppPage />} />

          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/ats-checker" element={<ATSCheckerPage />} />
            <Route path="/resume-optimizer" element={<ResumeOptimizerPage />} />
            <Route path="/mock-interview" element={<MockInterviewPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </>
  );
}

export default function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
          <AnimatedBackground />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#151515',
                color: '#F5F5F5',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                fontSize: '13px',
              },
              success: {
                iconTheme: {
                  primary: '#E7B66B',
                  secondary: '#080808',
                },
              },
              error: {
                iconTheme: {
                  primary: '#EF4444',
                  secondary: '#080808',
                },
              },
            }}
          />

          <AppRoutes />
        </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}
