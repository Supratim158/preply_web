import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileSearch,
  Sparkles,
  Mic,
  TrendingUp,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  User,
  Smartphone,
  ArrowRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import GlassCard from '../components/common/GlassCard';
import AnimatedCounter from '../components/common/AnimatedCounter';
import { DashboardSkeleton } from '../components/common/Skeleton';
import { useAuth } from '../context/AuthContext';
import { atsService } from '../services/atsService';
import { resumeService } from '../services/resumeService';
import { interviewService } from '../services/interviewService';

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [atsHistory, setAtsHistory] = useState([]);
  const [optHistory, setOptHistory] = useState([]);
  const [interviewHistory, setInterviewHistory] = useState([]);
  const [insights, setInsights] = useState(null);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setLoading(true);
      const [atsRes, optRes, intRes, insRes] = await Promise.allSettled([
        atsService.getHistory(),
        resumeService.getHistory(),
        interviewService.getHistory(),
        interviewService.getInsights(),
      ]);

      if (!active) return;

      if (atsRes.status === 'fulfilled') setAtsHistory(atsRes.value?.data || []);
      if (optRes.status === 'fulfilled') setOptHistory(optRes.value?.data || []);
      if (intRes.status === 'fulfilled') setInterviewHistory(intRes.value?.data || []);
      if (insRes.status === 'fulfilled') setInsights(insRes.value?.data || null);

      setLoading(false);
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const latestAts = atsHistory[0] || null;
  const latestOpt = optHistory[0] || null;
  const completedInterviews = useMemo(
    () => interviewHistory.filter((i) => i.status === 'completed' && i.finalReport),
    [interviewHistory]
  );
  const latestInterview = completedInterviews[0] || null;

  const latestAtsScore = latestAts?.atsScore ?? 0;
  const latestInterviewScore =
    latestInterview?.finalReport?.overallScore ??
    insights?.averageScore ??
    0;

  const careerReadiness = useMemo(() => {
    if (!latestAts && !completedInterviews.length) return 0;
    if (latestAts && completedInterviews.length) {
      return Math.round(latestAtsScore * 0.5 + latestInterviewScore * 0.5);
    }
    return Math.round(latestAts ? latestAtsScore : latestInterviewScore);
  }, [latestAts, completedInterviews.length, latestAtsScore, latestInterviewScore]);

  const chartData = useMemo(() => {
    const points = [];
    atsHistory
      .slice(0, 6)
      .reverse()
      .forEach((item, idx) => {
        points.push({
          label: `ATS #${idx + 1}`,
          ats: item.atsScore || 0,
          interview: completedInterviews[idx]?.finalReport?.overallScore ?? null,
        });
      });

    if (points.length === 0 && completedInterviews.length > 0) {
      completedInterviews
        .slice(0, 6)
        .reverse()
        .forEach((item, idx) => {
          points.push({
            label: `Int #${idx + 1}`,
            ats: null,
            interview: item.finalReport?.overallScore || 0,
          });
        });
    }
    return points;
  }, [atsHistory, completedInterviews]);

  const recentActivity = useMemo(() => {
    const items = [];
    atsHistory.slice(0, 3).forEach((a) =>
      items.push({
        id: `ats-${a._id}`,
        title: `ATS Check: ${a.targetRole}`,
        subtitle: `Score ${a.atsScore}/100 • ${a.originalName}`,
        date: a.createdAt,
        to: '/ats-checker',
        icon: FileSearch,
      })
    );
    optHistory.slice(0, 3).forEach((o) =>
      items.push({
        id: `opt-${o.sessionId}`,
        title: `Resume Optimizer: ${o.jobRole}`,
        subtitle: o.isImproved
          ? `Boosted ${o.originalScore} → ${o.optimizedScore}`
          : `Status: ${o.status}`,
        date: o.updatedAt || o.createdAt,
        to: '/resume-optimizer',
        icon: Sparkles,
      })
    );
    interviewHistory.slice(0, 3).forEach((i) =>
      items.push({
        id: `int-${i._id}`,
        title: `Mock Interview: ${i.targetRole}`,
        subtitle:
          i.status === 'completed'
            ? `Score ${i.finalReport?.overallScore ?? 0}/100`
            : `Status: ${i.status.replace('_', ' ')}`,
        date: i.createdAt,
        to: '/mock-interview',
        icon: Mic,
      })
    );
    return items.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6);
  }, [atsHistory, optHistory, interviewHistory]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  const statCards = [
    {
      title: 'Latest ATS Score',
      value: latestAtsScore,
      suffix: '/100',
      sub: latestAts ? latestAts.targetRole : 'No resume analyzed yet',
      icon: FileSearch,
      to: '/ats-checker',
    },
    {
      title: 'Resume Optimization Status',
      value: latestOpt?.optimizedScore ?? latestOpt?.originalScore ?? 0,
      suffix: latestOpt ? '/100' : '%',
      sub: latestOpt
        ? latestOpt.isImproved
          ? `+${latestOpt.improvement} pts improved`
          : `Session: ${latestOpt.status}`
        : 'Start an AI optimization',
      icon: Sparkles,
      to: '/resume-optimizer',
    },
    {
      title: 'Interview Performance',
      value: latestInterviewScore,
      suffix: '/100',
      sub: completedInterviews.length
        ? `${completedInterviews.length} completed session${
            completedInterviews.length > 1 ? 's' : ''
          }`
        : 'No completed interviews',
      icon: Mic,
      to: '/mock-interview',
    },
    {
      title: 'Career Readiness',
      value: careerReadiness,
      suffix: '%',
      sub:
        careerReadiness >= 75
          ? 'Strong interview readiness'
          : careerReadiness > 0
          ? 'Keep practicing to boost score'
          : 'Run ATS & Interview to calculate',
      icon: TrendingUp,
      to: '/profile',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F5F5F5] sm:text-3xl">
            Welcome back, {user?.name?.split(' ')[0] || 'Candidate'}
          </h1>
          <p className="mt-1 text-sm text-[#999999]">
            Your personal AI career assistant is ready to help.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/ats-checker"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#151515] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#D97736]/50"
          >
            <FileSearch className="h-3.5 w-3.5 text-[#E7B66B]" />
            Analyze Resume
          </Link>
          <Link
            to="/mock-interview"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-3.5 py-2 text-xs font-semibold text-[#080808]"
          >
            <Mic className="h-3.5 w-3.5" />
            Start Mock Interview
          </Link>
        </div>
      </div>

      {/* Stat Cards (2 per row on mobile, 4 on desktop) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <GlassCard key={card.title} hover glow delay={i * 0.06} className="p-3.5 sm:p-5">
              <Link to={card.to} className="block">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-medium leading-snug text-[#999999] sm:text-xs">
                    {card.title}
                  </span>
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#D97736]/15 text-[#E7B66B] sm:h-8 sm:w-8">
                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </div>
                </div>
                <div className="mt-2.5 text-2xl font-bold text-[#F5F5F5] sm:mt-3 sm:text-3xl">
                  <AnimatedCounter value={card.value} suffix={card.suffix} />
                </div>
                <p className="mt-1 truncate text-[11px] text-[#999999] sm:mt-1.5 sm:text-xs">
                  {card.sub}
                </p>
              </Link>
            </GlassCard>
          );
        })}
      </div>

      {/* Chart + Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <GlassCard className="p-6 lg:col-span-2" delay={0.2}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#F5F5F5]">
                Career Progress Visualization
              </h2>
              <p className="text-xs text-[#999999]">
                ATS score & interview performance trajectory
              </p>
            </div>
          </div>

          {chartData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="atsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D97736" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#D97736" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="intGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E7B66B" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#E7B66B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="label" stroke="#999999" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#999999" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#151515',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#F5F5F5',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="ats"
                    name="ATS Score"
                    stroke="#D97736"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#atsGrad)"
                    connectNulls
                  />
                  <Area
                    type="monotone"
                    dataKey="interview"
                    name="Interview Score"
                    stroke="#E7B66B"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#intGrad)"
                    connectNulls
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] text-center">
              <TrendingUp className="mb-2 h-8 w-8 text-[#D97736]/60" />
              <p className="text-sm font-medium text-[#F5F5F5]">No progress data yet</p>
              <p className="mt-1 text-xs text-[#999999]">
                Analyze a resume or complete a mock interview to see your trend chart.
              </p>
            </div>
          )}
        </GlassCard>

        {/* Quick Actions & AI Insight */}
        <GlassCard className="flex flex-col justify-between p-6" delay={0.25}>
          <div>
            <h2 className="text-base font-semibold text-[#F5F5F5]">Quick Actions</h2>
            <p className="mt-0.5 text-xs text-[#999999]">
              Jump straight into a coaching workflow
            </p>

            <div className="mt-4 space-y-2.5">
              {[
                {
                  to: '/ats-checker',
                  label: 'Run ATS Resume Audit',
                  icon: FileSearch,
                },
                {
                  to: '/resume-optimizer',
                  label: 'Optimize Resume with AI',
                  icon: Sparkles,
                },
                {
                  to: '/mock-interview',
                  label: 'Practice Voice Interview',
                  icon: Mic,
                },
                {
                  to: '/profile',
                  label: 'Update Career Profile',
                  icon: User,
                },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#101010] px-3.5 py-2.5 text-sm text-[#F5F5F5] transition-colors hover:border-[#D97736]/45"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[#E7B66B]" />
                      {action.label}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#999999]" />
                  </Link>
                );
              })}
            </div>
          </div>

          {insights?.summary && (
            <div className="mt-5 rounded-xl border border-[#D97736]/25 bg-[#D97736]/10 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E7B66B]">
                AI Interview Insight
              </p>
              <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#F5F5F5]/90">
                {insights.summary}
              </p>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Recent Activity & ATS History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <GlassCard className="p-6" delay={0.3}>
          <h2 className="text-base font-semibold text-[#F5F5F5]">Recent Activity</h2>
          <p className="text-xs text-[#999999]">Your latest sessions across Preply</p>

          <div className="mt-4 space-y-3">
            {recentActivity.length > 0 ? (
              recentActivity.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#101010]/80 p-3 transition-colors hover:border-[#D97736]/35"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-[#E7B66B]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#F5F5F5]">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-[#999999]">{item.subtitle}</p>
                      </div>
                    </div>
                    <span className="ml-3 shrink-0 text-[11px] text-[#999999]">
                      {new Date(item.date).toLocaleDateString()}
                    </span>
                  </Link>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Clock className="mb-2 h-6 w-6 text-[#999999]" />
                <p className="text-sm text-[#999999]">No activity recorded yet.</p>
              </div>
            )}
          </div>
        </GlassCard>

        <GlassCard className="p-6" delay={0.35}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#F5F5F5]">
                Resume Analysis History
              </h2>
              <p className="text-xs text-[#999999]">Past ATS evaluations</p>
            </div>
            <Link to="/ats-checker" className="text-xs text-[#E7B66B] hover:underline">
              View all
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {atsHistory.length > 0 ? (
              atsHistory.slice(0, 4).map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#101010]/80 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#F5F5F5]">
                      {item.targetRole}
                    </p>
                    <p className="truncate text-xs text-[#999999]">
                      {item.originalName} • {item.pageCount} page
                      {item.pageCount > 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="ml-3 flex items-center gap-2">
                    <span className="rounded-lg bg-[#D97736]/15 px-2.5 py-1 text-xs font-bold text-[#E7B66B]">
                      {item.atsScore}/100
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CheckCircle2 className="mb-2 h-6 w-6 text-[#999999]" />
                <p className="text-sm text-[#999999]">
                  Upload a resume in ATS Checker to build your history.
                </p>
              </div>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Install the App Section */}
      <GlassCard glow delay={0.4} className="p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#D97736]/20 to-[#E7B66B]/10 text-[#E7B66B]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#F5F5F5]">
                Install the App
              </h2>
              <p className="mt-0.5 text-xs text-[#999999]">
                Explore all mobile features including Smart Reminders, Voice Mock Interviews, and download the Preply app.
              </p>
            </div>
          </div>

          <Link
            to="/install-app"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-4 py-2.5 text-xs font-semibold text-[#080808]"
          >
            Install the App
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
