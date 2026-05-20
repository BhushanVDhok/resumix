import { useEffect, useEffectEvent, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeftIcon,
  Briefcase,
  BriefcaseBusinessIcon,
  ChevronLeft,
  ChevronRight,
  Download,
  EyeIcon,
  EyeOffIcon,
  FileText,
  FolderIcon,
  GraduationCap,
  Share2Icon,
  Sparkles,
  User,
} from "lucide-react";

import PersonalInfoForm from "../components/personalInfoForm";
import ProfessionalSummaryForm from "../components/professionalSummaryForm";
import ExperienceForm from "../components/experienceForm";
import EducationForm from "../components/educationForm";
import ProjectForm from "../components/projectForm";
import SkillForm from "../components/skillForm";
import CertificationForm from "../components/certificationForm";
import ResumePreview from "../components/resumePreview";
import TemplateSelector from "../components/templateSelector";
import ColorPicker from "../components/colorPicker";
import { useSelector } from "react-redux";
import api from "../configs/api";
import toast from "react-hot-toast";
import type { RootState } from "../app/store";
import FeatureHeader from "../components/dashboard/FeatureHeader";
import ProgressRing from "../components/dashboard/ProgressRing";
import SurfaceCard from "../components/dashboard/SurfaceCard";
import { getErrorMessage } from "../lib/errors";

interface ResumeAnalytics {
  completionPercentage: number;
  missingSections: string[];
}

interface PersonalInfo {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  image?: File | string;
  [key: string]: unknown;
}

interface ExperienceItem {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
  isCurrent: boolean;
}

interface EducationItem {
  institution: string;
  degree: string;
  field: string;
  graduationDate: string;
  grade: string;
}

interface ProjectItem {
  name: string;
  role: string;
  description: string;
}

interface CertificationItem {
  name: string;
  issuer: string;
  year: string;
}

interface ResumeDataType {
  _id?: string;
  title: string;
  personal_info: PersonalInfo;
  professional_summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  project: ProjectItem[];
  skill: string[];
  certification?: CertificationItem[];
  template: string;
  accent_color: string;
  public: boolean;
}

const isNonEmptyString = (value: unknown): boolean =>
  typeof value === "string" && value.trim().length > 0;

const isNonEmptyArray = (value: unknown): boolean => Array.isArray(value) && value.length > 0;

const hasAnyKeys = (value: unknown): boolean => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return Object.keys(value as Record<string, unknown>).length > 0;
};

const computeResumeAnalytics = (data: ResumeDataType): ResumeAnalytics => {
  const sections: Array<{
    key: string;
    label: string;
    check: (value: unknown) => boolean;
  }> = [
    { key: "personal_info", label: "Personal Info", check: hasAnyKeys },
    { key: "professional_summary", label: "Professional Summary", check: isNonEmptyString },
    { key: "experience", label: "Experience", check: isNonEmptyArray },
    { key: "education", label: "Education", check: isNonEmptyArray },
    { key: "project", label: "Projects", check: isNonEmptyArray },
    { key: "skill", label: "Skills", check: isNonEmptyArray },
    { key: "certification", label: "Certifications", check: isNonEmptyArray },
  ];

  let completedCount = 0;
  const missingSections: string[] = [];

  sections.forEach(({ key, label, check }) => {
    const value = data[key as keyof ResumeDataType];
    if (check(value)) {
      completedCount += 1;
    } else {
      missingSections.push(label);
    }
  });

  return {
    completionPercentage:
      sections.length === 0 ? 0 : Math.round((completedCount / sections.length) * 100),
    missingSections,
  };
};

const ResumeCreator = () => {
  const { resumeId } = useParams<{ resumeId: string }>();
  const { token } = useSelector((state: RootState) => state.auth);

  const [resumeData, setResumeData] = useState<ResumeDataType>({
    title: "",
    personal_info: {
      fullName: "",
      title: "",
      email: "",
      phone: "",
      location: "",
    },
    professional_summary: "",
    experience: [],
    education: [],
    project: [],
    skill: [],
    certification: [],
    template: "classic",
    accent_color: "#3B82F6",
    public: false,
  });

  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [removeBackground, setRemoveBackground] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const loadExistingResume = useEffectEvent(async () => {
    try {
      if (!resumeId || !token) {
        return;
      }

      const { data } = await api.get(`/api/resumes/get/${resumeId}`);

      if (data.resume) {
        const r = data.resume as Record<string, unknown>;
        const normalized = {
          ...r,
          skill: r.skills ?? r.skill ?? [],
        };
        setResumeData(normalized as ResumeDataType);
        document.title = `${String(r.title || "Resume")} | Resumix`;
      }
    } catch (error) {
      toast.error("Failed to load resume");
      console.error(error);
    }
  });

  const sections = [
    { id: "personal", label: "Personal Info", icon: User },
    { id: "summary", label: "Professional Summary", icon: FileText },
    { id: "experience", label: "Experience", icon: Briefcase },
    { id: "education", label: "Education", icon: GraduationCap },
    { id: "project", label: "Projects", icon: FolderIcon },
    { id: "skill", label: "Skills", icon: Sparkles },
    { id: "certification", label: "Certifications", icon: BriefcaseBusinessIcon },
  ];

  const activeSection = sections[activeSectionIndex];
  const analytics = computeResumeAnalytics(resumeData);

  const changeResumeVisibility = async () => {
    try {
      if (!resumeId || !token) {
        return;
      }

      const { data } = await api.put("/api/resumes/update", {
        resumeId,
        resumeData: { public: !resumeData.public },
      });

      setResumeData({ ...resumeData, public: !resumeData.public });
      toast.success(data.message || "Visibility updated");
    } catch (error) {
      toast.error("Failed to update visibility");
      console.error(error);
    }
  };

  const handleShare = () => {
    const frontendUrl = window.location.href.split("/app")[0];
    const resumeUrl = `${frontendUrl}/view/${resumeId}`;

    if (navigator.share) {
      navigator.share({ url: resumeUrl, text: "My Resume" });
    } else {
      alert("Share not supported on this browser.");
    }
  };

  const downloadResume = () => {
    window.print();
  };

  const saveResume = async () => {
    try {
      if (!resumeId || !token) {
        return;
      }

      setIsSaving(true);

      const updatedResumeData = structuredClone(resumeData);
      const formData = new FormData();
      formData.append("resumeId", resumeId);
      formData.append("resumeData", JSON.stringify(updatedResumeData));

      if (removeBackground) {
        formData.append("removeBackground", "yes");
      }

      if (
        typeof resumeData.personal_info.image === "object" &&
        resumeData.personal_info.image instanceof File
      ) {
        formData.append("image", resumeData.personal_info.image);
      }

      const { data } = await api.put("/api/resumes/update", formData);

      setResumeData(data.resume);
      toast.success(data.message || "Resume saved successfully");
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to save resume"));
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    void loadExistingResume();
  }, [resumeId, token]);

  const renderActiveForm = () => {
    if (activeSection.id === "personal") {
      return (
        <PersonalInfoForm
          data={resumeData.personal_info}
          onChange={(data) => setResumeData((prev) => ({ ...prev, personal_info: data }))}
          removeBackground={removeBackground}
          setRemoveBackground={setRemoveBackground}
        />
      );
    }

    if (activeSection.id === "summary") {
      return (
        <ProfessionalSummaryForm
          data={resumeData.professional_summary}
          onChange={(value) => setResumeData((prev) => ({ ...prev, professional_summary: value }))}
        />
      );
    }

    if (activeSection.id === "experience") {
      return (
        <ExperienceForm
          data={resumeData.experience}
          onChange={(data) => setResumeData((prev) => ({ ...prev, experience: data }))}
        />
      );
    }

    if (activeSection.id === "education") {
      return (
        <EducationForm
          data={resumeData.education}
          onChange={(data) => setResumeData((prev) => ({ ...prev, education: data }))}
        />
      );
    }

    if (activeSection.id === "project") {
      return (
        <ProjectForm
          data={resumeData.project}
          onChange={(data) => setResumeData((prev) => ({ ...prev, project: data }))}
        />
      );
    }

    if (activeSection.id === "skill") {
      return (
        <SkillForm
          data={resumeData.skill}
          onChange={(data) => setResumeData((prev) => ({ ...prev, skill: data }))}
        />
      );
    }

    return (
      <CertificationForm
        data={resumeData.certification || []}
        onChange={(data) => setResumeData((prev) => ({ ...prev, certification: data }))}
      />
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/app"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
        >
          <ArrowLeftIcon className="size-4" />
          Back to workspace
        </Link>
      </div>

      <FeatureHeader
        eyebrow="Resume creator"
        title={resumeData.title || "Shape a stronger resume with live editing and instant preview."}
        description="Move through each section, adjust template and accent styling, and keep the public/share state in sync without leaving the editor."
        metrics={[
          {
            label: "Completion",
            value: `${analytics.completionPercentage}%`,
            hint:
              analytics.missingSections.length > 0
                ? `Missing ${analytics.missingSections.length} sections`
                : "All key sections currently filled",
          },
          {
            label: "Template",
            value: resumeData.template,
            hint: "Switch templates while keeping content intact",
          },
          {
            label: "Visibility",
            value: resumeData.public ? "Public" : "Private",
            hint: "Toggle share access for the public preview route",
          },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-6">
          <SurfaceCard className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                  Resume progress
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                  Section navigator
                </h2>
              </div>
              <ProgressRing value={analytics.completionPercentage} label="Done" size={132} strokeWidth={10} />
            </div>

            <div className="grid gap-2">
              {sections.map((section, index) => {
                const Icon = section.icon;
                const active = index === activeSectionIndex;

                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSectionIndex(index)}
                    className={`rounded-[22px] border px-4 py-4 text-left transition ${
                      active
                        ? "border-slate-950 bg-slate-950 text-white"
                        : "border-slate-200 bg-slate-50/85 text-slate-700 hover:border-slate-300 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${
                          active ? "bg-white/12 text-white" : "bg-slate-950 text-white"
                        }`}
                      >
                        <Icon className="size-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold">{section.label}</p>
                        <p className={`mt-1 text-xs ${active ? "text-slate-300" : "text-slate-500"}`}>
                          Step {index + 1} of {sections.length}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                disabled={activeSectionIndex === 0}
                onClick={() => setActiveSectionIndex((prev) => prev - 1)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="size-4" />
                Previous
              </button>
              <button
                disabled={activeSectionIndex === sections.length - 1}
                onClick={() => setActiveSectionIndex((prev) => prev + 1)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
                <ChevronRight className="size-4" />
              </button>
            </div>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <TemplateSelector
                selectedTemplate={resumeData.template}
                onTemplateChange={(template: string) =>
                  setResumeData((prev) => ({ ...prev, template }))
                }
              />
              <ColorPicker
                selectedColor={resumeData.accent_color}
                onColorChange={(color: string) =>
                  setResumeData((prev) => ({ ...prev, accent_color: color }))
                }
              />
            </div>
            <div className="rounded-[22px] border border-slate-200 bg-slate-50/85 px-4 py-4 text-sm leading-7 text-slate-600">
              Template changes and accent updates are reflected immediately in the live preview.
            </div>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                Save state
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-[-0.04em] text-slate-950">
                Keep the current edits in sync
              </h3>
            </div>
            <button
              onClick={saveResume}
              disabled={isSaving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-cyan-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-transparent" />
                  Saving changes...
                </>
              ) : (
                "Save changes"
              )}
            </button>
          </SurfaceCard>
        </div>

        <div className="space-y-6">
          <SurfaceCard className="space-y-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                  Active section
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                  {activeSection.label}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {resumeData.public && (
                  <button
                    onClick={handleShare}
                    className="inline-flex items-center gap-2 rounded-full border border-cyan-100 bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-100"
                  >
                    <Share2Icon className="size-4" />
                    Share
                  </button>
                )}
                <button
                  onClick={changeResumeVisibility}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  {resumeData.public ? <EyeIcon className="size-4" /> : <EyeOffIcon className="size-4" />}
                  {resumeData.public ? "Public" : "Private"}
                </button>
                <button
                  onClick={downloadResume}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <Download className="size-4" />
                  Download
                </button>
              </div>
            </div>

            <div className="rounded-[26px] border border-slate-200 bg-slate-50/82 p-5">
              {renderActiveForm()}
            </div>
          </SurfaceCard>

          <SurfaceCard className="space-y-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                  Live preview
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                  Preview changes instantly
                </h2>
                {analytics.missingSections.length > 0 && (
                  <p className="mt-2 text-sm leading-7 text-amber-700">
                    Missing: {analytics.missingSections.join(", ")}
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-[28px] border border-slate-200 bg-slate-100/70 p-4">
              <ResumePreview
                data={resumeData}
                template={resumeData.template}
                accentColor={resumeData.accent_color}
              />
            </div>
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
};

export default ResumeCreator;
