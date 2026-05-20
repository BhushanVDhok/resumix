import api from "../configs/api";

export interface SkillGapPayload {
  resumeText?: string;
  extractedSkills?: string[];
  targetRole: string;
  resumeId?: string;
}

export interface LearningRecommendation {
  skill: string;
  resources: string[];
}

export interface SkillPriority {
  skill: string;
  level: "High" | "Medium" | "Low" | string;
}

export interface SkillGapAnalysis {
  _id?: string;
  targetRole: string;
  currentSkills: string[];
  missingSkills: string[];
  recommendedLearning: LearningRecommendation[];
  projectIdeas: string[];
  priority: SkillPriority[];
  createdAt?: string;
  updatedAt?: string;
}

const toStringArray = (input: unknown): string[] => {
  if (!Array.isArray(input)) {
    return [];
  }

  return input
    .map((item) => String(item).trim())
    .filter((item) => item.length > 0);
};

const normalizeLearning = (input: unknown): LearningRecommendation[] => {
  if (!Array.isArray(input)) {
    return [];
  }

  return input
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const entry = item as Record<string, unknown>;
      const skill = String(entry.skill ?? "").trim();
      const resources = toStringArray(entry.resources);

      if (!skill) {
        return null;
      }

      return {
        skill,
        resources,
      };
    })
    .filter((item): item is LearningRecommendation => item !== null);
};

const normalizePriority = (input: unknown): SkillPriority[] => {
  if (!Array.isArray(input)) {
    return [];
  }

  return input
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const entry = item as Record<string, unknown>;
      const skill = String(entry.skill ?? "").trim();
      const rawLevel = String(entry.level ?? "Medium").trim();
      const normalizedLevel =
        rawLevel.toLowerCase() === "high"
          ? "High"
          : rawLevel.toLowerCase() === "low"
            ? "Low"
            : "Medium";

      if (!skill) {
        return null;
      }

      return {
        skill,
        level: normalizedLevel,
      };
    })
    .filter((item): item is SkillPriority => item !== null);
};

export async function analyzeSkillGap(
  payload: SkillGapPayload
): Promise<SkillGapAnalysis> {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Not authenticated");
  }

  const { data } = await api.post("/api/ai/analyze-skill-gap", payload, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const result = (data?.skillGap ?? data?.match ?? {}) as Record<string, unknown>;

  return {
    _id: typeof result._id === "string" ? result._id : undefined,
    targetRole: String(result.targetRole ?? payload.targetRole).trim(),
    currentSkills: toStringArray(result.currentSkills),
    missingSkills: toStringArray(result.missingSkills),
    recommendedLearning: normalizeLearning(result.recommendedLearning),
    projectIdeas: toStringArray(result.projectIdeas),
    priority: normalizePriority(result.priority),
    createdAt: typeof result.createdAt === "string" ? result.createdAt : undefined,
    updatedAt: typeof result.updatedAt === "string" ? result.updatedAt : undefined,
  };
}
