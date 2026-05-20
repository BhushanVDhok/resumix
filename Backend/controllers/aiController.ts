import type { Response } from "express";
import fs from "fs";
import path from "path";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import Resume from "../models/Resume";
import ResumeAnalysis from "../models/ResumeAnalysis";
import SkillGap from "../models/SkillGap";
import InterviewPrep from "../models/InterviewPrep";
import { callAI } from "../services/aiService";
import type { AuthRequest } from "../middlewares/authMiddleware";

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

type CertificationEntry = {
  name: string;
  issuer: string;
  year: string;
};

type RecommendedLearningEntry = {
  skill: string;
  resources: string[];
};

type PriorityEntry = {
  skill: string;
  level: "High" | "Medium" | "Low";
};

const toText = (value: unknown): string => {
  if (typeof value === "string") {
    return value.trim();
  }
  if (value == null) {
    return "";
  }
  return String(value).trim();
};

const normalizeCertificationArray = (input: unknown): CertificationEntry[] => {
  const out: CertificationEntry[] = [];

  const pushCertification = (value: unknown): void => {
    if (typeof value === "string") {
      const name = value.trim();
      if (name) {
        out.push({ name, issuer: "", year: "" });
      }
      return;
    }

    if (Array.isArray(value)) {
      value.forEach(pushCertification);
      return;
    }

    if (value && typeof value === "object") {
      const entry = value as Record<string, unknown>;
      const name = toText(
        entry.name ?? entry.title ?? entry.certification ?? entry.certificate
      );
      const issuer = toText(entry.issuer ?? entry.organization ?? entry.provider);
      const year = toText(entry.year ?? entry.date ?? entry.issueDate);

      if (name || issuer || year) {
        out.push({ name, issuer, year });
      }
    }
  };

  pushCertification(input);
  return out;
};

const normalizeRecommendedLearning = (
  input: unknown
): RecommendedLearningEntry[] => {
  if (!Array.isArray(input)) {
    return [];
  }

  return input
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const entry = item as Record<string, unknown>;
      const skill = toText(entry.skill ?? entry.topic ?? entry.name);
      const resources = toStringArray(entry.resources ?? entry.recommendations);

      if (!skill) {
        return null;
      }

      return {
        skill,
        resources,
      };
    })
    .filter((item): item is RecommendedLearningEntry => item !== null);
};

const normalizePriority = (input: unknown): PriorityEntry[] => {
  if (!Array.isArray(input)) {
    return [];
  }

  return input
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const entry = item as Record<string, unknown>;
      const skill = toText(entry.skill ?? entry.name);
      const rawLevel = toText(entry.level ?? entry.priority ?? "Medium").toLowerCase();
      const level =
        rawLevel === "high" ? "High" : rawLevel === "low" ? "Low" : "Medium";

      if (!skill) {
        return null;
      }

      return {
        skill,
        level,
      };
    })
    .filter((item): item is PriorityEntry => item !== null);
};

const cleanupUploadedFile = (filePath?: string): void => {
  if (!filePath || !fs.existsSync(filePath)) {
    return;
  }

  try {
    fs.unlinkSync(filePath);
  } catch {
    // best-effort cleanup
  }
};

const extractResumeText = async (
  file: NonNullable<AuthRequest["file"]>
): Promise<string> => {
  const extension = path.extname(file.originalname).toLowerCase();

  if (file.mimetype === "application/pdf" || extension === ".pdf") {
    const buffer = fs.readFileSync(file.path);
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text.trim();
    } finally {
      await parser.destroy();
    }
  }

  if (
    file.mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    extension === ".docx"
  ) {
    const result = await mammoth.extractRawText({ path: file.path });
    return result.value.trim();
  }

  throw new Error("Unsupported resume file type.");
};

/* ===============================
   1️⃣ Enhance Professional Summary
================================= */

export const enhanceProfessionalSummary = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { userContent } = req.body;

    if (!userContent) {
      res.status(400).json({ message: "Missing required field: userContent" });
      return;
    }

    const enhancedContent = await callAI(
      `You are a senior resume strategist and ATS optimization expert.

Enhance the given professional summary to:
- Be concise (2–3 powerful sentences)
- Highlight measurable achievements
- Include strong action verbs
- Be optimized for ATS
- Avoid generic phrases

Return ONLY the improved summary text.`,
      String(userContent)
    );

    res.status(200).json({ enhancedContent });
  } catch (error) {
    res.status(500).json({
      message:
        error instanceof Error ? error.message : "Failed to enhance summary",
    });
  }
};

/* ===============================
   2️⃣ Upload Resume (AI Parsing)
================================= */

export const uploadResume = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const { title } = req.body;
    const uploadedFile = req.file;

    if (!uploadedFile || !userId) {
      res.status(400).json({ message: "Missing required resume file" });
      return;
    }

    let resumeText = "";
    try {
      resumeText = await extractResumeText(uploadedFile);
    } catch {
      cleanupUploadedFile(uploadedFile.path);
      res.status(400).json({
        message:
          "The uploaded file could not be read. Please upload a valid, non-corrupted PDF or DOCX file.",
      });
      return;
    }

    if (!resumeText.trim()) {
      cleanupUploadedFile(uploadedFile.path);
      res.status(400).json({
        message: "No readable content was found in the uploaded resume.",
      });
      return;
    }

    const prompt = `
You are a highly accurate resume parsing engine.

Extract structured resume data.
Do NOT hallucinate.
If data missing → return empty string or empty array.

Return ONLY valid JSON:

{
  "professional_summary": "",
  "skills": [],
  "personal_info": {
    "full_name": "",
    "profession": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "website": ""
  },
  "experience": [],
  "project": [],
  "education": [],
  "certification": []
}

Resume:
${resumeText}
`;

    const extractedStr = await callAI(
      "Resume Parsing Engine",
      prompt,
      { jsonResponse: true }
    );

    const parsed = JSON.parse(extractedStr) as Record<string, unknown>;

    const normalizedSkills = toStringArray(parsed.skills ?? parsed.skill ?? []);
    const normalizedCertification = normalizeCertificationArray(
      parsed.certification ?? parsed.certifications ?? []
    );

    const newResume = await Resume.create({
      userId,
      title: title || uploadedFile.originalname || "Uploaded Resume",
      ...parsed,
      skills: normalizedSkills,
      certification: normalizedCertification,
      uploadedFile: {
        originalName: uploadedFile.originalname,
        storedName: uploadedFile.filename || path.basename(uploadedFile.path),
        storagePath: uploadedFile.path,
        mimeType: uploadedFile.mimetype,
        extension: path.extname(uploadedFile.originalname).toLowerCase(),
        size: uploadedFile.size,
      },
    });

    res.status(201).json({ resumeId: newResume._id, resume: newResume });
  } catch (error) {
    if (req.file?.path) {
      cleanupUploadedFile(req.file.path);
    }
    res.status(500).json({
      message: error instanceof Error ? error.message : "Upload failed",
    });
  }
};

/* ===============================
   3️⃣ ATS Resume Analysis
================================= */

export const analyzeResume = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const { resumeText, jobDescription, resumeId } = req.body;

    if (!resumeText || !userId) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    const prompt = `
You are an advanced ATS scoring system and senior recruiter.

Analyze resume against job description.

    Return ONLY valid JSON:

    {
      "score": number,
      "strengths": [],
      "weaknesses": [],
      "keywordMatchPercentage": number,
      "matchedKeywords": [],
      "missingKeywords": {
    "technical": [],
    "tools": [],
    "softSkills": [],
    "roleSpecific": []
  },
  "sectionFeedback": {
    "summary": "",
    "skills": "",
    "experience": "",
    "projects": "",
    "education": ""
  },
  "improvementSuggestions": [],
  "hiringProbability": "Low | Medium | High"
}

Resume:
${resumeText}

Job Description:
${jobDescription || "Not provided"}
`;

    const analysisStr = await callAI(
      "ATS Evaluation Engine",
      prompt,
      { jsonResponse: true }
    );

    const analysis = JSON.parse(analysisStr);

    const missingKeywords = toStringArray(analysis.missingKeywords);
    const matchedKeywords = toStringArray(analysis.matchedKeywords);
    const strengths = toStringArray(analysis.strengths);
    const weaknesses = toStringArray(analysis.weaknesses);
    const suggestions = toStringArray(
      analysis.improvementSuggestions ?? analysis.suggestions
    );
    const sectionFeedback =
      analysis.sectionFeedback && typeof analysis.sectionFeedback === "object"
        ? {
            summary: toText((analysis.sectionFeedback as Record<string, unknown>).summary),
            skills: toText((analysis.sectionFeedback as Record<string, unknown>).skills),
            experience: toText((analysis.sectionFeedback as Record<string, unknown>).experience),
            projects: toText((analysis.sectionFeedback as Record<string, unknown>).projects),
            education: toText((analysis.sectionFeedback as Record<string, unknown>).education),
          }
        : {
            summary: "",
            skills: "",
            experience: "",
            projects: "",
            education: "",
          };
    const rawHiringProbability = toText(analysis.hiringProbability);
    const hiringProbability =
      rawHiringProbability === "Low" || rawHiringProbability === "High"
        ? rawHiringProbability
        : "Medium";

    const record = await ResumeAnalysis.create({
      userId,
      resumeId: resumeId || null,
      score: analysis.score ?? 0,
      keywordMatchPercentage: Number(analysis.keywordMatchPercentage) || 0,
      matchedKeywords,
      missingKeywords,
      strengths,
      weaknesses,
      sectionFeedback,
      suggestions,
      hiringProbability,
    });

    res.status(201).json({
      message: "Resume analyzed successfully",
      analysis: record,
    });
  } catch (error) {
    res.status(500).json({
      message: error instanceof Error ? error.message : "Analysis failed",
    });
  }
};

/* ===============================
   4️⃣ Skill Gap Analyzer
================================= */

export const analyzeSkillGap = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const { resumeText, extractedSkills, targetRole, resumeId } = req.body;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const normalizedInputSkills = toStringArray(extractedSkills);
    if ((!resumeText || !String(resumeText).trim()) && normalizedInputSkills.length === 0) {
      res.status(400).json({
        message: "Provide resumeText or extractedSkills for skill gap analysis",
      });
      return;
    }

    const normalizedTargetRole = toText(targetRole);
    if (!normalizedTargetRole) {
      res.status(400).json({ message: "Missing required field: targetRole" });
      return;
    }

    const prompt = `
Target role: ${normalizedTargetRole}

Candidate resume text:
${resumeText ? String(resumeText) : "Not provided"}

Candidate extracted skills:
${normalizedInputSkills.length > 0 ? JSON.stringify(normalizedInputSkills) : "[]"}

If resume text and extracted skills are both provided, use both.
Infer current skills conservatively and avoid hallucinations.

Return ONLY valid JSON:

{
  "targetRole": "${normalizedTargetRole}",
  "currentSkills": [],
  "missingSkills": [],
  "recommendedLearning": [
    {
      "skill": "",
      "resources": []
    }
  ],
  "projectIdeas": [],
  "priority": [
    {
      "skill": "",
      "level": "High"
    }
  ]
}
`;

    const skillGapStr = await callAI(
      `You are an expert career coach and technical mentor.

Analyze the candidate's skills against a target role and provide:
1. Missing skills (categorized if possible)
2. Learning recommendations (courses, topics)
3. Real-world project ideas
4. Priority level for each missing skill (High/Medium/Low)

Return ONLY clean JSON.`,
      prompt,
      { jsonResponse: true }
    );

    let skillGapData: Record<string, unknown>;
    try {
      skillGapData = JSON.parse(skillGapStr) as Record<string, unknown>;
    } catch {
      res.status(502).json({ message: "AI returned invalid JSON for skill gap analysis" });
      return;
    }

    const currentSkills = toStringArray(
      skillGapData.currentSkills ?? skillGapData.skills ?? normalizedInputSkills
    );
    const missingSkills = toStringArray(
      skillGapData.missingSkills ?? skillGapData.skillGap
    );
    const recommendedLearning = normalizeRecommendedLearning(
      skillGapData.recommendedLearning
    );
    const projectIdeas = toStringArray(skillGapData.projectIdeas);
    const priority = normalizePriority(skillGapData.priority);

    const skillGap = await SkillGap.create({
      userId,
      resumeId: resumeId || null,
      targetRole: toText(skillGapData.targetRole) || normalizedTargetRole,
      currentSkills,
      missingSkills,
      recommendedLearning,
      projectIdeas,
      priority,
    });

    res.status(201).json({
      message: "Skill gap analysis completed",
      skillGap,
    });
  } catch (error) {
    res.status(500).json({
      message:
        error instanceof Error ? error.message : "Skill gap analysis failed",
    });
  }
};

/* ===============================
   5️⃣ Interview Question Generation
================================= */

export const generateInterviewQuestions = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const { resumeText, role, difficultyLevel = "mid", resumeId } = req.body;

    if (!role || !userId) {
      res.status(400).json({ message: "Missing required field: role" });
      return;
    }

    const prompt = `
You are a senior interviewer at a top tech company.

Generate structured interview questions.

Return ONLY valid JSON:

{
  "technicalQuestions": [],
  "behavioralQuestions": [],
  "situationalQuestions": [],
  "caseStudyQuestion": ""
}

Role: ${role}
Difficulty: ${difficultyLevel}
Resume:
${resumeText || "Not provided"}
`;

    const questionsStr = await callAI(
      "Interview Generator",
      prompt,
      { jsonResponse: true }
    );

    const data = JSON.parse(questionsStr);

    const interviewPrep = await InterviewPrep.create({
      userId,
      resumeId: resumeId || null,
      generatedQuestions: [
        ...(data.technicalQuestions || []),
        ...(data.behavioralQuestions || []),
        ...(data.situationalQuestions || []),
      ],
      answers: [],
      feedback: [],
      scores: [],
      role,
    });

    res.status(201).json({
      message: "Interview questions generated",
      interview: interviewPrep,
    });
  } catch (error) {
    res.status(500).json({
      message: error instanceof Error ? error.message : "Interview failed",
    });
  }
};

/* ===============================
   6️⃣ Evaluate Interview Answer
================================= */

export const evaluateAnswer = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const { question, answer, role, interviewId, questionIndex } = req.body;

    if (!question || !answer) {
      res.status(400).json({ message: "Missing question or answer" });
      return;
    }

    const prompt = `
You are a FAANG-level interviewer.

Evaluate the answer.

Return ONLY valid JSON:

{
  "score": number,
  "strengths": [],
  "weaknesses": [],
  "improvementSuggestions": [],
  "communicationClarity": number,
  "technicalDepth": number,
  "confidenceLevel": number,
  "finalVerdict": "Strong Hire | Hire | Lean Hire | Lean Reject | Reject"
}

Role: ${role || "Professional"}
Question: ${question}
Answer: ${answer}
`;

    const feedbackStr = await callAI(
      "Interview Evaluator",
      prompt,
      { jsonResponse: true }
    );

    const feedback = JSON.parse(feedbackStr);

    let updatedInterview: typeof InterviewPrep.prototype | null = null;
    if (userId && interviewId) {
      const interview = await InterviewPrep.findOne({ _id: interviewId, userId });
      if (interview) {
        const index =
          typeof questionIndex === "number" && questionIndex >= 0
            ? questionIndex
            : interview.generatedQuestions.findIndex((item) => item === question);
        const safeIndex = index >= 0 ? index : interview.answers.length;

        interview.answers[safeIndex] = String(answer);
        interview.feedback[safeIndex] = toText(
          feedback.feedback ??
            toStringArray(feedback.strengths).concat(toStringArray(feedback.improvementSuggestions)).join(" ")
        );
        interview.scores[safeIndex] =
          typeof feedback.score === "number" ? feedback.score : 0;

        const numericScores = interview.scores.filter(
          (item): item is number => typeof item === "number" && !Number.isNaN(item)
        );
        interview.score =
          numericScores.length > 0
            ? Math.round(
                numericScores.reduce((sum, item) => sum + item, 0) / numericScores.length
              )
            : 0;

        updatedInterview = await interview.save();
      }
    }

    res.status(200).json({
      message: "Answer evaluated successfully",
      feedback,
      interview: updatedInterview,
    });
  } catch (error) {
    res.status(500).json({
      message: error instanceof Error ? error.message : "Evaluation failed",
    });
  }
};

/* ===============================
   7. Enhance Job Description
================================= */

export const enhanceJobDescription = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { userContent } = req.body;

    if (!userContent) {
      res.status(400).json({ message: "Missing required field: userContent" });
      return;
    }

    const enhancedContent = await callAI(
      `You are a senior recruiter and resume writing specialist.
Enhance the provided job experience bullet points to be ATS-friendly, outcome-focused, and concise.
Return only improved job description text.`,
      String(userContent)
    );

    res.status(200).json({ enhancedContent });
  } catch (error) {
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to enhance job description",
    });
  }
};

/* ===============================
   8. AI History
================================= */

export const getAIHistory = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const { type } = req.params;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (type === "resume-analysis") {
      const history = await ResumeAnalysis.find({ userId })
        .sort({ createdAt: -1 })
        .limit(20);
      res.status(200).json({ type, history });
      return;
    }

    if (type === "skill-gap" || type === "job-match") {
      const history = await SkillGap.find({ userId })
        .sort({ createdAt: -1 })
        .limit(20);
      res.status(200).json({ type, history });
      return;
    }

    if (type === "interview") {
      const history = await InterviewPrep.find({ userId })
        .sort({ createdAt: -1 })
        .limit(20);
      res.status(200).json({ type, history });
      return;
    }

    res.status(400).json({
      message:
        "Invalid history type. Use one of: resume-analysis, skill-gap, interview",
    });
  } catch (error) {
    res.status(500).json({
      message: error instanceof Error ? error.message : "Failed to fetch history",
    });
  }
};


