import multer from "multer";
import path from "path";
import fs from "fs";
import type { Request } from "express";

type DestinationCb = (error: Error | null, destination: string) => void;
type FilenameCb = (error: Error | null, filename: string) => void;
type FileFilterCb = (error: Error | null, acceptFile: boolean) => void;
type UploadedFile = { originalname: string; mimetype: string };

const ensureDir = (directory: string): string => {
  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }
  return directory;
};

const uploadRootDir = ensureDir(path.join(process.cwd(), "uploads"));
const imageUploadDir = ensureDir(path.join(uploadRootDir, "images"));
export const resumeUploadDir = ensureDir(path.join(uploadRootDir, "resumes"));

const createStorage = (destination: string) =>
  multer.diskStorage({
    destination: (_req: Request, _file: unknown, cb: DestinationCb) => {
      cb(null, destination);
    },
    filename: (_req: Request, file: UploadedFile, cb: FilenameCb) => {
      const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const extension = path.extname(file.originalname) || ".bin";
      cb(null, `${unique}${extension.toLowerCase()}`);
    },
  });

const resumeMimeTypes = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const resumeExtensions = new Set([".pdf", ".docx"]);

const resumeFileFilter = (
  _req: Request,
  file: UploadedFile,
  cb: FileFilterCb
): void => {
  const extension = path.extname(file.originalname).toLowerCase();
  const isMimeAllowed = resumeMimeTypes.has(file.mimetype);
  const isExtensionAllowed = resumeExtensions.has(extension);

  if (!isMimeAllowed || !isExtensionAllowed) {
    cb(new Error("Only PDF and DOCX resume uploads are allowed."), false);
    return;
  }

  cb(null, true);
};

export const imageUpload = multer({
  storage: createStorage(imageUploadDir),
  limits: { fileSize: 5 * 1024 * 1024 },
});

export const resumeUpload = multer({
  storage: createStorage(resumeUploadDir),
  fileFilter: resumeFileFilter,
  limits: { fileSize: 15 * 1024 * 1024 },
});
