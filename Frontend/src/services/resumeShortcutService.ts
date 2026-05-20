import api from "../configs/api";

type ResumeListItem = {
  _id: string;
  updatedAt: string;
  uploadedFile?: {
    mimeType?: string;
  };
};

type ResumeDetail = {
  _id: string;
  title?: string;
  professional_summary?: string;
  skills?: string[];
  personal_info?: {
    full_name?: string;
    fullName?: string;
    profession?: string;
    title?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    website?: string;
  };
  experience?: Array<{
    company?: string;
    position?: string;
    start_date?: string;
    startDate?: string;
    end_date?: string;
    endDate?: string;
    description?: string;
    is_current?: boolean;
    isCurrent?: boolean;
  }>;
  project?: Array<{
    name?: string;
    type?: string;
    role?: string;
    start_date?: string;
    end_date?: string;
    description?: string;
    is_current?: boolean;
  }>;
  education?: Array<{
    institution?: string;
    degree?: string;
    field?: string;
    graduation_date?: string;
    graduationDate?: string;
    grade?: string;
    gpa?: string | boolean;
  }>;
  certification?: Array<{
    name?: string;
    issuer?: string;
    year?: string;
  }>;
};

export type ResumeShortcutPayload = {
  resumeId: string;
  resumeTitle: string;
  resumeText: string;
  resumeHighlights: string;
  skills: string[];
};

const cleanText = (value?: string): string => value?.trim() ?? "";

const joinParts = (parts: Array<string | undefined | false>): string =>
  parts.map((part) => cleanText(part || "")).filter(Boolean).join(" | ");

const buildResumeText = (resume: ResumeDetail): string => {
  const sections: string[] = [];
  const personalInfo = resume.personal_info;

  const heading = joinParts([
    personalInfo?.full_name || personalInfo?.fullName,
    personalInfo?.profession || personalInfo?.title,
    personalInfo?.email,
    personalInfo?.phone,
    personalInfo?.location,
    personalInfo?.linkedin,
    personalInfo?.website,
  ]);

  if (heading) {
    sections.push(heading);
  }

  if (cleanText(resume.professional_summary)) {
    sections.push(`Professional Summary\n${cleanText(resume.professional_summary)}`);
  }

  if ((resume.skills ?? []).length > 0) {
    sections.push(`Skills\n${resume.skills!.filter(Boolean).join(", ")}`);
  }

  if ((resume.experience ?? []).length > 0) {
    const experienceLines = resume.experience!
      .map((item) => {
        const titleLine = joinParts([
          item.position,
          item.company,
          joinParts([
            item.start_date || item.startDate,
            item.is_current || item.isCurrent ? "Present" : item.end_date || item.endDate,
          ]),
        ]);
        const description = cleanText(item.description);
        return [titleLine, description].filter(Boolean).join("\n");
      })
      .filter(Boolean);

    if (experienceLines.length > 0) {
      sections.push(`Experience\n${experienceLines.join("\n\n")}`);
    }
  }

  if ((resume.project ?? []).length > 0) {
    const projectLines = resume.project!
      .map((item) =>
        [joinParts([item.name, item.role || item.type]), cleanText(item.description)]
          .filter(Boolean)
          .join("\n")
      )
      .filter(Boolean);

    if (projectLines.length > 0) {
      sections.push(`Projects\n${projectLines.join("\n\n")}`);
    }
  }

  if ((resume.education ?? []).length > 0) {
    const educationLines = resume.education!
      .map((item) =>
        joinParts([
          item.degree,
          item.field,
          item.institution,
          item.graduation_date || item.graduationDate,
          typeof item.gpa === "string" ? item.gpa : item.grade,
        ])
      )
      .filter(Boolean);

    if (educationLines.length > 0) {
      sections.push(`Education\n${educationLines.join("\n")}`);
    }
  }

  if ((resume.certification ?? []).length > 0) {
    const certificationLines = resume.certification!
      .map((item) => joinParts([item.name, item.issuer, item.year]))
      .filter(Boolean);

    if (certificationLines.length > 0) {
      sections.push(`Certifications\n${certificationLines.join("\n")}`);
    }
  }

  return sections.join("\n\n").trim();
};

const buildResumeHighlights = (resume: ResumeDetail): string => {
  const highlights: string[] = [];

  if (cleanText(resume.professional_summary)) {
    highlights.push(cleanText(resume.professional_summary));
  }

  (resume.experience ?? []).slice(0, 3).forEach((item) => {
    const line = joinParts([item.position, item.company]);
    const description = cleanText(item.description);
    if (line || description) {
      highlights.push([line, description].filter(Boolean).join(": "));
    }
  });

  (resume.project ?? []).slice(0, 2).forEach((item) => {
    const line = joinParts([item.name, item.role || item.type]);
    const description = cleanText(item.description);
    if (line || description) {
      highlights.push([line, description].filter(Boolean).join(": "));
    }
  });

  if ((resume.skills ?? []).length > 0) {
    highlights.push(`Core skills: ${resume.skills!.slice(0, 12).join(", ")}`);
  }

  return highlights.join("\n").trim();
};

export const getLatestResumeShortcut = async (): Promise<ResumeShortcutPayload> => {
  const { data } = await api.get("/api/users/resumes");
  const resumes: ResumeListItem[] = Array.isArray(data?.resumes) ? data.resumes : [];

  const latestResume = resumes.find((resume) => resume.uploadedFile?.mimeType) ?? resumes[0];

  if (!latestResume?._id) {
    throw new Error("No saved resume was found. Upload or create a resume first.");
  }

  const detailResponse = await api.get(`/api/resumes/get/${latestResume._id}`);
  const resume = (detailResponse.data?.resume ?? {}) as ResumeDetail;

  const resumeText = buildResumeText(resume);
  const resumeHighlights = buildResumeHighlights(resume);
  const skills = Array.isArray(resume.skills)
    ? resume.skills.map((skill) => cleanText(skill)).filter(Boolean)
    : [];

  if (!resumeText) {
    throw new Error("Your latest resume does not have enough saved content to autofill yet.");
  }

  return {
    resumeId: latestResume._id,
    resumeTitle: cleanText(resume.title) || "Latest resume",
    resumeText,
    resumeHighlights,
    skills,
  };
};
