import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  History,
  Loader2,
  Link as LinkIcon,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import toast from 'react-hot-toast';
import GlassCard from '../components/common/GlassCard';
import CircularProgress from '../components/common/CircularProgress';
import { atsService } from '../services/atsService';
import { extractErrorMessage } from '../services/api';

export default function ATSCheckerPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [openSections, setOpenSections] = useState({
    strengths: true,
    weaknesses: true,
    suggestions: true,
  });

  const loadHistory = async () => {
    try {
      const res = await atsService.getHistory();
      setHistory(res?.data || []);
    } catch {
      // silent
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const validateAndSetFile = (selected) => {
    if (!selected) return;
    const isPdf =
      selected.type === 'application/pdf' ||
      selected.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      toast.error('Only PDF files are supported');
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      toast.error('PDF size must be under 10 MB');
      return;
    }
    setFile(selected);
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please upload your resume PDF');
      return;
    }
    if (!targetRole.trim()) {
      toast.error('Please enter a target job role');
      return;
    }

    setAnalyzing(true);
    setUploadProgress(0);
    try {
      const res = await atsService.analyzeResume({
        file,
        targetRole: targetRole.trim(),
        jobDescription: jobDescription.trim(),
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });
      setResult(res.data);
      toast.success('Resume analyzed successfully!');
      loadHistory();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Resume analysis failed'));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSelectHistory = async (id) => {
    try {
      const res = await atsService.getResult(id);
      setResult(res.data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not load ATS result'));
    }
  };

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const breakdown = result?.scoreBreakdown || {};
  const chartMetrics = result
    ? [
        { name: 'Tech Skills', score: breakdown.technicalSkillsMatching ?? 0 },
        { name: 'Keywords', score: breakdown.keywordMatching ?? 0 },
        { name: 'Experience', score: breakdown.workExperienceRelevance ?? 0 },
        { name: 'Projects', score: breakdown.projectRelevance ?? 0 },
        { name: 'Structure', score: breakdown.resumeStructure ?? 0 },
        { name: 'Impact', score: breakdown.achievementsAndQuantification ?? 0 },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F5F5F5]">
            ATS Resume Checker
          </h1>
          <p className="mt-1 text-sm text-[#999999]">
            Upload your PDF resume to get a weighted ATS evaluation report.
          </p>
        </div>
      </div>

      {/* Upload & Config Form */}
      <GlassCard className="p-6">
        <form onSubmit={handleAnalyze} className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <label className="mb-2 block text-xs font-medium text-[#999999]">
              Resume PDF
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                validateAndSetFile(e.dataTransfer.files?.[0]);
              }}
              className={`relative flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                dragActive
                  ? 'border-[#E7B66B] bg-[#D97736]/10'
                  : 'border-white/[0.12] bg-[#101010]/70 hover:border-[#D97736]/50'
              }`}
            >
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => validateAndSetFile(e.target.files?.[0])}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              {file ? (
                <div className="space-y-2">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#D97736]/20 text-[#E7B66B]">
                    <FileText className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-medium text-[#F5F5F5]">{file.name}</p>
                  <p className="text-xs text-[#999999]">
                    {(file.size / 1024).toFixed(1)} KB • Click or drop to replace
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.05] text-[#E7B66B]">
                    <UploadCloud className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-medium text-[#F5F5F5]">
                    Drag & drop your PDF resume
                  </p>
                  <p className="text-xs text-[#999999]">or click to browse (PDF only)</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                Target Job Role *
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Full Stack Software Engineer"
                required
                className="w-full rounded-xl border border-white/[0.1] bg-[#101010] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#999999]/50 focus:border-[#D97736] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                Job Description (Optional — improves keyword matching)
              </label>
              <textarea
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here for tailored keyword & skill gap analysis..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#101010] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#999999]/50 focus:border-[#D97736] focus:outline-none"
              />
            </div>

            {analyzing && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[#999999]">
                  <span>
                    {uploadProgress < 100 ? 'Uploading PDF...' : 'Running AI ATS audit...'}
                  </span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                  <motion.div
                    animate={{ width: `${uploadProgress}%` }}
                    className="h-full bg-gradient-to-r from-[#D97736] to-[#E7B66B]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={analyzing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-6 py-3 text-sm font-semibold text-[#080808] shadow-[0_0_24px_-4px_rgba(217,119,54,0.55)] disabled:opacity-60"
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing Resume...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyze Resume
                </>
              )}
            </button>
          </div>
        </form>
      </GlassCard>

      {/* Evaluation Report */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Top Summary */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <GlassCard glow className="flex flex-col items-center justify-center p-6 text-center">
              <CircularProgress score={result.atsScore} label="ATS" />
              <h2 className="mt-4 text-lg font-semibold text-[#F5F5F5]">
                {result.targetRole}
              </h2>
              <p className="mt-1 text-xs text-[#999999]">
                {result.originalName} • {result.pageCount} page
                {result.pageCount > 1 ? 's' : ''}
                {breakdown.pagePenalty > 0 && ` (-${breakdown.pagePenalty} page penalty)`}
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate('/resume-optimizer', { state: { atsResumeId: result._id, targetRole: result.targetRole } })
                }
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-4 py-2 text-xs font-semibold text-[#080808]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Optimize This Resume
              </button>
            </GlassCard>

            <GlassCard className="p-6 lg:col-span-2">
              <h3 className="text-base font-semibold text-[#F5F5F5]">
                Category Score Breakdown
              </h3>
              <p className="mb-4 text-xs text-[#999999]">
                Weighted evaluation across core ATS dimensions
              </p>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartMetrics}>
                    <XAxis dataKey="name" stroke="#999999" fontSize={11} />
                    <YAxis domain={[0, 100]} stroke="#999999" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#151515',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        color: '#F5F5F5',
                      }}
                    />
                    <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                      {chartMetrics.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={idx % 2 === 0 ? '#D97736' : '#E7B66B'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>

          {/* Sub-metrics Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Contact & Links', val: breakdown.linkScore ?? 0 },
              { label: 'Action Verbs', val: breakdown.actionVerbs?.score ?? 0 },
              { label: 'Section Completeness', val: breakdown.sectionStructure?.score ?? breakdown.resumeStructure ?? 0 },
              { label: 'Formatting & Grammar', val: breakdown.grammarAndReadability?.score ?? breakdown.formattingScore ?? 0 },
            ].map((m) => (
              <GlassCard key={m.label} className="p-4">
                <div className="flex items-center justify-between text-xs text-[#999999]">
                  <span>{m.label}</span>
                  <span className="font-semibold text-[#E7B66B]">{m.val}%</span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${m.val}%` }}
                    transition={{ duration: 0.8 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#D97736] to-[#E7B66B]"
                  />
                </div>
              </GlassCard>
            ))}
          </div>

          {/* Keywords & Links */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GlassCard className="p-6">
              <h3 className="text-sm font-semibold text-[#F5F5F5]">Keyword Analysis</h3>
              <div className="mt-4 space-y-4">
                <div>
                  <p className="mb-2 text-xs font-medium text-[#E7B66B]">
                    Matched Keywords ({result.matchedKeywords?.length || 0})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(result.matchedKeywords || []).map((kw) => (
                      <span
                        key={kw}
                        className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs font-medium text-[#D97736]">
                    Missing Keywords ({result.missingKeywords?.length || 0})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(result.missingKeywords || []).map((kw) => (
                      <span
                        key={kw}
                        className="rounded-lg border border-[#D97736]/30 bg-[#D97736]/10 px-2.5 py-1 text-xs text-[#E7B66B]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <h3 className="text-sm font-semibold text-[#F5F5F5]">
                Detected Sections & Links
              </h3>
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {(result.sectionsDetected || []).map((sec) => (
                    <span
                      key={sec}
                      className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-xs text-[#F5F5F5]"
                    >
                      {sec}
                    </span>
                  ))}
                </div>
                {result.links?.length > 0 && (
                  <div className="space-y-2">
                    {result.links.map((l, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-lg bg-[#101010] px-3 py-2 text-xs"
                      >
                        <span className="flex items-center gap-2 truncate text-[#F5F5F5]">
                          <LinkIcon className="h-3.5 w-3.5 text-[#E7B66B]" />
                          {l.type}: {l.domain || l.url}
                        </span>
                        <span
                          className={
                            l.validFormat ? 'text-emerald-400' : 'text-red-400'
                          }
                        >
                          {l.validFormat ? 'Valid' : 'Invalid'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </GlassCard>
          </div>

          {/* Expandable Feedback Sections */}
          {[
            {
              key: 'strengths',
              title: 'Strengths',
              items: result.strengths || [],
              icon: CheckCircle2,
              accent: 'text-emerald-400',
            },
            {
              key: 'weaknesses',
              title: 'Areas Requiring Improvement',
              items: result.weaknesses || [],
              icon: AlertTriangle,
              accent: 'text-[#D97736]',
            },
            {
              key: 'suggestions',
              title: 'Actionable Suggestions',
              items: result.suggestions || [],
              icon: Sparkles,
              accent: 'text-[#E7B66B]',
            },
          ].map((section) => {
            const Icon = section.icon;
            const isOpen = openSections[section.key];
            return (
              <GlassCard key={section.key} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleSection(section.key)}
                  className="flex w-full items-center justify-between p-5 text-left"
                >
                  <span className="flex items-center gap-2.5 text-sm font-semibold text-[#F5F5F5]">
                    <Icon className={`h-4 w-4 ${section.accent}`} />
                    {section.title} ({section.items.length})
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-[#999999]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#999999]" />
                  )}
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-white/[0.06] px-5 pb-5 pt-3"
                    >
                      <ul className="space-y-2 text-sm text-[#999999]">
                        {section.items.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97736]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </GlassCard>
            );
          })}
        </motion.div>
      )}

      {/* History */}
      {history.length > 0 && (
        <GlassCard className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <History className="h-4 w-4 text-[#E7B66B]" />
            <h3 className="text-base font-semibold text-[#F5F5F5]">
              Previous ATS Analyses
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {history.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => handleSelectHistory(item._id)}
                className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#101010] p-3.5 text-left transition-colors hover:border-[#D97736]/45"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#F5F5F5]">
                    {item.targetRole}
                  </p>
                  <p className="truncate text-xs text-[#999999]">
                    {item.originalName} • {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="ml-3 shrink-0 rounded-lg bg-[#D97736]/15 px-2.5 py-1 text-xs font-bold text-[#E7B66B]">
                  {item.atsScore}
                </span>
              </button>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
