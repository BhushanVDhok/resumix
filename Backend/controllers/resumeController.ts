import type { Response } from "express";
import Resume from "../models/Resume";
import imageKit from "../configs/imageKit";
import fs from "fs";
import path from "path";
import type { AuthRequest } from "../middlewares/authMiddleware";

const removeStoredResumeFile = (storagePath?: string): void => {
  if (!storagePath || !fs.existsSync(storagePath)) {
    return;
  }

  try {
    fs.unlinkSync(storagePath);
  } catch {
    // best-effort cleanup
  }
};

export const createResume = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const { title } = req.body;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const newResume = await Resume.create({
      userId,
      title: title?.trim() || "Untitled Resume",
    });

    res.status(201).json({
      message: "Resume created successfully",
      resume: newResume,
    });
  } catch (error) {
    res.status(500).json({
      message:
        error instanceof Error ? error.message : "Failed to create resume",
    });
  }
};

export const deleteResume = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const { resumeId } = req.params;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const result = await Resume.findOneAndDelete({
      userId,
      _id: resumeId,
    });

    if (!result) {
      res.status(404).json({ message: "Resume not found" });
      return;
    }

    removeStoredResumeFile(result.uploadedFile?.storagePath);

    res.status(200).json({ message: "Resume deleted successfully" });
  } catch (error) {
    res.status(500).json({
      message:
        error instanceof Error ? error.message : "Failed to delete resume",
    });
  }
};

const streamResumeFile = (
  req: AuthRequest,
  res: Response,
  storagePath: string,
  mimeType: string,
  originalName: string
): void => {
  const stat = fs.statSync(storagePath);
  const downloadRequested = req.query.download === "1";
  const disposition = downloadRequested ? "attachment" : "inline";
  const range = req.headers.range;

  res.setHeader("Content-Type", mimeType || "application/octet-stream");
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Content-Disposition",
    `${disposition}; filename="${encodeURIComponent(originalName)}"`
  );

  if (range) {
    const [startText, endText] = range.replace(/bytes=/, "").split("-");
    const start = Number.parseInt(startText, 10);
    const end = endText ? Number.parseInt(endText, 10) : stat.size - 1;

    if (Number.isNaN(start) || Number.isNaN(end) || start > end || end >= stat.size) {
      res.status(416).setHeader("Content-Range", `bytes */${stat.size}`).end();
      return;
    }

    res.status(206);
    res.setHeader("Content-Range", `bytes ${start}-${end}/${stat.size}`);
    res.setHeader("Content-Length", end - start + 1);
    fs.createReadStream(storagePath, { start, end }).pipe(res);
    return;
  }

  res.setHeader("Content-Length", stat.size);
  fs.createReadStream(storagePath).pipe(res);
};

export const getResumeFile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const { resumeId } = req.params;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const resume = await Resume.findOne({ userId, _id: resumeId });
    const storagePath = resume?.uploadedFile?.storagePath;

    if (!resume || !storagePath || !fs.existsSync(storagePath)) {
      res.status(404).json({ message: "Uploaded file not found" });
      return;
    }

    streamResumeFile(
      req,
      res,
      storagePath,
      resume.uploadedFile?.mimeType || "application/octet-stream",
      resume.uploadedFile?.originalName || path.basename(storagePath)
    );
  } catch (error) {
    res.status(500).json({
      message:
        error instanceof Error ? error.message : "Failed to fetch uploaded resume file",
    });
  }
};

export const getResumeById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const { resumeId } = req.params;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const resume = await Resume.findOne({ userId, _id: resumeId });
    if (!resume) {
      res.status(404).json({ message: "Resume not found" });
      return;
    }

    res.status(200).json({ resume: resume.toObject() });
  } catch (error) {
    res.status(500).json({
      message:
        error instanceof Error ? error.message : "Failed to fetch resume",
    });
  }
};

export const getPublicResumeById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { resumeId } = req.params;

    const resume = await Resume.findOne({ public: true, _id: resumeId });
    if (!resume) {
      res.status(404).json({ message: "Resume not found" });
      return;
    }

    res.status(200).json({ resume: resume.toObject() });
  } catch (error) {
    res.status(500).json({
      message:
        error instanceof Error ? error.message : "Failed to fetch resume",
    });
  }
};

export const getPublicResumeFile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { resumeId } = req.params;

    const resume = await Resume.findOne({ public: true, _id: resumeId });
    const storagePath = resume?.uploadedFile?.storagePath;

    if (!resume || !storagePath || !fs.existsSync(storagePath)) {
      res.status(404).json({ message: "Uploaded file not found" });
      return;
    }

    streamResumeFile(
      req,
      res,
      storagePath,
      resume.uploadedFile?.mimeType || "application/octet-stream",
      resume.uploadedFile?.originalName || path.basename(storagePath)
    );
  } catch (error) {
    res.status(500).json({
      message:
        error instanceof Error ? error.message : "Failed to fetch uploaded resume file",
    });
  }
};

export const updateResume = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const { resumeId, resumeData, removeBackground } = req.body;
    const image = req.file;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!resumeId) {
      res.status(400).json({ message: "Missing resumeId" });
      return;
    }

    let resumeDataCopy: Record<string, unknown> =
      typeof resumeData === "string" ? JSON.parse(resumeData) : { ...resumeData };

    if (Array.isArray(resumeDataCopy.skill) && !resumeDataCopy.skills) {
      resumeDataCopy.skills = resumeDataCopy.skill;
    }

    if (image && image.path && imageKit) {
      try {
        const response = await imageKit.files.upload({
          file: fs.createReadStream(image.path),
          fileName: "resume.png",
          folder: "user-resumes",
          overwriteFile: true,
          transformation: {
            pre:
              "w-300,h-300,f-face,z-0.75" +
              (removeBackground ? ",ebgremove" : ""),
          },
        });
        if (response?.url && resumeDataCopy.personal_info && typeof resumeDataCopy.personal_info === "object") {
          (resumeDataCopy.personal_info as Record<string, unknown>).image = response.url;
        }
      } catch (imgErr) {
        console.error("ImageKit upload failed:", imgErr);
      } finally {
        try {
          if (image.path && fs.existsSync(image.path)) {
            fs.unlinkSync(image.path);
          }
        } catch {
          // ignore
        }
      }
    }

    const resume = await Resume.findOneAndUpdate(
      { userId, _id: resumeId },
      { $set: resumeDataCopy },
      { new: true }
    );

    if (!resume) {
      res.status(404).json({ message: "Resume not found" });
      return;
    }

    res.status(200).json({ message: "Saved successfully", resume });
  } catch (error) {
    res.status(500).json({
      message:
        error instanceof Error ? error.message : "Failed to update resume",
    });
  }
};
