import express, { Router } from "express";
import protect from "../middlewares/authMiddleware";
import {
  analyzeSkillGap,
  enhanceJobDescription,
  enhanceProfessionalSummary,
  uploadResume,
  analyzeResume,
  generateInterviewQuestions,
  evaluateAnswer,
  getAIHistory,
} from "../controllers/aiController";
import { resumeUpload } from "../configs/multer";

const aiRouter: Router = express.Router();

// Resume enhancement
aiRouter.post("/enhance-pro-sum", protect, enhanceProfessionalSummary);
aiRouter.post("/enhance-job-desc", protect, enhanceJobDescription);

// Resume upload & analysis
aiRouter.post("/upload-resume", protect, resumeUpload.single("resume"), uploadResume);
aiRouter.post("/analyze-resume", protect, analyzeResume);

// Skill gap analyzer
aiRouter.post("/analyze-skill-gap", protect, analyzeSkillGap);
aiRouter.post("/match-jobs", protect, analyzeSkillGap);

// Interview prep
aiRouter.post("/generate-questions", protect, generateInterviewQuestions);
aiRouter.post("/evaluate-answer", protect, evaluateAnswer);

// History
aiRouter.get("/history/:type", protect, getAIHistory);

export default aiRouter;
