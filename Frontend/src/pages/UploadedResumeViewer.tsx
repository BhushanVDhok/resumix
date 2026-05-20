import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Download,
  Expand,
  FileText,
  Loader2,
  Search,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import { renderAsync } from "docx-preview";
import Loader from "../components/Loader";
import api from "../configs/api";
import { getErrorMessage } from "../lib/errors";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

type UploadedResumeFile = {
  originalName?: string;
  mimeType?: string;
  size?: number;
};

type ResumeResponse = {
  _id: string;
  title: string;
  uploadedFile?: UploadedResumeFile;
};

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2;

const UploadedResumeViewer = () => {
  const { resumeId } = useParams<{ resumeId: string }>();
  const navigate = useNavigate();
  const [resume, setResume] = useState<ResumeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDocLoading, setIsDocLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [pageWidth, setPageWidth] = useState(820);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const pdfFrameRef = useRef<HTMLDivElement | null>(null);
  const docxCanvasRef = useRef<HTMLDivElement | null>(null);

  const fileUrl = resumeId ? `${api.defaults.baseURL}/api/resumes/file/${resumeId}` : "";

  useEffect(() => {
    const loadResume = async () => {
      try {
        setIsLoading(true);
        if (!resumeId) {
          setError("Resume ID not provided.");
          return;
        }

        const { data } = await api.get(`/api/resumes/get/${resumeId}`);
        const resumeData = data.resume as ResumeResponse;

        if (!resumeData.uploadedFile?.mimeType) {
          setError("This resume does not have an uploaded source file to preview.");
          return;
        }

        setResume(resumeData);
        document.title = `${resumeData.title} | Resumix`;
        setError(null);
      } catch (loadError: unknown) {
        setError(getErrorMessage(loadError, "Failed to load resume preview."));
      } finally {
        setIsLoading(false);
      }
    };

    void loadResume();
  }, [resumeId]);

  useEffect(() => {
    if (!resume || resume.uploadedFile?.mimeType !== "application/pdf") {
      return;
    }

    const updateWidth = () => {
      if (!pdfFrameRef.current) {
        return;
      }

      setPageWidth(Math.max(320, Math.floor(pdfFrameRef.current.clientWidth - 32)));
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);

    return () => window.removeEventListener("resize", updateWidth);
  }, [resume]);

  useEffect(() => {
    const loadDocx = async () => {
      if (!resume || resume.uploadedFile?.mimeType !== "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
        return;
      }

      if (!docxCanvasRef.current || !resumeId) {
        return;
      }

      try {
        setIsDocLoading(true);
        setError(null);
        docxCanvasRef.current.innerHTML = "";

        const { data } = await api.get(`/api/resumes/file/${resumeId}`, {
          responseType: "arraybuffer",
        });

        await renderAsync(data as ArrayBuffer, docxCanvasRef.current, undefined, {
          className: "docx-render-stage",
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          useBase64URL: true,
          experimental: true,
          renderChanges: false,
        });
      } catch (docxError: unknown) {
        setError(getErrorMessage(docxError, "This DOCX file could not be rendered. Try downloading the file."));
      } finally {
        setIsDocLoading(false);
      }
    };

    void loadDocx();
  }, [resume, resumeId]);

  const zoomIn = () => setZoom((current) => Math.min(MAX_ZOOM, Number((current + 0.1).toFixed(2))));
  const zoomOut = () => setZoom((current) => Math.max(MIN_ZOOM, Number((current - 0.1).toFixed(2))));

  const handleDownload = async () => {
    if (!resumeId) {
      return;
    }

    try {
      const response = await api.get(`/api/resumes/file/${resumeId}?download=1`, {
        responseType: "blob",
      });
      const blobUrl = window.URL.createObjectURL(response.data as Blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = resume?.uploadedFile?.originalName || "resume";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (downloadError: unknown) {
      setError(getErrorMessage(downloadError, "Failed to download resume."));
    }
  };

  const handleFullscreen = async () => {
    if (!shellRef.current) {
      return;
    }

    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }

    await shellRef.current.requestFullscreen();
  };

  if (isLoading) {
    return <Loader />;
  }

  if (error || !resume) {
    return (
      <div className="min-h-screen bg-slate-100 px-4 py-10">
        <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-4 size-12 text-red-500" />
          <h1 className="text-2xl font-semibold text-slate-900">Preview unavailable</h1>
          <p className="mt-3 text-sm text-slate-600">
            {error || "The uploaded resume could not be displayed."}
          </p>
          <button
            onClick={() => navigate("/app")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            <ArrowLeft className="size-4" />
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  const isPdf = resume.uploadedFile?.mimeType === "application/pdf";
  const isDocx =
    resume.uploadedFile?.mimeType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f8fafc,_#e2e8f0_62%,_#cbd5e1)] px-3 py-4 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/70 bg-white/85 px-4 py-3 shadow-sm backdrop-blur">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/app")}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700"
            >
              <ArrowLeft className="size-4" />
              Back
            </button>
            <div>
              <h1 className="text-lg font-semibold text-slate-900">{resume.title}</h1>
              <p className="text-xs text-slate-500">
                {resume.uploadedFile?.originalName || "Uploaded resume"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={zoomOut}
              disabled={zoom <= MIN_ZOOM}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 disabled:opacity-50"
            >
              <ZoomOut className="size-4" />
              Zoom out
            </button>
            <div className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700">
              {Math.round(zoom * 100)}%
            </div>
            <button
              onClick={zoomIn}
              disabled={zoom >= MAX_ZOOM}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 disabled:opacity-50"
            >
              <ZoomIn className="size-4" />
              Zoom in
            </button>
            <button
              onClick={handleFullscreen}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
            >
              <Expand className="size-4" />
              Fullscreen
            </button>
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white"
            >
              <Download className="size-4" />
              Download
            </button>
          </div>
        </div>

        <div
          ref={shellRef}
          className="overflow-hidden rounded-[28px] border border-slate-200 bg-slate-950 shadow-2xl"
        >
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3 text-sm text-slate-300">
            <Search className="size-4" />
            Preserving original file layout
          </div>

          <div className="min-h-[75vh] overflow-auto bg-slate-800/30 p-3 sm:p-6">
            {isPdf && (
              <div ref={pdfFrameRef} className="mx-auto max-w-5xl">
                <Document
                  file={{
                    url: fileUrl,
                  }}
                  options={{
                    httpHeaders: {
                      Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
                    },
                  }}
                  loading={
                    <div className="flex min-h-[60vh] items-center justify-center text-slate-200">
                      <Loader2 className="mr-2 size-5 animate-spin" />
                      Loading PDF...
                    </div>
                  }
                  error={
                    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center text-slate-200">
                      <AlertCircle className="size-10 text-red-400" />
                      This PDF could not be rendered.
                    </div>
                  }
                  onLoadSuccess={({ numPages: pages }) => setNumPages(pages)}
                >
                  {Array.from({ length: numPages }, (_, index) => (
                    <div key={`page_${index + 1}`} className="mb-4 flex justify-center">
                      <Page
                        pageNumber={index + 1}
                        width={Math.floor(pageWidth * zoom)}
                        renderAnnotationLayer={false}
                        renderTextLayer={false}
                      />
                    </div>
                  ))}
                </Document>
              </div>
            )}

            {isDocx && (
              <div className="mx-auto flex max-w-5xl justify-center">
                <div className="overflow-auto rounded-3xl bg-slate-200 p-4">
                  {isDocLoading && (
                    <div className="flex min-h-[60vh] items-center justify-center text-slate-700">
                      <Loader2 className="mr-2 size-5 animate-spin" />
                      Loading DOCX...
                    </div>
                  )}
                  <div
                    style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}
                    className={isDocLoading ? "hidden" : "block"}
                  >
                    <div ref={docxCanvasRef} className="[&_.docx-wrapper]:bg-transparent [&_.docx-wrapper]:p-0" />
                  </div>
                </div>
              </div>
            )}

            {!isPdf && !isDocx && (
              <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-200">
                <FileText className="size-10" />
                Unsupported uploaded file format.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadedResumeViewer;
