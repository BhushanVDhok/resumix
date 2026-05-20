import express, { Router } from "express";
import protect from "../middlewares/authMiddleware";
import {
  createResume,
  deleteResume,
  getPublicResumeFile,
  getPublicResumeById,
  getResumeFile,
  getResumeById,
  updateResume
} from "../controllers/resumeController";
import { imageUpload } from "../configs/multer";

const resumeRouter: Router = express.Router();

resumeRouter.post("/create", protect, createResume);
resumeRouter.put("/update", protect, imageUpload.single("image"), updateResume);
resumeRouter.delete("/delete/:resumeId", protect, deleteResume);
resumeRouter.get("/get/:resumeId", protect, getResumeById);
resumeRouter.get("/file/:resumeId", protect, getResumeFile);
resumeRouter.get("/public/:resumeId", getPublicResumeById);
resumeRouter.get("/public/file/:resumeId", getPublicResumeFile);

export default resumeRouter;
