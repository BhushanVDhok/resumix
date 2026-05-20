import type { FC, FormEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileSearch,
  ScanSearch,
  Sparkles,
  Target,
  TrendingUp,
  WandSparkles,
  Zap,
} from "lucide-react";
import { analyzeResume, type AnalysisResult } from "../services/aiService";
import { useSelector } from "react-redux";
import type { RootState } from "../app/store";
import toast from "react-hot-toast";
import pdfToText from "react-pdftotext";
import { getLatestResumeShortcut } from "../services/resumeShortcutService";
import FeatureHeader from "../components/dashboard/FeatureHeader";
import ProgressRing from "../components/dashboard/ProgressRing";
import SurfaceCard from "../components/dashboard/SurfaceCard";

const getResumeText = async (file: File): Promise<string> => {
  const fileName = file.name.toLowerCase();
  if (file.type === "application/pdf" || fileName.endsWith(".pdf")) {
    return pdfToText(file);
  }
  if (file.type.startsWith("text/") || fileName.endsWith(".txt")) {
    return file.text();
  }
  throw new Error("Only PDF and TXT files are supported for ATS analysis.");
};

const ATSScore: FC = () => {
  const { token } = useSelector((state: RootState) => state.auth);

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isAutofilling, setIsAutofilling] = useState(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);

  useEffect(() => {
    document.title = "Resumix | ATS Score Analyzer";
  }, []);

  const handleAnalyze = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    if (!token) {
      toast.error("Please log in to analyze your resume");
      return;
    }

    if (!resumeFile && !resumeText.trim()) {
      toast.error("Please upload a resume file or use saved resume text");
      return;
    }

    setIsAnalyzing(true);

    try {
      const text = resumeText.trim() || (resumeFile ? await getResumeText(resumeFile) : "");
      const analysis = await analyzeResume(text, jobDescription.trim() || undefined);
      setResult(analysis);
      toast.success("Resume analyzed successfully");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to analyze resume. Please try again.";
      toast.error(message);
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAutofillLatestResume = useCallback(async () => {
    if (!token) {
      toast.error("Please log in to use resume autofill");
      return;
    }

    setIsAutofilling(true);
    try {
      const shortcut = await getLatestResumeShortcut();
      setResumeText(shortcut.resumeText);
      toast.success(`Filled from ${shortcut.resumeTitle}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to autofill your latest resume.";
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

  const keywordGroups = useMemo(
    () =>
      result
        ? Object.entries(result.missingKeywordGroups).filter(([, values]) => values.length > 0)
        : [],
    [result]
  );

  const scoreTone =
    !result || result.score >= 80 ? "emerald" : result.score >= 60 ? "amber" : "rose";

  return (
    <div className="space-y-6">
      <FeatureHeader
        eyebrow="ATS scoring"
        title="See how well your resume matches the role before a recruiter does."
        description="Upload a resume, compare it with a job description, and get a sharper ATS-focused view of score, keywords, strengths, and revision priorities."
        metrics={[
          {
            label: "Shortcut",
            value: "Ctrl/Cmd + Shift + R",
            hint: "Pull your latest saved resume into this workflow",
          },
          {
            label: "Inputs",
            value: "PDF, TXT, paste",
            hint: "Use the upload zone or raw resume text",
          },
          {
            label: "Output",
            value: "Score + feedback",
            hint: "Section insights, keyword match, and suggestions",
          },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(320px,0.9fr)]">
        <SurfaceCard className="space-y-6">
          <div className="flex items-start gap-3">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
              <ScanSearch className="size-5" />
            </div>
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                Analyzer input
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                Prepare the resume and role context
              </h2>
            </div>
          </div>

          <form onSubmit={handleAnalyze} className="space-y-5">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-700">Resume file</span>
              <div
                className={`rounded-[28px] border-2 border-dashed px-5 py-8 text-center transition ${
                  isFocused
                    ? "border-cyan-400 bg-cyan-50"
                    : "border-slate-300 bg-slate-50/80 hover:border-cyan-300 hover:bg-cyan-50/60"
                }`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsFocused(true);
                }}
                onDragLeave={() => setIsFocused(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsFocused(false);
                  const files = event.dataTransfer.files;
                  if (files.length > 0) {
                    setResumeFile(files[0]);
                  }
                }}
              >
                <input
                  type="file"
                  accept=".pdf,.txt"
                  onChange={(event) => setResumeFile(event.target.files?.[0] || null)}
                  className="hidden"
                  id="ats-resume-upload"
                />
                <label
                  htmlFor="ats-resume-upload"
                  className="cursor-pointer text-sm font-semibold text-cyan-700"
                >
                  {resumeFile ? "Change uploaded file" : "Click to upload a resume"}
                </label>
                <p className="mt-2 text-xs text-slate-500">
                  {resumeFile ? resumeFile.name : "Supported formats: PDF and TXT"}
                </p>
              </div>
            </label>

            <label className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-700">Resume text</span>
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
                value={resumeText}
                onChange={(event) => setResumeText(event.target.value)}
                rows={7}
                placeholder="Paste resume text here or use your latest saved resume..."
                className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm shadow-sm"
              />
              <p className="text-[11px] text-slate-500">
                Tip: adding raw text helps the analyzer work even when you do not upload a file.
              </p>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-700">Target job description</span>
              <textarea
                value={jobDescription}
                onChange={(event) => setJobDescription(event.target.value)}
                rows={7}
                placeholder="Paste the role description for stronger ATS comparison..."
                className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm shadow-sm"
              />
              <p className="text-[11px] text-slate-500">
                Strongly recommended for more useful keyword and relevance scoring.
              </p>
            </label>

            <button
              type="submit"
              disabled={isAnalyzing || (!resumeFile && !resumeText.trim())}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-transparent" />
                  Analyzing resume...
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  Analyze ATS fit
                </>
              )}
            </button>
          </form>
        </SurfaceCard>

        <div className="space-y-6">
          <SurfaceCard className="space-y-6">
            {result ? (
              <>
                <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                      Score summary
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                      ATS readiness snapshot
                    </h2>
                    <p className="mt-2 text-sm leading-7 text-slate-600">
                      Hiring probability: <span className="font-semibold">{result.hiringProbability}</span>
                    </p>
                  </div>
                  <ProgressRing value={result.score} label="ATS" tone={scoreTone} />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50/85 px-4 py-4">
                    <p className="text-[0.65rem] uppercase tracking-[0.28em] text-slate-500">
                      Keyword match
                    </p>
                    <p className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                      {result.keywordMatchPercentage}%
                    </p>
                  </div>
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50/85 px-4 py-4">
                    <p className="text-[0.65rem] uppercase tracking-[0.28em] text-slate-500">
                      Matched keywords
                    </p>
                    <p className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                      {result.matchedKeywords.length}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-semibold text-slate-950">Matched keywords</p>
                  <div className="flex flex-wrap gap-2">
                    {result.matchedKeywords.length > 0 ? (
                      result.matchedKeywords.map((keyword) => (
                        <span
                          key={keyword}
                          className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                        >
                          {keyword}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">No matched keywords were returned.</p>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50/85 px-6 py-10 text-center">
                {isAnalyzing ? (
                  <img
                    src="/images/resume-scan-2.gif"
                    alt="Scanning resume"
                    className="mx-auto h-20 w-20 rounded-full object-cover"
                  />
                ) : (
                  <TrendingUp className="mx-auto size-12 text-slate-300" />
                )}
                <p className="mt-4 text-lg font-semibold tracking-[-0.04em] text-slate-950">
                  {isAnalyzing ? "Generating ATS insights..." : "Score panel waiting for analysis"}
                </p>
                <p className="mt-2 text-sm leading-7 text-slate-500">
                  Upload your resume and role context to reveal the score meter, keyword
                  coverage, and section feedback.
                </p>
              </div>
            )}
          </SurfaceCard>

          {result && (
            <SurfaceCard className="space-y-4">
              <div className="flex items-center gap-2">
                <FileSearch className="size-5 text-cyan-700" />
                <h3 className="text-xl font-semibold tracking-[-0.04em] text-slate-950">
                  Section-by-section feedback
                </h3>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {Object.entries(result.sectionFeedback).map(([section, feedback]) => (
                  <div
                    key={section}
                    className="rounded-[22px] border border-slate-200 bg-slate-50/85 px-4 py-4"
                  >
                    <p className="text-[0.65rem] font-semibold uppercase tracking-[0.26em] text-slate-500">
                      {section}
                    </p>
                    <p className="mt-2 text-sm leading-7 text-slate-600">
                      {feedback || "No specific feedback returned for this section."}
                    </p>
                  </div>
                ))}
              </div>
            </SurfaceCard>
          )}
        </div>
      </div>

      {result && (
        <div className="grid gap-6 xl:grid-cols-2">
          <SurfaceCard className="space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="size-5 text-emerald-600" />
              <h3 className="text-xl font-semibold tracking-[-0.04em] text-slate-950">
                Strengths
              </h3>
            </div>
            <div className="space-y-3">
              {result.strengths.length > 0 ? (
                result.strengths.map((strength, index) => (
                  <div
                    key={`${strength}-${index}`}
                    className="rounded-[22px] border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm leading-7 text-emerald-900"
                  >
                    {strength}
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No clear strengths were returned.</p>
              )}
            </div>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="size-5 text-rose-600" />
              <h3 className="text-xl font-semibold tracking-[-0.04em] text-slate-950">
                Areas to improve
              </h3>
            </div>
            <div className="space-y-3">
              {result.weaknesses.length > 0 ? (
                result.weaknesses.map((weakness, index) => (
                  <div
                    key={`${weakness}-${index}`}
                    className="rounded-[22px] border border-rose-200 bg-rose-50 px-4 py-4 text-sm leading-7 text-rose-900"
                  >
                    {weakness}
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No weaknesses were returned.</p>
              )}
            </div>
          </SurfaceCard>
        </div>
      )}

      {result && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]">
          <SurfaceCard className="space-y-4">
            <div className="flex items-center gap-2">
              <Target className="size-5 text-rose-600" />
              <h3 className="text-xl font-semibold tracking-[-0.04em] text-slate-950">
                Missing keyword groups
              </h3>
            </div>
            {keywordGroups.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-2">
                {keywordGroups.map(([group, values]) => (
                  <div
                    key={group}
                    className="rounded-[22px] border border-slate-200 bg-slate-50/85 px-4 py-4"
                  >
                    <p className="text-sm font-semibold capitalize text-slate-950">{group}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {values.map((value) => (
                        <span
                          key={`${group}-${value}`}
                          className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700"
                        >
                          {value}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No missing keyword groups were returned.</p>
            )}
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <div className="flex items-center gap-2">
              <Zap className="size-5 text-amber-600" />
              <h3 className="text-xl font-semibold tracking-[-0.04em] text-slate-950">
                Recommendations
              </h3>
            </div>
            <div className="space-y-3">
              {result.suggestions.length > 0 ? (
                result.suggestions.map((suggestion, index) => (
                  <div
                    key={`${suggestion}-${index}`}
                    className="flex items-start gap-3 rounded-[22px] border border-amber-200 bg-amber-50 px-4 py-4"
                  >
                    <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-200 text-xs font-semibold text-amber-900">
                      {index + 1}
                    </span>
                    <p className="text-sm leading-7 text-amber-900">{suggestion}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No suggestions were returned.</p>
              )}
            </div>
          </SurfaceCard>
        </div>
      )}
    </div>
  );
};

export default ATSScore;
