import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileSearch,
  Sparkles,
  Mic,
  UserCheck,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Award,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import Logo from '../components/common/Logo';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    title: 'ATS Resume Analyzer',
    description:
      'Instant AI audit of your PDF resume against any job description with weighted scoring, keyword gaps, and formatting checks.',
    icon: FileSearch,
    badge: 'Weighted Audit',
  },
  {
    title: 'AI Resume Optimizer',
    description:
      'Conversational AI coach asks targeted follow-up questions to surface measurable impact and generate an ATS-winning 1-page PDF.',
    icon: Sparkles,
    badge: 'Interactive Loop',
  },
  {
    title: 'AI Mock Interview',
    description:
      'Voice-enabled 10-question mock interviews with real-time speech transcription, pacing metrics, and detailed category scoring.',
    icon: Mic,
    badge: 'Speech + AI',
  },
  {
    title: 'Career Profile',
    description:
      'Track your ATS history, interview readiness trends, skills, education, and work experience in one unified command center.',
    icon: UserCheck,
    badge: 'Unified Hub',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="relative z-10 min-h-screen text-[#F5F5F5]">
      {/* Floating Glassmorphic Navbar */}
      <div className="sticky top-4 z-40 mx-auto max-w-6xl px-4 sm:px-6">
        <header className="flex items-center justify-between rounded-2xl border border-white/[0.12] bg-[#141414]/60 px-4 py-3 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.55)] sm:px-6">
          <Link to="/">
            <Logo size="md" />
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-[#999999] md:flex">
            <a href="#home" className="transition-colors hover:text-[#F5F5F5]">
              Home
            </a>
            <a href="#features" className="transition-colors hover:text-[#F5F5F5]">
              Features
            </a>
            <a href="#about" className="transition-colors hover:text-[#F5F5F5]">
              About
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="rounded-xl border border-white/[0.12] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] backdrop-blur-md transition-colors hover:border-[#D97736]/50 sm:px-4 sm:text-sm"
            >
              {isAuthenticated ? 'Dashboard' : 'Login'}
            </Link>
            <Link
              to={isAuthenticated ? '/dashboard' : '/login?mode=register'}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-3.5 py-2 text-xs font-semibold text-[#080808] shadow-[0_0_24px_-4px_rgba(217,119,54,0.6)] transition-transform hover:scale-[1.02] sm:px-4 sm:text-sm"
            >
              Get Started
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
          </div>
        </header>
      </div>

      {/* Hero Section */}
      <section
        id="home"
        className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:pb-28 lg:pt-20"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-6"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D97736]/30 bg-[#D97736]/10 px-3.5 py-1.5 text-xs font-medium text-[#E7B66B]">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Career Intelligence
          </div>

          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-[#F5F5F5] sm:text-5xl lg:text-[54px]">
            Your Career. Your Next Level.{' '}
            <span className="bg-gradient-to-r from-[#D97736] to-[#E7B66B] bg-clip-text text-transparent">
              Powered by AI.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#999999] sm:text-lg">
            Prepare smarter, optimize your resume, and ace your next interview with your personal AI career coach.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
              <Link
                to={isAuthenticated ? '/dashboard' : '/login?mode=register'}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-6 py-3.5 text-sm font-semibold text-[#080808] shadow-[0_0_30px_-4px_rgba(217,119,54,0.65)]"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>

            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              href="#features"
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-[#151515]/80 px-6 py-3.5 text-sm font-semibold text-[#F5F5F5] backdrop-blur-md transition-colors hover:border-[#D97736]/40"
            >
              Explore Features
            </motion.a>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6 text-xs text-[#999999]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#E7B66B]" />
              1-Page ATS Resume Builder
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#E7B66B]" />
              Real-Time Voice Mock Interviews
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#E7B66B]" />
              Actionable Career Insights
            </span>
          </div>
        </motion.div>

        {/* Animated AI Visual & Floating Glassmorphism Cards */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative lg:col-span-6"
        >
          <div className="relative mx-auto max-w-lg">
            {/* Ambient core */}
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#D97736]/20 via-transparent to-[#E7B66B]/15 blur-2xl" />

            <div className="glass-panel glow-border relative overflow-hidden rounded-3xl p-6 sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#999999]">
                    Preply AI Engine
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-[#F5F5F5]">
                    Live Readiness Snapshot
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7B66B]/30 bg-[#E7B66B]/10 px-3 py-1 text-xs font-medium text-[#E7B66B]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#E7B66B]" />
                  Active
                </span>
              </div>

              {/* Floating Card 1: ATS Score */}
              <motion.div
                animate={{ y: [-4, 4, -4] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="mb-4 rounded-2xl border border-white/[0.08] bg-[#101010]/90 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D97736]/15 text-[#D97736]">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs text-[#999999]">ATS Resume Score</p>
                      <p className="text-sm font-semibold text-[#F5F5F5]">
                        Senior Frontend Engineer
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-[#E7B66B]">92</span>
                    <span className="text-xs text-[#999999]">/100</span>
                  </div>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '92%' }}
                    transition={{ duration: 1.2, delay: 0.4 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#D97736] to-[#E7B66B]"
                  />
                </div>
              </motion.div>

              {/* Floating Cards Row */}
              <div className="grid grid-cols-2 gap-4">
                <motion.div
                  animate={{ y: [3, -5, 3] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="rounded-2xl border border-white/[0.08] bg-[#101010]/90 p-4"
                >
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[#E7B66B]/15 text-[#E7B66B]">
                    <Award className="h-4 w-4" />
                  </div>
                  <p className="text-xs text-[#999999]">Interview Score</p>
                  <p className="mt-1 text-xl font-bold text-[#F5F5F5]">88%</p>
                  <p className="mt-1 text-[11px] text-[#E7B66B]">+14% vs last session</p>
                </motion.div>

                <motion.div
                  animate={{ y: [-3, 5, -3] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="rounded-2xl border border-white/[0.08] bg-[#101010]/90 p-4"
                >
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[#D97736]/15 text-[#D97736]">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <p className="text-xs text-[#999999]">Career Insights</p>
                  <p className="mt-1 text-sm font-semibold text-[#F5F5F5]">
                    Strong Technical Depth
                  </p>
                  <p className="mt-1 text-[11px] text-[#999999]">
                    128 WPM • Low fillers
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#D97736]">
            Core Capabilities
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#F5F5F5] sm:text-4xl">
            Everything you need to land your next role
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#999999] sm:text-base">
            Four tightly integrated AI workflows built to take you from resume audit to offer-ready interview performance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -4 }}
                className="glass-panel glass-panel-hover glow-border flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#D97736]/20 to-[#E7B66B]/10 text-[#E7B66B]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-[#999999]">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#F5F5F5]">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#999999]">
                    {feat.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-8 sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E7B66B]">
                About Preply
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#F5F5F5] sm:text-3xl">
                Built for candidates who want measurable career edge
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#999999] sm:text-base">
                Preply combines enterprise-grade ATS resume parsing, conversational AI optimization, and timed voice mock interviews into a single cohesive platform—now available on the web with seamless sync to your existing account.
              </p>
            </div>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center lg:justify-end">
              <Link
                to={isAuthenticated ? '/dashboard' : '/login?mode=register'}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-6 py-3 text-sm font-semibold text-[#080808]"
              >
                Start Coaching Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Install the App Section */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="glass-panel glow-border rounded-3xl p-8 sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#D97736]/30 bg-[#D97736]/10 px-3 py-1 text-xs font-medium text-[#E7B66B]">
                <Smartphone className="h-3.5 w-3.5" />
                Mobile App Available
              </div>
              <h2 className="text-2xl font-bold text-[#F5F5F5] sm:text-3xl">
                Install the Preply App
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#999999] sm:text-base">
                Get the full AI Career Coach experience on mobile—smart interview reminders, voice mock interviews with Groq Whisper, ATS resume optimization, and cloud sync.
              </p>
            </div>

            <Link
              to="/install-app"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-6 py-3.5 text-sm font-semibold text-[#080808] shadow-[0_0_24px_-4px_rgba(217,119,54,0.6)] transition-transform hover:scale-[1.02]"
            >
              <Smartphone className="h-4 w-4" />
              Install the App
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Wave-Topped Footer */}
      <footer className="relative mt-12">
        {/* Wave Top Bar */}
        <div className="w-full overflow-hidden leading-none">
          <svg
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
            className="block h-12 w-full sm:h-20"
            aria-hidden="true"
          >
            <path
              d="M0,48 C240,98 480,2 720,48 C960,94 1200,12 1440,56 L1440,100 L0,100 Z"
              fill="#101010"
            />
            <path
              d="M0,48 C240,98 480,2 720,48 C960,94 1200,12 1440,56"
              fill="none"
              stroke="rgba(217, 119, 54, 0.35)"
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="bg-[#101010] pb-10 pt-4">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
            <div className="sm:col-span-2">
              <Logo size="sm" />
              <p className="mt-3 max-w-md text-xs leading-relaxed text-[#999999] sm:text-sm">
                Preply is your personal AI career coach—combining weighted ATS resume auditing, conversational resume optimization, and real-time voice mock interviews.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F5F5F5]">
                Platform
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#999999]">
                <li>ATS Resume Analyzer</li>
                <li>AI Resume Optimizer</li>
                <li>Voice Mock Interviews</li>
                <li>Career Readiness Analytics</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F5F5F5]">
                Technology
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#999999]">
                <li>AI Scoring Engine</li>
                <li>Real-Time Speech Metrics</li>
                <li>1-Page A4 PDF Builder</li>
                <li>Encrypted Cloud Sync</li>
              </ul>
            </div>
          </div>

          <div className="mx-auto mt-8 flex max-w-7xl flex-col items-center justify-between gap-2 border-t border-white/[0.06] px-4 pt-6 text-xs text-[#999999] sm:flex-row sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} Preply AI Career Coach. All rights reserved.</p>
            <p className="text-[#999999]/70">Built for modern career preparation</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
