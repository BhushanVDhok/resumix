import {
  FilePenIcon,
  FolderPlus,
  LoaderCircleIcon,
  PencilIcon,
  TrashIcon,
  UploadCloud,
  UploadCloudIcon,
  XIcon,
} from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../configs/api";
import toast from "react-hot-toast";
import type { RootState } from "../app/store";
import FeatureHeader from "../components/dashboard/FeatureHeader";
import SurfaceCard from "../components/dashboard/SurfaceCard";
import { productFeatures } from "../lib/site";
import { getErrorMessage } from "../lib/errors";

interface ResumeData {
  _id: string;
  title: string;
  updatedAt: string;
  uploadedFile?: {
    mimeType?: string;
    originalName?: string;
  };
}

const resumeAccents = [
  "from-cyan-500 via-blue-500 to-indigo-600",
  "from-emerald-500 via-teal-500 to-cyan-600",
  "from-fuchsia-500 via-violet-500 to-indigo-600",
  "from-amber-400 via-orange-500 to-rose-500",
];

const Dashboard = () => {
  const { user, token } = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate();

  const [allResumes, setAllResumes] = useState<ResumeData[]>([]);
  const [showCreateResume, setShowCreateResume] = useState(false);
  const [showUploadResume, setShowUploadResume] = useState(false);
  const [title, setTitle] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    document.title = "Resumix | Workspace";
  }, []);

  const uploadedCount = useMemo(
    () => allResumes.filter((resume) => resume.uploadedFile?.mimeType).length,
    [allResumes]
  );

  const deleteResume = async (resumeId: string) => {
    try {
      const confirmDelete = window.confirm("Are you sure you want to delete this resume?");
      if (confirmDelete && token) {
        const { data } = await api.delete(`/api/resumes/delete/${resumeId}`);
        setAllResumes((current) => current.filter((resume) => resume._id !== resumeId));
        toast.success(data.message || "Resume deleted successfully");
      }
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to delete resume"));
    }
  };

  const loadAllResumes = useEffectEvent(async () => {
    try {
      if (!token) {
        return;
      }
      const { data } = await api.get("/api/users/resumes");
      setAllResumes(data.resumes || []);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to load resumes"));
    }
  });

  const createResume = async (event: FormEvent<HTMLFormElement>) => {
    try {
      event.preventDefault();
      if (!token || !title.trim()) {
        toast.error("Please enter a resume title");
        return;
      }

      const { data } = await api.post("/api/resumes/create", { title });
      setAllResumes((current) => [...current, data.resume]);
      setTitle("");
      setShowCreateResume(false);
      navigate(`/app/resume-creator/${data.resume._id}`);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to create resume"));
    }
  };

  const uploadResume = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    try {
      if (!resumeFile || !token) {
        toast.error("Please select a file and title");
        return;
      }

      const formData = new FormData();
      formData.append("title", title || "Uploaded Resume");
      formData.append("resume", resumeFile);

      const { data } = await api.post("/api/ai/upload-resume", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setTitle("");
      setResumeFile(null);
      setShowUploadResume(false);
      toast.success("Resume uploaded successfully");
      navigate(`/app/resume-viewer/${data.resumeId}`);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to upload resume"));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadAllResumes();
  }, [token]);

  return (
    <div className="space-y-6">
      <FeatureHeader
        eyebrow="Workspace overview"
        title={`Keep your resume workflow moving, ${user?.name?.split(" ")[0] || "there"}.`}
        description="Create resumes, upload source files, and jump into analysis or interview prep from one consistent Resumix workspace."
        metrics={[
          {
            label: "Total resumes",
            value: String(allResumes.length),
            hint: "Editable and uploaded documents combined",
          },
          {
            label: "Uploaded files",
            value: String(uploadedCount),
            hint: "Original PDF or DOCX resumes available for preview",
          },
          {
            label: "Active workflows",
            value: "4",
            hint: "Creator, ATS, skills, and interview preparation",
          },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.08fr)_minmax(300px,0.92fr)]">
        <SurfaceCard className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                Resume hub
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                Manage saved and uploaded resumes
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setShowCreateResume(true)}
                className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <FolderPlus className="size-4" />
                Create resume
              </button>
              <button
                onClick={() => setShowUploadResume(true)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <UploadCloudIcon className="size-4" />
                Upload file
              </button>
            </div>
          </div>

          {allResumes.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50/85 px-6 py-12 text-center">
              <UploadCloud className="mx-auto size-10 text-slate-400" />
              <p className="mt-4 text-lg font-semibold tracking-[-0.04em] text-slate-950">
                Your workspace is ready for the first resume
              </p>
              <p className="mt-2 text-sm leading-7 text-slate-500">
                Start with a fresh draft or upload an existing file to unlock ATS
                analysis, skill gap planning, and interview preparation.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {allResumes.map((resume, index) => (
                <div
                  key={resume._id}
                  className="group overflow-hidden rounded-[28px] border border-slate-200 bg-slate-50/88"
                >
                  <div
                    className={`h-1.5 w-full bg-gradient-to-r ${
                      resumeAccents[index % resumeAccents.length]
                    }`}
                  />
                  <div className="space-y-4 px-5 py-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold tracking-[-0.04em] text-slate-950">
                          {resume.title}
                        </p>
                        <p className="mt-1 text-xs uppercase tracking-[0.24em] text-slate-500">
                          Updated {new Date(resume.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                      {resume.uploadedFile?.mimeType && (
                        <span className="rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-cyan-700">
                          Uploaded
                        </span>
                      )}
                    </div>

                    <div className="rounded-[22px] border border-white bg-white/80 px-4 py-4 text-sm text-slate-600">
                      {resume.uploadedFile?.originalName
                        ? `Source file: ${resume.uploadedFile.originalName}`
                        : "Structured resume data saved inside Resumix creator."}
                    </div>

                    <div className="grid grid-cols-[1fr_1fr_auto] gap-2 opacity-100 transition md:opacity-80 md:group-hover:opacity-100">
                      <button
                        onClick={() => navigate(`/app/resume-creator/${resume._id}`)}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                      >
                        <FilePenIcon className="size-4" />
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          navigate(
                            resume.uploadedFile?.mimeType
                              ? `/app/resume-viewer/${resume._id}`
                              : `/app/resume-creator/${resume._id}`
                          )
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                      >
                        <PencilIcon className="size-4" />
                        Open
                      </button>
                      <button
                        onClick={() => deleteResume(resume._id)}
                        className="inline-flex items-center justify-center rounded-full border border-rose-200 bg-rose-50 px-3 py-2 text-rose-600 transition hover:bg-rose-100"
                        aria-label={`Delete ${resume.title}`}
                      >
                        <TrashIcon className="size-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>

        <div className="space-y-6">
          <SurfaceCard className="space-y-4">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                Jump into tools
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                Continue with any Resumix workflow
              </h2>
            </div>

            <div className="space-y-3">
              {productFeatures.map((feature) => {
                const Icon = feature.icon;

                return (
                  <button
                    key={feature.id}
                    type="button"
                    onClick={() => navigate(feature.path)}
                    className="w-full rounded-[24px] border border-slate-200 bg-slate-50/85 px-4 py-4 text-left transition hover:border-slate-300 hover:bg-white"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.accent} text-white`}
                      >
                        <Icon className="size-[18px]" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-950">{feature.title}</p>
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                Workflow note
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                Best results come from connected inputs
              </h2>
            </div>
            <div className="space-y-3 text-sm leading-7 text-slate-600">
              <p>
                Use your latest resume inside ATS scoring and interview prep with the built-in
                autofill shortcuts.
              </p>
              <p>
                Uploading a source file preserves the original layout while still letting you
                branch into analysis and preparation workflows.
              </p>
            </div>
          </SurfaceCard>
        </div>
      </div>

      {showCreateResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[32px] border border-white/75 bg-white p-6 shadow-[0_36px_120px_-56px_rgba(15,23,42,0.7)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                  New draft
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                  Create a new resume
                </h2>
              </div>
              <button
                onClick={() => setShowCreateResume(false)}
                className="rounded-full border border-slate-200 p-2 text-slate-500"
              >
                <XIcon className="size-4" />
              </button>
            </div>

            <form onSubmit={createResume} className="mt-6 space-y-5">
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-700">Resume title</span>
                <input
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. Senior Frontend Engineer"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
                  required
                />
              </label>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateResume(false)}
                  className="flex-1 rounded-full border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showUploadResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[32px] border border-white/75 bg-white p-6 shadow-[0_36px_120px_-56px_rgba(15,23,42,0.7)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
                  Source file
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
                  Upload an existing resume
                </h2>
              </div>
              <button
                onClick={() => setShowUploadResume(false)}
                className="rounded-full border border-slate-200 p-2 text-slate-500"
              >
                <XIcon className="size-4" />
              </button>
            </div>

            <form onSubmit={uploadResume} className="mt-6 space-y-5">
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-700">Resume title</span>
                <input
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. My professional resume"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
                />
              </label>

              <div className="rounded-[28px] border-2 border-dashed border-slate-300 bg-slate-50/80 p-5 text-center">
                <input
                  type="file"
                  accept=".pdf,.docx"
                  onChange={(event) => setResumeFile(event.target.files?.[0] || null)}
                  id="resume-upload"
                  className="hidden"
                />
                <label htmlFor="resume-upload" className="cursor-pointer">
                  {resumeFile ? (
                    <div>
                      <UploadCloud className="mx-auto size-8 text-cyan-600" />
                      <p className="mt-3 text-sm font-semibold text-slate-950">
                        {resumeFile.name}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <UploadCloud className="mx-auto size-8 text-slate-400" />
                      <p className="mt-3 text-sm font-semibold text-slate-700">
                        Click to upload PDF or DOCX
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Resumix keeps the original file preview intact.
                      </p>
                    </div>
                  )}
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowUploadResume(false)}
                  className="flex-1 rounded-full border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading || !resumeFile}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <LoaderCircleIcon className="size-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    "Upload"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
