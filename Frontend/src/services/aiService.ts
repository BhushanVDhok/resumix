import api from "../configs/api";
import axios from "axios";

export interface AnalysisResult {
  score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  keywordMatchPercentage: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  missingKeywordGroups: Record<string, string[]>;
  sectionFeedback: Record<string, string>;
  hiringProbability: "Low" | "Medium" | "High";
}

export interface GeneratedQuestion {
  id: string;
  prompt: string;
  type?: "technical" | "behavioral";
}

export interface GeneratedInterviewSession {
  interviewId?: string;
  questions: GeneratedQuestion[];
}

export interface InterviewFeedbackResult {
  score: number;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
  improvementSuggestions: string[];
  finalVerdict: string;
}

// Analyze resume via backend
export async function analyzeResume(
  resumeText: string,
  jobDescription?: string
): Promise<AnalysisResult> {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      throw new Error("Not authenticated");
    }

    const { data } = await api.post(
      "/api/ai/analyze-resume",
      { resumeText, jobDescription },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const analysis = data?.analysis ?? {};
    const score =
      typeof analysis.score === "number"
        ? analysis.score
        : typeof analysis.analysisScore === "number"
          ? analysis.analysisScore
          : 0;
    const strengths = Array.isArray(analysis.strengths)
      ? analysis.strengths
      : [];
    const missingKeywords = analysis.missingKeywords;
    const missingKeywordGroups =
      typeof missingKeywords === "object" && missingKeywords !== null && !Array.isArray(missingKeywords)
        ? Object.fromEntries(
            Object.entries(missingKeywords).map(([key, value]) => [
              key,
              Array.isArray(value)
                ? value.map((item) => String(item).trim()).filter(Boolean)
                : [],
            ])
          )
        : {};
    const weaknesses = Array.isArray(analysis.weaknesses)
      ? analysis.weaknesses
      : Array.isArray(missingKeywords)
        ? missingKeywords
        : typeof missingKeywords === "object" && missingKeywords !== null
          ? Object.values(missingKeywords)
              .flatMap((value) => (Array.isArray(value) ? value : []))
              .map((item) => String(item))
          : [];
    const suggestions = Array.isArray(analysis.suggestions)
      ? analysis.suggestions
      : Array.isArray(analysis.improvementSuggestions)
        ? analysis.improvementSuggestions
        : [];
    const sectionFeedback =
      typeof analysis.sectionFeedback === "object" && analysis.sectionFeedback !== null
        ? Object.fromEntries(
            ["summary", "skills", "experience", "projects", "education"].map((key) => [
              key,
              typeof analysis.sectionFeedback[key] === "string"
                ? analysis.sectionFeedback[key]
                : "",
            ])
          )
        : {
            summary: "",
            skills: "",
            experience: "",
            projects: "",
            education: "",
          };
    const hiringProbability =
      analysis.hiringProbability === "Low" || analysis.hiringProbability === "High"
        ? analysis.hiringProbability
        : "Medium";

    return {
      score,
      strengths,
      weaknesses,
      suggestions,
      keywordMatchPercentage:
        typeof analysis.keywordMatchPercentage === "number"
          ? analysis.keywordMatchPercentage
          : 0,
      matchedKeywords: Array.isArray(analysis.matchedKeywords)
        ? analysis.matchedKeywords.map((item: unknown) => String(item).trim()).filter(Boolean)
        : [],
      missingKeywords: weaknesses,
      missingKeywordGroups,
      sectionFeedback,
      hiringProbability,
    };
  } catch (error) {
    console.error("Failed to analyze resume:", error);
    if (axios.isAxiosError(error)) {
      const message =
        typeof error.response?.data?.message === "string"
          ? error.response.data.message
          : "Failed to analyze resume";
      throw new Error(message);
    }
    throw error instanceof Error
      ? error
      : new Error("Failed to analyze resume");
  }
}

// Generate interview questions
export async function generateInterviewQuestions(
  content: string,
  role: string,
  difficulty: "easy" | "medium" | "hard" = "medium"
): Promise<GeneratedInterviewSession> {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      throw new Error("Not authenticated");
    }

    const difficultyMap = {
      easy: "junior",
      medium: "mid",
      hard: "senior",
    } as const;

    const { data } = await api.post(
      "/api/ai/generate-questions",
      { 
        resumeText: content,
        role,
        difficultyLevel: difficultyMap[difficulty]
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const generatedQuestions: string[] = Array.isArray(
      data?.interview?.generatedQuestions
    )
      ? data.interview.generatedQuestions
      : Array.isArray(data?.interview?.questions)
        ? data.interview.questions
        : [];

    return {
      interviewId:
        typeof data?.interview?._id === "string" ? data.interview._id : undefined,
      questions: generatedQuestions.map(
        (q: string, idx: number) => ({
          id: `q-${idx}`,
          prompt: q,
          type: role.toLowerCase().includes("technical")
            ? "technical"
            : "behavioral",
        })
      ),
    };
  } catch (error) {
    console.error("Failed to generate questions:", error);
    throw error;
  }
}

// Evaluate answer - improved signature
export async function evaluateAnswer(
  question: string,
  answer: string,
  role: string,
  options?: { interviewId?: string; questionIndex?: number }
): Promise<InterviewFeedbackResult> {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      throw new Error("Not authenticated");
    }

    const { data } = await api.post(
      "/api/ai/evaluate-answer",
      { 
        question,
        answer,
        role,
        interviewId: options?.interviewId,
        questionIndex: options?.questionIndex,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    return {
      score:
        typeof data?.feedback?.score === "number" ? data.feedback.score : 0,
      feedback: [
        Array.isArray(data?.feedback?.strengths) && data.feedback.strengths.length > 0
          ? `Strengths: ${data.feedback.strengths.join(", ")}`
          : "",
        Array.isArray(data?.feedback?.weaknesses) && data.feedback.weaknesses.length > 0
          ? `Weaknesses: ${data.feedback.weaknesses.join(", ")}`
          : "",
        Array.isArray(data?.feedback?.improvementSuggestions) &&
        data.feedback.improvementSuggestions.length > 0
          ? `Improvements: ${data.feedback.improvementSuggestions.join(", ")}`
          : "",
      ]
        .filter(Boolean)
        .join("\n\n") || "No feedback provided.",
      strengths: Array.isArray(data?.feedback?.strengths)
        ? data.feedback.strengths.map((item: unknown) => String(item))
        : [],
      weaknesses: Array.isArray(data?.feedback?.weaknesses)
        ? data.feedback.weaknesses.map((item: unknown) => String(item))
        : [],
      improvementSuggestions: Array.isArray(data?.feedback?.improvementSuggestions)
        ? data.feedback.improvementSuggestions.map((item: unknown) => String(item))
        : [],
      finalVerdict:
        typeof data?.feedback?.finalVerdict === "string"
          ? data.feedback.finalVerdict
          : "Not available",
    };
  } catch (error) {
    console.error("Failed to evaluate answer:", error);
    throw error;
  }
}


