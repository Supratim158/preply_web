import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Download,
  ArrowLeft,
  FileSearch,
  Sparkles,
  Mic,
  Target,
  Bell,
  ShieldCheck,
  BarChart3,
  Cloud,
  Smartphone,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import Logo from '../components/common/Logo';
import GlassCard from '../components/common/GlassCard';
import { useAuth } from '../context/AuthContext';

const DOWNLOAD_URL =
  'https://drive.google.com/file/d/1QgQK9O5LT6HL3dL2iu0zja871XobjVdh/view?usp=sharing';

const appFeatures = [
  {
    number: '1',
    title: 'AI Resume Analyzer',
    icon: FileSearch,
    points: [
      'Upload resumes in PDF format.',
      'Generate ATS compatibility scores out of 100.',
      'Analyze resume structure, skills, keywords, experience, and formatting.',
      'Identify missing keywords and improvement areas.',
      'Analyze resumes against specific job descriptions.',
      'Provide AI-powered resume feedback.',
    ],
  },
  {
    number: '2',
    title: 'AI Resume Optimizer',
    icon: Sparkles,
    points: [
      'Generate ATS-optimized resumes.',
      'Improve professional summaries, skills, and work experience.',
      'Interactive AI chatbot for collecting additional candidate information.',
      'Optimize resume content based on target job roles.',
      'Generate downloadable, one-page PDF resumes.',
      'Recalculate ATS scores to measure improvements.',
    ],
  },
  {
    number: '3',
    title: 'AI Mock Interview',
    icon: Mic,
    points: [
      'Generate personalized interview questions based on resume and job role.',
      'Support technical, HR, behavioral, and project-based interviews.',
      'Generate 10–15 interview questions per session.',
      'Support both text-based and voice-based answers.',
      'Convert speech into text using Groq Whisper.',
      'Detect and track filler words such as "umm" and "hmm".',
      'Evaluate answers and generate an overall score out of 100.',
      'Provide communication and technical performance analysis.',
      'Highlight strengths, weaknesses, and improvement suggestions.',
    ],
  },
  {
    number: '4',
    title: 'Skill Gap Analysis',
    icon: Target,
    points: [
      'Analyze existing skills against target job requirements.',
      'Identify missing technical and professional skills.',
      'Recommend skills to improve career readiness.',
      'Provide personalized learning recommendations.',
    ],
  },
  {
    number: '5',
    title: 'Smart Reminders',
    icon: Bell,
    points: [
      'Schedule interview reminders.',
      'Set application follow-up reminders.',
      'Track important career deadlines.',
      'Receive notifications for upcoming events.',
    ],
  },
  {
    number: '6',
    title: 'User Profile & Authentication',
    icon: ShieldCheck,
    points: [
      'Secure Google authentication.',
      'Personalized user profiles.',
      'Manage personal and professional information.',
      'Access resume and interview history.',
      'Track career preparation progress.',
    ],
  },
  {
    number: '7',
    title: 'AI Career Insights & Dashboard',
    icon: BarChart3,
    points: [
      'Personalized career insights.',
      'Resume performance overview.',
      'ATS score tracking.',
      'Mock interview performance statistics.',
      'Career preparation progress monitoring.',
    ],
  },
  {
    number: '8',
    title: 'Resume & Document Management',
    icon: Cloud,
    points: [
      'Secure PDF resume uploads.',
      'Cloud-based resume storage using Cloudinary.',
      'Preview and download optimized resumes.',
      'Manage existing and generated resumes.',
    ],
  },
];

export default function InstallAppPage() {
  const { isAuthenticated, user } = useAuth();
  const backPath = isAuthenticated && user?.verification !== false ? '/dashboard' : '/';

  return (
    <div className="relative z-10 min-h-screen px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      {/* Floating Glassmorphic Top Bar */}
      <div className="sticky top-4 z-40 mx-auto max-w-6xl">
        <header className="flex items-center justify-between rounded-2xl border border-white/[0.12] bg-[#141414]/60 px-4 py-3 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.55)] sm:px-6">
          <Link to={backPath}>
            <Logo size="md" />
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to={backPath}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#D97736]/50 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
            <a
              href={DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-4 py-2 text-xs font-semibold text-[#080808] shadow-[0_0_24px_-4px_rgba(217,119,54,0.6)] sm:text-sm"
            >
              <Download className="h-4 w-4" />
              Download App
            </a>
          </div>
        </header>
      </div>

      {/* Hero Banner */}
      <div className="mx-auto mt-10 max-w-6xl">
        <GlassCard glow className="p-6 sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#D97736]/30 bg-[#D97736]/10 px-3 py-1 text-xs font-medium text-[#E7B66B]">
                <Smartphone className="h-3.5 w-3.5" />
                Mobile Companion App
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-[#F5F5F5] sm:text-4xl">
                Preply – AI-Powered Career Coach
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#999999] sm:text-base">
                Take your personal AI career coach everywhere. Analyze resumes, optimize for ATS, practice voice mock interviews, and receive smart reminders right from your mobile device—synced seamlessly with your web account.
              </p>
            </div>

            <motion.a
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              href={DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-7 py-4 text-sm font-semibold text-[#080808] shadow-[0_0_32px_-4px_rgba(217,119,54,0.65)]"
            >
              <Download className="h-5 w-5" />
              Download App
              <ExternalLink className="h-4 w-4" />
            </motion.a>
          </div>
        </GlassCard>

        {/* Detailed Features Grid */}
        <div className="mt-10">
          <h2 className="mb-6 text-xl font-bold text-[#F5F5F5] sm:text-2xl">
            Complete App Features
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {appFeatures.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <GlassCard
                  key={feat.title}
                  hover
                  delay={idx * 0.05}
                  className="p-6"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#D97736]/20 to-[#E7B66B]/10 text-[#E7B66B]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D97736]">
                        Feature {feat.number}
                      </span>
                      <h3 className="text-base font-semibold text-[#F5F5F5]">
                        {feat.title}
                      </h3>
                    </div>
                  </div>

                  <ul className="space-y-2 text-xs leading-relaxed text-[#999999] sm:text-sm">
                    {feat.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E7B66B]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              );
            })}
          </div>
        </div>

        {/* Bottom Download CTA */}
        <GlassCard className="mt-10 flex flex-col items-center justify-between gap-4 p-6 text-center sm:flex-row sm:text-left">
          <div>
            <h3 className="text-lg font-semibold text-[#F5F5F5]">
              Ready to install Preply on your device?
            </h3>
            <p className="mt-1 text-xs text-[#999999]">
              Download the latest build directly and sign in with your existing Preply account.
            </p>
          </div>
          <a
            href={DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-6 py-3 text-sm font-semibold text-[#080808]"
          >
            <Download className="h-4 w-4" />
            Download App
          </a>
        </GlassCard>
      </div>
    </div>
  );
}
