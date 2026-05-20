import mongoose, { Document, Schema } from "mongoose";

const toText = (value: unknown): string => {
  if (typeof value === "string") {
    return value.trim();
  }
  if (value == null) {
    return "";
  }
  return String(value).trim();
};

const normalizeCertificationArray = (
  input: unknown
): Array<{ name: string; issuer: string; year: string }> => {
  const out: Array<{ name: string; issuer: string; year: string }> = [];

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

export interface IPersonalInfo {
  image?: string;
  full_name?: string;
  fullName?: string;
  profession?: string;
  title?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  website?: string;
}

export interface IExperience {
  company?: string;
  position?: string;
  start_date?: string;
  startDate?: string;
  end_date?: string;
  endDate?: string;
  description?: string;
  is_current?: boolean;
  isCurrent?: boolean;
}

export interface IProject {
  name?: string;
  type?: string;
  role?: string;
  start_date?: string;
  end_date?: string;
  description?: string;
  is_current?: boolean;
}

export interface IEducation {
  institution?: string;
  degree?: string;
  field?: string;
  graduation_date?: string;
  graduationDate?: string;
  grade?: string;
  gpa?: string | boolean;
}

export interface ICertification {
  name?: string;
  issuer?: string;
  year?: string;
}

export interface IUploadedResumeFile {
  originalName?: string;
  storedName?: string;
  storagePath?: string;
  mimeType?: string;
  extension?: string;
  size?: number;
}

export interface IResume extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  public: boolean;
  template: string;
  accent_color: string;
  professional_summary: string;
  skills: string[];
  personal_info: IPersonalInfo;
  experience: IExperience[];
  project: IProject[];
  education: IEducation[];
  certification: ICertification[];
  uploadedFile: IUploadedResumeFile;
  createdAt: Date;
  updatedAt: Date;
}

const personalInfoSchema = new Schema(
  {
    image: { type: String, default: "" },
    full_name: { type: String, default: "" },
    fullName: { type: String, default: "" },
    profession: { type: String, default: "" },
    title: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    location: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    website: { type: String, default: "" },
  },
  { _id: false }
);

const experienceSchema = new Schema(
  {
    company: { type: String },
    position: { type: String },
    start_date: { type: String },
    startDate: { type: String },
    end_date: { type: String },
    endDate: { type: String },
    description: { type: String },
    is_current: { type: Boolean },
    isCurrent: { type: Boolean },
  },
  { _id: false }
);

const projectSchema = new Schema(
  {
    name: { type: String },
    type: { type: String },
    role: { type: String },
    start_date: { type: String },
    end_date: { type: String },
    description: { type: String },
    is_current: { type: Boolean },
  },
  { _id: false }
);

const educationSchema = new Schema(
  {
    institution: { type: String },
    degree: { type: String },
    field: { type: String },
    graduation_date: { type: String },
    graduationDate: { type: String },
    grade: { type: String },
    gpa: { type: Schema.Types.Mixed },
  },
  { _id: false }
);

const certificationSchema = new Schema(
  {
    name: { type: String },
    issuer: { type: String },
    year: { type: String },
  },
  { _id: false }
);

const uploadedResumeFileSchema = new Schema(
  {
    originalName: { type: String, default: "" },
    storedName: { type: String, default: "" },
    storagePath: { type: String, default: "" },
    mimeType: { type: String, default: "" },
    extension: { type: String, default: "" },
    size: { type: Number, default: 0 },
  },
  { _id: false }
);

const ResumeSchema = new Schema<IResume>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, default: "Untitled Resume" },
    public: { type: Boolean, default: false },
    template: { type: String, default: "classic" },
    accent_color: { type: String, default: "#3B82F6" },
    professional_summary: { type: String, default: "" },
    skills: [{ type: String }],
    personal_info: { type: personalInfoSchema, default: () => ({}) },
    experience: [experienceSchema],
    project: [projectSchema],
    education: [educationSchema],
    certification: { type: [certificationSchema], set: normalizeCertificationArray, default: [] },
    uploadedFile: { type: uploadedResumeFileSchema, default: () => ({}) },
  },
  { timestamps: true, minimize: false }
);

ResumeSchema.index({ userId: 1, updatedAt: -1 });

const Resume = mongoose.model<IResume>("Resume", ResumeSchema);
export default Resume;
