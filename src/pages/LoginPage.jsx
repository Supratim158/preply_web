import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';
import { Mail, Lock, User, ArrowRight, KeyRound, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../components/common/Logo';
import { authService } from '../services/authService';
import { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'otp'
  const [form, setForm] = useState({ name: '', email: '', password: '', otp: '' });
  const [loading, setLoading] = useState(false);
  const { user, persistSession, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user?.verification !== false) {
      navigate('/dashboard', { replace: true });
    } else if (user && user.verification === false) {
      setForm((prev) => ({ ...prev, email: user.email || prev.email }));
      setMode('otp');
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    if (searchParams.get('expired') === '1') {
      toast.error('Your session expired. Please sign in again.');
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please enter your email and password');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.login({
        email: form.email.trim(),
        password: form.password,
      });
      const { userToken, ...userData } = res;
      if (!userToken) {
        throw new Error('Authentication token not received');
      }
      if (userData.verification === false) {
        persistSession(userData, userToken);
        setForm((prev) => ({ ...prev, email: userData.email || prev.email }));
        try {
          await authService.resendOtp({ email: userData.email || form.email.trim() });
        } catch {
          // ignore if email send fails
        }
        toast('Please verify your email with the OTP sent to your inbox.');
        setMode('otp');
        return;
      }
      persistSession(userData, userToken);
      toast.success(`Welcome back, ${userData.name || 'Candidate'}!`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Login failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || form.password.length < 6) {
      toast.error('Enter name, valid email, and password (min 6 chars)');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.success(res.message || 'Account created! Enter the OTP sent to your email.');
      setMode('otp');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!form.otp.trim()) {
      toast.error('Please enter the verification OTP');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.verifyOtp({
        email: form.email.trim(),
        otp: form.otp.trim(),
      });
      const { userToken, status, message, ...userData } = res;
      if (userToken) {
        persistSession(userData, userToken);
        toast.success(message || 'Email verified! Welcome to Preply.');
        navigate('/dashboard', { replace: true });
      } else {
        toast.success(message || 'Verified! Please sign in.');
        setMode('login');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Invalid OTP'));
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!form.email.trim()) return;
    setLoading(true);
    try {
      const res = await authService.resendOtp({ email: form.email.trim() });
      toast.success(res.message || 'New OTP sent to your email');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not resend OTP'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) {
      toast.error('Google authentication did not return a credential');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.googleLogin({
        idToken: credentialResponse.credential,
      });
      const { userToken, ...userData } = res;
      if (!userToken) {
        throw new Error('Authentication token not received');
      }
      if (userData.verification === false) {
        persistSession(userData, userToken);
        setForm((prev) => ({ ...prev, email: userData.email || prev.email }));
        toast('Please verify your email with the OTP sent to your inbox.');
        setMode('otp');
        return;
      }
      persistSession(userData, userToken);
      toast.success(`Signed in as ${userData.name || userData.email}`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Google sign-in failed'));
    } finally {
      setLoading(false);
    }
  };

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  return (
    <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <Link to="/" className="mb-8">
        <Logo size="lg" />
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-panel glow-border w-full max-w-md rounded-3xl p-6 sm:p-8"
      >
        {/* Mode Switcher */}
        {mode !== 'otp' && (
          <div className="mb-6 grid grid-cols-2 rounded-xl border border-white/[0.08] bg-[#101010] p-1">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-lg py-2 text-sm font-medium transition-all ${
                mode === 'login'
                  ? 'bg-[#D97736] text-[#080808] shadow-sm'
                  : 'text-[#999999] hover:text-[#F5F5F5]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`rounded-lg py-2 text-sm font-medium transition-all ${
                mode === 'register'
                  ? 'bg-[#D97736] text-[#080808] shadow-sm'
                  : 'text-[#999999] hover:text-[#F5F5F5]'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {mode === 'login' && (
            <motion.form
              key="login"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleLogin}
              className="space-y-4"
            >
              <div>
                <h1 className="text-xl font-bold text-[#F5F5F5]">Welcome back</h1>
                <p className="mt-1 text-xs text-[#999999]">
                  Sign in to access your AI career dashboard
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999999]" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    className="w-full rounded-xl border border-white/[0.1] bg-[#101010] py-2.5 pl-10 pr-4 text-sm text-[#F5F5F5] placeholder-[#999999]/50 focus:border-[#D97736] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999999]" />
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                    className="w-full rounded-xl border border-white/[0.1] bg-[#101010] py-2.5 pl-10 pr-4 text-sm text-[#F5F5F5] placeholder-[#999999]/50 focus:border-[#D97736] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] py-2.5 text-sm font-semibold text-[#080808] shadow-[0_0_20px_-4px_rgba(217,119,54,0.55)] transition-opacity disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign In'}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </motion.form>
          )}

          {mode === 'register' && (
            <motion.form
              key="register"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleRegister}
              className="space-y-4"
            >
              <div>
                <h1 className="text-xl font-bold text-[#F5F5F5]">Create your account</h1>
                <p className="mt-1 text-xs text-[#999999]">
                  Start optimizing your resume & interview skills
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999999]" />
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Alex Morgan"
                    required
                    className="w-full rounded-xl border border-white/[0.1] bg-[#101010] py-2.5 pl-10 pr-4 text-sm text-[#F5F5F5] placeholder-[#999999]/50 focus:border-[#D97736] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999999]" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    className="w-full rounded-xl border border-white/[0.1] bg-[#101010] py-2.5 pl-10 pr-4 text-sm text-[#F5F5F5] placeholder-[#999999]/50 focus:border-[#D97736] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                  Password (min 6 characters)
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999999]" />
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#101010] py-2.5 pl-10 pr-4 text-sm text-[#F5F5F5] placeholder-[#999999]/50 focus:border-[#D97736] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] py-2.5 text-sm font-semibold text-[#080808] shadow-[0_0_20px_-4px_rgba(217,119,54,0.55)] transition-opacity disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Account'}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </motion.form>
          )}

          {mode === 'otp' && (
            <motion.form
              key="otp"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleVerifyOtp}
              className="space-y-4"
            >
              <div>
                <h1 className="text-xl font-bold text-[#F5F5F5]">Verify your email</h1>
                <p className="mt-1 text-xs text-[#999999]">
                  Enter the OTP sent to <span className="text-[#E7B66B]">{form.email}</span>
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                  OTP Code
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999999]" />
                  <input
                    type="text"
                    name="otp"
                    value={form.otp}
                    onChange={handleChange}
                    placeholder="Enter OTP"
                    required
                    className="w-full rounded-xl border border-white/[0.1] bg-[#101010] py-2.5 pl-10 pr-4 text-sm tracking-widest text-[#F5F5F5] placeholder-[#999999]/50 focus:border-[#D97736] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] py-2.5 text-sm font-semibold text-[#080808]"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify & Continue'}
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading}
                  className="text-[#E7B66B] hover:underline"
                >
                  Resend OTP
                </button>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMode('login');
                  }}
                  className="text-[#999999] hover:text-[#F5F5F5]"
                >
                  Back to Sign In
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Divider & Google OAuth */}
        {mode !== 'otp' && (
          <>
            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/[0.08]" />
              <span className="text-xs text-[#999999]">or continue with</span>
              <div className="h-px flex-1 bg-white/[0.08]" />
            </div>

            <div className="flex justify-center">
              {googleClientId ? (
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => toast.error('Google sign-in was cancelled or failed')}
                  theme="filled_black"
                  shape="pill"
                  size="large"
                  text="continue_with"
                  width="360"
                />
              ) : (
                <p className="text-center text-xs text-[#999999]">
                  Configure <code className="text-[#E7B66B]">VITE_GOOGLE_CLIENT_ID</code> in{' '}
                  <code>.env</code> to enable Google Sign-In.
                </p>
              )}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
