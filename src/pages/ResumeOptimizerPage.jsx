import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Send,
  Download,
  FileText,
  UploadCloud,
  RefreshCw,
  Bot,
  User as UserIcon,
  Loader2,
  Trash2,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import GlassCard from '../components/common/GlassCard';
import CircularProgress from '../components/common/CircularProgress';
import { resumeService } from '../services/resumeService';
import { atsService } from '../services/atsService';
import { extractErrorMessage } from '../services/api';

export default function ResumeOptimizerPage() {
  const location = useLocation();
  const [atsHistory, setAtsHistory] = useState([]);
  const [optHistory, setOptHistory] = useState([]);

  // Setup state
  const [selectedAtsId, setSelectedAtsId] = useState(
    location.state?.atsResumeId || ''
  );
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState(location.state?.targetRole || '');
  const [jobDescription, setJobDescription] = useState('');
  const [starting, setStarting] = useState(false);

  // Active session state
  const [sessionId, setSessionId] = useState(null);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [progress, setProgress] = useState({ current: 0, total: 0, isCompleted: false });
  const [answerInput, setAnswerInput] = useState('');
  const [sending, setSending] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const chatEndRef = useRef(null);

  const loadHistories = async () => {
    const [atsRes, optRes] = await Promise.allSettled([
      atsService.getHistory(),
      resumeService.getHistory(),
    ]);
    if (atsRes.status === 'fulfilled') setAtsHistory(atsRes.value?.data || []);
    if (optRes.status === 'fulfilled') setOptHistory(optRes.value?.data || []);
  };

  useEffect(() => {
    loadHistories();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const appendMessage = (sender, text, meta = {}) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        sender,
        text,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        ...meta,
      },
    ]);
  };

  const handleStartSession = async (e) => {
    e.preventDefault();
    if (!selectedAtsId && !file) {
      toast.error('Select an analyzed resume or upload a PDF');
      return;
    }
    if (!selectedAtsId && !targetRole.trim()) {
      toast.error('Target job role is required when uploading a new PDF');
      return;
    }

    setStarting(true);
    setGeneratedResult(null);
    setMessages([]);
    try {
      const startRes = await resumeService.startSession({
        atsResumeId: selectedAtsId || undefined,
        file: file || undefined,
        targetRole: targetRole.trim() || undefined,
        jobDescription: jobDescription.trim(),
      });
      const data = startRes.data;
      setSessionId(data.sessionId);
      setSessionInfo(data);

      appendMessage(
        'ai',
        `Session initialized for ${data.jobRole}. Current ATS Score: ${data.originalATSScore}/100. Let me ask a few targeted questions to surface measurable impact for your resume.`
      );

      // Start AI interview loop
      const intRes = await resumeService.startInterview(data.sessionId);
      const intData = intRes.data;
      setCurrentQuestion(intData.currentQuestion);
      setProgress(intData.progress || { current: 1, total: intData.questions?.length || 1, isCompleted: false });

      if (intData.currentQuestion) {
        appendMessage('ai', intData.currentQuestion.question, {
          category: intData.currentQuestion.category,
        });
      }
      loadHistories();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to start optimization session'));
    } finally {
      setStarting(false);
    }
  };

  const handleSendAnswer = async (e) => {
    e.preventDefault();
    if (!answerInput.trim() || !sessionId || sending) return;

    const text = answerInput.trim();
    setAnswerInput('');
    appendMessage('user', text);
    setSending(true);

    try {
      const res = await resumeService.submitInterviewAnswer(sessionId, {
        answer: text,
        questionId: currentQuestion?.id,
      });
      const d = res.data;

      if (d.isCompleted) {
        setProgress((prev) => ({ ...prev, isCompleted: true }));
        setCurrentQuestion(null);
        appendMessage(
          'ai',
          'Great! I have everything I need. Click "Generate Optimized Resume" to build your improved 1-page ATS resume.'
        );
      } else if (d.currentQuestion) {
        setCurrentQuestion(d.currentQuestion);
        setProgress(
          d.progress || {
            current: (progress.current || 1) + 1,
            total: progress.total,
            isCompleted: false,
          }
        );
        appendMessage('ai', d.currentQuestion.question, {
          category: d.currentQuestion.category,
          isFollowUp: d.followUpGenerated,
        });
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to submit answer'));
    } finally {
      setSending(false);
    }
  };

  const handleGenerate = async () => {
    if (!sessionId || generating) return;
    setGenerating(true);
    try {
      const res = await resumeService.generateOptimizedResume(sessionId);
      setGeneratedResult(res.data);
      toast.success(res.message || 'Optimized resume generated!');
      loadHistories();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Optimization generation failed'));
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPdf = async (sid = sessionId) => {
    if (!sid) return;
    setDownloading(true);
    try {
      const response = await resumeService.downloadOptimizedPdf(sid);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const disposition = response.headers['content-disposition'];
      const match = disposition?.match(/filename="?([^"]+)"?/);
      a.download = match ? match[1] : 'Preply_Optimized_Resume.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('PDF downloaded!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not download PDF'));
    } finally {
      setDownloading(false);
    }
  };

  const handleLoadSession = async (sid) => {
    try {
      const res = await resumeService.getSessionDetails(sid);
      const d = res.data;
      setSessionId(d.sessionId);
      setSessionInfo({
        sessionId: d.sessionId,
        jobRole: d.jobRole,
        originalATSScore: d.atsComparison?.originalScore ?? 0,
      });
      setGeneratedResult(d);
      setMessages([
        {
          id: 'loaded',
          sender: 'ai',
          text: `Loaded session for ${d.jobRole}. Original ATS Score: ${d.atsComparison?.originalScore ?? 0}/100.`,
          timestamp: new Date(d.createdAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
      setProgress({
        current: d.interviewSummary?.answeredCount || 0,
        total: d.interviewSummary?.totalQuestions || 0,
        isCompleted: d.interviewSummary?.completed || false,
      });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load session'));
    }
  };

  const handleDeleteSession = async (sid, e) => {
    e.stopPropagation();
    try {
      await resumeService.deleteSession(sid);
      toast.success('Session deleted');
      if (sid === sessionId) {
        setSessionId(null);
        setGeneratedResult(null);
        setMessages([]);
      }
      loadHistories();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete session'));
    }
  };

  const originalScore =
    generatedResult?.atsComparison?.originalScore ??
    generatedResult?.originalATSScore ??
    sessionInfo?.originalATSScore ??
    0;
  const optimizedScore =
    generatedResult?.atsComparison?.optimizedScore ??
    generatedResult?.optimizedATSScore ??
    generatedResult?.bestOptimizedScore ??
    originalScore;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#F5F5F5]">
          AI Resume Optimizer
        </h1>
        <p className="mt-1 text-sm text-[#999999]">
          Answer AI-guided questions to enrich your resume and boost your ATS score.
        </p>
      </div>

      {/* Setup Card */}
      {!sessionId && (
        <GlassCard className="p-6">
          <form onSubmit={handleStartSession} className="space-y-5">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                  Option A: Reuse an Analyzed Resume
                </label>
                <select
                  value={selectedAtsId}
                  onChange={(e) => {
                    setSelectedAtsId(e.target.value);
                    if (e.target.value) setFile(null);
                  }}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#101010] px-4 py-2.5 text-sm text-[#F5F5F5] focus:border-[#D97736] focus:outline-none"
                >
                  <option value="">-- Select from ATS history --</option>
                  {atsHistory.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.targetRole} ({item.atsScore}/100) — {item.originalName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                  Option B: Or Upload a New PDF Resume
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/[0.14] bg-[#101010] px-4 py-2.5 text-sm text-[#999999] hover:border-[#D97736]/50">
                  <UploadCloud className="h-4 w-4 text-[#E7B66B]" />
                  <span className="truncate">
                    {file ? file.name : 'Choose PDF file...'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setFile(f);
                        setSelectedAtsId('');
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                  Target Job Role {file ? '*' : '(Optional override)'}
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g., Backend Engineer"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#101010] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#999999]/50 focus:border-[#D97736] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                  Job Description (Optional)
                </label>
                <input
                  type="text"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste key requirements or job description..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#101010] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#999999]/50 focus:border-[#D97736] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={starting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-6 py-3 text-sm font-semibold text-[#080808] shadow-[0_0_24px_-4px_rgba(217,119,54,0.55)] disabled:opacity-60"
            >
              {starting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Initializing AI Coach...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Start Optimization Session
                </>
              )}
            </button>
          </form>
        </GlassCard>
      )}

      {/* Active Session Workspace */}
      {sessionId && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Chat Interface */}
          <GlassCard className="flex h-[560px] flex-col overflow-hidden lg:col-span-7">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D97736]/20 text-[#E7B66B]">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#F5F5F5]">
                    Preply AI Resume Coach
                  </p>
                  <p className="text-[11px] text-[#999999]">
                    {sessionInfo?.jobRole} • Question {progress.current || 1} of{' '}
                    {progress.total || '?'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSessionId(null);
                  setGeneratedResult(null);
                  setMessages([]);
                }}
                className="rounded-lg border border-white/[0.1] px-2.5 py-1 text-xs text-[#999999] hover:text-[#F5F5F5]"
              >
                New Session
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <AnimatePresence>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${
                      msg.sender === 'user' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        msg.sender === 'ai'
                          ? 'bg-[#D97736]/20 text-[#E7B66B]'
                          : 'bg-white/[0.08] text-[#F5F5F5]'
                      }`}
                    >
                      {msg.sender === 'ai' ? (
                        <Bot className="h-4 w-4" />
                      ) : (
                        <UserIcon className="h-4 w-4" />
                      )}
                    </div>
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                        msg.sender === 'ai'
                          ? 'border border-white/[0.08] bg-[#101010] text-[#F5F5F5]'
                          : 'bg-gradient-to-r from-[#D97736] to-[#E7B66B] text-[#080808] font-medium'
                      }`}
                    >
                      {msg.category && (
                        <span className="mb-1 inline-block rounded bg-[#D97736]/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#E7B66B]">
                          {msg.isFollowUp ? `Follow-up • ${msg.category}` : msg.category}
                        </span>
                      )}
                      <p className="leading-relaxed">{msg.text}</p>
                      <p
                        className={`mt-1.5 text-[10px] ${
                          msg.sender === 'ai' ? 'text-[#999999]' : 'text-[#080808]/70'
                        }`}
                      >
                        {msg.timestamp}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {sending && (
                <div className="flex items-center gap-2 text-xs text-[#999999]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E7B66B]" />
                  AI Coach is analyzing your answer...
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input / Generate Bar */}
            <div className="border-t border-white/[0.08] p-4">
              {progress.isCompleted || !currentQuestion ? (
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={generating}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] py-3 text-sm font-semibold text-[#080808] disabled:opacity-60"
                >
                  {generating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating & Scoring Optimized Resume...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      {generatedResult
                        ? 'Regenerate Optimized Resume'
                        : 'Generate Optimized Resume'}
                    </>
                  )}
                </button>
              ) : (
                <form onSubmit={handleSendAnswer} className="flex gap-2">
                  <input
                    type="text"
                    value={answerInput}
                    onChange={(e) => setAnswerInput(e.target.value)}
                    placeholder="Type your detailed answer with metrics..."
                    disabled={sending}
                    className="flex-1 rounded-xl border border-white/[0.1] bg-[#101010] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#999999]/50 focus:border-[#D97736] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sending || !answerInput.trim()}
                    className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-4 text-[#080808] disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </GlassCard>

          {/* Right Panel: Score Comparison & Preview */}
          <div className="space-y-6 lg:col-span-5">
            <GlassCard glow className="p-6">
              <h3 className="text-base font-semibold text-[#F5F5F5]">
                Original vs Optimized ATS Score
              </h3>

              <div className="mt-5 flex items-center justify-around gap-4">
                <div className="text-center">
                  <CircularProgress
                    score={originalScore}
                    size={120}
                    strokeWidth={8}
                    label="Original"
                  />
                </div>
                <ArrowRight className="h-6 w-6 text-[#D97736]" />
                <div className="text-center">
                  <CircularProgress
                    score={optimizedScore}
                    size={120}
                    strokeWidth={8}
                    label="Optimized"
                  />
                </div>
              </div>

              {generatedResult && (
                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between rounded-xl bg-[#101010] px-4 py-2.5 text-xs">
                    <span className="text-[#999999]">Score Improvement</span>
                    <span className="font-bold text-[#E7B66B]">
                      {optimizedScore > originalScore
                        ? `+${optimizedScore - originalScore} pts`
                        : 'Preserved best version'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {generatedResult.pdf && (
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(sessionId)}
                        disabled={downloading}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-4 py-2.5 text-xs font-semibold text-[#080808]"
                      >
                        {downloading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                        Download 1-Page PDF
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleGenerate}
                      disabled={generating}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#101010] px-3.5 py-2.5 text-xs font-medium text-[#F5F5F5] hover:border-[#D97736]/50"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${generating ? 'animate-spin' : ''}`}
                      />
                      Regenerate
                    </button>
                  </div>
                </div>
              )}
            </GlassCard>

            {/* Resume Preview */}
            {generatedResult?.resume && (
              <GlassCard className="max-h-[300px] overflow-y-auto p-5">
                <div className="mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#E7B66B]" />
                  <h4 className="text-sm font-semibold text-[#F5F5F5]">
                    Optimized Resume Preview
                  </h4>
                </div>
                <div className="space-y-3 text-xs text-[#999999]">
                  <div>
                    <p className="text-sm font-bold text-[#F5F5F5]">
                      {generatedResult.resume.personalDetails?.fullName}
                    </p>
                    <p>{generatedResult.resume.personalDetails?.email}</p>
                  </div>
                  {generatedResult.resume.summary && (
                    <div>
                      <p className="font-semibold text-[#E7B66B]">Summary</p>
                      <p className="mt-0.5 leading-relaxed">
                        {generatedResult.resume.summary}
                      </p>
                    </div>
                  )}
                  {generatedResult.resume.experience?.length > 0 && (
                    <div>
                      <p className="font-semibold text-[#E7B66B]">Experience</p>
                      {generatedResult.resume.experience.map((exp, i) => (
                        <div key={i} className="mt-1.5">
                          <p className="font-medium text-[#F5F5F5]">
                            {exp.role} — {exp.company}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </GlassCard>
            )}
          </div>
        </div>
      )}

      {/* Optimization History */}
      {optHistory.length > 0 && (
        <GlassCard className="p-6">
          <h3 className="mb-4 text-base font-semibold text-[#F5F5F5]">
            Optimization Sessions History
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {optHistory.map((item) => (
              <div
                key={item.sessionId}
                onClick={() => handleLoadSession(item.sessionId)}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.08] bg-[#101010] p-3.5 transition-colors hover:border-[#D97736]/45"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#F5F5F5]">
                    {item.jobRole}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#999999]">
                    <CheckCircle2 className="h-3 w-3 text-[#E7B66B]" />
                    {item.originalScore} → {item.optimizedScore}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => handleDeleteSession(item.sessionId, e)}
                  className="rounded-lg p-1.5 text-[#999999] hover:bg-red-500/10 hover:text-red-400"
                  aria-label="Delete session"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
