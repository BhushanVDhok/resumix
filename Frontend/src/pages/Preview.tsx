import { useState, useEffect, useEffectEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Loader from "../components/Loader";
import { ArrowLeft, AlertCircle } from "lucide-react";
import ResumePreview from "../components/resumePreview";
import api from "../configs/api";
import ResumixWordmark from "../components/brand/ResumixWordmark";

interface PublicResumeData {
  template: string;
  accent_color: string;
  [key: string]: unknown;
}

const Preview = () => {
  const { resumeId } = useParams<{ resumeId: string }>();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resumeData, setResumeData] = useState<PublicResumeData | null>(null);

  const loadResume = useEffectEvent(async () => {
    try {
      setIsLoading(true);
      if (!resumeId) {
        setError("Resume ID not provided");
        return;
      }
      const { data } = await api.get(`/api/resumes/public/${resumeId}`);
      setResumeData(data.resume as PublicResumeData);
      document.title = `Public Resume | Resumix`;
    } catch (error) {
      const message: string =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: { data?: { message?: string } } }).response?.data?.message ===
          "string"
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ??
            "Failed to load resume"
          : "Failed to load resume";
      setError(message);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  });

  useEffect(() => {
    void loadResume();
  }, [resumeId]);

  if (isLoading) {
    return <Loader />;
  }

  if (error || !resumeData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#edf7ff_0%,#f8fbff_34%,#f8fafc_100%)] px-4">
        <div className="max-w-md rounded-[32px] border border-white/80 bg-white/90 p-8 text-center shadow-[0_32px_110px_-56px_rgba(15,23,42,0.7)] backdrop-blur">
          <AlertCircle className="size-12 mx-auto mb-4 text-red-500" />
          <h2 className="mb-2 text-2xl font-semibold tracking-[-0.05em] text-slate-950">
            Resume not found
          </h2>
          <p className="mb-6 text-sm leading-7 text-slate-600">
            {error || "The resume you're looking for doesn't exist or is not public."}
          </p>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#edf7ff_0%,#f8fbff_34%,#f8fafc_100%)]">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-5 rounded-[30px] border border-white/80 bg-white/88 px-5 py-4 shadow-[0_24px_80px_-52px_rgba(15,23,42,0.5)] backdrop-blur">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <ResumixWordmark />
            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </button>
          </div>
        </div>
        <button
          onClick={() => navigate("/")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Public preview
        </button>
        <div className="overflow-hidden rounded-[32px] border border-white/80 bg-white/90 shadow-[0_32px_110px_-56px_rgba(15,23,42,0.65)] backdrop-blur">
          <ResumePreview
            data={resumeData}
            template={resumeData.template}
            accentColor={resumeData.accent_color}
          />
        </div>
      </div>
    </div>
  );
};

export default Preview;

