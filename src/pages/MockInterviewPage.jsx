import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  Square,
  UploadCloud,
  Bot,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Loader2,
  XCircle,
  Volume2,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import toast from 'react-hot-toast';
import GlassCard from '../components/common/GlassCard';
import CircularProgress from '../components/common/CircularProgress';
import { interviewService } from '../services/interviewService';
import { extractErrorMessage } from '../services/api';

export default function MockInterviewPage() {
  const [phase, setPhase] = useState('setup'); // 'setup' | 'active' | 'results'
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('intermediate');
  const [jobDescription, setJobDescription] = useState('');
  const [starting, setStarting] = useState(false);

  // Active interview state
  const [interviewId, setInterviewId] = useState(null);
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(30);
  const [recording, setRecording] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastFeedback, setLastFeedback] = useState(null);

  // Results & History
  const [finalReport, setFinalReport] = useState(null);
  const [history, setHistory] = useState([]);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingStartRef = useRef(null);

  const loadHistory = async () => {
    try {
      const res = await interviewService.getHistory();
      setHistory(res?.data || []);
    } catch {
      // silent
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  // Countdown timer for active question
  useEffect(() => {
    if (phase !== 'active' || !currentQuestion?.deadline) return;

    const updateTimer = () => {
      const diff = Math.max(
        0,
        Math.ceil((new Date(currentQuestion.deadline).getTime() - Date.now()) / 1000)
      );
      setRemainingSeconds(diff);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 500);
    return () => clearInterval(interval);
  }, [phase, currentQuestion]);

  const handleStartInterview = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please upload your resume PDF');
      return;
    }
    if (!targetRole.trim()) {
      toast.error('Target job role is required');
      return;
    }

    setStarting(true);
    try {
      const res = await interviewService.startInterview({
        file,
        targetRole: targetRole.trim(),
        experienceLevel,
        jobDescription: jobDescription.trim(),
      });
      const d = res.data;
      setInterviewId(d.interviewId);
      setTotalQuestions(d.totalQuestions || 10);
      setCurrentQuestion(d.currentQuestion);
      setLastFeedback(null);
      setPhase('active');
      toast.success('Mock interview started! Speak your answers clearly.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to start interview'));
    } finally {
      setStarting(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recordingStartRef.current = new Date().toISOString();

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const recordingEndedAt = new Date().toISOString();
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        await submitRecordedAnswer(blob, recordingStartRef.current, recordingEndedAt);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      toast.error('Microphone access denied or unavailable in this browser.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const submitRecordedAnswer = async (audioBlob, recordingStartedAt, recordingEndedAt) => {
    setSubmitting(true);
    try {
      const res = await interviewService.submitAnswer(interviewId, {
        audioBlob,
        recordingStartedAt,
        recordingEndedAt,
      });
      const d = res.data;
      setLastFeedback(d.submittedQuestion);

      if (d.completed) {
        setFinalReport(d.finalReport);
        setPhase('results');
        toast.success('Interview completed! Generating your report...');
        loadHistory();
      } else if (d.nextQuestion) {
        setCurrentQuestion(d.nextQuestion);
        toast.success('Answer evaluated! Moving to next question.');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to evaluate answer'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelInterview = async () => {
    if (!interviewId) return;
    try {
      await interviewService.cancelInterview(interviewId);
      toast.success('Interview cancelled');
      setPhase('setup');
      setInterviewId(null);
      loadHistory();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to cancel interview'));
    }
  };

  const handleViewPastResult = async (id) => {
    try {
      const res = await interviewService.getResult(id);
      if (res?.data?.finalReport) {
        setFinalReport(res.data.finalReport);
        setPhase('results');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not load interview report'));
    }
  };

  const radarData = finalReport?.skillWisePerformance
    ? [
        { skill: 'Technical', value: finalReport.skillWisePerformance.technical || 0 },
        { skill: 'Communication', value: finalReport.skillWisePerformance.communication || 0 },
        { skill: 'Problem Solving', value: finalReport.skillWisePerformance.problemSolving || 0 },
        { skill: 'Behavioral', value: finalReport.skillWisePerformance.behavioral || 0 },
        { skill: 'Confidence', value: finalReport.skillWisePerformance.confidence || 0 },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F5F5F5]">
            AI Mock Interview
          </h1>
          <p className="mt-1 text-sm text-[#999999]">
            Timed 10-question voice interview with speech analytics and AI evaluation.
          </p>
        </div>
        {phase === 'results' && (
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-4 py-2 text-xs font-semibold text-[#080808]"
          >
            Start New Interview
          </button>
        )}
      </div>

      {/* SETUP PHASE */}
      {phase === 'setup' && (
        <div className="space-y-6">
          <GlassCard className="p-6">
            <form onSubmit={handleStartInterview} className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <label className="mb-2 block text-xs font-medium text-[#999999]">
                  Resume PDF *
                </label>
                <label className="flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/[0.12] bg-[#101010]/70 p-6 text-center hover:border-[#D97736]/50">
                  <UploadCloud className="mb-2 h-8 w-8 text-[#E7B66B]" />
                  <p className="text-sm font-medium text-[#F5F5F5]">
                    {file ? file.name : 'Upload resume PDF for personalized questions'}
                  </p>
                  <p className="mt-1 text-xs text-[#999999]">PDF only</p>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="space-y-4 lg:col-span-7">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                      Target Job Role *
                    </label>
                    <input
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g., React Developer"
                      required
                      className="w-full rounded-xl border border-white/[0.1] bg-[#101010] px-4 py-2.5 text-sm text-[#F5F5F5] focus:border-[#D97736] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                      Experience Level *
                    </label>
                    <select
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="w-full rounded-xl border border-white/[0.1] bg-[#101010] px-4 py-2.5 text-sm text-[#F5F5F5] focus:border-[#D97736] focus:outline-none"
                    >
                      <option value="freshie">Fresher / Entry-Level</option>
                      <option value="intermediate">Intermediate (1–4 yrs)</option>
                      <option value="senior">Senior (5+ yrs)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#999999]">
                    Job Description (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste job description for role-specific questions..."
                    className="w-full rounded-xl border border-white/[0.1] bg-[#101010] px-4 py-2.5 text-sm text-[#F5F5F5] focus:border-[#D97736] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={starting}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-6 py-3 text-sm font-semibold text-[#080808] shadow-[0_0_24px_-4px_rgba(217,119,54,0.55)] disabled:opacity-60"
                >
                  {starting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Preparing Interview...
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4" />
                      Start Interview
                    </>
                  )}
                </button>
              </div>
            </form>
          </GlassCard>

          {/* Past Interviews */}
          {history.length > 0 && (
            <GlassCard className="p-6">
              <h3 className="mb-4 text-base font-semibold text-[#F5F5F5]">
                Past Mock Interviews
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {history.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    disabled={item.status !== 'completed'}
                    onClick={() => handleViewPastResult(item._id)}
                    className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#101010] p-3.5 text-left transition-colors hover:border-[#D97736]/45 disabled:opacity-60"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F5F5F5]">
                        {item.targetRole}
                      </p>
                      <p className="text-xs capitalize text-[#999999]">
                        {item.experienceLevel} • {item.status.replace('_', ' ')}
                      </p>
                    </div>
                    {item.finalReport?.overallScore != null && (
                      <span className="ml-3 rounded-lg bg-[#D97736]/15 px-2.5 py-1 text-xs font-bold text-[#E7B66B]">
                        {item.finalReport.overallScore}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </GlassCard>
          )}
        </div>
      )}

      {/* ACTIVE INTERVIEW PHASE */}
      {phase === 'active' && currentQuestion && (
        <div className="space-y-6">
          {/* Progress Header */}
          <GlassCard className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#D97736]/25 to-[#E7B66B]/15 text-[#E7B66B]">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#999999]">
                    Question {currentQuestion.questionNumber} of {totalQuestions}
                  </p>
                  <span className="mt-0.5 inline-block rounded-full border border-[#D97736]/30 bg-[#D97736]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#E7B66B]">
                    {currentQuestion.category}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-semibold ${
                    remainingSeconds <= 8
                      ? 'border-red-500/40 bg-red-500/10 text-red-400'
                      : 'border-white/[0.1] bg-[#101010] text-[#E7B66B]'
                  }`}
                >
                  <Clock className="h-4 w-4" />
                  {remainingSeconds}s
                </div>

                <button
                  type="button"
                  onClick={handleCancelInterview}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  End Interview
                </button>
              </div>
            </div>

            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <motion.div
                animate={{
                  width: `${(currentQuestion.questionNumber / totalQuestions) * 100}%`,
                }}
                className="h-full bg-gradient-to-r from-[#D97736] to-[#E7B66B]"
              />
            </div>
          </GlassCard>

          {/* Question Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.questionNumber}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
            >
              <GlassCard glow className="p-6 sm:p-8 text-center">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#D97736]">
                  AI Interviewer asks
                </p>
                <h2 className="mx-auto mt-3 max-w-2xl text-xl font-semibold leading-relaxed text-[#F5F5F5] sm:text-2xl">
                  "{currentQuestion.question}"
                </h2>

                <div className="mt-8 flex flex-col items-center justify-center gap-4">
                  {!recording ? (
                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      disabled={submitting}
                      onClick={startRecording}
                      className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#D97736] to-[#E7B66B] px-7 py-4 text-sm font-semibold text-[#080808] shadow-[0_0_30px_-4px_rgba(217,119,54,0.65)] disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Transcribing & Evaluating...
                        </>
                      ) : (
                        <>
                          <Mic className="h-5 w-5" />
                          Record Voice Answer
                        </>
                      )}
                    </motion.button>
                  ) : (
                    <motion.button
                      animate={{ scale: [1, 1.04, 1] }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                      type="button"
                      onClick={stopRecording}
                      className="inline-flex items-center gap-2.5 rounded-2xl border border-red-500/50 bg-red-500/20 px-7 py-4 text-sm font-semibold text-red-300 shadow-[0_0_30px_-4px_rgba(239,68,68,0.5)]"
                    >
                      <Square className="h-4 w-4 fill-current" />
                      Stop & Submit Answer
                    </motion.button>
                  )}

                  <p className="text-xs text-[#999999]">
                    {recording
                      ? 'Recording in progress... Speak clearly into your microphone.'
                      : 'Click Record before the timer expires to submit your spoken answer.'}
                  </p>
                </div>
              </GlassCard>
            </motion.div>
          </AnimatePresence>

          {/* Last Question Feedback */}
          {lastFeedback && (
            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-semibold text-[#E7B66B]">
                  <Volume2 className="h-4 w-4" />
                  Previous Answer Evaluation (Q{lastFeedback.questionNumber})
                </span>
                <span className="rounded-lg bg-[#D97736]/15 px-2.5 py-0.5 text-xs font-bold text-[#E7B66B]">
                  {lastFeedback.evaluation?.score ?? 0}/100
                </span>
              </div>
              <p className="mt-2 text-xs italic text-[#999999]">
                "{lastFeedback.transcript}"
              </p>
              {lastFeedback.evaluation?.feedback && (
                <p className="mt-2 text-sm text-[#F5F5F5]">
                  {lastFeedback.evaluation.feedback}
                </p>
              )}
            </GlassCard>
          )}
        </div>
      )}

      {/* RESULTS PHASE */}
      {phase === 'results' && finalReport && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <GlassCard glow className="flex flex-col items-center justify-center p-6 text-center">
              <CircularProgress score={finalReport.overallScore} label="Overall" />
              <h2 className="mt-4 text-lg font-bold text-[#F5F5F5]">
                {finalReport.performanceLabel}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#999999]">
                {finalReport.summary}
              </p>
            </GlassCard>

            <GlassCard className="p-6 lg:col-span-2">
              <h3 className="text-base font-semibold text-[#F5F5F5]">
                Skill-Wise Performance
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.1)" />
                    <PolarAngleAxis dataKey="skill" stroke="#999999" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#151515',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        color: '#F5F5F5',
                      }}
                    />
                    <Radar
                      dataKey="value"
                      stroke="#D97736"
                      fill="#E7B66B"
                      fillOpacity={0.35}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>

          {/* Speech Metrics */}
          {finalReport.speechAnalysis && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <GlassCard className="p-4">
                <p className="text-xs text-[#999999]">Speaking Rate</p>
                <p className="mt-1 text-2xl font-bold text-[#F5F5F5]">
                  {finalReport.speechAnalysis.averageSpeakingRateWpm || 0}{' '}
                  <span className="text-xs font-normal text-[#999999]">WPM</span>
                </p>
              </GlassCard>
              <GlassCard className="p-4">
                <p className="text-xs text-[#999999]">Filler Words</p>
                <p className="mt-1 text-2xl font-bold text-[#E7B66B]">
                  {finalReport.speechAnalysis.totalFillerWords || 0}
                </p>
              </GlassCard>
              <GlassCard className="p-4">
                <p className="text-xs text-[#999999]">Total Pauses</p>
                <p className="mt-1 text-2xl font-bold text-[#F5F5F5]">
                  {finalReport.speechAnalysis.totalPauses || 0}{' '}
                  <span className="text-xs font-normal text-[#999999]">
                    ({finalReport.speechAnalysis.totalPauseSeconds || 0}s)
                  </span>
                </p>
              </GlassCard>
            </div>
          )}

          {/* Strengths, Weaknesses, Suggestions */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {[
              {
                title: 'Strengths',
                items: finalReport.strengths || [],
                icon: CheckCircle2,
                color: 'text-emerald-400',
              },
              {
                title: 'Weaknesses',
                items: finalReport.weaknesses || [],
                icon: AlertTriangle,
                color: 'text-[#D97736]',
              },
              {
                title: 'Improvement Suggestions',
                items: finalReport.suggestions || [],
                icon: Sparkles,
                color: 'text-[#E7B66B]',
              },
            ].map((col) => {
              const Icon = col.icon;
              return (
                <GlassCard key={col.title} className="p-5">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#F5F5F5]">
                    <Icon className={`h-4 w-4 ${col.color}`} />
                    {col.title}
                  </h3>
                  <ul className="space-y-2 text-xs leading-relaxed text-[#999999]">
                    {col.items.map((it, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97736]" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
