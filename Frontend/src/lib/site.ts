import {
  BriefcaseBusiness,
  FilePenLine,
  MicVocal,
  ScanSearch,
  type LucideIcon,
} from "lucide-react";

export const BRAND_NAME = "Resumix";
export const SITE_URL =
  (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ||
  "https://resumix.app";
export const DEFAULT_SEO_DESCRIPTION =
  "Resumix helps you create resumes, analyze ATS fit, identify skill gaps, and practice interviews in one polished workflow.";
export const DEFAULT_SEO_KEYWORDS = [
  "Resumix",
  "resume builder",
  "ATS resume analyzer",
  "skill gap analyzer",
  "interview preparation",
  "career tools",
  "resume creator",
  "job search SaaS",
];
export const DEFAULT_OG_IMAGE = "/resumix-mark.svg";

export type ProductFeature = {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  path: string;
  accent: string;
  icon: LucideIcon;
  stat: string;
  detail: string;
};

export const productFeatures: ProductFeature[] = [
  {
    id: "resume-creator",
    title: "Resume Creator",
    shortTitle: "Creator",
    description:
      "Build polished, recruiter-ready resumes with live preview, modular sections, and presentation-safe templates.",
    path: "/app",
    accent: "from-cyan-500 via-blue-500 to-indigo-600",
    icon: FilePenLine,
    stat: "4 templates",
    detail: "Live editing with downloadable output",
  },
  {
    id: "ats-score",
    title: "ATS Score Analyzer",
    shortTitle: "ATS",
    description:
      "Score resume alignment against a role, identify keyword gaps, and surface the sections that need revision first.",
    path: "/app/ats-score",
    accent: "from-emerald-500 via-cyan-500 to-blue-500",
    icon: ScanSearch,
    stat: "Section insights",
    detail: "Keyword match, feedback, and readiness",
  },
  {
    id: "skill-gap",
    title: "Skill Gap Analyzer",
    shortTitle: "Skills",
    description:
      "Compare your current profile with a target role and turn the gap into a clear roadmap, learning plan, and project queue.",
    path: "/app/skill-gap-analyzer",
    accent: "from-amber-400 via-orange-500 to-rose-500",
    icon: BriefcaseBusiness,
    stat: "Role roadmap",
    detail: "Coverage, priorities, and recommendations",
  },
  {
    id: "interview-prep",
    title: "Interview Preparation",
    shortTitle: "Interview",
    description:
      "Practice tailored questions, draft stronger answers, and collect fast, focused feedback in one guided workspace.",
    path: "/app/interview-practice",
    accent: "from-violet-500 via-fuchsia-500 to-rose-500",
    icon: MicVocal,
    stat: "AI feedback",
    detail: "Prompt generation and answer evaluation",
  },
];
