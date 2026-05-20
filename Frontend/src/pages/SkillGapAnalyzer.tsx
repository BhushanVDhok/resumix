import type { FC, FormEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Lightbulb,
  LoaderCircle,
  Sparkles,
  Target,
  WandSparkles,
} from "lucide-react";
import { analyzeSkillGap, type SkillGapAnalysis } from "../services/skillGapService";
import { useSelector } from "react-redux";
import type { RootState } from "../app/store";
import toast from "react-hot-toast";
import { getLatestResumeShortcut } from "../services/resumeShortcutService";
import FeatureHeader from "../components/dashboard/FeatureHeader";
import ProgressRing from "../components/dashboard/ProgressRing";
import SurfaceCard from "../components/dashboard/SurfaceCard";

const parseSkillsInput = (input: string): string[] =>
  input
    .split(/,|\n/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

const priorityClasses: Record<string, string> = {
  High: "border-rose-200 bg-rose-50 text-rose-700",
  Medium: "border-amber-200 bg-amber-50 text-amber-700",
  Low: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

const SkillGapAnalyzer: FC = () => {
  const { token } = useSelector((state: RootState) => state.auth);

  const [targetRole, setTargetRole] = useState("Full Stack Developer");
  const [resumeText, setResumeText] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [result, setResult] = useState<SkillGapAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAutofilling, setIsAutofilling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Resumix | Skill Gap Analyzer";
  }, []);

  const extractedSkills = useMemo(() => parseSkillsInput(skillsInput), [skillsInput]);

  const handleAnalyze = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!token) {
      toast.error("Please log in to analyze your skill gaps");
      return;
    }

    if (!targetRole.trim()) {
      setError("Please enter a target role.");
      return;
    }

    if (!resumeText.trim() && extractedSkills.length === 0) {
      setError("Add resume text or a list of current skills to continue.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const analysis = await analyzeSkillGap({
        targetRole: targetRole.trim(),
        resumeText: resumeText.trim() || undefined,
        extractedSkills,
      });

      setResult(analysis);
      toast.success("Skill gap analysis generated");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to analyze skill gaps right now.";
      setError(message);
      setResult(null);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const totalSkills =
    (result?.currentSkills.length ?? 0) + (result?.missingSkills.length ?? 0);
  const coverage =
    totalSkills > 0 && result
      ? Math.round((result.currentSkills.length / totalSkills) * 100)
      : 0;

  const handleAutofillLatestResume = useCallback(async () => {
    if (!token) {
      toast.error("Please log in to use resume autofill");
      return;
    }

    setIsAutofilling(true);
    setError(null);

    try {
      const shortcut = await getLatestResumeShortcut();
      setResumeText(shortcut.resumeText);
      setSkillsInput((current) => (current.trim() ? current : shortcut.skills.join(", ")));
      toast.success(`Filled from ${shortcut.resumeTitle}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to autofill your latest resume.";
      setError(message);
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
        eyebrow="Skill roadmap"
        title="Measure role readiness and turn missing skills into a learning plan."
        description="Compare your current profile with a target role, see what is already covered, and get project ideas plus practical learning recommendations."
        metrics={[
          {
            label: "Shortcut",
            value: "Ctrl/Cmd + Shift + R",
            hint: "Use your most recent resume text instantly",
          },
          {
            label: "Inputs",
            value: "Resume + skills",
            hint: "Analyze either a resume, a skill list, or both together",
          },
          {
            label: "Output",
            value: "Coverage + roadmap",
            hint: "Priorities, learning resources, and project ideas",
          },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.84fr)_minmax(320px,1fr)]">
        <SurfaceCard className="space-y-6">
          <div className="flex items-start gap-3">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
              <Target className="size-5" />
            </div>
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                Analysis input
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                Define the role and your current profile
              </h2>
            </div>
          </div>

          <form onSubmit={handleAnalyze} className="space-y-5">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-700">Target role</span>
              <input
                type="text"
                value={targetRole}
                onChange={(event) => setTargetRole(event.target.value)}
                placeholder="e.g. Full Stack Developer, Product Analyst"
                className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
              />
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
                    <LoaderCircle className="size-3.5 animate-spin" />
                  ) : (
                    <WandSparkles className="size-3.5" />
                  )}
                  Use latest resume
                </button>
              </div>
              <textarea
                value={resumeText}
                onChange={(event) => setResumeText(event.target.value)}
                rows={8}
                placeholder="Paste your resume content here for deeper analysis..."
                className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-700">Current skills</span>
              <textarea
                value={skillsInput}
                onChange={(event) => setSkillsInput(event.target.value)}
                rows={5}
                placeholder="Add comma-separated or line-separated skills, e.g. React, Node.js, TypeScript"
                className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
              />
              <p className="text-[11px] text-slate-500">
                Use this when you want to analyze a skill list without pasting the full resume.
              </p>
            </label>

            {error && (
              <div className="flex gap-3 rounded-[22px] border border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 size-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" />
                  Analyzing skill gaps...
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  Build readiness roadmap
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
                      Readiness snapshot
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                      {result.targetRole}
                    </h2>
                    <p className="mt-2 text-sm leading-7 text-slate-600">
                      Coverage is based on the current skills found versus the missing skills needed for this role.
                    </p>
                  </div>
                  <ProgressRing value={coverage} label="Ready" tone={coverage >= 70 ? "emerald" : coverage >= 45 ? "amber" : "rose"} />
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50/85 px-4 py-4">
                    <p className="text-[0.65rem] uppercase tracking-[0.28em] text-slate-500">
                      Current skills
                    </p>
                    <p className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                      {result.currentSkills.length}
                    </p>
                  </div>
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50/85 px-4 py-4">
                    <p className="text-[0.65rem] uppercase tracking-[0.28em] text-slate-500">
                      Missing skills
                    </p>
                    <p className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-rose-600">
                      {result.missingSkills.length}
                    </p>
                  </div>
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50/85 px-4 py-4">
                    <p className="text-[0.65rem] uppercase tracking-[0.28em] text-slate-500">
                      Recommendations
                    </p>
                    <p className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                      {result.recommendedLearning.length}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50/85 px-6 py-12 text-center">
                <Target className="mx-auto size-12 text-slate-300" />
                <p className="mt-4 text-lg font-semibold tracking-[-0.04em] text-slate-950">
                  Readiness panel waiting for analysis
                </p>
                <p className="mt-2 text-sm leading-7 text-slate-500">
                  Run an analysis to reveal coverage, missing skills, learning resources, and project ideas for your target role.
                </p>
              </div>
            )}
          </SurfaceCard>

          {result && (
            <SurfaceCard className="space-y-4">
              <div className="flex items-center gap-2">
                <BrainCircuit className="size-5 text-cyan-700" />
                <h3 className="text-xl font-semibold tracking-[-0.04em] text-slate-950">
                  Priority roadmap
                </h3>
              </div>
              <div className="space-y-3">
                {result.priority.length > 0 ? (
                  result.priority.map((item, index) => (
                    <div
                      key={`${item.skill}-${item.level}-${index}`}
                      className="rounded-[24px] border border-slate-200 bg-slate-50/85 px-4 py-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-950">{item.skill}</p>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                            priorityClasses[item.level] ?? priorityClasses.Medium
                          }`}
                        >
                          {item.level}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No priority guidance was returned.</p>
                )}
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
                Current skills
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.currentSkills.length > 0 ? (
                result.currentSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-sm text-slate-500">No current skills were identified.</p>
              )}
            </div>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="size-5 text-rose-600" />
              <h3 className="text-xl font-semibold tracking-[-0.04em] text-slate-950">
                Missing skills
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.missingSkills.length > 0 ? (
                result.missingSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-sm text-slate-500">No material skill gaps were identified.</p>
              )}
            </div>
          </SurfaceCard>
        </div>
      )}

      {result && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.92fr)]">
          <SurfaceCard className="space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="size-5 text-cyan-700" />
              <h3 className="text-xl font-semibold tracking-[-0.04em] text-slate-950">
                Learning recommendations
              </h3>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {result.recommendedLearning.length > 0 ? (
                result.recommendedLearning.map((item) => (
                  <div
                    key={item.skill}
                    className="rounded-[24px] border border-slate-200 bg-slate-50/85 px-4 py-4"
                  >
                    <p className="text-sm font-semibold text-slate-950">{item.skill}</p>
                    <ul className="mt-3 space-y-2">
                      {item.resources.map((resource) => (
                        <li key={resource} className="flex items-start gap-2 text-sm text-slate-600">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-cyan-700" />
                          <span>{resource}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No learning recommendations were returned.</p>
              )}
            </div>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="size-5 text-amber-600" />
              <h3 className="text-xl font-semibold tracking-[-0.04em] text-slate-950">
                Project ideas
              </h3>
            </div>
            <div className="space-y-3">
              {result.projectIdeas.length > 0 ? (
                result.projectIdeas.map((idea, index) => (
                  <div
                    key={`${idea}-${index}`}
                    className="rounded-[24px] border border-amber-200 bg-amber-50 px-4 py-4 text-sm leading-7 text-amber-900"
                  >
                    {idea}
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No project ideas were returned.</p>
              )}
            </div>
          </SurfaceCard>
        </div>
      )}
    </div>
  );
};

export default SkillGapAnalyzer;
