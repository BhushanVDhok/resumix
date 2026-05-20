import mongoose, { Document, Schema } from "mongoose";

const parseArrayLikeString = (input: string): string[] | null => {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  const looksLikeArray = trimmed.startsWith("[") && trimmed.endsWith("]");
  if (!looksLikeArray) {
    return null;
  }

  const candidates = [
    trimmed,
    trimmed.replace(/'/g, "\""),
    trimmed
      .replace(/[\r\n]+/g, " ")
      .replace(/\s*\+\s*/g, " ")
      .replace(/'/g, "\""),
  ];

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as unknown;
      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => String(item).trim())
          .filter((item) => item.length > 0);
      }
    } catch {
      // try next candidate
    }
  }

  const extracted = Array.from(
    trimmed.matchAll(/['"]([^'"]+)['"]/g),
    (match) => match[1].trim()
  ).filter((item) => item.length > 0);

  return extracted.length > 0 ? extracted : null;
};

const toStringArray = (input: unknown): string[] => {
  const out: string[] = [];

  const walk = (value: unknown): void => {
    if (typeof value === "string") {
      const parsed = parseArrayLikeString(value);
      if (parsed) {
        parsed.forEach(walk);
        return;
      }

      const trimmed = value.trim();
      if (trimmed) out.push(trimmed);
      return;
    }

    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }

    if (value && typeof value === "object") {
      Object.values(value).forEach(walk);
    }
  };

  walk(input);
  return out;
};

export interface IResumeAnalysis extends Document {
  userId: mongoose.Types.ObjectId;
  resumeId?: mongoose.Types.ObjectId;
  score: number;
  keywordMatchPercentage: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  strengths: string[];
  weaknesses: string[];
  sectionFeedback: {
    summary: string;
    skills: string;
    experience: string;
    projects: string;
    education: string;
  };
  suggestions: string[];
  hiringProbability: "Low" | "Medium" | "High";
  analyzedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const sectionFeedbackSchema = new Schema(
  {
    summary: { type: String, default: "" },
    skills: { type: String, default: "" },
    experience: { type: String, default: "" },
    projects: { type: String, default: "" },
    education: { type: String, default: "" },
  },
  { _id: false }
);

const ResumeAnalysisSchema = new Schema<IResumeAnalysis>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    resumeId: { type: Schema.Types.ObjectId, ref: "Resume", index: true },
    score: { type: Number, default: 0 },
    keywordMatchPercentage: { type: Number, default: 0 },
    matchedKeywords: { type: [String], set: toStringArray, default: [] },
    missingKeywords: { type: [String], set: toStringArray, default: [] },
    strengths: { type: [String], set: toStringArray, default: [] },
    weaknesses: { type: [String], set: toStringArray, default: [] },
    sectionFeedback: { type: sectionFeedbackSchema, default: () => ({}) },
    suggestions: { type: [String], set: toStringArray, default: [] },
    hiringProbability: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    analyzedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

ResumeAnalysisSchema.index({ userId: 1, analyzedAt: -1 });

const ResumeAnalysis = mongoose.model<IResumeAnalysis>(
  "ResumeAnalysis",
  ResumeAnalysisSchema
);
export default ResumeAnalysis;
