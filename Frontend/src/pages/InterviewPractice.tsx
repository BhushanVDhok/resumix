import type { FC } from "react";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Brain,
  CalendarClock,
  CheckCircle2,
  MessageSquare,
  Mic,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { generateInterviewQuestions, evaluateAnswer } from "../services/aiService";
import { useSelector } from "react-redux";
import type { RootState } from "../app/store";
import toast from "react-hot-toast";
import { getLatestResumeShortcut } from "../services/resumeShortcutService";
import api from "../configs/api";
import FeatureHeader from "../components/dashboard/FeatureHeader";
import SurfaceCard from "../components/dashboard/SurfaceCard";

interface GeneratedQuestion {
  id?: string;
  prompt: string;
  type?: string;
}

interface SessionSummary {
  id: string;
  role: string;
  difficulty: "easy" | "medium" | "hard";
  questionsCount: number;
  selfScore: number;
  createdAt: string;
}

interface QuestionAnswer {
  questionId: number;
  answer: string;
  feedback?: string;
  score?: number;
  strengths?: string[];
  weaknesses?: string[];
  improvementSuggestions?: string[];
  finalVerdict?: string;
}

const TypingFeedback: FC<{ text: string }> = ({ text }) => {
  const [visibleText, setVisibleText] = useState("");

  useEffect(() => {
    let frame = 0;
    const step = () => {
      frame += 1;
      const next = Math.min(text.length, Math.max(1, Math.floor(frame * 3.5)));
      setVisibleText(text.slice(0, next));
      if (next < text.length) {
        window.setTimeout(step, 18);
      }
    };

    const timer = window.setTimeout(step, 40);
    return () => window.clearTimeout(timer);
  }, [text]);

  return (
    <p className="whitespace-pre-line text-sm leading-7 text-slate-700">
      {visibleText}
      {visibleText.length < text.length && (
        <span className="ml-1 inline-block h-4 w-[2px] animate-pulse rounded-full bg-cyan-600 align-middle" />
      )}
    </p>
  );
};

const InterviewPractice: FC = () => {
  const { token } = useSelector((state: RootState) => state.auth);

  const [role, setRole] = useState<string>("Frontend Engineer");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [generatedQuestions, setGeneratedQuestions] = useState<GeneratedQuestion[]>([]);
  const [activeInterviewId, setActiveInterviewId] = useState<string | null>(null);
  const [sessionHistory, setSessionHistory] = useState<SessionSummary[]>([]);
  const [selfScore, setSelfScore] = useState<number>(7);
  const [resumeNotes, setResumeNotes] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isAutofilling, setIsAutofilling] = useState<boolean>(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<QuestionAnswer[]>([]);
  const [evaluatingIndex, setEvaluatingIndex] = useState<number | null>(null);

  useEffect(() => {
    document.title = "Resumix | Interview Preparation";
  }, []);

  const handleGenerateQuestions = async (): Promise<void> => {
    if (!token) {
      toast.error("Please log in to generate interview questions");
      return;
    }

    if (resumeNotes.trim().length === 0 && role.trim().length === 0) {
      setGenerateError("Add a short resume summary or target role to generate focused questions.");
      return;
    }

    setIsGenerating(true);
    setGenerateError(null);

    try {
      const content = resumeNotes.trim().length > 0 ? resumeNotes : role;
      const generatedSession = await generateInterviewQuestions(content, role, difficulty);
      const questions = generatedSession.questions;
      setGeneratedQuestions(questions);
      setActiveInterviewId(generatedSession.interviewId ?? null);
      setAnswers(
        questions.map((_, idx) => ({
          questionId: idx,
          answer: "",
        }))
      );
      toast.success("Questions generated successfully");
    } catch (err) {
      setGenerateError("Unable to generate questions right now. Please try again.");
      setGeneratedQuestions([]);
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEvaluateAnswer = async (index: number): Promise<void> => {
    if (!token) {
      toast.error("Please log in to evaluate answers");
      return;
    }

    if (!answers[index]?.answer.trim()) {
      toast.error("Please provide an answer first");
      return;
    }

    setEvaluatingIndex(index);

    try {
      const feedback = await evaluateAnswer(
        generatedQuestions[index].prompt,
        answers[index].answer,
        role,
        {
          interviewId: activeInterviewId ?? undefined,
          questionIndex: index,
        }
      );

      setAnswers((prev) => [
        ...prev.slice(0, index),
        {
          ...prev[index],
          feedback: feedback.feedback,
          score: feedback.score,
          strengths: feedback.strengths,
          weaknesses: feedback.weaknesses,
          improvementSuggestions: feedback.improvementSuggestions,
          finalVerdict: feedback.finalVerdict,
        },
        ...prev.slice(index + 1),
      ]);
      toast.success("Answer evaluated");
    } catch (err) {
      toast.error("Failed to evaluate answer. Please try again.");
      console.error(err);
    } finally {
      setEvaluatingIndex(null);
    }
  };

  const handleSaveSession = (): void => {
    if (generatedQuestions.length === 0) {
      toast.error("Generate questions first");
      return;
    }

    const now = new Date();
    const summary: SessionSummary = {
      id: now.getTime().toString(),
      role,
      difficulty,
      questionsCount: generatedQuestions.length,
      selfScore,
      createdAt: now.toLocaleString(),
    };

    setSessionHistory((prev) => [summary, ...prev.slice(0, 4)]);
    toast.success("Session saved");
  };

  useEffect(() => {
    const loadInterviewHistory = async () => {
      if (!token) {
        setSessionHistory([]);
        return;
      }

      try {
        const { data } = await api.get("/api/ai/history/interview");
        const history = Array.isArray(data?.history) ? data.history : [];
        setSessionHistory(
          history.slice(0, 5).map((item: Record<string, unknown>) => ({
            id: String(item._id ?? ""),
            role: String(item.role ?? "Interview session"),
            difficulty: "medium",
            questionsCount: Array.isArray(item.generatedQuestions) ? item.generatedQuestions.length : 0,
            selfScore:
              typeof item.score === "number"
                ? Math.max(1, Math.min(10, Math.round(item.score / 10)))
                : 7,
            createdAt:
              typeof item.createdAt === "string"
                ? new Date(item.createdAt).toLocaleString()
                : "Recently",
          }))
        );
      } catch (error) {
        console.error("Failed to load interview history:", error);
      }
    };

    void loadInterviewHistory();
  }, [token]);

  const handleAutofillLatestResume = useCallback(async (): Promise<void> => {
    if (!token) {
      toast.error("Please log in to use resume autofill");
      return;
    }

    setIsAutofilling(true);
    setGenerateError(null);

    try {
      const shortcut = await getLatestResumeShortcut();
      setResumeNotes(shortcut.resumeHighlights || shortcut.resumeText);
      toast.success(`Filled from ${shortcut.resumeTitle}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to autofill your latest resume.";
      setGenerateError(message);
      toast.error(message);
    } finally {
      setIsAutofilling(false);
    }
  }, [token]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || !event.shiftKey || event.key.toLowerCase() !== "r") {
        return;
      }

      event.preventDefault();
      void handleAutofillLatestResume();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleAutofillLatestResume]);

  return (
    <div className="space-y-6">
      <FeatureHeader
        eyebrow="Interview preparation"
        title="Generate stronger questions, write better answers, and iterate with AI feedback."
        description="Build a focused practice session from your role and resume context, then review each answer in a calmer, more conversational interface."
        metrics={[
          {
            label: "Difficulty",
            value: difficulty,
            hint: "Switch between easy, medium, and hard role calibration",
          },
          {
            label: "Confidence",
            value: `${selfScore}/10`,
            hint: "Track how ready you feel before saving the session",
          },
          {
            label: "Shortcut",
            value: "Ctrl/Cmd + Shift + R",
            hint: "Bring in the latest resume highlights as context",
          },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-6">
          <SurfaceCard className="space-y-6">
            <div className="flex items-start gap-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
                <Mic className="size-5" />
              </div>
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                  Session setup
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                  Configure your practice
                </h2>
              </div>
            </div>

            <div className="space-y-5">
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-700">Target role</span>
                <input
                  type="text"
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
                  placeholder="e.g. Frontend Engineer, Product Manager"
                />
              </label>

              <fieldset className="flex flex-col gap-2">
                <legend className="text-sm font-medium text-slate-700">Difficulty level</legend>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {(["easy", "medium", "hard"] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setDifficulty(level)}
                      className={`rounded-full border px-2.5 py-2 font-semibold capitalize transition ${
                        difficulty === level
                          ? "border-slate-950 bg-slate-950 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-700">Current confidence</span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={selfScore}
                  onChange={(event) => setSelfScore(Number.parseInt(event.target.value, 10) || 7)}
                  className="accent-cyan-600"
                />
                <span className="text-xs text-slate-500">
                  You rated yourself <span className="font-semibold text-slate-950">{selfScore}/10</span> for this role.
                </span>
              </label>

              <label className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-slate-700">Resume highlights</span>
                  <button
                    type="button"
                    onClick={() => void handleAutofillLatestResume()}
                    disabled={isAutofilling}
                    className="inline-flex items-center gap-2 rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1.5 text-[11px] font-semibold text-cyan-700 transition hover:bg-cyan-100 disabled:opacity-60"
                  >
                    {isAutofilling ? (
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-cyan-300 border-t-cyan-700" />
                    ) : (
                      <WandSparkles className="size-3.5" />
                    )}
                    Use latest resume
                  </button>
                </div>
                <textarea
                  value={resumeNotes}
                  onChange={(event) => setResumeNotes(event.target.value)}
                  rows={5}
                  placeholder="Paste key bullets or a short summary from your resume to get tailored questions..."
                  className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={handleGenerateQuestions}
              disabled={isGenerating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-transparent" />
                  Generating questions...
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  Generate practice round
                </>
              )}
            </button>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <div className="flex items-center gap-2">
              <CalendarClock className="size-5 text-cyan-700" />
              <h3 className="text-xl font-semibold tracking-[-0.04em] text-slate-950">
                Recent sessions
              </h3>
            </div>
            {sessionHistory.length > 0 ? (
              <div className="space-y-3">
                {sessionHistory.map((session) => (
                  <div
                    key={session.id}
                    className="rounded-[24px] border border-slate-200 bg-slate-50/85 px-4 py-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-950">{session.role}</p>
                        <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">
                          {session.difficulty} • {session.questionsCount} questions
                        </p>
                      </div>
                      <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        {session.selfScore}/10
                      </div>
                    </div>
                    <p className="mt-3 text-xs text-slate-500">{session.createdAt}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-7 text-slate-500">
                Your recent interview sessions will appear here after you start practicing.
              </p>
            )}
          </SurfaceCard>
        </div>

        <div className="space-y-6">
          {generateError && (
            <SurfaceCard className="border-rose-200 bg-rose-50/95">
              <div className="flex gap-3">
                <AlertCircle className="mt-0.5 size-5 shrink-0 text-rose-600" />
                <p className="text-sm text-rose-700">{generateError}</p>
              </div>
            </SurfaceCard>
          )}

          {generatedQuestions.length === 0 ? (
            <SurfaceCard className="space-y-5">
              <div className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50/85 px-6 py-14 text-center">
                <Brain className="mx-auto size-12 text-slate-300" />
                <p className="mt-4 text-lg font-semibold tracking-[-0.04em] text-slate-950">
                  No practice session generated yet
                </p>
                <p className="mt-2 text-sm leading-7 text-slate-500">
                  Configure the session on the left, then let Resumix generate role-aware questions and answer feedback for you.
                </p>
              </div>
            </SurfaceCard>
          ) : (
            <SurfaceCard className="space-y-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                    Practice thread
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                    AI-guided interview rehearsal
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleSaveSession}
                  className="inline-flex items-center gap-2 rounded-full bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700"
                >
                  <CalendarClock className="size-4" />
                  Save this session
                </button>
              </div>

              <div className="space-y-4">
                {generatedQuestions.map((question, idx) => (
                  <div
                    key={question.id ?? idx}
                    className="rounded-[28px] border border-slate-200 bg-slate-50/78 p-5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950 text-sm font-semibold text-white">
                        {idx + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="rounded-[22px] border border-slate-200 bg-white px-4 py-4 shadow-sm">
                          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-cyan-700">
                            Interviewer
                          </p>
                          <p className="mt-2 text-sm leading-7 text-slate-800">{question.prompt}</p>
                        </div>

                        <div className="mt-4 rounded-[22px] border border-cyan-100 bg-cyan-50/70 px-4 py-4">
                          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-cyan-700">
                            Your answer
                          </p>
                          <textarea
                            value={answers[idx]?.answer || ""}
                            onChange={(event) =>
                              setAnswers((prev) => [
                                ...prev.slice(0, idx),
                                {
                                  ...prev[idx],
                                  answer: event.target.value,
                                },
                                ...prev.slice(idx + 1),
                              ])
                            }
                            placeholder="Type your answer here or paste a transcript from a spoken rehearsal..."
                            rows={4}
                            className="mt-3 w-full rounded-[18px] border border-cyan-100 bg-white px-4 py-3 text-sm"
                          />
                        </div>

                        {answers[idx]?.feedback && (
                          <div className="mt-4 rounded-[22px] border border-slate-200 bg-white px-4 py-4 shadow-sm">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-700">
                                <MessageSquare className="size-3.5" />
                                Resumix AI
                              </span>
                              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                Score {answers[idx].score}/100
                              </span>
                            </div>

                            <div className="mt-4 rounded-[18px] bg-slate-50 px-4 py-4">
                              <TypingFeedback
                                key={answers[idx].feedback}
                                text={answers[idx].feedback || ""}
                              />
                            </div>

                            {answers[idx]?.finalVerdict && (
                              <p className="mt-3 text-sm font-semibold text-slate-950">
                                Verdict: <span className="text-cyan-700">{answers[idx].finalVerdict}</span>
                              </p>
                            )}

                            {answers[idx]?.improvementSuggestions &&
                              answers[idx].improvementSuggestions!.length > 0 && (
                                <div className="mt-4 space-y-2">
                                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                                    Improve next response
                                  </p>
                                  {answers[idx].improvementSuggestions!.map((item) => (
                                    <div
                                      key={item}
                                      className="rounded-[16px] border border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-900"
                                    >
                                      {item}
                                    </div>
                                  ))}
                                </div>
                              )}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => handleEvaluateAnswer(idx)}
                          disabled={evaluatingIndex === idx || !answers[idx]?.answer.trim()}
                          className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {evaluatingIndex === idx ? (
                            <>
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-transparent" />
                              Evaluating...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="size-4" />
                              Get AI feedback
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </SurfaceCard>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewPractice;
